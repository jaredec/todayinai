import { z } from "zod";
import raw from "../../data/index-live.json";
import { loadDataset, type Daily } from "./data";
import { formatDay, formatInterval, gaps, isoDay, makeSeries, toDay, TRACK_INFO } from "./metrics";
import { CLAIM_WEIGHT, scoreFor } from "./takeoff";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const indexLiveSchema = z.object({
  updated: isoDate,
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
  /** Key 2026 public/X sentiment milestones used only for pre-live Timeline history (never shown as today's live reading). */
  historicalSentiment: z
    .array(
      z.object({
        date: isoDate,
        score: z.number().min(0).max(100),
        note: z.string().min(1),
      }),
    )
    .default([]),
  /** Official daily composite readings recorded from Dec 13, 2026 onward so past days are never retroactively rewritten. */
  history: z
    .array(
      z.object({
        date: isoDate,
        score: z.number().min(0).max(100),
      }),
    )
    .default([]),
});

export type IndexLive = z.infer<typeof indexLiveSchema>;

export const loadIndexLive = (): IndexLive => indexLiveSchema.parse(raw);

export const clampScore = (v: number) => Math.max(0, Math.min(100, v));

export type IndexSeriesPoint = {
  date: string;
  label: string;
  score: number;
  detail?: string;
};

export type IndexIndicator = {
  id: "sentiment" | "daily" | "forecasters" | "structural";
  name: string;
  description: string;
  score: number | null;
  stat: string;
  sources: { label: string; url?: string }[];
  series: IndexSeriesPoint[];
};

export type IndexComparison = {
  label: string;
  dateLabel: string;
  score: number;
};

export type IndexTimelinePoint = {
  date: string;
  label: string;
  score: number;
};

const YEAR = 365.25;
const month = (iso: string) => formatDay(toDay(iso), { month: "short", year: "numeric" });

/** Cap each day's weighted contribution (matching the site's 10-entry/day cap) so single-day floods don't distort the baseline. */
const DAILY_PACE_CAP = 10;

/** Weighted daily rate from data/daily.json (proven = 1, claimed = 0.5, capped per day). */
function dailyWeightsByDay(daily: Daily[]) {
  const byDay = new Map<number, number>();
  let minDay = Infinity;
  let maxDay = -Infinity;
  for (const e of daily) {
    const d = toDay(e.date);
    const w = e.status === "proven" ? 1 : 0.5;
    byDay.set(d, Math.min(DAILY_PACE_CAP, (byDay.get(d) ?? 0) + w));
    if (d < minDay) minDay = d;
    if (d > maxDay) maxDay = d;
  }
  return { byDay, minDay, maxDay };
}

/** Pre-surge baseline end date used until 60+ days of daily log history exist. */
const BASELINE_ANCHOR_END = toDay("2026-12-06");
const ROLLING_BASELINE_DAYS = 60;

/**
 * Rolling 7-day flat average of daily research pace vs baseline (requires ≥14 prior days).
 * Uses the pre-surge Nov 17–Dec 6 baseline until 60+ days of history exist so Dec 12's pre-tightening
 * burst doesn't artificially drag steady output into "Slowing", then transitions to a 60-day rolling baseline.
 */
