import type { Metadata } from "next";
import { loadDataset, loadSeries } from "@/lib/data";
import { arcPath, needlePoints, zoneArcs } from "@/lib/gauge";
import { countIn, formatInterval, gaps, TRACK_INFO, TRACKS, yearsWord } from "@/lib/metrics";
import { loadTakeoff, paceFor, readIndex } from "@/lib/takeoff";
import s from "../day.module.css";

export const metadata: Metadata = { title: "Singularity Index · Today in AI" };

const ACCENT = "#1d3461";

/**
 * The index's readings, styled as before: navy accent for the active zone, neutral gray for the rest.
 * 50 is AI's old pace; the extremes are about three times faster (90) and three times slower (10).
 */
const READINGS = [
  { name: "AI winter", from: 0, to: 10, color: ACCENT, means: "AI is improving at a third of the pace it used to, or less." },
  { name: "Slowing", from: 10, to: 50, color: ACCENT, means: "AI is improving more slowly than it used to." },
  { name: "Speeding up", from: 50, to: 90, color: ACCENT, means: "AI is improving faster than it used to." },
  { name: "Singularity", from: 90, to: 100, color: ACCENT, means: "AI is improving three or more times faster than it used to." },
] as const;

const readingFor = (score: number) => READINGS.find((r) => score < r.to) ?? READINGS[READINGS.length - 1];

const CX = 190;
const CY = 186;
const R = 132;
const BAND = 36;
const HUB = 30;

function Dial({ score, readingName }: { score: number; readingName: string }) {
  const arcs = zoneArcs(CX, CY, R, READINGS, 0.032);

  return (
    <svg className={s.dialSvg} viewBox="0 0 380 222" aria-hidden="true">
      {arcs.map(({ zone: z, d, mid }, i) => {
        const half = Math.max(0.45, ((z.to - z.from) / 200) * Math.PI);
        const active = z.name === readingName;
        return (
          <g key={z.name}>
            <path d={d} stroke={active ? z.color : "#ebebe8"} strokeWidth={BAND} fill="none" />
            <path id={`si-zone-${i}`} d={arcPath(CX, CY, R + BAND / 2 + 12, mid + half, mid - half)} fill="none" />
            <text
              fontSize="11.5"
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
      <polygon points={needlePoints(CX, CY, R - 10, score / 100, 4.5)} fill="#161614" />
      <circle cx={CX} cy={CY} r={HUB} fill="#fcfcfa" stroke="#d4d3cc" strokeWidth={1.5} />
      <text
        x={CX}
        y={CY + 1}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="22"
        fontWeight="600"
        fill="#161614"
      >
        {Math.round(score)}
      </text>
    </svg>
  );
}

export default function Page() {
  const { meta, tracks } = loadDataset();
  const takeoff = loadTakeoff();
  const series = {
    breakthroughs: loadSeries("breakthroughs"),
    releases: loadSeries("releases"),
  };
  const { score, signals } = readIndex(takeoff, series);
  const reading = readingFor(score);

  const b = series.breakthroughs;
  const bYears = TRACK_INFO.breakthroughs.baselineYears;
  const recentB = countIn(b, b.asOf - 364, b.asOf);
  const beforeB = countIn(b, b.asOf - (bYears + 1) * 365 + 1, b.asOf - 365);
  const rGaps = gaps(series.releases, TRACK_INFO.releases.baselineYears);
  const activeClaims = takeoff.claims.filter((c) => c.status === "claimed");

  return (
    <main className={s.page}>
      <div className={s.head}>
        <h1>Singularity Index</h1>
        <span className={s.count}>{Math.round(score)} / 100</span>
      </div>

      <section className={s.indexHero}>
        <Dial score={score} readingName={reading.name} />
        <p className={s.indexSummary}>
          <b>{reading.name}.</b> {reading.means} By the five measures below, it is moving {paceFor(score)}.
        </p>
      </section>

      <section className={s.indexSection}>
        <h2>Signals</h2>
        <ul className={s.signals}>
          {signals.map((sig) => (
            <li key={sig.name}>
              <p>
                <b>{sig.name}.</b> {sig.now}, against {sig.was}
                {sig.pace ? ` (${sig.pace})` : ""}.{" "}
                <span className={s.meta}>
                  <span className={s.sigScore}>{Math.round(sig.score)}/100</span>
                  <span className={s.sep} aria-hidden="true">
                    ·
                  </span>
                  {sig.url.startsWith("http") ? (
                    <a href={sig.url} target="_blank" rel="noopener noreferrer">
                      {sig.source}
                    </a>
                  ) : (
                    sig.source
                  )}
                </span>
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className={s.indexSection}>
        <h2>Drivers &amp; constraints</h2>
        <p className={s.forceLead}>
          <b>Speeding up.</b> {recentB} breakthroughs in the past year against {beforeB} in the {yearsWord(bYears)}{" "}
          years before
          {rGaps.recent && rGaps.before
            ? `; a frontier model every ${formatInterval(rGaps.recent)} against every ${formatInterval(rGaps.before)}`
            : ""}
          {takeoff.forces.up.map((f) => (
            <span key={f.text}>
              ; {f.text} (
              <a href={f.url} target="_blank" rel="noopener noreferrer">
                {f.source}
              </a>
              )
            </span>
          ))}
          .
        </p>
        <p className={s.forceLead}>
          <b>Holding back.</b>{" "}
          {takeoff.forces.down.map((f, i) => (
            <span key={f.text}>
              {i > 0 ? "; " : ""}
              {i === 0 ? f.text[0].toUpperCase() + f.text.slice(1) : f.text} (
              <a href={f.url} target="_blank" rel="noopener noreferrer">
                {f.source}
              </a>
              )
            </span>
          ))}
          .
        </p>
      </section>

      <section id="gaps" className={s.indexSection}>
        <h2>Pace of milestones</h2>
        <ul className={s.signals}>
          {TRACKS.map((t) => {
            const g = gaps(series[t], TRACK_INFO[t].baselineYears);
            return (
              <li key={t}>
                <p>
                  <b>{TRACK_INFO[t].label}.</b> One every {g.recent ? formatInterval(g.recent) : "—"} over the last
                  year, against one every {g.before ? formatInterval(g.before) : "—"} in the{" "}
                  {yearsWord(TRACK_INFO[t].baselineYears)} years before.
                  {g.latest !== null &&
                    (g.latest === 0
                      ? " The latest two came the same day."
                      : ` The latest came ${g.latest === 1 ? "1 day" : formatInterval(g.latest)} after the one before.`)}
                </p>
              </li>
            );
          })}
        </ul>
      </section>

      <p className={s.method}>
        <b>Method.</b> The index is the plain mean of five signals, each scored 50 at its historical baseline and moving
        25 points for every doubling or halving of pace (0–10 AI winter, 10–50 Slowing, 50–90 Speeding up, 90–100
        Singularity).
        {activeClaims.length > 0 &&
          ` Credible unverified claims on famous problems (${activeClaims.length} active) count as half a breakthrough until checked.`}
        {" "}Based on {tracks.breakthroughs.length} breakthroughs and {tracks.releases.length} frontier releases as of{" "}
        {meta.asOf}.
      </p>
    </main>
  );
}
