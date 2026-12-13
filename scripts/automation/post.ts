/**
 * Each morning, posts the previous US Eastern day to X: its top five entries, ranked in posts/queue.json with
 * breakthroughs first, as a screenshot of those bullets from the day's live page, with the date as the text.
 * Records the day on the `finder` branch so it posts once. `--day YYYY-MM-DD` picks a day and skips the clock;
 * `--dry`, or missing X secrets, saves the image as post.png instead of posting.
 */
import { createHmac, randomBytes } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { chromium, type Page } from "playwright-core";
import { etDay, readPosted, writePosted } from "./state";

type Entry = { date: string; title: string; org: string; why: string; breakthrough?: boolean };

const { X_API_KEY, X_API_SECRET, X_ACCESS_TOKEN, X_ACCESS_SECRET } = process.env;
const SITE = process.env.SITE ?? "https://todayinai.org/";
const POST_HOUR = 8;
const TOP = 5;

const enc = (s: string) => encodeURIComponent(s).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);

/** OAuth 1.0a user-context header; JSON and multipart bodies aren't part of the signature. */
function authHeader(url: string) {
  const oauth: Record<string, string> = {
    oauth_consumer_key: X_API_KEY!,
    oauth_nonce: randomBytes(16).toString("hex"),
    oauth_signature_method: "HMAC-SHA1",
    oauth_timestamp: String(Math.floor(Date.now() / 1000)),
    oauth_token: X_ACCESS_TOKEN!,
    oauth_version: "1.0",
  };
  const params = Object.keys(oauth)
    .sort()
    .map((k) => `${enc(k)}=${enc(oauth[k])}`)
    .join("&");
  const base = `POST&${enc(url)}&${enc(params)}`;
  oauth.oauth_signature = createHmac("sha1", `${enc(X_API_SECRET!)}&${enc(X_ACCESS_SECRET!)}`).update(base).digest("base64");
  return "OAuth " + Object.keys(oauth).map((k) => `${enc(k)}="${enc(oauth[k])}"`).join(", ");
}

async function x<T>(url: string, body: BodyInit, json = true): Promise<T> {
  const headers: Record<string, string> = { authorization: authHeader(url) };
  if (json) headers["content-type"] = "application/json";
  const res = await fetch(url, { method: "POST", headers, body });
  if (!res.ok) throw new Error(`X ${url} ${res.status} ${await res.text()}`);
  return (await res.json()) as T;
}

const readJson = <T>(file: string) => JSON.parse(readFileSync(file, "utf8")) as T;

/** The day's entries in posting order: the ranking in posts/queue.json, then any it misses, breakthroughs first. */
function topEntries(day: string) {
  const all: Entry[] = [
    ...readJson<Entry[]>("data/breakthroughs.json").map((e) => ({ ...e, breakthrough: true })),
    ...readJson<Entry[]>("data/daily.json"),
  ].filter((e) => e.date === day);
  const ranking = readJson<Record<string, string[]>>("posts/queue.json")[day] ?? [];
  const rank = (e: Entry) => (ranking.includes(e.title) ? ranking.indexOf(e.title) : ranking.length + all.indexOf(e));
  return all.sort((a, b) => Number(!!b.breakthrough) - Number(!!a.breakthrough) || rank(a) - rank(b)).slice(0, TOP);
}