function dailyPaceAt(
  byDay: Map<number, number>,
  minDay: number,
  day: number,
): { score: number; recentRate: number; baselineRate: number } | null {
  const useRolling = day - 7 - minDay + 1 >= ROLLING_BASELINE_DAYS;
  const priorEnd = useRolling ? day - 7 : Math.min(day - 7, BASELINE_ANCHOR_END);
  const priorStart = useRolling ? Math.max(minDay, priorEnd - (ROLLING_BASELINE_DAYS - 1)) : minDay;
  const priorSpan = priorEnd - priorStart + 1;
  if (priorSpan < 14) return null;

  let priorSum = 0;
  for (let d = priorStart; d <= priorEnd; d++) priorSum += byDay.get(d) ?? 0;
  const baselineRate = priorSum / priorSpan;
  if (baselineRate <= 0) return null;

  let recentSum = 0;
  for (let k = 0; k < 7; k++) {
    recentSum += byDay.get(day - k) ?? 0;
  }
  const recentRate = recentSum / 7;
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

export function buildSingularityIndex(liveOverride?: IndexLive) {
  const { meta, tracks, daily, takeoff } = loadDataset();
  const live = liveOverride ?? loadIndexLive();

  const claims = takeoff.claims
    .filter((c) => c.status === "claimed")
    .map((c) => ({ ...c, why: "", weight: CLAIM_WEIGHT }));
  const bAll = [...tracks.breakthroughs, ...claims];
  const rAll = tracks.releases;

  const { byDay: dailyMap, minDay: dailyMinDay, maxDay: dailyMaxDay } = dailyWeightsByDay(daily);

  const latestCandidates = [toDay(meta.asOf), toDay(live.updated)];
  if (Number.isFinite(dailyMaxDay)) latestCandidates.push(dailyMaxDay);
  const asOfDay = Math.max(...latestCandidates);
  // Wait 2 days before treating a day as complete, since entries can be added up to 2 days after their date.
  const lastFullDailyDay = asOfDay - 2;

  const metrScore = scoreFor(takeoff.metr.baselineDays / takeoff.metr.doublingDays);
  const epochScore = scoreFor(takeoff.epoch.perYear / takeoff.epoch.baselinePerYear);

  const { now: mcNow, before: mcBefore } = takeoff.metaculus;
  const away = (r: { read: string; median: string }) => (toDay(r.median) - toDay(r.read)) / YEAR;
  const elapsed = (toDay(mcNow.read) - toDay(mcBefore.read)) / YEAR;
  const metaculusScore = scoreFor((away(mcBefore) - away(mcNow)) / elapsed);

  const earliestForecaster = live.forecasters.history[0] ?? null;

  function structuralAt(day: number) {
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
    return { structuralScore, bg, rg };
  }

  function evaluateLiveAt(day: number) {
    const { structuralScore, bg, rg } = structuralAt(day);
    const dailyPace = dailyPaceAt(dailyMap, dailyMinDay, Math.min(day, lastFullDailyDay));
    const forecasterPt = latestOnOrBefore(live.forecasters.history, day) ?? earliestForecaster;
    const forecastersScore = forecasterPt ? (forecasterPt.polyScore + metaculusScore) / 2 : metaculusScore;
    const sentimentPt = latestOnOrBefore(live.sentiment, day, 7);

    const activeScores = [structuralScore, forecastersScore];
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
      forecasterPt,
      forecastersScore,
      sentimentPt,
    };
  }

  const today = evaluateLiveAt(asOfDay);

  // Build 1-year timeline and per-indicator series:
  // - From the first recorded live snapshot (Dec 13, 2026) onward, use the exact recorded daily 4-signal composite scores.
  // - Before recorded daily history began, combine the empirical structural trend, historical Polymarket + Metaculus
  //   forecaster odds, and smoothly interpolated 2026 sentiment milestones.
  const recordedByDate = new Map(live.history.map((h) => [h.date, h.score]));
  recordedByDate.set(isoDay(asOfDay), Math.round(today.score));
  const firstRecordedDay = Math.min(...[...recordedByDate.keys()].map(toDay));
  const firstLiveSentimentDay = live.sentiment.length
    ? Math.min(...live.sentiment.map((s) => toDay(s.date)))
    : Infinity;

  const sentimentKnots = [
    ...live.historicalSentiment.map((a) => ({ day: toDay(a.date), score: a.score })),
    ...live.sentiment.slice(0, 1).map((s) => ({ day: toDay(s.date), score: s.score })),
  ].sort((a, b) => a.day - b.day);

  function historicalSentimentAt(day: number): number | null {
    if (!sentimentKnots.length) return null;
    if (day <= sentimentKnots[0].day) return sentimentKnots[0].score;
    for (let i = 0; i < sentimentKnots.length - 1; i++) {
      const a = sentimentKnots[i];
      const b = sentimentKnots[i + 1];
      if (day >= a.day && day <= b.day) {
        if (b.day === a.day) return b.score;
        const t = (day - a.day) / (b.day - a.day);
        const eased = 0.5 - 0.5 * Math.cos(Math.PI * t);
        return a.score + (b.score - a.score) * eased;
      }
    }
    return sentimentKnots[sentimentKnots.length - 1].score;
  }

  function compositeScoreAt(d: number): number {
    const iso = isoDay(d);
    const recorded = recordedByDate.get(iso);
    if (recorded !== undefined) return Math.round(recorded);
    if (d >= firstRecordedDay) return Math.round(evaluateLiveAt(d).score);
    const parts = [structuralAt(d).structuralScore];
    const fcPt = latestOnOrBefore(live.forecasters.history, d) ?? earliestForecaster;
    if (fcPt) parts.push((fcPt.polyScore + metaculusScore) / 2);
    const histSent = historicalSentimentAt(d);
    if (histSent !== null) parts.push(histSent);
    return Math.round(parts.reduce((a, b) => a + b, 0) / parts.length);
  }

  const startDay = asOfDay - 365;
  const days: number[] = [];
  for (let d = startDay; d < asOfDay - 30; d += 3) days.push(d);
  for (let d = asOfDay - 30; d <= asOfDay; d++) days.push(d);

  const timeline: IndexTimelinePoint[] = days.map((d) => ({
    date: isoDay(d),
    label: formatDay(d, { month: "short", day: "numeric", year: "numeric" }),
    score: compositeScoreAt(d),
  }));

  const comparisons: IndexComparison[] = [
    { label: "Previous day", day: asOfDay - 1 },
    { label: "1 week ago", day: asOfDay - 7 },
    { label: "1 month ago", day: asOfDay - 30 },
    { label: "1 year ago", day: asOfDay - 365 },
  ].map(({ label, day }) => ({
    label,
    dateLabel: formatDay(day, { month: "short", day: "numeric", year: day <= asOfDay - 180 ? "numeric" : undefined }),
    score: compositeScoreAt(day),
  }));

  // Per-indicator series for CNN-style mini line charts
  const sentimentSeries: IndexSeriesPoint[] = [];
  for (const d of days) {
    const livePt = d >= firstLiveSentimentDay ? latestOnOrBefore(live.sentiment, d, 7) : null;
    const score = livePt ? livePt.score : historicalSentimentAt(d);
    if (score === null) continue;
    sentimentSeries.push({
      date: isoDay(d),
      label: formatDay(d, { month: "short", day: "numeric", year: "numeric" }),
      score: Math.round(score),
    });
  }

  const dailySeries: IndexSeriesPoint[] = [];
  if (Number.isFinite(dailyMinDay) && today.dailyPace) {
    const fallbackBase = today.dailyPace.baselineRate;
    const dailyStart = Math.max(startDay, dailyMinDay + 6);
    for (let d = dailyStart; d <= lastFullDailyDay; d++) {
      const pace = dailyPaceAt(dailyMap, dailyMinDay, d);
      if (pace) {
        dailySeries.push({
          date: isoDay(d),
          label: formatDay(d, { month: "short", day: "numeric", year: "numeric" }),
          score: Math.round(pace.score),
          detail: `${pace.recentRate.toFixed(1)} results/day`,
        });
      } else {
        let valSum = 0;
        for (let k = 0; k < 7; k++) {
          valSum += dailyMap.get(d - k) ?? 0;
        }
        const rate = valSum / 7;
        dailySeries.push({
          date: isoDay(d),
          label: formatDay(d, { month: "short", day: "numeric", year: "numeric" }),
          score: Math.round(scoreFor(rate / fallbackBase)),
          detail: `${rate.toFixed(1)} results/day`,
        });
      }
    }
  }

  const forecastersSeries: IndexSeriesPoint[] = days.map((d) => {
    const fcPt = latestOnOrBefore(live.forecasters.history, d) ?? earliestForecaster;
    const sc = fcPt ? (fcPt.polyScore + metaculusScore) / 2 : metaculusScore;
    return {
      date: isoDay(d),
      label: formatDay(d, { month: "short", day: "numeric", year: "numeric" }),
      score: Math.round(sc),
      detail: fcPt ? `${Math.round(fcPt.agiBefore2028 * 100)}% AGI <2028` : undefined,
    };
  });

  const structuralSeries: IndexSeriesPoint[] = days.map((d) => {
    const st = structuralAt(d);
    const parts = [
      st.bg.recent ? `Breakthroughs ${formatInterval(st.bg.recent)}` : null,
      st.rg.recent ? `Releases ${formatInterval(st.rg.recent)}` : null,
    ].filter(Boolean);
    return {
      date: isoDay(d),
      label: formatDay(d, { month: "short", day: "numeric", year: "numeric" }),
      score: Math.round(st.structuralScore),
      detail: parts.length ? parts.join(" · ") : undefined,
    };
  });

  const indicators: IndexIndicator[] = [
    {
      id: "sentiment",
      name: "X consensus",
      description:
        "Tracks daily sentiment among AI researchers and builders on X. They often pick up on real shifts before papers or benchmarks catch up, though short-term hype can swing fast.",
      score: today.sentimentPt ? today.sentimentPt.score : null,
      stat: today.sentimentPt
        ? `${today.sentimentPt.summary} (${formatDay(toDay(today.sentimentPt.date), { month: "short", day: "numeric" })})`
        : "Awaiting first daily Grok Bot sentiment reading",
      sources: [
        today.sentimentPt
          ? { label: "X via Grok Bot", url: today.sentimentPt.url }
          : { label: "X via Grok Bot" },
      ],
      series: sentimentSeries,
    },
    {
      id: "daily",
      name: "Daily research pace",
      description:
        "Compares a flat 7-day average of discoveries, proofs, and records in Today in AI (ending two days back so late entries settle) against the pre-surge baseline. Proven results count twice as much as unverified claims, capped at 10 per day.",
      score: today.dailyPace ? today.dailyPace.score : null,
      stat: today.dailyPace
        ? `${today.dailyPace.recentRate.toFixed(1)} weighted results/day this week · baseline ${today.dailyPace.baselineRate.toFixed(1)}/day`
        : "Collecting daily log baseline",
      sources: [{ label: "Today in AI", url: "/" }],
      series: dailySeries,
    },
    {
      id: "forecasters",
      name: "Forecasters",
      description:
        "Blends real-money Polymarket odds of AGI before 2028 with Metaculus's median AGI date. Markets react within minutes to major news, while Metaculus anchors slower long-range consensus.",
      score: today.forecastersScore,
      stat: today.forecasterPt
        ? `${Math.round(today.forecasterPt.agiBefore2028 * 100)}% AGI before 2028 (Polymarket) · ${month(mcNow.median)} (Metaculus)`
        : `AGI ${month(mcNow.median)} · was ${month(mcBefore.median)}`,
      sources: [
        { label: "Polymarket", url: live.forecasters.url },
        { label: takeoff.metaculus.source, url: takeoff.metaculus.url },
      ],
      series: forecastersSeries,
    },
    {
      id: "structural",
      name: "Long-term trend",
      description:
        "Combines METR's autonomous task horizon, Epoch's capability index, and the pace of breakthroughs and frontier releases. It smooths out week-to-week noise, though major lab gains can stay internal for months.",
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
      series: structuralSeries,
    },
  ];

  return {
    score: today.score,
    activeCount: today.activeCount,
    asOf: isoDay(asOfDay),
    comparisons,
    indicators,
    timeline,
    forces: takeoff.forces,
  };
}
