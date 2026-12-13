import { z } from "zod";
import raw from "../../data/index-live.json";
import { loadDataset, type Daily } from "./data";
import { formatDay, formatInterval, gaps, isoDay, makeSeries, toDay, TRACK_INFO } from "./metrics";
import { CLAIM_WEIGHT, scoreFor } from "./takeoff";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const indexLiveSchema = z.object({
  updated: isoDate,
  compute: z.object({
    source: z.string().min(1),
    url: z.url(),
    windowDays: z.number().int().positive(),
    history: z.array(
      z.object({
        date: isoDate,
        excessPct: z.number(),
        score: z.number().min(0).max(100),
      }),
    ),
  }),
  forecasters: z.object({
    source: z.string().min(1),
    url: z.url(),
    markets: z.array(
      z.object({
        slug: z.string().min(1),
        label: z.string().min(1),
        prob: z.number().min(0).max(1),
      }),
    ),
    history: z.array(
      z.object({
        date: isoDate,
        agiBefore2028: z.number().min(0).max(1),
        polyScore: z.number().min(0).max(100),
      }),
    ),
  }),
  sentiment: z.array(
    z.object({
      date: isoDate,
      score: z.number().min(0).max(100),
      summary: z.string().min(1),
      url: z.url(),
    }),
  ),
});

export type IndexLive = z.infer<typeof indexLiveSchema>;

export const loadIndexLive = (): IndexLive => indexLiveSchema.parse(raw);

export const clampScore = (v: number) => Math.max(0, Math.min(100, v));

/** Maps 21-trading-day relative return of AI compute basket vs S&P 500 to 0–100 (0% = 50, ±10% = 85 / 15). */
export const computeMomentumScore = (excessPct: number) => clampScore(50 + excessPct * 3.5);

export type IndexIndicator = {
  id: "sentiment" | "daily" | "compute" | "forecasters" | "structural";
  name: string;
  score: number | null;
  stat: string;
  sources: { label: string; url?: string }[];
};

export type IndexTimelinePoint = {
  date: string;
  label: string;
  score: number;
};

const YEAR = 365.25;
const month = (iso: string) => formatDay(toDay(iso), { month: "short", year: "numeric" });

/** Weighted daily rate from data/daily.json (proven = 1, claimed = 0.5). */
function dailyWeightsByDay(daily: Daily[]) {
  const byDay = new Map<number, number>();
  let minDay = Infinity;
  let maxDay = -Infinity;
  for (const e of daily) {
    const d = toDay(e.date);
    const w = e.status === "proven" ? 1 : 0.5;
    byDay.set(d, (byDay.get(d) ?? 0) + w);
    if (d < minDay) minDay = d;
    if (d > maxDay) maxDay = d;
  }
  return { byDay, minDay, maxDay };
}

/** Rolling 7-day exponentially weighted daily research pace vs prior 30-day baseline. */
function dailyPaceAt(
  byDay: Map<number, number>,
  minDay: number,
  day: number,
): { score: number; recentRate: number; baselineRate: number } | null {
  const priorEnd = day - 7;
  const priorStart = Math.max(minDay, priorEnd - 29);
  const priorSpan = priorEnd - priorStart + 1;
  if (priorSpan < 7) return null;

  let priorSum = 0;
  for (let d = priorStart; d <= priorEnd; d++) priorSum += byDay.get(d) ?? 0;
  const baselineRate = priorSum / priorSpan;
  if (baselineRate <= 0) return null;

  // Exponential decay over the last 7 days (half-life = 3.5 days) so today's entries move the dial smoothly.
  let recentW = 0;
  let recentSum = 0;
  for (let k = 0; k < 7; k++) {
    const w = 0.5 ** (k / 3.5);
    recentW += w;
    recentSum += (byDay.get(day - k) ?? 0) * w;
  }
  const recentRate = recentSum / recentW;
  return { score: scoreFor(recentRate / baselineRate), recentRate, baselineRate };
}

/** Latest point in a date-sorted array on or before `day` (optionally within `maxAgeDays`). */
function latestOnOrBefore<T extends { date: string }>(arr: T[], day: number, maxAgeDays?: number): T | null {
  let best: T | null = null;
  let bestDay = -Infinity;
  for (const item of arr) {
    const d = toDay(item.date);
    if (d <= day && d >= bestDay) {
      best = item;
      bestDay = d;
    }
  }
  if (!best) return null;
  if (maxAgeDays !== undefined && day - bestDay > maxAgeDays) return null;
  return best;
}

