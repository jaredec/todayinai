import { dayEntries, loadLog, type Entry } from "@/lib/log";
import { formatDay, toDay } from "@/lib/metrics";
import { pictureFor } from "@/lib/pictures";
import day from "../../(site)/day.module.css";
import s from "./grid.module.css";

/** The whole log as a grid of pictures with one line each. */
export default function Page() {
  const { days, entries } = loadLog();
  const all = days.flatMap((date) => dayEntries(entries, date));
  const thisYear = days[0].slice(0, 4);

  return (
    <main className={`${day.page} ${s.grid}`}>
      {all.map((e, i) => (
        <Tile key={`${e.date} ${e.title}`} e={e} thisYear={thisYear} eager={i < 8} />
      ))}
      <p className={s.credits}>Pictures, in order: {all.flatMap((e) => pictureFor(e)?.caption ?? []).join(" ")}</p>
    </main>
  );
}

function Tile({ e, thisYear, eager }: { e: Entry; thisYear: string; eager: boolean }) {
  const picture = pictureFor(e);
  const line = e.headline ?? e.title;
  return (
    <article data-picture={!!picture}>
      {picture && (
        <img
          src={picture.src}
          width={picture.width}
          height={picture.height}
          alt={picture.caption}
          loading={eager ? "eager" : "lazy"}
        />
      )}
      <p className={s.line}>{/[.!?”]$/.test(line) ? line : `${line}.`}</p>
      <p className={`${day.meta} ${s.small}`}>
        <span>
          {formatDay(toDay(e.date), {
            month: "short",
            day: "numeric",
            year: e.date.startsWith(thisYear) ? undefined : "numeric",
          })}
        </span>
        {e.url && (
          <a href={e.url} target="_blank" rel="noopener noreferrer">
            Source
          </a>
        )}
        {e.status === "claimed" && <span className={day.claimed}>Unconfirmed</span>}
      </p>
    </article>
  );
}
