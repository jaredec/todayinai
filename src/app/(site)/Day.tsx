import Link from "next/link";
import { Star } from "@/components/Star";
import { section, type Entry } from "@/lib/log";
import { formatDay, toDay } from "@/lib/metrics";
import { Picker } from "./Picker";
import s from "./day.module.css";

const href = (date: string, days: string[]) => (date === days[0] ? "/" : `/day/${date}`);

const SECTIONS = [
  { status: "proven", title: "Proven" },
  { status: "claimed", title: "Claimed, not proven" },
] as const;

/** One day of the log: what AI accomplished, proven first, then claimed. Arrows and a calendar step to other days. */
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
      <div id="today">
        {SECTIONS.map(({ status, title }) => {
          const items = section(entries, date, status);
          return (
            items.length > 0 && (
              <section key={status} className={s.section} data-status={status}>
                <h2>{title}</h2>
                <ul>
                  {items.map((e) => (
                    <li key={e.title} data-title={e.title}>
                      {e.field && <span className={s.field}>{e.field}</span>}
                      <p className={s.headline}>
                        {e.breakthrough && <Star />}
                        {e.headline ?? e.title}
                      </p>
                      <p className={s.why}>
                        {e.why}{" "}
                        {e.url ? (
                          <a href={e.url} target="_blank" rel="noopener noreferrer">
                            {e.org}
                          </a>
                        ) : (
                          e.org
                        )}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            )
          );
        })}
      </div>
    </main>
  );
}
