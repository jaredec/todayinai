import Link from "next/link";
import { Star } from "@/components/Star";
import { fieldColor, top, type Entry } from "@/lib/log";
import { formatDay, toDay } from "@/lib/metrics";
import { Picker } from "./Picker";
import s from "./day.module.css";

const href = (date: string, days: string[]) => (date === days[0] ? "/" : `/day/${date}`);

function creditsFor(e: Entry): { text: string; link?: boolean }[] {
  if (e.pilot) {
    return [...(e.model ? [{ text: e.model }] : []), { text: e.pilot, link: true }];
  }
  if (e.model) {
    const orgHead = e.org.toLowerCase().split(" ")[0];
    if (e.model.toLowerCase().includes(orgHead)) {
      return [{ text: e.model, link: true }];
    }
    return [{ text: e.model }, { text: e.org, link: true }];
  }
  return [{ text: e.org, link: true }];
}

/** One day of the log: plain single-paragraph entries with inline field, model, linked person/lab, and claim status. */
export function Day({ date, days, entries }: { date: string; days: string[]; entries: Entry[] }) {
  const i = days.indexOf(date);
  const [before, after] = [days[i + 1], days[i - 1]];

  return (
    <main className={s.page}>
      <div className={s.date}>
        <h1>{formatDay(toDay(date), { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</h1>
        <nav className={s.step} aria-label="Navigate days">
          {before ? (
            <Link href={href(before, days)} aria-label="Day before">
              ‹
            </Link>
          ) : (
            <span aria-hidden="true">‹</span>
          )}
          {after ? (
            <Link href={href(after, days)} aria-label="Day after">
              ›
            </Link>
          ) : (
            <span aria-hidden="true">›</span>
          )}
          <Picker days={days} date={date} />
        </nav>
      </div>
      <section id="today" className={s.list}>
        <ol>
          {top(entries, date).map((e, idx) => {
            const credits = creditsFor(e);
            return (
              <li key={e.title} data-title={e.title} data-status={e.status}>
                <span className={s.num}>{idx + 1}.</span>
                <p>
                  {e.breakthrough && <Star />}
                  <b>{e.title}.</b> {e.why}{" "}
                  <span className={s.meta}>
                    {e.field && (
                      <span className={s.field} style={{ color: fieldColor(e.field) }}>
                        {e.field[0].toUpperCase() + e.field.slice(1)}
                      </span>
                    )}
                    {credits.map((c, j) => (
                      <span key={j}>
                        {(e.field || j > 0) && (
                          <span className={s.sep} aria-hidden="true">
                            ·
                          </span>
                        )}
                        {c.link && e.url ? (
                          <a href={e.url} target="_blank" rel="noopener noreferrer">
                            {c.text}
                          </a>
                        ) : (
                          c.text
                        )}
                      </span>
                    ))}
                    {e.status === "claimed" && (
                      <span>
                        <span className={s.sep} aria-hidden="true">
                          ·
                        </span>
                        <em className={s.claimed}>Claimed, not proven</em>
                      </span>
                    )}
                  </span>
                </p>
              </li>
            );
          })}
        </ol>
      </section>
    </main>
  );
}
