import { dayEntries, type Entry } from "@/lib/log";
import { formatDay, toDay } from "@/lib/metrics";
import { EntryRow } from "./EntryRow";
import { Picker } from "./Picker";
import s from "./day.module.css";
import p from "./pictures.module.css";

/** The whole log as one list, newest day first, with each picture above its words or small beside them. */
export function Feed({ days, entries, layout }: { days: string[]; entries: Entry[]; layout: "above" | "beside" }) {
  const thisYear = days[0].slice(0, 4);

  return (
    <main className={`${s.page} ${p[layout]}`}>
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
          <ul className={s.list}>
            {dayEntries(entries, date).map((e) => (
              <EntryRow key={e.title} e={e} eager={date === days[0]} />
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
