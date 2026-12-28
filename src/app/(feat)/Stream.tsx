import Link from "next/link";
import { Fragment, type CSSProperties } from "react";
import { FEATS, QUIET, TOMORROW, longDay, monthDay, type Feat } from "@/lib/feats";
import { Bar, ToTop } from "./Bar";
import s from "./one.module.css";

/** Every day's one feat, told in full, newest first. `plain` drops the color for the site's own background. */
export function Stream({ plain = false }: { plain?: boolean }) {
  const home = plain ? "/1b" : "/";
  const colorOf = (f: Feat): Feat["color"] => (plain ? { bg: "#fcfcfa", ink: "dark" } : f.color);
  return (
    <div className={plain ? s.plain : undefined}>
      <Bar first={colorOf(FEATS[0])} home={home} />
      <main>
        {FEATS.map((f, i) => {
          const next = FEATS[i + 1];
          const quiet = next ? quietBetween(next.day, f.day) : [];
          return (
            <Fragment key={f.day}>
              <Day f={f} color={colorOf(f)} lead={i === 0} />
              {i === 0 && <Follow />}
              {quiet.length > 0 && <p className={s.quiet}>{quietLine(quiet)}</p>}
            </Fragment>
          );
        })}
      </main>
      <footer className={s.end}>
        <ToTop home={home}>Back to the latest</ToTop>
        <Link href="/problems">Open problems</Link>
      </footer>
    </div>
  );
}

function Day({ f, color, lead }: { f: Feat; color: Feat["color"]; lead: boolean }) {
  const p = f.picture;
  const Heading = lead ? "h1" : "h2";
  return (
    <article
      id={f.original ?? f.day}
      className={s.day}
      tabIndex={-1}
      data-ink={color.ink}
      data-picture={p ? p.fit : "none"}
      data-print={p?.print}
      style={{ "--bg": color.bg } as CSSProperties}
    >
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
        <p className={s.date}>
          {longDay(f.day)}
          {f.original && " was a quiet day, so here’s an older one"}
        </p>
        {f.original && <p className={s.original}>{longDay(f.original)}</p>}
        <Heading>{f.headline}</Heading>
        {f.story.map((para) => (
          <p key={para} className={s.story}>
            {para}
          </p>
        ))}
        {f.unsolved && (
          <p className={s.story}>
            <Link href={`/problems#${f.unsolved.id}`} className={s.unsolved}>
              Still unsolved:
            </Link>{" "}
            {f.unsolved.line}
          </p>
        )}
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

/** What brings a reader back: tomorrow's feat and the account. */
function Follow() {
  return (
    <aside className={s.follow}>
      <p>
        <b>Tomorrow:</b> {TOMORROW}
      </p>
      <p>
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
