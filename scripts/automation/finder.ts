/**
 * The hourly finder: queues leads the owner's Grok Bots file as issues on the `finder` branch for Claude to check,
 * unscreened. When the web search bot has filed nothing for two days, or the X bot nothing for one, it also pulls
 * what's new from free feeds and a few DeepSeek searches and has DeepSeek Flash keep only items that might clear the
 * Today page's bar. Without DEEPSEEK_API_KEY it only prints what the free feeds returned.
 */
import { readFileSync } from "node:fs";
import {
  etDay,
  readCandidates,
  readSeen,
  readStatus,
  setOutput,
  urlKey,
  writeCandidates,
  writeSeen,
  writeStatus,
  type Candidate,
} from "./state";

type Item = { url: string; title: string; source: string; date?: string; summary?: string };

const WINDOW_DAYS = 3;
const SEEN_DAYS = 30;
const MIN_GAP_HOURS = Number(process.env.MIN_GAP_HOURS ?? 3);
const MAX_RUNS_PER_DAY = Number(process.env.MAX_RUNS_PER_DAY ?? 5);
const SEARCHES_PER_RUN = 6;
const SEARCH_BOT_DAYS = 2;
/** The X bot runs three times a day but may find nothing worth filing, so one quiet run isn't a sign of trouble. */
const X_BOT_DAYS = 1;
const KEY = process.env.DEEPSEEK_API_KEY;
const now = new Date();
const since = new Date(now.getTime() - WINDOW_DAYS * 864e5);
const recent = (d?: string) => !d || Number.isNaN(Date.parse(d)) || new Date(d) >= since;

const SEARCHES = [
  "AI discovered new drug clinical trial results",
  "AI discovers new material battery catalyst synthesis",
  "AI biology discovery protein genome experiment",
  "AI astronomy physics discovery telescope particle accelerator",
  "AI agent finds zero-day vulnerability bugs patched",
  "AI autonomous agent real-world engineering feat",
  "AI robot autonomous breakthrough real world",
  "AI chip design hardware optimization tapeout",
  "AI writes software discovers scientific result",
  "AI proves famous open conjecture mathematician",
  "AI agent autonomously completes complex task record",
  "site:anthropic.com research",
  "site:deepmind.google discover blog",
  "site:openai.com index research",
  "AI security research vulnerability disclosure",
  "AI medical diagnosis treatment trial breakthrough",
  "AI chemistry synthesis lab automation discovery",
  "AI formal verification software bugs found",
  "AlphaProof AlphaEvolve AlphaFold new result",
  "AI real-world first record benchmark surpassed",
];

const RSS = [
  ["OpenAI", "https://openai.com/news/rss.xml"],
  ["Google DeepMind", "https://deepmind.google/blog/rss.xml"],
  ["Google Research", "https://research.google/blog/rss/"],
  ["Google AI blog", "https://blog.google/technology/ai/rss/"],
  ["Quanta Magazine", "https://www.quantamagazine.org/feed/"],
  ["MIT News AI", "https://news.mit.edu/topic/mitartificial-intelligence2-rss.xml"],
  ["Vibe Math Lab", "https://vibemathlab.com/feed.xml"],
  ["AI Proved What?", "https://aiprovedwhat.com/updates/feed.xml"],
] as const;

const REPOS = [
  ["openai/math", ""],
  ["google-deepmind/superhuman", ""],
  ["google-research/google-research", "cogentic_research_papers"],
  ["anthropics/formal-math", ""],
] as const;

const ARXIV_QUERY =
  '(abs:"GPT-6" OR abs:"GPT-5" OR abs:"Claude" OR abs:"Gemini" OR abs:"AlphaProof" OR abs:"AlphaEvolve" OR abs:"AI agent" OR abs:"AI-assisted") AND ' +
  "(cat:q-bio.* OR cat:astro-ph.* OR cat:physics.* OR cat:quant-ph OR cat:cond-mat.* OR cat:cs.CR OR cat:cs.SE OR cat:cs.RO OR cat:cs.CC OR cat:cs.DS OR cat:math.*)";

async function get(url: string, headers: Record<string, string> = {}) {
  const res = await fetch(url, { headers: { "user-agent": "todayinai-finder", ...headers }, signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res;
}

const tag = (xml: string, name: string) =>
  xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`))?.[1]?.replace(/<!\[CDATA\[|\]\]>/g, "").trim() ?? "";
const clean = (s: string) => s.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();

async function arxiv(): Promise<Item[]> {
  const url = `https://export.arxiv.org/api/query?search_query=${encodeURIComponent(ARXIV_QUERY)}&sortBy=submittedDate&sortOrder=descending&max_results=80`;
  const xml = await (await get(url)).text();
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => ({
    url: tag(e, "id"),
    title: clean(tag(e, "title")),
    source: "arXiv",
    date: tag(e, "published"),
    summary: clean(tag(e, "summary")).slice(0, 2000),
  }));
}

