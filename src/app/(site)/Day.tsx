import Link from "next/link";
import { top, type Entry } from "@/lib/log";
import { formatDay, toDay } from "@/lib/metrics";
import { EntryRow } from "./EntryRow";
import { Picker } from "./Picker";
import s from "./day.module.css";

const href = (date: string) => `/day/${date}`;

/** One day of the log: plain single-paragraph entries with inline field, model, linked person/lab, and claim status. */
export function Day({ date, days, entries }: { date: string; days: string[]; entries: Entry[] }) {
  const i = days.indexOf(date);
  const [before, after] = [days[i + 1], days[i - 1]];

  return (
    <main className={s.page}>
      <div className={s.date}>
        <h1>{formatDay(toDay(date), { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</h1>
        <nav className={s.step} aria-label="Navigate days">
          {before ? (
            <Link href={href(before)} aria-label="Day before">
              ‹
            </Link>
          ) : (
            <span aria-hidden="true">‹</span>
          )}
          {after ? (
            <Link href={href(after)} aria-label="Day after">
              ›
            </Link>
          ) : (
            <span aria-hidden="true">›</span>
          )}
          <Picker days={days} date={date} />
        </nav>
      </div>
      <section id="today" className={s.list}>
        <ol>
          {top(entries, date).map((e, idx) => (
            <li key={e.title} data-title={e.title} data-status={e.status}>
              <span className={s.num}>{idx + 1}.</span>
              <EntryRow e={e} />
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