export function buildSingularityIndex() {
  const { meta, tracks, daily, takeoff } = loadDataset();
  const live = loadIndexLive();

  const claims = takeoff.claims
    .filter((c) => c.status === "claimed")
    .map((c) => ({ ...c, why: "", weight: CLAIM_WEIGHT }));
  const bAll = [...tracks.breakthroughs, ...claims];
  const rAll = tracks.releases;

  const { byDay: dailyMap, minDay: dailyMinDay, maxDay: dailyMaxDay } = dailyWeightsByDay(daily);

  // Use the newest day covered by meta.asOf, daily.json, or live index feeds.
  const latestCandidates = [toDay(meta.asOf), toDay(live.updated)];
  if (Number.isFinite(dailyMaxDay)) latestCandidates.push(dailyMaxDay);
  const asOfDay = Math.max(...latestCandidates);

  // Static structural components from METR and Epoch.
  const metrScore = scoreFor(takeoff.metr.baselineDays / takeoff.metr.doublingDays);
  const epochScore = scoreFor(takeoff.epoch.perYear / takeoff.epoch.baselinePerYear);

  // Metaculus #5121 speed.
  const { now: mcNow, before: mcBefore } = takeoff.metaculus;
  const away = (r: { read: string; median: string }) => (toDay(r.median) - toDay(r.read)) / YEAR;
  const elapsed = (toDay(mcNow.read) - toDay(mcBefore.read)) / YEAR;
  const metaculusScore = scoreFor((away(mcBefore) - away(mcNow)) / elapsed);

  const earliestForecaster = live.forecasters.history[0] ?? null;
  const earliestCompute = live.compute.history[0] ?? null;

  function evaluateAt(day: number) {
    const m = { ...meta, asOf: isoDay(day) };
    const bs = makeSeries(
      bAll.filter((e) => toDay(e.date) <= day),
      m,
    );
    const rs = makeSeries(
      rAll.filter((e) => toDay(e.date) <= day),
      m,
    );
    const bg = gaps(bs, TRACK_INFO.breakthroughs.baselineYears);
    const rg = gaps(rs, TRACK_INFO.releases.baselineYears);

    const structParts = [metrScore, epochScore];
    if (bg.recent && bg.before) structParts.push(scoreFor(bg.before / bg.recent));
    if (rg.recent && rg.before) structParts.push(scoreFor(rg.before / rg.recent));
    const structuralScore = structParts.reduce((a, b) => a + b, 0) / structParts.length;

    const dailyPace = dailyPaceAt(dailyMap, dailyMinDay, day);
    const computePt = latestOnOrBefore(live.compute.history, day) ?? earliestCompute;
    const forecasterPt = latestOnOrBefore(live.forecasters.history, day) ?? earliestForecaster;
    const forecastersScore = forecasterPt ? (forecasterPt.polyScore + metaculusScore) / 2 : metaculusScore;
    const sentimentPt = latestOnOrBefore(live.sentiment, day, 7);

    const activeScores = [structuralScore, forecastersScore];
    if (computePt) activeScores.push(computePt.score);
    if (dailyPace) activeScores.push(dailyPace.score);
    if (sentimentPt) activeScores.push(sentimentPt.score);

    const score = activeScores.reduce((a, b) => a + b, 0) / activeScores.length;
    return {
      score,
      activeCount: activeScores.length,
      structuralScore,
      bg,
      rg,
      dailyPace,
      computePt,
      forecasterPt,
      forecastersScore,
      sentimentPt,
    };
  }

  const today = evaluateAt(asOfDay);

  const indicators: IndexIndicator[] = [
    {
      id: "sentiment",
      name: "X consensus",
      score: today.sentimentPt ? today.sentimentPt.score : null,
      stat: today.sentimentPt
        ? `${today.sentimentPt.summary} (${formatDay(toDay(today.sentimentPt.date), { month: "short", day: "numeric" })})`
        : "Awaiting first daily Grok Bot sentiment reading",
      sources: [
        today.sentimentPt
          ? { label: "X via Grok Bot", url: today.sentimentPt.url }
          : { label: "X via Grok Bot" },
      ],
    },
    {
      id: "daily",
      name: "Daily research pace",
      score: today.dailyPace ? today.dailyPace.score : null,
      stat: today.dailyPace
        ? `${today.dailyPace.recentRate.toFixed(1)} weighted results/day this week · baseline ${today.dailyPace.baselineRate.toFixed(1)}/day`
        : "Collecting daily log baseline",
      sources: [{ label: "Today in AI", url: "/" }],
    },
    {
      id: "compute",
      name: "AI compute momentum",
      score: today.computePt ? today.computePt.score : null,
      stat: today.computePt
        ? `Chips & hyperscalers ${today.computePt.excessPct >= 0 ? "+" : ""}${today.computePt.excessPct.toFixed(1)}% vs S&P 500 (${live.compute.windowDays}d)`
        : "Waiting for market data",
      sources: [{ label: live.compute.source, url: live.compute.url }],
    },
    {
      id: "forecasters",
      name: "Forecasters",
      score: today.forecastersScore,
      stat: today.forecasterPt
        ? `${Math.round(today.forecasterPt.agiBefore2028 * 100)}% AGI before 2028 (Polymarket) · ${month(mcNow.median)} (Metaculus)`
        : `AGI ${month(mcNow.median)} · was ${month(mcBefore.median)}`,
      sources: [
        { label: "Polymarket", url: live.forecasters.url },
        { label: takeoff.metaculus.source, url: takeoff.metaculus.url },
      ],
    },
    {
      id: "structural",
      name: "Long-term trend",
      score: today.structuralScore,
      stat: [
        `METR ${takeoff.metr.doublingDays}d`,
        `Epoch +${takeoff.epoch.perYear}/yr`,
        today.bg.recent ? `Breakthroughs ${formatInterval(today.bg.recent)}` : null,
        today.rg.recent ? `Releases ${formatInterval(today.rg.recent)}` : null,
      ]
        .filter(Boolean)
        .join(" · "),
      sources: [
        { label: takeoff.metr.source, url: takeoff.metr.url },
        { label: takeoff.epoch.source, url: takeoff.epoch.url },
      ],
    },
  ];

  // Build 1-year timeline: every 3 days across the year, plus daily over the last 30 days so daily shifts show crisply.
  const startDay = asOfDay - 365;
  const days: number[] = [];
  for (let d = startDay; d < asOfDay - 30; d += 3) days.push(d);
  for (let d = asOfDay - 30; d <= asOfDay; d++) days.push(d);

  const timeline: IndexTimelinePoint[] = days.map((d) => ({
    date: isoDay(d),
    label: formatDay(d, { month: "short", day: "numeric", year: "numeric" }),
    score: Math.round(evaluateAt(d).score),
  }));

  return {
    score: today.score,
    activeCount: today.activeCount,
    asOf: isoDay(asOfDay),
    indicators,
    timeline,
  };
}
