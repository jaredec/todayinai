"use client";

import type { ReactNode } from "react";
import type { Thread, Update } from "@/lib/today";
import { Headline } from "./Headline";
import { Source } from "./Source";
import s from "./today.module.css";

const key = (u: Update) => `${u.date} ${u.headline ?? u.why}`;

/**
 * A story at the head of a column: its picture, headline, what happened and its source, dated when it's from another
 * day than `date`; `big` for the page's lead.
 */
function Lead({
  thread: t,
  date,
  big,
}: {
  thread: Thread;
  date: string;
  big?: boolean;
}) {
  const u = t.latest;
  return (
    <article className={s.lead} data-big={big || undefined}>
      {u.image && (
        <a
          className={s.photo}
          href={u.url ?? u.image.src}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={-1}
        >
          <img
            src={u.image.src}
            alt={u.image.alt}
            data-mark={u.image.mark || undefined}
          />
        </a>
      )}
      <h2>{u.headline ?? t.title}</h2>
      <p>
        {u.why} <Source update={u} dated={u.date !== date} />
      </p>
    </article>
  );
}

/** Stories from the days before, each with its picture, headline and who and when; `when` renders the date. */
export function Earlier({
  threads,
  when,
}: {
  threads: Thread[];
  when: (u: Update) => ReactNode;
}) {
  return (
    <section>
      <h2 className={s.heading}>Earlier</h2>
      <ul className={s.feed}>
        {threads.map(({ title, latest: u }) => (
          <li key={key(u)}>
            {u.image && (
              <a
                className={s.thumb}
                href={u.url}
                target="_blank"
                rel="noreferrer"
                tabIndex={-1}
              >
                <img
                  src={u.image.src}
                  alt={u.image.alt}
                  data-mark={u.image.mark || undefined}
                />
              </a>
            )}
            <a
              className={s.story}
              href={u.url}
              target="_blank"
              rel="noreferrer"
            >
              {u.headline ?? title}
            </a>
            <span className={s.byline}>
              {u.org} · {when(u)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * The page in CNN Business's three columns: the lead story and the advancements (`feats`) in the wide center, the
 * other top stories on the left, the earlier stories and the sidebar's boxes (`side`) on the right. Without a second
 * story the center takes the left's place; on narrow screens the center comes first.
 */
export function Columns({
  stories,
  date,
  feats,
  earlier,
  side,
}: {
  stories: Thread[];
  date: string;
  feats: ReactNode;
  earlier: ReactNode;
  side: ReactNode;
}) {
  const [lead, second, ...rest] = stories;
  return (
    <div className={s.three} data-left={second ? undefined : "none"}>
      <div className={s.center}>
        {lead && <Lead thread={lead} date={date} big />}
        {feats}
      </div>
      {second && (
        <section className={s.left} aria-label="More top stories">
          <Lead thread={second} date={date} />
          {rest.length > 0 && (
            <ul className={s.headlines}>
              {rest.map((t) => (
                <Headline
                  key={key(t.latest)}
                  item={t.latest}
                  fallback={t.title}
                  dated={t.latest.date !== date}
                />
              ))}
            </ul>
          )}
        </section>
      )}
      <div className={s.right}>
        {earlier}
        {side}
      </div>
    </div>
  );
}
