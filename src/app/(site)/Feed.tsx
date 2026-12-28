import Link from "next/link";
import { dayEntries, type Entry } from "@/lib/log";
import { formatDay, toDay } from "@/lib/metrics";
import { EntryRow } from "./EntryRow";
import { Picker } from "./Picker";
import s from "./day.module.css";

/** The whole log as one list, newest day first. */
export function Feed({ days, entries }: { days: string[]; entries: Entry[] }) {
  const thisYear = days[0].slice(0, 4);

  return (
    <main className={s.page}>
      <p className={s.intro}>Remarkable things AI has done, day by day.</p>
      {days.map((date) => (
        <section key={date} className={s.feedDay}>
          <div className={s.dayBar}>
            <h2>
              <Link href={`/day/${date}`} prefetch={false}>
                {formatDay(
                  toDay(date),
                  date.startsWith(thisYear)
                    ? { weekday: "long", month: "long", day: "numeric" }
                    : { month: "long", day: "numeric", year: "numeric" },
                )}
              </Link>
            </h2>
            {date === days[0] && <Picker days={days} date={date} />}
          </div>
          <ul className={s.list}>
            {dayEntries(entries, date).map((e) => (
              <EntryRow key={e.title} e={e} />
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
