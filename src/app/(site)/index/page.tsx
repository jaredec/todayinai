import type { Metadata } from "next";
import { loadSeries } from "@/lib/data";
import { arcPath, needlePoints, zoneArcs } from "@/lib/gauge";
import { formatDay, formatInterval, gaps, toDay, TRACK_INFO } from "@/lib/metrics";
import { loadTakeoff, paceFor, readIndex } from "@/lib/takeoff";
import s from "../day.module.css";

export const metadata: Metadata = { title: "Singularity Index · Today in AI" };

const ACCENT = "#1d3461";

const READINGS = [
  { name: "AI winter", from: 0, to: 10, color: ACCENT },
  { name: "Slowing", from: 10, to: 50, color: ACCENT },
  { name: "Speeding up", from: 50, to: 90, color: ACCENT },
  { name: "Singularity", from: 90, to: 100, color: ACCENT },
] as const;

const readingFor = (score: number) => READINGS.find((r) => score < r.to) ?? READINGS[READINGS.length - 1];

const CX = 210;
const CY = 204;
const R = 148;
const BAND = 40;
const HUB = 34;

function Dial({ score, readingName }: { score: number; readingName: string }) {
  const arcs = zoneArcs(CX, CY, R, READINGS, 0.032);

  return (
    <svg className={s.dialSvg} viewBox="0 0 420 244" aria-hidden="true">
      {arcs.map(({ zone: z, d, mid }, i) => {
        const half = Math.max(0.45, ((z.to - z.from) / 200) * Math.PI);
        const active = z.name === readingName;
        return (
          <g key={z.name}>
            <path d={d} stroke={active ? z.color : "#ebebe8"} strokeWidth={BAND} fill="none" />
            <path id={`si-zone-${i}`} d={arcPath(CX, CY, R + BAND / 2 + 13, mid + half, mid - half)} fill="none" />
            <text
              fontSize="12"
              fontWeight={active ? 600 : 400}
              fill={active ? "#161614" : "#8a8982"}
              letterSpacing="0.01em"
            >
              <textPath href={`#si-zone-${i}`} startOffset="50%" textAnchor="middle">
                {z.name}
              </textPath>
            </text>
          </g>
        );
      })}
      <polygon points={needlePoints(CX, CY, R - 10, score / 100, 5)} fill="#161614" />
      <circle cx={CX} cy={CY} r={HUB} fill="#fcfcfa" stroke="#d4d3cc" strokeWidth={1.5} />
      <text
        x={CX}
        y={CY + 1}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="25"
        fontWeight="600"
        fill="#161614"
      >
        {Math.round(score)}
      </text>
    </svg>
  );
}

const month = (iso: string) => formatDay(toDay(iso), { month: "short", year: "numeric" });

export default function Page() {
  const takeoff = loadTakeoff();
  const series = {
    breakthroughs: loadSeries("breakthroughs"),
    releases: loadSeries("releases"),
  };
  const { score, signals } = readIndex(takeoff, series);
  const reading = readingFor(score);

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
      <section className={s.indexHero}>
        <Dial score={score} readingName={reading.name} />
        <p className={s.indexReading}>
          <b>{reading.name}</b>
          <span>{paceFor(score)[0].toUpperCase() + paceFor(score).slice(1)}</span>
        </p>
      </section>

      <ul className={s.indicators}>
        {signals.map((sig) => {
          const r = readingFor(sig.score);
          const pct = Math.round(sig.score);
          return (
            <li key={sig.name} className={s.indicator}>
              <div className={s.indTop}>
                <span className={s.indName}>{sig.name}</span>
                <span className={s.indRight}>
                  <span className={s.indReading}>{r.name}</span>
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
