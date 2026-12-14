import Link from "next/link";
import { Star } from "@/components/Star";
import { MathText } from "@/components/MathText";
import { creditsFor, fieldColor, top, type Entry } from "@/lib/log";
import { formatDay, toDay } from "@/lib/metrics";
import { Picker } from "./Picker";
import s from "./day.module.css";

const href = (date: string) => `/day/${date}`;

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
            <Link href={href(before)} aria-label="Day before">
              ‹
            </Link>
          ) : (
            <span aria-hidden="true">‹</span>
          )}
          {after ? (
            <Link href={href(after)} aria-label="Day after">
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
                <div className={s.entryBody}>
                  <p>
                    {e.breakthrough && <Star />}
                    <b>
                      <MathText text={e.title} />.
                    </b>{" "}
                    <MathText text={e.why} />
                  </p>
                  <div className={s.meta}>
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
                        <span className={s.claimed}>Claimed</span>
                      </span>
                    )}
                  </div>
                  {e.image && (
                    <figure className={s.entryFigure}>
                      <img src={e.image} alt={e.imageCaption ?? e.title} loading="lazy" />
                      {e.imageCaption && <figcaption>{e.imageCaption}</figcaption>}
                    </figure>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </main>
  );
}
