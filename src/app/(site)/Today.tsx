"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Star } from "@/components/Star";
import { formatDay, toDay } from "@/lib/metrics";
import type { Move, Standing } from "@/lib/standings";
import type { Day, Update } from "@/lib/today";
import { Calendar } from "./Calendar";
import { Model } from "./Model";
import { CalendarIcon, Chevron } from "./icons";
import { Shell } from "./Shell";
import { Source } from "./Source";
import { Stories } from "./Stories";
import s from "./today.module.css";

/**
 * AI at a glance: the leader on each benchmark across the top, one day's top stories, the day's own first in order of how much X
 * discussed them, the log of what AI itself achieved and the stories of the six days before, with the latest
 * breakthroughs, frontier releases and progress on the open problems beside them. Beside the date, arrows step to the day before and after, and a calendar opens to any day.
 */
export function Today({
  days,
  boards,
  pulse,
  side,
}: {
  days: Day[];
  boards: Standing[];
  pulse: ReactNode;
  side: ReactNode;
}) {
  const [date, setDate] = useState(days[0].date);
  const [open, setOpen] = useState(false);
  const i = Math.max(
    0,
    days.findIndex((d) => d.date === date),
  );
  const { feats, threads } = days[i];
  const order = (t: Day["threads"][number]) => [t.latest.date === date ? 0 : 1, t.latest.rank ?? Infinity];
  const stories = [...threads].sort((a, b) => {
    const [x, y] = [order(a), order(b)];
    return x[0] - y[0] || x[1] - y[1];
  });
  const key = (u: Update) => `${u.date} ${u.headline ?? u.why}`;
  const seen = new Set(threads.map((t) => key(t.latest)));
  const earlier = days
    .slice(i + 1, i + 7)
    .flatMap((d) =>
      d.threads
        .filter((t) => t.latest.date === d.date)
        .sort((a, b) => (a.latest.rank ?? Infinity) - (b.latest.rank ?? Infinity)),
    )
    .filter((t) => !seen.has(key(t.latest)) && seen.add(key(t.latest)))
    .slice(0, 5);
  const dates = days.map((d) => d.date);
  const pick = (d: string, top?: boolean) => {
    setDate(d);
    setOpen(false);
    if (top) scrollTo({ top: 0 });
  };
  const picker = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !picker.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <Shell
      side={side}
      top={
        <div className={s.ticker}>
          <div>
            {[false, true].map((copy) => (
              <div key={String(copy)} inert={copy} aria-hidden={copy || undefined}>
                {pulse}
                {boards.map((b) => (
                  <Link key={b.category} href={`/models#${b.category.toLowerCase()}`}>
                    <span className={s.category}>{b.category}</span>
                    <Model lab={b.rows[0].lab} model={b.rows[0].model} />
                    <span className={s.lead}>{b.rows[0].shown}</span>
                    <Moved move={b.rows[0].move} since={b.since} />
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>
      }
    >
      <header className={s.head}>
        <h1>
          <span className={s.weekday}>{formatDay(toDay(date), { weekday: "long" })}, </span>
          {formatDay(toDay(date), { month: "long", day: "numeric", year: "numeric" })}
        </h1>
        <div className={s.step} ref={picker}>
          <button
            type="button"
            aria-label="Day before"
            disabled={i >= days.length - 1}
            onClick={() => pick(dates[i + 1])}
          >
            <Chevron left />
          </button>
          <button type="button" aria-label="Day after" disabled={i <= 0} onClick={() => pick(dates[i - 1])}>
            <Chevron />
          </button>
          <button type="button" aria-label="Calendar" aria-expanded={open} onClick={() => setOpen(!open)}>
            <CalendarIcon />
          </button>
          {open && <Calendar key={date.slice(0, 7)} className={s.drop} dates={dates} date={date} setDate={pick} />}
        </div>
      </header>
      {threads.length > 0 && (
        <section key={`news${date}`} className={s.news} aria-label="Top stories">
          <Stories stories={stories} date={date} />
        </section>
      )}
      {feats.length > 0 && (
        <section key={`log${date}`} className={s.news}>
          <h2 className={s.heading}>Today&apos;s advancements</h2>
          <ul className={`${s.headlines} ${s.feats}`}>
            {feats.map((f, n) => (
              <Headline
                key={f.title}
                item={f}
                open={n === 0}
                fallback={f.title}
                star={f.breakthrough}
                byline={[f.org, f.field && f.field[0].toUpperCase() + f.field.slice(1)].filter(Boolean).join(" · ")}
              />
            ))}
          </ul>
        </section>
      )}
      {earlier.length > 0 && (
        <section key={`earlier${date}`} className={s.news}>
          <h2 className={s.heading}>Earlier</h2>
          <ul className={s.feed}>
            {earlier.map(({ title, latest: u }) => (
              <li key={key(u)}>
                {u.image && (
                  <a className={s.thumb} href={u.url} target="_blank" rel="noreferrer" tabIndex={-1}>
                    <img src={u.image.src} alt={u.image.alt} data-mark={u.image.mark || undefined} />
                  </a>
                )}
                <a className={s.story} href={u.url} target="_blank" rel="noreferrer">
                  {u.headline ?? title}
                </a>
                <span className={s.byline}>
                  {u.org} ·{" "}
                  <button type="button" onClick={() => pick(u.date, true)}>
                    {formatDay(toDay(u.date), { month: "short", day: "numeric" })}
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Shell>
  );
}

/** Places gained or lost since `since`, or new to the board. */
function Moved({ move, since }: { move?: Move; since?: string }) {
  if (move === undefined || move === 0) return null;
  const when = since && `since ${formatDay(toDay(since), { month: "short", day: "numeric" })}`;
  if (move === "new")
    return (
      <span className={s.moved} title={`New ${when}`}>
        new
      </span>
    );
  return (
    <span className={s.moved} data-up={move > 0} title={`${move > 0 ? "Up" : "Down"} ${Math.abs(move)} ${when}`}>
      {move > 0 ? "▲" : "▼"}
      {Math.abs(move)}
    </span>
  );
}

/** Matches the stylesheet's phone breakpoint, where an item opened by default stays closed. */
const PHONE = "(max-width: 600px)";

/** One item as a plain headline that opens to the full sentence and its source, and its image when it has one. */
function Headline({
  item,
  fallback,
  dated,
  star,
  byline,
  open = false,
}: {
  item: Update;
  fallback: string;
  dated?: boolean;
  star?: boolean;
  byline?: string;
  open?: boolean;
}) {
  const [toggled, setToggled] = useState<boolean>();
  const shown = toggled ?? open;
  const toggle = () => setToggled(!(toggled ?? (open && !matchMedia(PHONE).matches)));
  return (
    <li data-auto={(open && toggled === undefined) || undefined}>
      <button type="button" className={s.row} aria-expanded={shown} onClick={toggle}>
        <span>
          {item.headline ?? fallback}
          {star && <Star className={s.mark} />}
          {byline && <span className={s.byline}>{byline}</span>}
        </span>
      </button>
      {shown && item.image && <img className={s.photo} src={item.image.src} alt={item.image.alt} />}
      {shown && (
        <p className={s.detail}>
          {item.why} <Source update={item} dated={dated} unnamed={!!byline} />
        </p>
      )}
    </li>
  );
}
