import { needlePoints, zoneArcs } from "@/lib/gauge";
import { ZONES, zoneFor } from "@/lib/takeoff";

const CX = 60;
const CY = 58;
const R = 46;
const BAND = 14;

/** A small dial in the style of CNN's Fear & Greed graphic: the zones, the current one in its color, a needle and the score. */
export function Dial({ score }: { score: number }) {
  const zone = zoneFor(score);
  return (
    <svg viewBox="0 0 120 76" aria-hidden="true">
      {zoneArcs(CX, CY, R, ZONES, 0.035).map(({ zone: z, d }) => (
        <path key={z.name} d={d} stroke={z.name === zone.name ? z.color : "#ebebe8"} strokeWidth={BAND} fill="none" />
      ))}
      <polygon points={needlePoints(CX, CY, R - 4, score / 100, 2.6)} fill="#111" />
      <circle cx={CX} cy={CY} r={14} fill="#fff" stroke="#d9d9d5" />
      <text x={CX} y={CY + 0.5} textAnchor="middle" dominantBaseline="central" fontSize={13} fontWeight={650} fill="#111">
        {Math.round(score)}
      </text>
    </svg>
  );
}
