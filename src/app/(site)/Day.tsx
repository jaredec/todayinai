import Link from "next/link";
import { Star } from "@/components/Star";
import { fieldColor, top, type Entry } from "@/lib/log";
import { formatDay, toDay } from "@/lib/metrics";
import { Picker } from "./Picker";
import s from "./day.module.css";

const href = (date: string, days: string[]) => (date === days[0] ? "/" : `/day/${date}`);

/** One day of the log: plain single-paragraph entries, starting with the field for quick scanning. */
export function Day({ date, days, entries }: { date: string; days: string[]; entries: Entry[] }) {
  const i = days.indexOf(date);
  const [before, after] = [days[i + 1], days[i - 1]];

  return (
    <main className={s.page}>
      <header className={s.top}>
        <Link href="/" className={s.name}>
          Today in AI
        </Link>
        <span className={s.sub}>Daily log of AI accomplishments</span>
      </header>
      <p className={s.note}>
        Note: Today in AI is in its very early stages and is actively being changed and updated. Entries marked{" "}
        <em>claimed, not proven</em> have not yet been computer-checked (e.g., in Lean) or independently verified.
      </p>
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
        <ul>
          {top(entries, date).map((e) => {
            const credits = [e.model, e.pilot].filter(Boolean) as string[];
            return (
              <li key={e.title} data-title={e.title} data-status={e.status}>
                <p>
                  {e.field && (
                    <span className={s.field} style={{ color: fieldColor(e.field) }}>
                      {e.field[0].toUpperCase() + e.field.slice(1)}
                    </span>
                  )}
                  {e.breakthrough && <Star />}
                  <b>
                    {e.url ? (
                      <a href={e.url} target="_blank" rel="noopener noreferrer">
                        {e.title}
                      </a>
                    ) : (
                      e.title
                    )}
                    .
                  </b>{" "}
                  {e.why}
                  {(credits.length > 0 || e.status === "claimed") && (
                    <>
                      {" "}
                      <span className={s.meta}>
                        {credits.map((c, j) => (
                          <span key={j}>
                            {j > 0 && (
                              <span className={s.sep} aria-hidden="true">
                                ·
                              </span>
                            )}
                            {c}
                          </span>
                        ))}
                        {e.status === "claimed" && (
                          <span>
                            {credits.length > 0 && (
                              <span className={s.sep} aria-hidden="true">
                                ·
                              </span>
                            )}
                            <em className={s.claimed}>Claimed, not proven</em>
                          </span>
                        )}
                      </span>
                    </>
                  )}
                </p>
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
