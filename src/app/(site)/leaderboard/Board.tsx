"use client";

import type { Models } from "@/lib/data";
import { labMark } from "@/lib/logos";
import { formatDay, toDay } from "@/lib/metrics";
import { showScore as show } from "@/lib/standings";
import s from "../today.module.css";
import { useTab } from "../useTab";

type Benchmark = Models["benchmarks"][number];

/** Where a score sits on its strip: 0 to 100 for percentages, else the span of the intervals. */
function scale(b: Benchmark) {
  if (b.unit === "%") return (x: number) => x;
  const lo = Math.min(...b.rows.map((r) => r.low ?? r.score));
  const hi = Math.max(...b.rows.map((r) => r.high ?? r.score));
  const pad = (hi - lo) * 0.05;
  return (x: number) => ((x - lo + pad) / (hi - lo + 2 * pad)) * 100;
}

/** The leading models on one benchmark at a time, ranked, ties marked "=", each with its interval where given. */
export function Board({ benchmarks }: { benchmarks: Benchmark[] }) {
  const [category, setCategory] = useTab(
    benchmarks.map((t) => t.category),
    benchmarks[0].category,
  );
  const b = benchmarks.find((x) => x.category === category)!;
  const x = scale(b);
  const shown = b.rows.map((r) => show(b, r.score));

  return (
    <>
      <header className={s.title}>
        <h1>Leaderboard</h1>
      </header>
      <div className={s.tabs} role="tablist" aria-label="Benchmark">
        {benchmarks.map((t) => (
          <button
            key={t.category}
            type="button"
            role="tab"
            aria-selected={t.category === category}
            data-label={t.category}
            onClick={() => setCategory(t.category)}
          >
            {t.category}
          </button>
        ))}
      </div>
      <p className={s.about}>
        <a
          className={s.source}
          href={b.url}
          target="_blank"
          rel="noopener noreferrer"
          title={b.about}
        >
          <em>
            {b.name}, updated {formatDay(toDay(b.date), { month: "short", day: "numeric" })}
          </em>
        </a>
      </p>
      <ol className={s.board}>
        {b.rows.map((r, i) => {
          const first = shown.indexOf(shown[i]);
          const mark = labMark(r.lab, r.model);
          return (
            <li key={r.model}>
              <span className={s.rank}>
                {first + 1}
                {shown.lastIndexOf(shown[i]) !== first && "="}
              </span>
              <span className={s.model}>
                {mark ? <img src={mark} alt={r.lab} width={14} height={14} /> : <span className={s.blank} />}
                {r.model}
                {r.agent && <span className={s.agent}>{r.agent}</span>}
              </span>
              <span className={s.track} aria-hidden="true">
                {r.low !== undefined && r.high !== undefined && (
                  <span className={s.whisker} style={{ left: `${x(r.low)}%`, width: `${x(r.high) - x(r.low)}%` }} />
                )}
                <span className={s.dot} style={{ left: `${x(r.score)}%` }} />
              </span>
              <span className={s.score}>{shown[i]}</span>
            </li>
          );
        })}
      </ol>
    </>
  );
}
