import type { Takeoff } from "@/lib/takeoff";
import s from "./today.module.css";

/** Each part as a whole percent of their total, rounded so the percents add to 100. */
export function shares(parts: number[]) {
  const total = parts.reduce((a, b) => a + b, 0);
  const exact = parts.map((p) => (p / total) * 100);
  const out = exact.map(Math.floor);
  const order = exact.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0]);
  for (let k = 0; k < 100 - out.reduce((a, b) => a + b, 0); k++) out[order[k][1]]++;
  return out;
}

const TOP = 60;
const LINES = [
  { key: "excited", label: "positive", color: "#2da44e", up: true },
  { key: "both", label: "neutral", color: "#b5b5b0", up: undefined },
  { key: "concerned", label: "negative", color: "#cf222e", up: false },
] as const;

/** How Americans' feelings about AI have moved across every Pew reading: one line each, labeled with the latest share. */
export function Trend({ source, history }: { source: string; history: Takeoff["sentiment"]["history"] }) {
  const month = (f: string) => Number(f.slice(0, 4)) + (Number(f.slice(5, 7)) - 1) / 12;
  const [first, last] = [month(history[0].fielded), month(history[history.length - 1].fielded)];
  const points = history.map((h) => {
    const [excited, both, concerned] = shares([h.excited, h.both, h.concerned]);
    return { x: ((month(h.fielded) - first) / (last - first || 1)) * 100, excited, both, concerned };
  });
  const y = (v: number) => (1 - v / TOP) * 100;
  const now = points[points.length - 1];
  const labels = LINES.map((l) => ({ ...l, value: now[l.key], at: y(now[l.key]) })).sort((a, b) => a.at - b.at);
  for (let i = 1; i < labels.length; i++) labels[i].at = Math.max(labels[i].at, labels[i - 1].at + 30);
  return (
    <div className={s.trend}>
      <div className={s.plot} aria-hidden="true">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          {LINES.map((l) => (
            <polyline
              key={l.key}
              points={points.map((p) => `${p.x},${y(p[l.key])}`).join(" ")}
              fill="none"
              stroke={l.color}
              strokeWidth={1.75}
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
        {LINES.flatMap((l) =>
          points.map((p) => (
            <span key={`${l.key}${p.x}`} style={{ left: `${p.x}%`, top: `${y(p[l.key])}%`, background: l.color }} />
          )),
        )}
      </div>
      <span className={s.ends}>
        {labels.map((l) => (
          <span key={l.key} className={s.moved} data-up={l.up} style={{ top: `${l.at}%` }}>
            {l.value}% {l.label}
          </span>
        ))}
      </span>
      <span className={s.years}>
        <span>{history[0].fielded.slice(0, 4)}</span>
        <span>{source}</span>
        <span>{history[history.length - 1].fielded.slice(0, 4)}</span>
      </span>
    </div>
  );
}
