import { dayEntries, type Entry } from "@/lib/log";
import { formatDay, toDay } from "@/lib/metrics";
import { topPictures } from "@/lib/pictures";
import { EntryRow } from "./EntryRow";
import { Picker } from "./Picker";
import s from "./day.module.css";
import story from "./story.module.css";

/** The whole log as one list, newest day first, with each picture small beside its words. */
export function Feed({ days, entries }: { days: string[]; entries: Entry[] }) {
  const thisYear = days[0].slice(0, 4);
  // What a laptop or phone opens on. Browsers load these at once anyway, but a lazy one paints a frame late.
  const opening = topPictures(3);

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
          <ul className={story.list}>
            {dayEntries(entries, date).map((e) => (
              <EntryRow key={e.title} e={e} eager={!!e.image && opening.includes(e.image)} />
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
