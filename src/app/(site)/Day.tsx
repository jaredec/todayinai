import Link from "next/link";
import { Star } from "@/components/Star";
import { fieldColor, top, type Entry } from "@/lib/log";
import { formatDay, toDay } from "@/lib/metrics";
import { Picker } from "./Picker";
import s from "./day.module.css";

const href = (date: string, days: string[]) => (date === days[0] ? "/" : `/day/${date}`);

/** One day of the log: its top five things AI accomplished, claims marked. Arrows and a calendar step to other days. */
export function Day({ date, days, entries }: { date: string; days: string[]; entries: Entry[] }) {
  const i = days.indexOf(date);
  const [before, after] = [days[i + 1], days[i - 1]];

  return (
    <main className={s.page}>
      <header className={s.top}>
        <Link href="/" className={s.name}>
          Today in AI
        </Link>
      </header>
      <div className={s.date}>
        <h1>{formatDay(toDay(date), { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</h1>
        <nav className={s.step}>
          {before ? (
            <Link href={href(before, days)} aria-label="Day before">
              ‹
            </Link>
          ) : (
            <span aria-hidden="true">‹</span>
          )}
          {after ? (
            <Link href={href(after, days)} aria-label="Day after">
              ›
            </Link>
          ) : (
            <span aria-hidden="true">›</span>
          )}
          <Picker days={days} date={date} />
        </nav>
      </div>
      <section id="today" className={s.list}>
        <ul>
          {top(entries, date).map((e) => (
            <li key={e.title} data-title={e.title} data-status={e.status}>
              {e.breakthrough && <Star />}
              <b>
                {e.url ? (
                  <a href={e.url} target="_blank" rel="noopener noreferrer">
                    {e.headline ?? e.title}
                  </a>
                ) : (
                  (e.headline ?? e.title)
                )}
                .
              </b>{" "}
              {e.why}{" "}
              <span className={s.tags}>
                {e.field && (
                  <span className={s.field} style={{ color: fieldColor(e.field) }}>
                    {e.field[0].toUpperCase() + e.field.slice(1)}
                  </span>
                )}
                {e.status === "claimed" && <span className={s.claimed}>Claimed, not proven</span>}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
