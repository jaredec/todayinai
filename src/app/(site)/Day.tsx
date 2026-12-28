import Link from "next/link";
import { planDay, type Entry } from "@/lib/log";
import { formatDay, toDay } from "@/lib/metrics";
import { Line, Story } from "./Entry";
import { Picker } from "./Picker";
import s from "./day.module.css";

const href = (date: string) => `/day/${date}`;

/** Every entry of one day: the ranked ones told in full, then the rest as headlines. */
export function Day({ date, days, entries }: { date: string; days: string[]; entries: Entry[] }) {
  const i = days.indexOf(date);
  const { ranked, rest } = planDay(entries, date);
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
      <section id="today" className={s.day}>
        <ul>
          {ranked.map((e, i) => (
            <li key={e.title} data-title={e.title} data-status={e.status}>
              <Story e={e} lead={i === 0} />
            </li>
          ))}
        </ul>
        {rest.length > 0 && (
          <>
            {ranked.length > 0 && <h2 className={s.alsoHead}>Also logged</h2>}
            <ul className={s.rest}>
              {rest.map((e) => (
                <li key={e.title} data-title={e.title} data-status={e.status}>
                  <Line e={e} />
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </main>
  );
}
