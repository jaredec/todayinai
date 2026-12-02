import { DayNav } from "@/components/DayNav";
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

/** One day's log, with its date and the controls to move between days above it. */
export function Day({ date, items, days }: { date: string; items: Item[]; days: string[] }) {
  return (
    <section id="today">
      <p>
        Everything notable AI did each day. <Star className="key" /> = breakthrough
      </p>
      <div className="dayhead">
        <h3>{formatDay(toDay(date), { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</h3>
        <DayNav key={date} date={date} days={days} />
      </div>
      <ul>
        {items
          .filter((e) => e.date === date)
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
