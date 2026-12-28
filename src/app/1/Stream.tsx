import Link from "next/link";
import { Fragment, type CSSProperties } from "react";
import { FEATS, QUIET, TODAY, TOMORROW, longDay, monthDay, type Feat } from "@/lib/feats";
import s from "./one.module.css";

/** Each day's one feat, from `date` (or today) back through the log. */
export function Stream({ date }: { date?: string }) {
  const from = date ?? TODAY;
  const feats = FEATS.filter((f) => f.day <= from);
  const latest = FEATS[0];
  const atLatest = feats[0] === latest;

  return (
    <main>
      {feats.map((f, i) => {
        const next = feats[i + 1];
        const quiet = next ? quietBetween(next.day, f.day) : [];
        return (
          <Fragment key={f.day}>
            <Day f={f} lead={i === 0} quiet={i === 0 ? quietBetween(f.day, from) : []} atLatest={atLatest} />
            {i === 0 && <Follow latest={atLatest ? undefined : latest} />}
            {quiet.length > 0 && <p className={s.quiet}>{quietLine(quiet)}</p>}
          </Fragment>
        );
      })}
      <footer className={s.end}>
        <Link href="/1">Back to the latest</Link>
      </footer>
    </main>
  );
}

function Day({ f, lead, quiet, atLatest }: { f: Feat; lead: boolean; quiet: string[]; atLatest: boolean }) {
  const p = f.picture;
  const Heading = lead ? "h1" : "h2";
  return (
    <article
      className={s.day}
      data-ink={f.color.ink}
      data-picture={p ? p.fit : "none"}
      data-print={p?.print}
      style={{ "--bg": f.color.bg } as CSSProperties}
    >
      {lead && (
        <header className={s.bar}>
          <Link href="/1" className={s.name}>
            Today in AI
          </Link>
          {!atLatest && (
            <Link href="/1" className={s.latest}>
              Latest
            </Link>
          )}
        </header>
      )}
      {p && (
        <figure className={s.picture}>
          <img
            src={`/images/directions/${p.name}.jpg`}
            width={p.width}
            height={p.height}
            alt={p.alt}
            loading={lead ? "eager" : "lazy"}
            fetchPriority={lead ? "high" : "auto"}
            style={{ objectPosition: p.focus }}
          />
        </figure>
      )}
      <div className={s.words}>
        {quiet.length > 0 && <p className={s.date}>{quietLine(quiet)} The one before:</p>}
        <p className={s.date}>
          <Link href={`/1/day/${f.day}`}>{longDay(f.day)}</Link>
        </p>
        <Heading>{f.headline}</Heading>
        {f.story.map((para) => (
          <p key={para} className={s.story}>
            {para}
          </p>
        ))}
        <p className={s.small}>
          {f.unconfirmed && <b>Unconfirmed</b>}
          <span>
            <a href={f.source.url} target="_blank" rel="noopener noreferrer">
              {f.source.name}
            </a>
            {f.model && `, with ${f.model}`}
          </span>
          {f.shown && <span>First shown {monthDay(f.shown)}</span>}
        </p>
        {p && <p className={s.caption}>{p.caption}</p>}
      </div>
    </article>
  );
}

/** What brings a reader back: tomorrow's feat when one is waiting, and the account. */
function Follow({ latest }: { latest?: Feat }) {
  return (
    <aside className={s.follow}>
      {latest ? (
        <p>
          <b>Latest:</b> <Link href="/1">{latest.headline}</Link>
        </p>
      ) : (
        <p>
          <b>Tomorrow:</b> {TOMORROW}
        </p>
      )}
      <p>
        One remarkable thing AI did, every day there is one.{" "}
        <a href="https://x.com/solvedbyai" target="_blank" rel="noopener noreferrer">
          Follow on X
        </a>
      </p>
    </aside>
  );
}

/** Quiet days after `older`, up to `newer`. */
const quietBetween = (older: string, newer: string) => QUIET.filter((q) => q > older && q <= newer).sort();

function quietLine(days: string[]) {
  const last = days.at(-1)!;
  if (days.length === 1) return `Nothing on ${monthDay(last)} was good enough.`;
  const sameMonth = days[0].slice(0, 7) === last.slice(0, 7);
  return `Nothing on ${monthDay(days[0])} or ${sameMonth ? Number(last.slice(8)) : monthDay(last)} was good enough.`;
}
