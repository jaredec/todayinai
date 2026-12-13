import Link from "next/link";
import { fieldColor, section, type Entry as Item } from "@/lib/log";
import { formatDay, toDay } from "@/lib/metrics";
import { Entry } from "./Entry";
import { Picker } from "./Picker";
import s from "./day.module.css";

const href = (date: string, days: string[]) => (date === days[0] ? "/" : `/day/${date}`);

const SECTIONS = [
  { status: "proven", title: "Proven" },
  { status: "claimed", title: "Claimed, not proven" },
] as const;

/** One day of the log: what AI accomplished, proven first, then claimed. Arrows and a calendar step to other days. */
export function Day({ date, days, entries }: { date: string; days: string[]; entries: Item[] }) {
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
                  {items.map((e, n) => (
                    <Entry
                      key={e.title}
                      entry={e}
                      color={e.field && fieldColor(e.field)}
                      open={status === "proven" && n === 0}
                    />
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
