/**
 * Adds the pictures in the owner's "Images: …" issues, filed by his Image Grok Bot, to their entries in
 * data/daily.json and data/breakthroughs.json. `pictures.ts` checks each license and saves the file; an entry changes
 * only once its picture passes. An entry that already shows a picture keeps it. Issues are labeled `queued`, never
 * commented on or closed, so GitHub doesn't email the owner.
 *
 * `npm run pictures -- <file>` adds the pictures in a local file of the same format instead.
 */
import { existsSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { savePicture, type Suggestion } from "./pictures";

type Entry = { date: string; title: string; image?: string; imageLicense?: string; hidden?: boolean; [k: string]: unknown };
type Issue = { number: number; title: string; body: string | null; labels: { name: string }[]; pull_request?: unknown };

const FILES = ["data/daily.json", "data/breakthroughs.json"] as const;
/** The most `imageCaption` allows. The bot used to describe the whole picture in `caption`, so without `shows` it counts as that. */
const CAPTION_MAX = 60;

function unwrap(value: string) {
  const s = value.trim().replace(/^(["'`])(.*)\1$/, "$2");
  return s.match(/^\[[^\]]*\]\((https:\/\/\S+)\)$/)?.[1] ?? s.match(/^<(https:\/\/[^>\s]+)>$/)?.[1] ?? s;
}

const isUrl = (s?: string) => !!s && URL.canParse(s) && new URL(s).protocol === "https:";

/** Reads "- date: … / title: … / source: …" blocks. */
export function parseImagesIssue(body: string): Suggestion[] {
  const blocks: Record<string, string>[] = [];
  for (const line of body.split(/\r?\n/)) {
    const kv = line.match(/^\s*(?:[-*]\s+)?(?:\*\*)?(date|title|source|file|url|shows|caption|credit|license|focus|whole)(?:\*\*)?\s*:(?:\*\*)?\s*(.+)$/i);
    if (!kv) continue;
    const key = kv[1].toLowerCase();
    if (key === "date" || !blocks.length) blocks.push({});
    blocks[blocks.length - 1][key] = unwrap(kv[2]);
  }
  const seen = new Set<string>();
  return blocks.flatMap((b) => {
    const file = b.file ?? b.url;
    const id = `${b.date}|${b.title}`;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(b.date ?? "") || !b.title || seen.has(id)) return [];
    if (!isUrl(b.source ?? file) || (file && !isUrl(file))) return [];
    seen.add(id);
    const focus = b.focus?.match(/^\[?\s*(\d{1,2}|100)%?\s*,\s*(\d{1,2}|100)%?\s*\]?$/);
    return {
      date: b.date,
      title: b.title,
      source: b.source,
      file,
      shows: b.shows ?? b.caption,
      caption: b.shows ? b.caption : undefined,
      credit: b.credit,
      license: b.license,
      focus: focus ? ([Number(focus[1]), Number(focus[2])] as [number, number]) : undefined,
      whole: /^(yes|true)$/i.test(b.whole ?? ""),
    };
  });
}

const normalize = (s: string) =>
  s
    .trim()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\s+/g, " ")
    .toLowerCase();

function freePath(date: string, title: string) {
  const slug =
    title
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .slice(0, 48)
      .replace(/^-+|-+$/g, "") || "entry";
  for (let n = 1; ; n++) {
    const path = `/images/entries/${date}-${slug}${n > 1 ? `-${n}` : ""}.jpg`;
    if (!existsSync(`public${path}`)) return path;
  }
}

/** Entries are one a line, so only the line that changes is rewritten. */
async function add(s: Suggestion) {
  for (const file of FILES) {
    const lines = readFileSync(file, "utf8").split("\n");
    for (const [i, line] of lines.entries()) {
      if (!/^\s*\{/.test(line)) continue;
      const row: Entry = JSON.parse(line.replace(/,\s*$/, ""));
      if (row.date !== s.date || normalize(row.title) !== normalize(s.title)) continue;
      if (row.hidden) return "that entry is hidden";
      if (row.image && row.imageLicense) return "it already has a picture";
      if (s.caption && s.caption.length > CAPTION_MAX) throw new Error(`its caption is over ${CAPTION_MAX} characters`);
      const old = row.image;
      const saved = await savePicture(s, freePath(row.date, row.title));
      const { added, ...rest } = Object.fromEntries(Object.entries(row).filter(([k]) => !k.startsWith("image")));
      lines[i] = `  ${JSON.stringify({ ...rest, ...saved, added })}${/,\s*$/.test(line) ? "," : ""}`;
      writeFileSync(file, lines.join("\n"));
      if (old && existsSync(`public${old}`)) unlinkSync(`public${old}`);
      return `saved ${saved.image}, ${saved.imageLicense}`;
    }
  }
  return "no entry has that date and title";
}

async function addAll(suggestions: Suggestion[], from: string) {
  if (!suggestions.length) console.warn(`${from}: no pictures in it`);
  for (const s of suggestions) {
    const result = await add(s).catch((e) => `left out, ${e instanceof Error ? e.message : e}`);
    console.log(`${from}: ${s.date} ${s.title}: ${result}`);
  }
}

async function main() {
  const local = process.argv[2];
  if (local) return addAll(parseImagesIssue(readFileSync(local, "utf8")), local);

  const repo = process.env.GITHUB_REPOSITORY ?? "jaredec/todayinai";
  const token = process.env.GITHUB_TOKEN ?? process.env.GH_TOKEN;
  const target = Number(process.env.ISSUE_NUMBER) || undefined;
  if (!token) return console.log("ingest-images: skipped (no GITHUB_TOKEN).");

  const github = async (path: string, init: RequestInit = {}) => {
    const res = await fetch(`https://api.github.com/repos/${repo}/issues${path}`, {
      ...init,
      headers: {
        accept: "application/vnd.github+json",
        authorization: `Bearer ${token}`,
        "content-type": "application/json",
        "user-agent": "todayinai-ingest-images/1.0",
      },
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) throw new Error(`GitHub ${path}: HTTP ${res.status}`);
    return res.json();
  };

  const issues = (await github(`?state=open&creator=${repo.split("/")[0]}&per_page=50`)) as Issue[];
  for (const issue of issues.reverse()) {
    const queued = issue.labels.some((l) => l.name === "queued");
    if (issue.pull_request || !/^images:/i.test(issue.title) || (queued && issue.number !== target)) continue;
    await addAll(parseImagesIssue(issue.body ?? ""), `#${issue.number}`);
    if (!queued)
      await github(`/${issue.number}/labels`, { method: "POST", body: JSON.stringify({ labels: ["queued"] }) }).catch((e) => console.warn(String(e)));
  }
}

if (import.meta.url === `file://${process.argv[1]}`)
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
