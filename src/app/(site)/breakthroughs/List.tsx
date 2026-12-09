import { logosFor } from "@/lib/logos";
import { type AiEvent, formatDay, toDay } from "@/lib/metrics";
import type { Feat } from "@/lib/today";
import { Source } from "../Source";
import s from "../today.module.css";

/** Every breakthrough, newest first, two to a row: its icon, name, date and what happened. */
export function List({ breakthroughs }: { breakthroughs: (Feat & AiEvent)[] }) {
  return (
    <ul className={s.pairs}>
      {breakthroughs.map((b) => {
        const icon = logosFor(b)[0];
        return (
          <li key={b.title} className={s.entry}>
            {icon ? <img src={icon} alt="" width={28} height={28} /> : <span />}
            <div>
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
            </div>
          </li>
        );
      })}
    </ul>
  );
}