/** Waits up to five minutes for a fresh deploy to show every entry, then screenshots just those bullets. */
async function render(page: Page, day: string, titles: string[]) {
  for (let tries = 0; ; tries++) {
    await page.goto(`${SITE}day/${day}`, { waitUntil: "networkidle" });
    const shown = await page.$$eval("#today li[data-title]", (lis) => lis.map((li) => li.getAttribute("data-title")));
    const missing = titles.filter((t) => !shown.includes(t));
    if (!missing.length) break;
    if (tries >= 10) return null;
    console.log(`Waiting for the site to show ${missing.join(", ")}`);
    await page.waitForTimeout(30_000);
  }
  await page.evaluate((titles) => {
    const lis = [...document.querySelectorAll<HTMLElement>("#today li[data-title]")];
    const card = document.createElement("div");
    card.id = "card";
    card.style.cssText = "position:absolute;top:0;left:0;width:640px;padding:36px 48px 32px;background:#fff;z-index:9999";
    const ul = document.createElement("ul");
    ul.style.cssText = "margin:0;padding:0;list-style:none";
    for (const t of titles) {
      const found = lis.find((l) => l.dataset.title === t)!;
      const li = found.cloneNode(true) as HTMLElement;
      li.style.cssText = ul.children.length ? "border-top:1px solid #eee" : "border-top:0";
      li.querySelector("button")!.setAttribute("aria-expanded", "false");
      li.querySelector("p")!.hidden = false;
      li.querySelector("p")!.style.display = "block";
      if (found.closest("[data-status=claimed]")) {
        const tag = document.createElement("span");
        tag.textContent = "Claimed, not proven · ";
        tag.style.cssText = "color:#9a5b00;font-weight:600";
        li.querySelector("button > span")!.prepend(tag);
      }
      ul.appendChild(li);
    }
    const foot = document.createElement("p");
    foot.textContent = "todayinai.org";
    foot.style.cssText = "margin:16px 0 0;color:#999;font-size:14px";
    card.append(ul, foot);
    document.querySelector("#today section")!.appendChild(card);
  }, titles);
  return page.locator("#card").screenshot();
}

async function main() {
  const args = process.argv.slice(2);
  const dayArg = args.includes("--day") ? args[args.indexOf("--day") + 1] : undefined;
  const dry = args.includes("--dry") || !X_API_KEY || !X_API_SECRET || !X_ACCESS_TOKEN || !X_ACCESS_SECRET;
  const hour = Number(new Date().toLocaleString("en-US", { timeZone: "America/New_York", hour: "numeric", hourCycle: "h23" }));
  if (!dayArg && hour < POST_HOUR) return console.log(`Posting starts at ${POST_HOUR} AM Eastern.`);

  const day = dayArg ?? new Date(Date.parse(`${etDay()}T12:00:00Z`) - 86_400_000).toISOString().slice(0, 10);
  const posted = readPosted();
  if (!dayArg && posted.includes(`day:${day}`)) return console.log(`Already posted ${day}.`);
  const entries = topEntries(day);
  if (!entries.length) return console.log(`Nothing from ${day}.`);

  const browser = await chromium.launch({ channel: "chrome" });
  const page = await browser.newPage({ viewport: { width: 1400, height: 3000 }, deviceScaleFactor: 2 });
  const image = await render(page, day, entries.map((e) => e.title));
  await browser.close();
  if (!image) return console.log("The site doesn't show every entry yet; trying next run.");

  const text = new Date(`${day}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
  if (dry) {
    writeFileSync("post.png", image);
    return console.log(`${args.includes("--dry") ? "Dry run" : "X secrets not set"}: saved post.png for "${text}": ${entries.map((e) => e.title).join("; ")}`);
  }

  const form = new FormData();
  form.append("media", new Blob([new Uint8Array(image)], { type: "image/png" }), "post.png");
  form.append("media_category", "tweet_image");
  const { data: media } = await x<{ data: { id: string } }>("https://api.x.com/2/media/upload", form, false);
  const alt = entries.map((e) => `${e.title}. ${e.why} ${e.org}.`).join("\n");
  await x("https://api.x.com/2/media/metadata", JSON.stringify({ id: media.id, metadata: { alt_text: { text: alt.length > 1000 ? alt.slice(0, 999) + "…" : alt } } }));
  const { data } = await x<{ data: { id: string } }>("https://api.x.com/2/tweets", JSON.stringify({ text, media: { media_ids: [media.id] } }));
  writePosted([...posted, `day:${day}`]);
  console.log(`Posted ${day}: https://x.com/i/status/${data.id}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
