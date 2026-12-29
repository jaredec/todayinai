"use client";

import { useState } from "react";
import { formatDay, fromDay, isoDay, toDay } from "@/lib/metrics";
import s from "./day.module.css";

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

/** A month at a time, opening on the newest; each day with entries links to its place on the page. */
export function Calendar({ dates, onPick }: { dates: string[]; onPick: () => void }) {
  const months = [...new Set(dates.map((d) => d.slice(0, 7)))].sort();
  const [month, setMonth] = useState(months[months.length - 1]);
  const i = months.indexOf(month);
  const first = toDay(`${month}-01`);
  const [y, m] = month.split("-").map(Number);
  const length = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const lead = fromDay(first).getUTCDay();
  const have = new Set(dates);

  return (
    <div className={s.calendar}>
      <div className={s.month}>
        <span>{formatDay(first, { month: "long", year: "numeric" })}</span>
        <button type="button" aria-label="Previous month" disabled={i <= 0} onClick={() => setMonth(months[i - 1])}>
          ‹
        </button>
        <button
          type="button"
          aria-label="Next month"
          disabled={i >= months.length - 1}
          onClick={() => setMonth(months[i + 1])}
        >
          ›
        </button>
      </div>
      <div className={s.grid}>
        {WEEKDAYS.map((w, j) => (
          <small key={j}>{w}</small>
        ))}
        {Array.from({ length: lead }, (_, j) => (
          <span key={`lead${j}`} />
        ))}
        {Array.from({ length }, (_, j) => {
          const d = isoDay(first + j);
          return have.has(d) ? (
            <a key={d} href={`#${d}`} onClick={onPick}>
              {j + 1}
            </a>
          ) : (
            <span key={d}>{j + 1}</span>
          );
        })}
      </div>
    </div>
  );
}
