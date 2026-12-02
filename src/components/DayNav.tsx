"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { dayHref } from "@/lib/days";

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

/**
 * Arrows to the days on either side and a month calendar of the days with entries, in a fixed spot above the list.
 * Without a `date` (the week view) the arrows keep their space but hide, so the calendar stays put.
 */
export function DayNav({ date, days }: { date?: string; days: string[] }) {
  const router = useRouter();
  const i = date ? days.indexOf(date) : -1;
  const [older, newer] = date ? [days[i + 1], days[i - 1]] : [];
  const start = (date ?? days[0]).slice(0, 7);
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(start);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") return setOpen(false);
      if (ev.metaKey || ev.ctrlKey || ev.altKey || (ev.target as HTMLElement).isContentEditable) return;
      const to = ev.key === "ArrowLeft" ? older : ev.key === "ArrowRight" ? newer : undefined;
      if (to) router.push(dayHref(to));
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [older, newer, days, router]);

  useEffect(() => {
    if (!open) return;
    const onDown = (ev: PointerEvent) => {
      if (!box.current?.contains(ev.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const [first, last] = [days[days.length - 1].slice(0, 7), days[0].slice(0, 7)];
  const shift = (by: number) => {
    const [y, m] = month.split("-").map(Number);
    setMonth(new Date(Date.UTC(y, m - 1 + by, 1)).toISOString().slice(0, 7));
  };

  return (
    <div className="daynav" ref={box}>
      <Arrow to={older && dayHref(older)} label="Previous day" path="m15 18-6-6 6-6" hidden={!date} />
      <Arrow to={newer && dayHref(newer)} label="Next day" path="m9 18 6-6-6-6" hidden={!date} />
      <button
        type="button"
        aria-label="Calendar"
        aria-expanded={open}
        onClick={() => {
          setMonth(start);
          setOpen(!open);
        }}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
      </button>
      {open && (
        <div className="cal">
          <div className="head">
            <Shift show={month > first} label="Previous month" path="m15 18-6-6 6-6" onClick={() => shift(-1)} />
            {new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" })}
            <Shift show={month < last} label="Next month" path="m9 18 6-6-6-6" onClick={() => shift(1)} />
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
    </div>
  );
}

/** The month's dates, padded at the start so the first lands on its weekday. */
function cells(month: string) {
  const [y, m] = month.split("-").map(Number);
  const pad = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return [...Array<null>(pad).fill(null), ...Array.from({ length: count }, (_, n) => `${month}-${String(n + 1).padStart(2, "0")}`)];
}

/** An arrow that keeps its place when there is nowhere to go. */
function Arrow({ to, label, path, hidden }: { to?: string; label: string; path: string; hidden?: boolean }) {
  const icon = (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={path} />
    </svg>
  );
  return to && !hidden ? (
    <Link href={to} aria-label={label}>
      {icon}
    </Link>
  ) : (
    <span className={hidden ? "gone" : "off"} aria-hidden="true">
      {icon}
    </span>
  );
}

function Shift({ show, label, path, onClick }: { show: boolean; label: string; path: string; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} disabled={!show}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={path} />
      </svg>
    </button>
  );
}