async function rss(): Promise<Item[]> {
  const out: Item[] = [];
  for (const [source, url] of RSS) {
    try {
      const xml = await (await get(url)).text();
      for (const [, e] of xml.matchAll(/<item>([\s\S]*?)<\/item>/g))
        out.push({ url: clean(tag(e, "link")), title: clean(tag(e, "title")), source, date: tag(e, "pubDate"), summary: clean(tag(e, "description")).slice(0, 400) });
    } catch (e) {
      console.warn(`rss ${source}: ${(e as Error).message}`);
    }
  }
  return out;
}

/** A commit's message plus the files it added, as raw links Claude can open; big commit pages don't render. */
async function repos(seen: Record<string, string>): Promise<Item[]> {
  const headers: Record<string, string> = { accept: "application/vnd.github+json" };
  if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const out: Item[] = [];
  for (const [repo, dir] of REPOS) {
    try {
      const url = `https://api.github.com/repos/${repo}/commits?since=${since.toISOString()}&per_page=30${dir ? `&path=${dir}` : ""}`;
      const commits = (await (await get(url, headers)).json()) as { sha: string; html_url: string; commit: { message: string; author: { date: string } } }[];
      for (const c of commits) {
        let files = "";
        if (!seen[urlKey(c.html_url)]) {
          const changed: { filename: string; status: string }[] = [];
          for (let page = 1; page <= 10; page++) {
            const detail = (await (await get(`https://api.github.com/repos/${repo}/commits/${c.sha}?per_page=300&page=${page}`, headers)).json()) as { files?: { filename: string; status: string }[] };
            changed.push(...(detail.files ?? []));
            if ((detail.files ?? []).length < 300) break;
          }
          const docs = changed.filter((f) => f.status === "added" && /\.(md|pdf)$/i.test(f.filename) && !/\/build\//.test(f.filename) && (!dir || f.filename.startsWith(dir)));
          files = [...docs.filter((f) => /\.md$/i.test(f.filename)), ...docs.filter((f) => /\.pdf$/i.test(f.filename))]
            .slice(0, 12)
            .map((f) => `https://raw.githubusercontent.com/${repo}/${c.sha}/${f.filename.split("/").map(encodeURIComponent).join("/")}`)
            .join("\n");
        }
        out.push({
          url: c.html_url,
          title: `${repo}: ${c.commit.message.split("\n")[0]}`,
          source: `GitHub ${repo}`,
          date: c.commit.author.date,
          summary: `${c.commit.message.slice(0, 400)}${files ? `\nAdded files:\n${files}` : ""}`,
        });
      }
    } catch (e) {
      console.warn(`github ${repo}: ${(e as Error).message}`);
    }
  }
  return out;
}

/**
 * Leads a Grok Bot files from X as issues titled "Lead: …" or "Urgent lead: …" in this repository, plus the lists of
 * what a Grok Bot's search of the web turned up, titled "Leads: …". Only issues opened by the repository's owner count,
 * since anyone can open one.
 */
async function botLeads(): Promise<{ issue: number; candidate: Candidate }[]> {
  const repo = process.env.GITHUB_REPOSITORY;
  if (!repo) return [];
  const headers: Record<string, string> = { accept: "application/vnd.github+json" };
  if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const issues = (await (await get(`https://api.github.com/repos/${repo}/issues?state=open&creator=${repo.split("/")[0]}&per_page=100`, headers)).json()) as {
    number: number;
    html_url: string;
    title: string;
    body: string | null;
    labels: { name: string }[];
    pull_request?: unknown;
  }[];
  return issues
    .filter((i) => !i.pull_request && /^((urgent )?lead|leads):/i.test(i.title) && !i.labels.some((l) => l.name === QUEUED))
    .map((i) => {
      const body = i.body ?? "";
      const links = body.match(/https?:\/\/[^\s)>\]]+/g) ?? [];
      const list = /^leads:/i.test(i.title);
      return {
        issue: i.number,
        candidate: {
          url: list ? i.html_url : (links.find((u) => !/(^|\.)(x|twitter)\.com\//.test(u)) ?? links[0] ?? i.html_url),
          title: list ? i.title : i.title.replace(/^(urgent )?lead:\s*/i, ""),
          note: body.slice(0, 300).replace(/\s+/g, " "),
          detail: body.slice(0, list ? 8000 : 2000),
          urgent: /^urgent/i.test(i.title),
          source: list ? "Web search via Grok Bot" : "X via Grok Bot",
          foundAt: now.toISOString(),
        },
      };
    });
}

const QUEUED = "queued";

/** Labels a lead issue as queued. Commenting on it or closing it would email its author, the owner, every time. */
async function markQueued(issue: number) {
  const repo = process.env.GITHUB_REPOSITORY!;
  const headers = { accept: "application/vnd.github+json", authorization: `Bearer ${process.env.GITHUB_TOKEN}`, "content-type": "application/json" };
  await fetch(`https://api.github.com/repos/${repo}/issues/${issue}/labels`, { method: "POST", headers, body: JSON.stringify({ labels: [QUEUED] }) });
}

async function hackerNews(): Promise<Item[]> {
  const res = (await (await get("https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=80")).json()) as {
    hits: { title: string; url?: string; objectID: string; created_at: string }[];
  };
  return res.hits.map((h) => ({ url: h.url ?? `https://news.ycombinator.com/item?id=${h.objectID}`, title: h.title, source: "Hacker News", date: h.created_at }));
}

async function search(): Promise<Item[]> {
  if (!KEY) return [];
  const start = (now.getUTCHours() * SEARCHES_PER_RUN) % SEARCHES.length;
  const queries = Array.from({ length: SEARCHES_PER_RUN }, (_, i) => SEARCHES[(start + i) % SEARCHES.length]);
  const out: Item[] = [];
  for (const query of queries) {
    try {
      const res = await fetch("https://api.deepseek.com/v1/tools/search", {
        method: "POST",
        headers: { authorization: `Bearer ${KEY}`, "content-type": "application/json" },
        body: JSON.stringify({ query, count: 10 }),
        signal: AbortSignal.timeout(30_000),
      });
      if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
      const { results } = (await res.json()) as { results: { url: string; title: string; summary: string; date: string | null; rerank_score: number }[] };
      for (const r of results)
        if (r.date || r.rerank_score >= 1.5) out.push({ url: r.url, title: r.title, source: `search: ${query}`, date: r.date ?? undefined, summary: r.summary.slice(0, 500) });
    } catch (e) {
      console.warn(`search "${query}": ${(e as Error).message}`);
    }
  }
  return out;
}

/** The Today page's bar, straight from AGENTS.md so the finder and Claude judge by the same words. */
function bar() {
  const agents = readFileSync("AGENTS.md", "utf8");
  return agents
    .split("\n")
    .filter((l) => /^- (A breakthrough is|`data\/daily\.json` feeds)/.test(l))
    .join("\n");
}

function onSite() {
  const entries = ["daily", "breakthroughs", "releases"].flatMap(
    (f) => JSON.parse(readFileSync(`data/${f}.json`, "utf8")) as { date: string; title: string; url?: string }[],
  );
  const cutoff = new Date(now.getTime() - 21 * 864e5).toISOString().slice(0, 10);
  return {
    urls: new Set(entries.flatMap((e) => (e.url ? [urlKey(e.url)] : []))),
    recent: entries.filter((e) => e.date >= cutoff).map((e) => `${e.date} ${e.title}${e.url ? ` (${e.url})` : ""}`),
  };
}

async function judge(items: Item[], recentEntries: string[], pending: Candidate[]) {
  const system = [
    "You screen news for Today in AI, a site that logs what AI itself achieved each day. Here is its bar:",
    bar(),
    "Keep only items that might clear this bar: a new result, discovery, or real-world first or record that someone outside the field would repeat to a friend.",
    "Drop model launches, products, funding, policy, opinion, tutorials, benchmarks, and anything already on the site or already pending. But keep a launch or product post that reports a new result found with it, such as a drug, material, proof or discovery; the result is what counts.",
    "When unsure, keep it; a careful editor checks every item you keep. Otherwise mark urgent only for something that could be a historic breakthrough.",
    'Reply with JSON: {"candidates":[{"url":"...","title":"short subject","note":"one line on what was shown and by whom","urgent":false}]}. Use an empty list when nothing qualifies.',
  ].join("\n\n");
  const user = [
    `Already on the site (last three weeks):\n${recentEntries.join("\n")}`,
    `Already pending:\n${pending.map((c) => `${c.title} (${c.url})`).join("\n") || "none"}`,
    `New items:\n${items.map((i, n) => `${n + 1}. [${i.source}] ${i.title}\n${i.url}${i.date ? `\n${i.date}` : ""}${i.summary ? `\n${i.summary}` : ""}`).join("\n\n")}`,
  ].join("\n\n");
  const res = await fetch("https://api.deepseek.com/chat/completions", {
    method: "POST",
    headers: { authorization: `Bearer ${KEY}`, "content-type": "application/json" },
    body: JSON.stringify({
      model: "deepseek-flash",
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      response_format: { type: "json_object" },
    }),
    signal: AbortSignal.timeout(180_000),
  });
  if (!res.ok) throw new Error(`deepseek ${res.status} ${await res.text()}`);
  const body = (await res.json()) as { choices: { message: { content: string } }[] };
  const parsed = JSON.parse(body.choices[0].message.content) as { candidates?: Omit<Candidate, "source" | "foundAt">[] };
  const byUrl = new Map(items.map((i) => [urlKey(i.url), i]));
  return (parsed.candidates ?? [])
    .filter((c) => c.url && byUrl.has(urlKey(c.url)))
    .map((c) => {
      const item = byUrl.get(urlKey(c.url))!;
      return { url: c.url, title: c.title, note: c.note, urgent: !!c.urgent, source: item.source, detail: item.summary, foundAt: now.toISOString() };
    });
}

async function main() {
  const status = readStatus();
  const bot = await botLeads().catch((e) => (console.warn(`bot leads: ${(e as Error).message}`), []));
  if (bot.some((b) => b.candidate.source === "Web search via Grok Bot")) status.searchBot = now.toISOString();
  if (bot.some((b) => b.candidate.source === "X via Grok Bot")) status.xBot = now.toISOString();
  const filedWithin = (at: string | undefined, days: number) => !!at && now.getTime() - Date.parse(at) < days * 864e5;
  const quiet = [
    !filedWithin(status.searchBot, SEARCH_BOT_DAYS) && "web search bot",
    !filedWithin(status.xBot, X_BOT_DAYS) && "X bot",
  ].filter(Boolean);
  const botSearches = !quiet.length;
  console.log(botSearches ? "Both Grok search bots are filing leads, so the feeds and DeepSeek are skipped." : `Quiet: ${quiet.join(", ")}. Searching the feeds and DeepSeek too.`);

  const seen = readSeen();
  const results = botSearches ? [] : await Promise.allSettled([arxiv(), rss(), repos(seen), hackerNews(), search()]);
  const items: Item[] = [];
  for (const r of results) {
    if (r.status === "fulfilled") items.push(...r.value);
    else console.warn(r.reason);
  }

  const site = onSite();
  const fresh = new Map<string, Item>();
  for (const i of items) {
    const key = urlKey(i.url);
    if (!i.url || !recent(i.date) || seen[key] || site.urls.has(key) || fresh.has(key)) continue;
    fresh.set(key, i);
  }
  console.log(`${items.length} items, ${fresh.size} new`);

  if (!KEY) {
    for (const i of fresh.values()) console.log(`- [${i.source}] ${i.title}\n  ${i.url}`);
    console.log("No DEEPSEEK_API_KEY: dry run, state unchanged.");
    return;
  }

  const pending = readCandidates();
  const list = [...fresh.values()];
  const found: Candidate[] = [];
  // A failed screening leaves its items unseen for the next hour and must not hold up the bots' own leads.
  for (let n = 0; n < list.length; n += 60) {
    const batch = list.slice(n, n + 60);
    try {
      found.push(...(await judge(batch, site.recent, pending)));
    } catch (e) {
      console.warn(`screening: ${(e as Error).message}`);
      for (const i of batch) fresh.delete(urlKey(i.url));
    }
  }

  const pendingKeys = new Set(pending.map((c) => urlKey(c.url)));
  const added: Candidate[] = [];
  // The owner's leads skip the site check: one often points at a paper already listed for a new result inside it.
  for (const [c, own] of [...bot.map((b) => [b.candidate, true] as const), ...found.map((c) => [c, false] as const)]) {
    const key = urlKey(c.url);
    if (pendingKeys.has(key) || (!own && site.urls.has(key))) continue;
    pendingKeys.add(key);
    added.push(c);
  }
  const candidates = [...pending, ...added];
  for (const key of fresh.keys()) seen[key] = now.toISOString();
  const cutoff = now.getTime() - SEEN_DAYS * 864e5;
  for (const [key, at] of Object.entries(seen)) if (Date.parse(at) < cutoff) delete seen[key];
  writeSeen(seen);
  writeCandidates(candidates);
  for (const b of bot) await markQueued(b.issue);
  for (const c of added) console.log(`+ ${c.urgent ? "[urgent] " : ""}${c.title}: ${c.note}\n  ${c.url}`);

  writeStatus(status);
  const runsToday = status.curateDay === etDay(now) ? (status.curateRuns ?? 0) : 0;
  const hoursSince = status.lastCurate ? (now.getTime() - Date.parse(status.lastCurate)) / 36e5 : Infinity;
  const urgent = candidates.some((c) => c.urgent);
  const due = candidates.length > 0 && (urgent || (runsToday < MAX_RUNS_PER_DAY && hoursSince >= MIN_GAP_HOURS));
  setOutput("curate", due ? "true" : "false");
  setOutput("pending", String(candidates.length));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
