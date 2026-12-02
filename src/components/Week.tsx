import { cacheLife } from "next/cache";
import type { Daily } from "@/lib/data";
import { formatDay, toDay, type AiEvent, type Meta } from "@/lib/metrics";

type Item = { date: string; title: string; org: string; why: string; url?: string; added: string; breakthrough?: boolean };

const etDay = (time: Date) => toDay(time.toLocaleDateString("en-CA", { timeZone: "America/New_York" }));

/**
 * Everything added in the seven days ending today in US time (or ending at the last addition if none are that recent),
 * newest addition first, so a late find lands on top as a new bullet instead of reshuffling the list.
 * Breakthroughs without an `added` time predate the page.
 */
export async function Week({ meta, daily, breakthroughs }: { meta: Meta; daily: Daily[]; breakthroughs: AiEvent[] }) {
  "use cache";
  cacheLife("hours");

  const all: Item[] = [
    ...breakthroughs.flatMap((b) => (b.added ? [{ ...b, added: b.added, breakthrough: true }] : [])),
    ...daily.map((d) => ({ ...d, added: d.added ?? meta.updated })),
  ];
  const addedDay = (e: Item) => etDay(new Date(e.added));
  const nowDay = etDay(new Date());
  const lastDay = Math.max(...all.map(addedDay));
  const end = lastDay > nowDay - 7 ? nowDay : lastDay;
  const items = all
    .filter((e) => addedDay(e) > end - 7 && addedDay(e) <= end)
    .sort(
      (a, b) =>
        Date.parse(b.added) - Date.parse(a.added) ||
        Number(!!b.breakthrough) - Number(!!a.breakthrough) ||
        toDay(b.date) - toDay(a.date),
    );

  return (
    <section id="week">
      <p>
        A running log of the most ambitious things AI did this past week.
        {items.some((e) => e.breakthrough) && (
          <>
            {" "}
            <Star className="key" /> = breakthrough
          </>
        )}
      </p>
      <ul>
        {items.map((e) => (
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
