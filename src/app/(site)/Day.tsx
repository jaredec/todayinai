import Link from "next/link";
import { Star } from "@/components/Star";
import { fieldColor, top, type Entry } from "@/lib/log";
import { formatDay, toDay } from "@/lib/metrics";
import { Picker } from "./Picker";
import s from "./day.module.css";

const href = (date: string, days: string[]) => (date === days[0] ? "/" : `/day/${date}`);

/** One day of the log: its top five things AI accomplished, with field, model, pilot, and verification status. */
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
        <ol>
          {top(entries, date).map((e, idx) => (
            <li key={e.title} data-title={e.title} data-status={e.status}>
              <span className={s.num} aria-hidden="true">
                {idx + 1}.
              </span>
              <div className={s.body}>
                <h2 className={s.title}>
                  {e.breakthrough && <Star />}
                  {e.url ? (
                    <a href={e.url} target="_blank" rel="noopener noreferrer">
                      {e.title}
                    </a>
                  ) : (
                    e.title
                  )}
                </h2>
                <div className={s.byline}>
                  {e.field && (
                    <span className={s.field} style={{ color: fieldColor(e.field) }}>
                      {e.field[0].toUpperCase() + e.field.slice(1)}
                    </span>
                  )}
                  {e.model && (
                    <span>
                      <span className={s.sep} aria-hidden="true">·</span>
                      Model: <span className={s.val}>{e.model}</span>
                    </span>
                  )}
                  {e.pilot && (
                    <span>
                      <span className={s.sep} aria-hidden="true">·</span>
                      Piloted by <span className={s.val}>{e.pilot}</span>
                    </span>
                  )}
                  {e.status === "claimed" && (
                    <span>
                      <span className={s.sep} aria-hidden="true">·</span>
                      <em className={s.claimed}>Claimed, not proven</em>
                    </span>
                  )}
                </div>
                <p className={s.why}>{e.why}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
