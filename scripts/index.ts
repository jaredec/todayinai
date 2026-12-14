/**
 * Refreshes data/index-live.json from live daily sources:
 * 1. Polymarket Gamma API: live AGI-before-2028 market odds (OpenAI & Anthropic).
 * 2. GitHub Issues: ingests daily owner-filed "Sentiment: YYYY-MM-DD" issues (from Grok Bot) and labels them `queued` without commenting or closing.
 *
 * Resilient by design: if any single upstream fails, keeps its prior data and warns instead of breaking CI.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { buildSingularityIndex, clampScore, indexLiveSchema, type IndexLive } from "../src/lib/index-live";

const PATH = "data/index-live.json";
const POLYMARKET_MARKETS = [
  { slug: "openai-announces-it-has-achieved-agi-before-2028", label: "OpenAI AGI <2028" },
  { slug: "anthropic-announces-it-has-achieved-agi-before-2028", label: "Anthropic AGI <2028" },
] as const;

const etToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date());

function loadExisting(): IndexLive {
  if (existsSync(PATH)) {
    const raw = JSON.parse(readFileSync(PATH, "utf8")) as Record<string, unknown>;
    return indexLiveSchema.parse({
      updated: raw.updated ?? etToday(),
      forecasters: raw.forecasters,
      sentiment: raw.sentiment ?? [],
      historicalSentiment: raw.historicalSentiment ?? [],
      history: raw.history ?? [],
    });
  }
  return {
    updated: etToday(),
    forecasters: {
      source: "Polymarket · Metaculus",
      url: `https://polymarket.com/event/${POLYMARKET_MARKETS[0].slug}`,
      markets: [],
      history: [],
    },
    sentiment: [],
    historicalSentiment: [],
    history: [],
  };
}

async function refreshForecasters(existing: IndexLive["forecasters"], today: string): Promise<IndexLive["forecasters"]> {
  try {
    const markets: IndexLive["forecasters"]["markets"] = [];
    for (const m of POLYMARKET_MARKETS) {
      const res = await fetch(`https://gamma-api.polymarket.com/events?slug=${encodeURIComponent(m.slug)}`, {
        headers: { "user-agent": "todayinai-index/1.0" },
        signal: AbortSignal.timeout(20_000),
      });
      if (!res.ok) throw new Error(`Polymarket ${m.slug}: HTTP ${res.status}`);
      const events = (await res.json()) as { markets?: { outcomePrices?: string }[] }[];
      const pricesRaw = events[0]?.markets?.[0]?.outcomePrices;
      if (!pricesRaw) throw new Error(`Polymarket ${m.slug}: missing outcomePrices`);
      const prices = JSON.parse(pricesRaw) as string[];
      const yes = Number(prices[0]);
      if (!Number.isFinite(yes) || yes < 0 || yes > 1) throw new Error(`Polymarket ${m.slug}: invalid yes price ${prices[0]}`);
      markets.push({ slug: m.slug, label: m.label, prob: Number(yes.toFixed(4)) });
    }

    const agiBefore2028 = Number((1 - markets.reduce((acc, m) => acc * (1 - m.prob), 1)).toFixed(4));
    const polyScore = Number(clampScore(agiBefore2028 * 100).toFixed(1));

    const byDate = new Map(existing.history.map((h) => [h.date, h]));
    byDate.set(today, { date: today, agiBefore2028, polyScore });
    const history = [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));

    console.log(`forecasters: ${markets.map((m) => `${m.label}=${(m.prob * 100).toFixed(1)}%`).join(", ")} -> any=${(agiBefore2028 * 100).toFixed(1)}% (score ${polyScore})`);
    return { ...existing, markets, history };
  } catch (err) {
    console.warn(`forecasters skipped: ${(err as Error).message}`);
    return existing;
  }
}

type ParsedSentiment = { date: string; score: number; summary: string; url: string };

function parseSentimentIssue(issue: { title: string; body: string | null; html_url: string; created_at: string }): ParsedSentiment | null {
  const body = issue.body ?? "";
  const titleDate = issue.title.match(/\b(\d{4}-\d{2}-\d{2})\b/)?.[1];
  const createdEt = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date(issue.created_at));
  const date = titleDate ?? createdEt;

  const scoreMatch =
    body.match(/(?:\*\*)?score(?:\*\*)?\s*[:=]\s*(\d{1,3}(?:\.\d+)?)/i) ??
    body.match(/"score"\s*:\s*(\d{1,3}(?:\.\d+)?)/i) ??
    body.match(/\b(\d{1,3})\s*\/\s*100\b/);
  if (!scoreMatch) return null;
  const score = Number(clampScore(Number(scoreMatch[1])).toFixed(1));

  const summaryMatch =
    body.match(/(?:\*\*)?summary(?:\*\*)?\s*[:=]\s*(.+)/i) ??
    body.match(/"summary"\s*:\s*"([^"]+)"/i);
  const rawSummary =
    summaryMatch?.[1]?.trim() ??
    body
      .split(/\r?\n/)
      .map((l) => l.replace(/^[-*#>\s]+/, "").trim())
      .find((l) => l.length > 15 && !/^score\b/i.test(l) && !/^https?:\/\//.test(l)) ??
    "Daily X consensus reading";
  const summary = rawSummary.replace(/\s+/g, " ").replace(/\.$/, "").slice(0, 140);

  const links = body.match(/https?:\/\/[^\s)>\]]+/g) ?? [];
  const xLink = links.find((u) => /^https?:\/\/(www\.)?(x|twitter)\.com\//.test(u));
  const url = xLink ?? links[0] ?? issue.html_url;

  return { date, score, summary, url };
}

async function refreshSentiment(existing: IndexLive["sentiment"]): Promise<IndexLive["sentiment"]> {
  const repo = process.env.GITHUB_REPOSITORY ?? "jaredec/todayinai";
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    console.log("sentiment: skipped GitHub issue check (no GITHUB_TOKEN)");
    return existing;
  }

  try {
    const owner = repo.split("/")[0];
    const headers: Record<string, string> = {
      accept: "application/vnd.github+json",
      authorization: `Bearer ${token}`,
      "user-agent": "todayinai-index/1.0",
    };
    const res = await fetch(`https://api.github.com/repos/${repo}/issues?state=open&creator=${owner}&per_page=100`, {
      headers,
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) throw new Error(`GitHub issues: HTTP ${res.status}`);
    const issues = (await res.json()) as {
      number: number;
      title: string;
      body: string | null;
      html_url: string;
      created_at: string;
      labels: { name: string }[];
      pull_request?: unknown;
    }[];

    const byDate = new Map(existing.map((s) => [s.date, s]));
    let ingested = 0;

    for (const issue of [...issues].reverse()) {
      if (issue.pull_request) continue;
      if (!/^sentiment:/i.test(issue.title)) continue;

      const parsed = parseSentimentIssue(issue);
      if (!parsed) {
        console.warn(`sentiment: could not parse score from issue #${issue.number} (${issue.title})`);
        continue;
      }

      const prev = byDate.get(parsed.date);
      const changed = !prev || prev.score !== parsed.score || prev.summary !== parsed.summary || prev.url !== parsed.url;
      if (changed) {
        byDate.set(parsed.date, parsed);
        ingested++;
        console.log(`sentiment: synced #${issue.number} -> ${parsed.date} (${parsed.score})`);
      }

      if (!issue.labels.some((l) => l.name === "queued")) {
        await fetch(`https://api.github.com/repos/${repo}/issues/${issue.number}/labels`, {
          method: "POST",
          headers: { ...headers, "content-type": "application/json" },
          body: JSON.stringify({ labels: ["queued"] }),
        });
      }
    }

    const sorted = [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
    if (!ingested) console.log(`sentiment: no new Sentiment: issues (${sorted.length} stored)`);
    return sorted;
  } catch (err) {
    console.warn(`sentiment skipped: ${(err as Error).message}`);
    return existing;
  }
}

async function main() {
  const today = etToday();
  const existing = loadExisting();
  const [forecasters, sentiment] = await Promise.all([
    refreshForecasters(existing.forecasters, today),
    refreshSentiment(existing.sentiment),
  ]);

  const draft: IndexLive = indexLiveSchema.parse({
    updated: today,
    forecasters,
    sentiment,
    historicalSentiment: existing.historicalSentiment,
    history: existing.history,
  });

  // Snapshot today's live composite score so past days remain permanent on the Timeline.
  const computed = buildSingularityIndex(draft);
  const byDate = new Map(existing.history.map((h) => [h.date, h]));
  byDate.set(today, { date: today, score: Math.round(computed.score) });
  const history = [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));

  const next: IndexLive = indexLiveSchema.parse({ ...draft, history });

  writeFileSync(PATH, `${JSON.stringify(next, null, 2)}\n`);
  console.log(`wrote ${PATH} (updated ${today}, composite ${Math.round(computed.score)})`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
