import { Calendar } from "@/components/Calendar";
import type { Daily } from "@/lib/data";
import { formatDay, toDay, type AiEvent } from "@/lib/metrics";

type Item = { date: string; title: string; org: string; why: string; url?: string; breakthrough?: boolean };

/** Every entry with breakthroughs first, and the days since the Today page began that have any, newest first. */
export function log(daily: Daily[], breakthroughs: AiEvent[]) {
  const items: Item[] = [...breakthroughs.map((b) => ({ ...b, breakthrough: true })), ...daily];
  const first = daily.map((e) => e.date).sort()[0];
  const days = [...new Set(items.map((e) => e.date))].filter((d) => d >= first).sort().reverse();
  return { items, days };
}

/**
 * The Today page: the seven days ending on the newest day with entries, as one long scroll, or a single day picked
 * from the calendar.
 */
export function Log({ date, items, days }: { date?: string; items: Item[]; days: string[] }) {
  const shown = date ? [date] : days.filter((d) => toDay(d) > toDay(days[0]) - 7);

  return (
    <section id="today">
      <div className="intro">
        <p>
          Everything notable AI did each day.{" "}
          <span className="nowrap">
            <Star className="key" /> = breakthrough
          </span>
        </p>
        <Calendar key={date ?? "week"} date={date} days={days} />
      </div>
      {shown.map((d) => (
        <div key={d}>
          <h3>{formatDay(toDay(d), { weekday: "long", month: "short", day: "numeric" })}</h3>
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
