import { formatDay, toDay } from "@/lib/metrics";
import type { Feat } from "@/lib/today";
import { Source } from "../Source";
import s from "../today.module.css";

/** Every breakthrough, newest first, two to a row: its name, date and what happened. */
export function List({ breakthroughs }: { breakthroughs: Feat[] }) {
  return (
    <ul className={s.pairs}>
      {breakthroughs.map((b) => (
        <li key={b.title} className={s.entry}>
          <h2>
            {b.title}
            <span className={s.when}>
              {formatDay(toDay(b.date), {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </span>
          </h2>
          <p>
            {b.why} <Source update={b} />
          </p>
        </li>
      ))}
    </ul>
  );
}
