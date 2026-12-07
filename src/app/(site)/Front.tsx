"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { formatDay, toDay } from "@/lib/metrics";
import type { Day, Thread, Update } from "@/lib/today";
import { Shell } from "./Shell";
import { Stories } from "./Stories";
import { Headline } from "./Today";
import s from "./today.module.css";

const STORIES = 7;
/** On a light day the top stories reach back until there are at least this many. */
const ENOUGH = 5;
const FEATS = 6;
const EARLIER = 5;

const short = (date: string) => formatDay(toDay(date), { month: "short", day: "numeric" });
const key = (u: Update) => `${u.date} ${u.headline ?? u.why}`;
const byRank = (a: Thread, b: Thread) => (a.latest.rank ?? Infinity) - (b.latest.rank ?? Infinity);

/**
 * The front page: what's happening in AI now, across days rather than one at a time. The top stories are the newest
 * list's, most discussed first, filled out with the day before's; then the newest advancements, each dated; then
 * stories from the days before; with the latest breakthroughs, frontier releases and progress on the open problems
 * beside them. Past days, one at a time, are at /days.
 */
export function Front({ days, ribbon, side }: { days: Day[]; ribbon: ReactNode; side: ReactNode }) {
  const told = days.filter((d) => d.threads.length);
  const seen = new Set<string>();
  const fresh = (t: Thread) => !seen.has(key(t.latest)) && !!seen.add(key(t.latest));
  const own = (d: Day) => d.threads.filter((t) => t.latest.date === d.date).sort(byRank);
  const stories: Thread[] = [];
  let used = 0;
  while (used < told.length && (used < 2 || stories.length < ENOUGH) && stories.length < STORIES) {
    const d = told[used];
    const carried = used ? [] : d.threads.filter((t) => t.latest.date !== d.date).sort(byRank);
    stories.push(...[...own(d), ...carried].filter(fresh).slice(0, STORIES - stories.length));
    used++;
  }
  const earlier = told
    .slice(used, used + 6)
    .flatMap(own)
    .filter(fresh)
    .slice(0, EARLIER);
  const feats = days.flatMap((d) => d.feats).slice(0, FEATS);

  return (
    <Shell side={side} top={ribbon}>
      {stories.length > 0 && (
        <section className={s.news} aria-label="Top stories">
          <Stories stories={stories} date="" />
        </section>
      )}
      {feats.length > 0 && (
        <section className={s.news}>
          <h2 className={s.heading}>Latest advancements</h2>
          <ul className={`${s.headlines} ${s.feats}`}>
            {feats.map((f, n) => (
              <Headline
                key={`${f.date} ${f.title}`}
                item={f}
                open={n === 0}
                fallback={f.title}
                star={f.breakthrough}
                byline={[f.org, f.field && f.field[0].toUpperCase() + f.field.slice(1), short(f.date)]
                  .filter(Boolean)
                  .join(" · ")}
              />
            ))}
          </ul>
        </section>
      )}
      {earlier.length > 0 && (
        <section className={s.news}>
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
                  {u.org} · {short(u.date)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className={s.past}>
        <Link href="/days">Past days</Link>
      </p>
    </Shell>
  );
}
