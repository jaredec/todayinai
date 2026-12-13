import type { Metadata } from "next";
import { loadDataset, loadSeries } from "@/lib/data";
import { formatDay, formatInterval, gaps, isoDay, makeSeries, toDay, TRACK_INFO } from "@/lib/metrics";
import { CLAIM_WEIGHT, loadTakeoff, paceFor, readIndex, scoreFor, type Signal } from "@/lib/takeoff";
import { IndexView, type TimelinePoint } from "./IndexView";
import s from "../day.module.css";

export const metadata: Metadata = { title: "Singularity Index · Today in AI" };

const READING_NAMES = [
  { name: "AI winter", to: 10 },
  { name: "Slowing", to: 50 },
  { name: "Speeding up", to: 90 },
  { name: "Singularity", to: 100 },
] as const;

const readingName = (score: number) => (READING_NAMES.find((r) => score < r.to) ?? READING_NAMES[3]).name;
const month = (iso: string) => formatDay(toDay(iso), { month: "short", year: "numeric" });

function buildTimeline(signals: Signal[]): TimelinePoint[] {
  const { meta, tracks, takeoff } = loadDataset();
  const staticSignals = signals.filter((sig) => sig.name !== "Breakthroughs" && sig.name !== "Frontier releases");
  const staticSum = staticSignals.reduce((sum, sig) => sum + sig.score, 0);
  const totalCount = staticSignals.length + 2;

  const claims = takeoff.claims
    .filter((c) => c.status === "claimed")
    .map((c) => ({ ...c, why: "", weight: CLAIM_WEIGHT }));
  const bAll = [...tracks.breakthroughs, ...claims];
  const rAll = tracks.releases;

  const end = toDay(meta.asOf);
  const start = end - 365;
  const days: number[] = [];
  for (let d = start; d < end; d += 5) days.push(d);
  days.push(end);

  const out: TimelinePoint[] = [];
  for (const d of days) {
    const m = { ...meta, asOf: isoDay(d) };
    const bs = makeSeries(
      bAll.filter((e) => toDay(e.date) <= d),
      m,
    );
    const rs = makeSeries(
      rAll.filter((e) => toDay(e.date) <= d),
      m,
    );
    const bg = gaps(bs, TRACK_INFO.breakthroughs.baselineYears);
    const rg = gaps(rs, TRACK_INFO.releases.baselineYears);
    if (!bg.recent || !bg.before || !rg.recent || !rg.before) continue;
    const bScore = scoreFor(bg.before / bg.recent);
    const rScore = scoreFor(rg.before / rg.recent);
    out.push({
      date: isoDay(d),
      label: formatDay(d, { month: "short", day: "numeric", year: "numeric" }),
      score: Math.round((staticSum + bScore + rScore) / totalCount),
    });
  }
  return out;
}

export default function Page() {
  const takeoff = loadTakeoff();
  const series = {
    breakthroughs: loadSeries("breakthroughs"),
    releases: loadSeries("releases"),
  };
  const { score, signals } = readIndex(takeoff, series);
  const points = buildTimeline(signals);

  const bGaps = gaps(series.breakthroughs, TRACK_INFO.breakthroughs.baselineYears);
  const rGaps = gaps(series.releases, TRACK_INFO.releases.baselineYears);

  const shortStat: Record<string, string> = {
    "Task length": `Doubles every ${takeoff.metr.doublingDays}d · was ${takeoff.metr.baselineDays}d`,
    Capabilities: `+${takeoff.epoch.perYear} ECI pts/yr · was ${takeoff.epoch.baselinePerYear}`,
    Breakthroughs:
      bGaps.recent && bGaps.before ? `Every ${formatInterval(bGaps.recent)} · was ${formatInterval(bGaps.before)}` : "",
    "Frontier releases":
      rGaps.recent && rGaps.before ? `Every ${formatInterval(rGaps.recent)} · was ${formatInterval(rGaps.before)}` : "",
    Forecasters: `AGI ${month(takeoff.metaculus.now.median)} · was ${month(takeoff.metaculus.before.median)}`,
  };

  return (
    <main className={s.page}>
      <IndexView score={score} pace={paceFor(score)} points={points} />

      <ul className={s.indicators}>
        {signals.map((sig) => {
          const pct = Math.round(sig.score);
          return (
            <li key={sig.name} className={s.indicator}>
              <div className={s.indTop}>
                <span className={s.indName}>{sig.name}</span>
                <span className={s.indRight}>
                  <span className={s.indReading}>{readingName(sig.score)}</span>
                  <span className={s.indScore}>{pct}</span>
                </span>
              </div>
              <div className={s.indBar} aria-hidden="true">
                <span className={s.indMid} />
                <span className={s.indFill} style={{ width: `${pct}%` }} />
              </div>
              <div className={s.indSub}>
                <span>{shortStat[sig.name] || sig.now}</span>
                {sig.url.startsWith("http") ? (
                  <a href={sig.url} target="_blank" rel="noopener noreferrer">
                    {sig.source}
                  </a>
                ) : (
                  <span>{sig.source}</span>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <p className={s.indexFoot}>Mean of 5 signals · 50 = historical baseline, +25 per 2× speedup.</p>
    </main>
  );
}
