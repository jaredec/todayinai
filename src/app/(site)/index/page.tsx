import type { Metadata } from "next";
import { loadDataset, loadSeries } from "@/lib/data";
import { arcPath, needlePoints, polar, zoneArcs } from "@/lib/gauge";
import { countIn, formatInterval, gaps, TRACK_INFO, TRACKS, yearsWord } from "@/lib/metrics";
import { loadTakeoff, paceFor, readIndex, ZONES } from "@/lib/takeoff";
import s from "../day.module.css";

export const metadata: Metadata = { title: "Singularity Index · Today in AI" };

const CX = 160;
const CY = 152;
const R = 104;
const BAND = 28;
const HUB = 23;

function Dial({ score, zoneName }: { score: number; zoneName: string }) {
  const inner = R - BAND / 2;
  const arcs = zoneArcs(CX, CY, R, ZONES, 0.025);
  const ticks = Array.from({ length: 41 }, (_, k) => {
    const a = Math.PI - (k / 40) * Math.PI;
    const [x1, y1] = polar(CX, CY, inner - 3, a);
    const [x2, y2] = polar(CX, CY, inner - (k % 10 ? 7 : 11), a);
    return (
      <line
        key={k}
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke="#c9c7be"
        strokeWidth={k % 10 ? 0.8 : 1.2}
      />
    );
  });

  return (
    <svg className={s.dialSvg} viewBox="0 0 320 180" aria-hidden="true">
      {arcs.map(({ zone: z, d, mid }, i) => {
        const half = Math.max(0.42, ((z.to - z.from) / 200) * Math.PI);
        const active = z.name === zoneName;
        return (
          <g key={z.name}>
            <path d={d} stroke={active ? z.color : "#e8e7e0"} strokeWidth={BAND} fill="none" />
            <path id={`si-zone-${i}`} d={arcPath(CX, CY, R + BAND / 2 + 10, mid + half, mid - half)} fill="none" />
            <text
              fontSize="10"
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
      {ticks}
      <polygon points={needlePoints(CX, CY, inner - 14, score / 100, 3.5)} fill="#161614" />
      <circle cx={CX} cy={CY} r={HUB} fill="#161614" />
      <text
        x={CX}
        y={CY + 0.5}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="16"
        fontWeight="600"
        fill="#fcfcfa"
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
  const { score, zone, signals } = readIndex(takeoff, series);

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
        <Dial score={score} zoneName={zone.name} />
        <p className={s.indexSummary}>
          <b>{zone.name}.</b> {zone.means} By the five measures below, AI is moving {paceFor(score)}.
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
        25 points for every doubling or halving of pace (0–10 AI winter, 10–45 Slow takeoff, 45–55 Steady, 55–90 Fast
        takeoff, 90–100 Singularity).
        {activeClaims.length > 0 &&
          ` Credible unverified claims on famous problems (${activeClaims.length} active) count as half a breakthrough until checked.`}
        {" "}Based on {tracks.breakthroughs.length} breakthroughs and {tracks.releases.length} frontier releases as of{" "}
        {meta.asOf}.
      </p>
    </main>
  );
}
