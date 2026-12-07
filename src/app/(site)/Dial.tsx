import { needlePoints, zoneArcs } from "@/lib/gauge";

const CX = 60;
const CY = 58;
const R = 46;
const BAND = 14;
/** The site's accent, as `--accent` in today.module.css. */
const ACCENT = "#1d3461";

/**
 * The index's readings. 50 is AI's old pace; the extremes are about three times faster (90) and three times slower
 * (10), where `ZONES` in `src/lib/takeoff.ts` puts them too.
 */
export const READINGS = [
  {
    name: "AI winter",
    from: 0,
    to: 10,
    color: ACCENT,
    means: "AI is improving at a third of the pace it used to, or less.",
  },
  { name: "Slowing", from: 10, to: 50, color: ACCENT, means: "AI is improving more slowly than it used to." },
  { name: "Speeding up", from: 50, to: 90, color: ACCENT, means: "AI is improving faster than it used to." },
  {
    name: "Singularity",
    from: 90,
    to: 100,
    color: ACCENT,
    means: "AI is improving three or more times faster than it used to.",
  },
] as const;

export const readingFor = (score: number) => READINGS.find((r) => score < r.to) ?? READINGS[READINGS.length - 1];

/** A small dial in the style of CNN's Fear & Greed graphic: the readings, the current one filled, a needle and the score. */
export function Dial({ score }: { score: number }) {
  const reading = readingFor(score);
  return (
    <svg viewBox="0 0 120 76" aria-hidden="true">
      {zoneArcs(CX, CY, R, READINGS, 0.035).map(({ zone: z, d }) => (
        <path
          key={z.name}
          d={d}
          stroke={z.name === reading.name ? z.color : "#ebebe8"}
          strokeWidth={BAND}
          fill="none"
        />
      ))}
      <polygon points={needlePoints(CX, CY, R - 4, score / 100, 2.6)} fill="#111" />
      <circle cx={CX} cy={CY} r={14} fill="#faf9f6" stroke="#d9d9d5" />
      <text
        x={CX}
        y={CY + 0.5}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={13}
        fontWeight={650}
        fill="#111"
      >
        {Math.round(score)}
      </text>
    </svg>
  );
}
