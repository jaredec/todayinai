"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Entry } from "@/lib/log";
import { EntryRow } from "./EntryRow";
import { Picker } from "./Picker";
import s from "./day.module.css";

export type DayGroup = {
  date: string;
  label: string;
  shortLabel: string;
  monthDay: string;
  highlights: Entry[];
  rest: Entry[];
  total: number;
};

const PAGE_DAYS = 7;
const RAIL_DAYS = 8;
const ALSO_LIMIT = 8;

const FIELD_ORDER = [
  "math",
  "computer science",
  "biology",
  "medicine",
  "security",
  "physics",
  "chemistry",
  "engineering",
] as const;

function fieldLabel(field: string) {
  return field.charAt(0).toUpperCase() + field.slice(1);
}

export function Feed({ days, groups }: { days: string[]; groups: DayGroup[] }) {
  const [shown, setShown] = useState(PAGE_DAYS);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [activeDay, setActiveDay] = useState<string>(groups[0]?.date ?? "");
  const [fieldFilter, setFieldFilter] = useState<string | null>(null);

  const availableFields = useMemo(() => {
    const present = new Set<string>();
    for (const g of groups) {
      for (const e of g.highlights) if (e.field) present.add(e.field);
      for (const e of g.rest) if (e.field) present.add(e.field);
    }
    const ordered: string[] = [];
    for (const f of FIELD_ORDER) if (present.has(f)) ordered.push(f);
    for (const f of present) if (!ordered.includes(f)) ordered.push(f);
    return ordered;
  }, [groups]);

  const filteredGroups = useMemo(() => {
    if (!fieldFilter) return groups;
    return groups
      .map((g) => {
        const all = [...g.highlights, ...g.rest].filter((e) => e.field === fieldFilter);
        return {
          ...g,
          highlights: all.slice(0, 3),
          rest: all.slice(3),
          total: all.length,
        };
      })
      .filter((g) => g.total > 0);
  }, [groups, fieldFilter]);

  const visible = filteredGroups.slice(0, shown);
  const remaining = filteredGroups.length - visible.length;

  const railDays = filteredGroups.slice(0, RAIL_DAYS);

  // Right-rail "Also that day" pulls secondary entries from the top visible days
  const alsoItems = useMemo(() => {
    const items: { date: string; monthDay: string; entry: Entry }[] = [];
    for (const g of visible) {
      for (const entry of g.rest) {
        items.push({ date: g.date, monthDay: g.monthDay, entry });
        if (items.length >= ALSO_LIMIT) return items;
      }
    }
    return items;
  }, [visible]);

  const toggleDay = (date: string) =>
    setExpanded((prev) => ({ ...prev, [date]: !prev[date] }));

  const jumpToDay = (date: string) => {
    setActiveDay(date);
    const idx = filteredGroups.findIndex((g) => g.date === date);
    if (idx >= shown) setShown(idx + 1);
    requestAnimationFrame(() => {
      const el = document.getElementById(`day-${date}`);
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const revealAlsoEntry = (date: string, title: string) => {
    setActiveDay(date);
    setExpanded((prev) => ({ ...prev, [date]: true }));
    requestAnimationFrame(() => {
      const el = document.querySelector<HTMLElement>(`#day-${date} [data-title="${CSS.escape(title)}"]`);
      (el ?? document.getElementById(`day-${date}`))?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  };

  return (
    <main className={s.page}>
      <div className={s.shell}>
        <aside className={s.railLeft} aria-label="Browse days and fields">
          <div className={s.railBlock}>
            <div className={s.railLabel}>Days</div>
            <ul className={s.railList}>
              {railDays.map((g) => (
                <li key={g.date}>
                  <button
                    type="button"
                    className={s.railRow}
                    aria-current={activeDay === g.date ? "true" : undefined}
                    onClick={() => jumpToDay(g.date)}
                  >
                    <span>{g.monthDay}</span>
                    <span className={s.railNum}>{g.total}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className={s.railBlock}>
            <div className={s.railLabelRow}>
              <span className={s.railLabel}>Fields</span>
              {fieldFilter && (
                <button type="button" className={s.railClear} onClick={() => setFieldFilter(null)}>
                  Clear
                </button>
              )}
            </div>
            <ul className={s.railList}>
              {availableFields.map((f) => {
                const selected = fieldFilter === f;
                return (
                  <li key={f}>
                    <button
                      type="button"
                      className={s.railRow}
                      aria-pressed={selected}
                      onClick={() => {
                        setFieldFilter(selected ? null : f);
                        setShown(PAGE_DAYS);
                      }}
                    >
                      <span>{fieldLabel(f)}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>

        <div className={s.shellMain}>
          <div id="today" className={s.feed}>
            {visible.map((g, idx) => {
              const isOpen = !!expanded[g.date];

              return (
                <section key={g.date} id={`day-${g.date}`} className={s.feedDay}>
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
                        <EntryRow e={e} />
                      </li>
                    ))}
                  </ul>

                  {g.rest.length > 0 && (
                    <div className={s.moreWrap}>
                      {isOpen && (
                        <ul className={s.wireList}>
                          {g.rest.map((e) => (
                            <li key={e.title} data-title={e.title} data-status={e.status}>
                              <EntryRow e={e} />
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
        </div>

        <aside className={s.railRight} aria-label="Also that day">
          {alsoItems.length > 0 && (
            <div className={s.railBlock}>
              <div className={s.railLabel}>Also that day</div>
              <ul className={s.alsoList}>
                {alsoItems.map(({ date, monthDay, entry }) => (
                  <li key={`${date}-${entry.title}`}>
                    <button
                      type="button"
                      className={s.alsoItem}
                      onClick={() => revealAlsoEntry(date, entry.title)}
                    >
                      <span className={s.alsoTitle}>{entry.title}</span>
                      <span className={s.alsoMeta}>
                        {monthDay}
                        {entry.status === "claimed" ? " · Claimed" : ""}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
