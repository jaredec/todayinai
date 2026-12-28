import Link from "next/link";
import { MathText } from "@/components/MathText";
import { FRONT_LINES, entryHref, headlineOf, planDay, type Entry } from "@/lib/log";
import { formatDay, toDay } from "@/lib/metrics";
import { Line, Story } from "./Entry";
import { Paged } from "./Paged";
import { Picker } from "./Picker";
import s from "./day.module.css";

/** How many of a day's other entries the front page names before pointing to the day's own page. */
const NAMED = 8;

function FeedDay({ date, days, entries }: { date: string; days: string[]; entries: Entry[] }) {
  const { ranked, rest } = planDay(entries, date);
  const [lead, ...others] = ranked;
  const lines = others.filter((e, i) => i < FRONT_LINES || e.breakthrough);
  const also = [...others.filter((e) => !lines.includes(e)), ...rest];
  const named = also.length > NAMED + 1 ? also.slice(0, NAMED) : also;
  const total = ranked.length + rest.length;

  return (
    <section className={s.feedDay}>
      <div className={s.dayBar}>
        <h2>
          <Link href={`/day/${date}`}>{formatDay(toDay(date), { weekday: "long", month: "long", day: "numeric" })}</Link>
        </h2>
        <span className={s.count}>
          {total} {total === 1 ? "entry" : "entries"}
        </span>
        {date === days[0] && <Picker days={days} date={date} />}
      </div>
      {lead && (
        <ul>
          <li data-title={lead.title} data-status={lead.status}>
            <Story e={lead} lead />
          </li>
          {lines.map((e) => (
            <li key={e.title} data-title={e.title} data-status={e.status}>
              <Line e={e} />
            </li>
          ))}
        </ul>
      )}
      {named.length > 0 && (
        <p className={s.also}>
          <b>{lead ? "Also logged:" : "Logged:"}</b>{" "}
          {named.map((e, i) => (
            <span key={e.title}>
              {i > 0 && ", "}
              <Link href={entryHref(e)} prefetch={false}>
                <MathText text={e.title} />
              </Link>
            </span>
          ))}
          {named.length < also.length && (
            <>
              {" "}
              and <Link href={`/day/${date}`}>{also.length - named.length} more</Link>
            </>
          )}
          .
        </p>
      )}
    </section>
  );
}

function BeforeTheLog({ entries }: { entries: Entry[] }) {
  return (
    <section className={s.feedDay}>
      <div className={s.dayBar}>
        <h2>Before the daily log</h2>
        <span className={s.count}>Breakthroughs since {entries.at(-1)?.date.slice(0, 4)}</span>
      </div>
      <ul className={s.before}>
        {entries.map((e) => (
          <li key={e.title}>
            <time dateTime={e.date}>{formatDay(toDay(e.date), { month: "short", year: "numeric" })}</time>
            <Link href={entryHref(e)} prefetch={false}>
              {headlineOf(e)}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Feed({ days, entries, earlier }: { days: string[]; entries: Entry[]; earlier: Entry[] }) {
  return (
    <main className={s.page}>
      <p className={s.intro}>
        What AI achieved in science, medicine, math and security, day by day, each linked to its source.
      </p>
      <Paged
        days={[
          ...days.map((date) => <FeedDay key={date} date={date} days={days} entries={entries} />),
          <BeforeTheLog key="before" entries={earlier} />,
        ]}
      />
    </main>
  );
}
