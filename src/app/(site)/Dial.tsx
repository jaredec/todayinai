import { needlePoints, zoneArcs } from "@/lib/gauge";

const CX = 60;
const CY = 58;
const R = 46;
const BAND = 14;

/** The index's two readings: below 50 AI is improving more slowly than its old pace, above it faster. */
export const HALVES = [
  { name: "Slowing", from: 0, to: 50, color: "#222", means: "Slower than AI's old pace" },
  { name: "Speeding up", from: 50, to: 100, color: "#222", means: "Faster than AI's old pace" },
] as const;

export const halfFor = (score: number) => HALVES[score < 50 ? 0 : 1];

/** A small dial in the style of CNN's Fear & Greed graphic: the two halves, the current one filled, a needle and the score. */
export function Dial({ score }: { score: number }) {
  const half = halfFor(score);
  return (
    <svg viewBox="0 0 120 76" aria-hidden="true">
      {zoneArcs(CX, CY, R, HALVES, 0.035).map(({ zone: z, d }) => (
        <path key={z.name} d={d} stroke={z.name === half.name ? z.color : "#ebebe8"} strokeWidth={BAND} fill="none" />
      ))}
      <polygon points={needlePoints(CX, CY, R - 4, score / 100, 2.6)} fill="#111" />
      <circle cx={CX} cy={CY} r={14} fill="#fff" stroke="#d9d9d5" />
      <text x={CX} y={CY + 0.5} textAnchor="middle" dominantBaseline="central" fontSize={13} fontWeight={650} fill="#111">
        {Math.round(score)}
      </text>
    </svg>
  );
}
