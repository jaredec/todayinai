"use client";

import Link from "next/link";
import { useState } from "react";
import { Star } from "@/components/Star";
import { MathText } from "@/components/MathText";
import { creditsFor, fieldColor, type Entry } from "@/lib/log";
import { Picker } from "./Picker";
import s from "./day.module.css";

export type DayGroup = {
  date: string;
  label: string;
  shortLabel: string;
  highlights: Entry[];
  rest: Entry[];
  total: number;
};

const PAGE_DAYS = 7;

function EntryText({ e }: { e: Entry }) {
  const credits = creditsFor(e);
  return (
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
  );
}

export function Feed({ days, groups }: { days: string[]; groups: DayGroup[] }) {
  const [shown, setShown] = useState(PAGE_DAYS);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const visible = groups.slice(0, shown);
  const remaining = groups.length - visible.length;

  const toggleDay = (date: string) =>
    setExpanded((prev) => ({ ...prev, [date]: !prev[date] }));

  return (
    <main className={s.page}>
      <div id="today" className={s.feed}>
        {visible.map((g, idx) => {
          const isOpen = !!expanded[g.date];

          return (
            <section key={g.date} className={s.feedDay}>
              <div className={s.dayBar}>
                <h2>
                  <Link href={`/day/${g.date}`}>{g.label}</Link>
                </h2>
                <div className={s.dayBarRight}>
                  <span className={s.count}>
                    {g.total} {g.total === 1 ? "entry" : "entries"}
                  </span>
                  {idx === 0 && <Picker days={days} date={days[0]} />}
                </div>
              </div>

              <ul className={s.feedList}>
                {g.highlights.map((e) => (
                  <li key={e.title} data-title={e.title} data-status={e.status}>
                    <EntryText e={e} />
                  </li>
                ))}
              </ul>

              {g.rest.length > 0 && (
                <div className={s.moreWrap}>
                  {isOpen && (
                    <ul className={s.wireList}>
                      {g.rest.map((e) => (
                        <li key={e.title} data-title={e.title} data-status={e.status}>
                          <EntryText e={e} />
                        </li>
                      ))}
                    </ul>
                  )}
                  <button
                    type="button"
                    className={s.moreBtn}
                    aria-expanded={isOpen}
                    onClick={() => toggleDay(g.date)}
                  >
                    {isOpen
                      ? `Hide ${g.rest.length} more`
                      : `+ ${g.rest.length} more from ${g.shortLabel}`}
                  </button>
                </div>
              )}
            </section>
          );
        })}
      </div>

      {remaining > 0 && (
        <div className={s.loadMoreWrap}>
          <button
            type="button"
            className={s.loadMore}
            onClick={() => setShown((n) => n + PAGE_DAYS)}
          >
            Earlier days ({remaining} more)
          </button>
        </div>
      )}
    </main>
  );
}
