"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { dayHref } from "@/lib/days";

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

/** A "Calendar" link that opens a month of the days with entries, each linking to its own page. `days` is newest first. */
export function Calendar({ date, days }: { date?: string; days: string[] }) {
  const start = (date ?? days[0]).slice(0, 7);
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(start);
  const box = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (ev: PointerEvent) => {
      if (!box.current?.contains(ev.target as Node)) setOpen(false);
    };
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const [first, last] = [days[days.length - 1].slice(0, 7), days[0].slice(0, 7)];
  const shift = (by: number) => {
    const [y, m] = month.split("-").map(Number);
    setMonth(new Date(Date.UTC(y, m - 1 + by, 1)).toISOString().slice(0, 7));
  };

  return (
    <span className="calendar" ref={box}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => {
          setMonth(start);
          setOpen(!open);
        }}
      >
        Calendar
      </button>
      {open && (
        <div className="cal">
          <div className="head">
            <button type="button" aria-label="Previous month" onClick={() => shift(-1)} disabled={month <= first}>
              ←
            </button>
            {new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" })}
            <button type="button" aria-label="Next month" onClick={() => shift(1)} disabled={month >= last}>
              →
            </button>
          </div>
          <div className="grid">
            {WEEKDAYS.map((d, n) => (
              <b key={n}>{d}</b>
            ))}
            {cells(month).map((d, n) =>
              !d ? (
                <i key={n} />
              ) : days.includes(d) ? (
                <Link key={d} href={dayHref(d)} aria-current={d === date ? "date" : undefined} onClick={() => setOpen(false)}>
                  {Number(d.slice(8))}
                </Link>
              ) : (
                <span key={d}>{Number(d.slice(8))}</span>
              ),
            )}
          </div>
        </div>
      )}
    </span>
  );
}

/** The month's dates, padded at the start so the first lands on its weekday. */
function cells(month: string) {
  const [y, m] = month.split("-").map(Number);
  const pad = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return [...Array<null>(pad).fill(null), ...Array.from({ length: count }, (_, n) => `${month}-${String(n + 1).padStart(2, "0")}`)];
}
