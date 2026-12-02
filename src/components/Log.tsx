import Link from "next/link";
import { DayNav } from "@/components/DayNav";
import type { Daily } from "@/lib/data";
import { dayHref } from "@/lib/days";
import { formatDay, toDay, type AiEvent } from "@/lib/metrics";

type Item = { date: string; title: string; org: string; why: string; url?: string; breakthrough?: boolean };

/** Every entry with breakthroughs first, and the days since the Today page began that have any, newest first. */
export function log(daily: Daily[], breakthroughs: AiEvent[]) {
  const items: Item[] = [...breakthroughs.map((b) => ({ ...b, breakthrough: true })), ...daily];
  const first = daily.map((e) => e.date).sort()[0];
  const days = [...new Set(items.map((e) => e.date))].filter((d) => d >= first).sort().reverse();
  return { items, days };
}

const long = (date: string) => formatDay(toDay(date), { weekday: "long", month: "long", day: "numeric", year: "numeric" });

/**
 * The Today page: by default the seven days ending on the newest day with entries, one long scroll; or a single day.
 * The view toggle and day controls sit in the same row in both, so they never move.
 */
export function Log({ view, date, items, days }: { view: "week" | "day"; date?: string; items: Item[]; days: string[] }) {
  const shown = view === "day" ? [date!] : days.filter((d) => toDay(d) > toDay(days[0]) - 7);
  const earlier = view === "week" ? days[shown.length] : undefined;

  return (
    <section id="today" className={view}>
      <p>
        Everything notable AI did each day. <Star className="key" /> = breakthrough
      </p>
      <div className="viewbar">
        <div className="views">
          <Link href="/" aria-current={view === "week" ? "page" : undefined}>
            Week
          </Link>
          <Link href={dayHref(days[0])} aria-current={view === "day" ? "page" : undefined}>
            Day
          </Link>
        </div>
        <DayNav key={date ?? "week"} date={date} days={days} />
      </div>
      {shown.map((d) => (
        <div key={d}>
          <h3>{long(d)}</h3>
          <ul>
            {items
              .filter((e) => e.date === d)
              .map((e) => (
                <li key={e.title} className={e.breakthrough ? "star" : undefined}>
                  {e.breakthrough && <Star />}
                  <b>{e.title}.</b> {e.why}{" "}
                  <i>
                    {e.url ? (
                      <a href={e.url} target="_blank" rel="noopener noreferrer">
                        {e.org}
                      </a>
                    ) : (
                      e.org
                    )}
                    .
                  </i>
                </li>
              ))}
          </ul>
        </div>
      ))}
      {earlier && (
        <p className="earlier">
          <Link href={dayHref(earlier)}>Earlier days →</Link>
        </p>
      )}
    </section>
  );
}

/** A hand-drawn star that takes the place of the bullet for breakthroughs. */
function Star({ className = "star" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" role="img" aria-label="Breakthrough">
      <title>Breakthrough</title>
      <path d="M12.6 1.8Q15.4 10.8 19.2 21.2Q10.2 16.4 2.2 9.8Q12.4 10.6 22 8.4Q13.2 15.6 4.8 20.6Q8.4 10.4 13.4 1.2" />
    </svg>
  );
}
