import Link from "next/link";
import { dayEntries, top, type Entry } from "@/lib/log";
import { formatDay, toDay } from "@/lib/metrics";
import { EntryRow } from "./EntryRow";
import { Picker } from "./Picker";
import s from "./day.module.css";

const href = (date: string) => `/day/${date}`;
const RAIL_DAYS = 10;

/** One day of the log inside the full-width editorial grid. */
export function Day({ date, days, entries }: { date: string; days: string[]; entries: Entry[] }) {
  const i = days.indexOf(date);
  const [before, after] = [days[i + 1], days[i - 1]];

  const start = Math.max(0, Math.min(i - 3, days.length - RAIL_DAYS));
  const railDays = days.slice(start, start + RAIL_DAYS);

  return (
    <main className={s.page}>
      <div className={s.shell}>
        <aside className={s.railLeft} aria-label="Days">
          <div className={s.railBlock}>
            <div className={s.railLabel}>Days</div>
            <ul className={s.railList}>
              {railDays.map((d) => (
                <li key={d}>
                  <Link
                    href={href(d)}
                    className={s.railRow}
                    aria-current={d === date ? "page" : undefined}
                  >
                    <span>{formatDay(toDay(d), { month: "long", day: "numeric" })}</span>
                    <span className={s.railNum}>{dayEntries(entries, d).length}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <div className={s.shellMain}>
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
        </div>

        <aside className={s.railRight} aria-hidden="true" />
      </div>
    </main>
  );
}
