import type { Daily } from "@/lib/data";
import { formatDay, toDay, type AiEvent } from "@/lib/metrics";

type Item = { date: string; title: string; org: string; why: string; url?: string; added?: string; breakthrough?: boolean };

/**
 * Every entry newest day first, and within a day newest announced first: the day's entries in reverse file order, with
 * each breakthrough placed after the last entry added before it (or at the top when it has no `added`, from before
 * the Today page began). Also the days since the Today page began that have any, newest first.
 */
export function log(daily: Daily[], breakthroughs: AiEvent[]) {
  const time = (e: Item, missing: number) => (e.added ? Date.parse(e.added) : missing);
  const dates = [...new Set([...daily, ...breakthroughs].map((e) => e.date))].sort().reverse();
  const items: Item[] = dates.flatMap((d) => {
    const day: Item[] = daily.filter((e) => e.date === d);
    for (const b of breakthroughs.filter((e) => e.date === d)) {
      const t = time(b, Infinity);
      const at = day.reduce((at, e, i) => (time(e, -Infinity) <= t ? i + 1 : at), 0);
      day.splice(at, 0, { ...b, breakthrough: true });
    }
    return day.reverse();
  });
  const first = daily.map((e) => e.date).sort()[0];
  const days = [...new Set(items.map((e) => e.date))].filter((d) => d >= first).sort().reverse();
  return { items, days };
}

/**
 * The Today page: the seven days ending on the newest day with entries, as one long scroll, or with `date` the single
 * day that each X post screenshots.
 */
export function Log({ date, items, days }: { date?: string; items: Item[]; days: string[] }) {
  const shown = date ? [date] : days.filter((d) => toDay(d) > toDay(days[0]) - 7);

  return (
    <section id="today">
      <p>
        A running log of the most ambitious things AI did this past week. <Star className="key" /> = breakthrough
      </p>
      <ul>
        {shown.flatMap((d) =>
          items
            .filter((e) => e.date === d)
            .map((e) => (
              <li key={e.title} className={e.breakthrough ? "star" : undefined}>
                {e.breakthrough && <Star />}
                <b>{e.title}.</b> {e.why}{" "}
                <i>
                  {formatDay(toDay(e.date), { month: "short", day: "numeric" })},{" "}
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
            )),
        )}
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
