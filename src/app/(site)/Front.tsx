"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { formatDay, toDay } from "@/lib/metrics";
import type { Day, Thread, Update } from "@/lib/today";
import { Columns, Earlier } from "./Columns";
import { Byline, Headline } from "./Headline";
import { Shell } from "./Shell";
import s from "./today.module.css";

const STORIES = 7;
/** On a light day the top stories reach back until there are at least this many. */
const ENOUGH = 5;
const FEATS = 6;
const EARLIER = 5;

const short = (date: string) =>
  formatDay(toDay(date), { month: "short", day: "numeric" });
const key = (u: Update) => `${u.date} ${u.headline ?? u.why}`;
const byRank = (a: Thread, b: Thread) =>
  (a.latest.rank ?? Infinity) - (b.latest.rank ?? Infinity);

/**
 * The front page: what's happening in AI now, across days rather than one at a time. The top stories are the newest
 * list's, most discussed first, filled out with the day before's; then the newest advancements, each dated; then
 * stories from the days before; with the latest breakthroughs, frontier releases and progress on the open problems
 * on the right. The archive, one day at a time, is at /archive.
 */
export function Front({
  days,
  ribbon,
  side,
}: {
  days: Day[];
  ribbon: ReactNode;
  side: ReactNode;
}) {
  const told = days.filter((d) => d.threads.length);
  const seen = new Set<string>();
  const fresh = (t: Thread) =>
    !seen.has(key(t.latest)) && !!seen.add(key(t.latest));
  const own = (d: Day) =>
    d.threads.filter((t) => t.latest.date === d.date).sort(byRank);
  const stories: Thread[] = [];
  let used = 0;
  while (
    used < told.length &&
    (used < 2 || stories.length < ENOUGH) &&
    stories.length < STORIES
  ) {
    const d = told[used];
    const carried = used
      ? []
      : d.threads.filter((t) => t.latest.date !== d.date).sort(byRank);
    stories.push(
      ...[...own(d), ...carried]
        .filter(fresh)
        .slice(0, STORIES - stories.length),
    );
    used++;
  }
  const earlier = told
    .slice(used, used + 6)
    .flatMap(own)
    .filter(fresh)
    .slice(0, EARLIER);
  const feats = days.flatMap((d) => d.feats).slice(0, FEATS);

  return (
    <Shell top={ribbon}>
      <Columns
        stories={stories}
        date=""
        side={side}
        feats={
          <section>
            {feats.length > 0 && (
              <>
                <h2 className={s.heading}>Latest advancements</h2>
                <ul className={`${s.headlines} ${s.feats}`}>
                  {feats.map((f, n) => (
                    <Headline
                      key={`${f.date} ${f.title}`}
                      item={f}
                      open={n === 0}
                      fallback={f.title}
                      star={f.breakthrough}
                      byline={<Byline feat={f} date={short(f.date)} />}
                    />
                  ))}
                </ul>
              </>
            )}
            <p className={s.past}>
              <Link href="/archive">Archive</Link>
            </p>
          </section>
        }
        earlier={
          earlier.length > 0 && (
            <Earlier threads={earlier} when={(u) => short(u.date)} />
          )
        }
      />
    </Shell>
  );
}
