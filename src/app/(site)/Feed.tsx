import { dayEntries, type Entry } from "@/lib/log";
import { formatDay, toDay } from "@/lib/metrics";
import { QUIET_DAY, UNSOLVED } from "@/lib/samples";
import { EntryRow } from "./EntryRow";
import { Picker } from "./Picker";
import s from "./day.module.css";

/** The whole log as one list, newest day first. */
export function Feed({ days: told, entries }: { days: string[]; entries: Entry[] }) {
  const days = [...new Set([...told, QUIET_DAY.day])].sort().reverse();
  const older = entries.find((e) => e.date === QUIET_DAY.from && e.title === QUIET_DAY.title);
  const thisYear = days[0].slice(0, 4);

  return (
    <main className={s.page}>
      {days.map((date) => (
        <section key={date} id={date} className={s.feedDay}>
          <div className={s.dayBar}>
            <h2>
              {formatDay(
                toDay(date),
                date.startsWith(thisYear)
                  ? { weekday: "long", month: "long", day: "numeric" }
                  : { month: "long", day: "numeric", year: "numeric" },
              )}
            </h2>
            {date === days[0] && <Picker days={days} />}
          </div>
          {date === QUIET_DAY.day && (
            <p className={s.quiet}>
              A quiet day. This one is from{" "}
              <time dateTime={QUIET_DAY.from}>
                {formatDay(toDay(QUIET_DAY.from), { month: "long", day: "numeric", year: "numeric" })}
              </time>
              .
            </p>
          )}
          <ul className={s.list}>
            {date === QUIET_DAY.day && older && <EntryRow e={older} picture={QUIET_DAY.picture} />}
            {dayEntries(entries, date).map((e) => (
              <EntryRow key={e.title} e={e} {...(e.title === UNSOLVED.title && { picture: UNSOLVED.picture, unsolved: UNSOLVED.line })} />
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
