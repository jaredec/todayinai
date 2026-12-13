"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Calendar } from "./Calendar";
import s from "./day.module.css";

/** The calendar button beside the date; picking a day opens its page. */
export function Picker({ days, date }: { days: string[]; date: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div className={s.picker} ref={box}>
      <button type="button" aria-label="Pick a day" aria-expanded={open} onClick={() => setOpen(!open)}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect width="18" height="18" x="3" y="4" rx="2" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
      </button>
      {open && (
        <Calendar
          dates={days}
          date={date}
          setDate={(d) => {
            setOpen(false);
            router.push(d === days[0] ? "/" : `/day/${d}`);
          }}
        />
      )}
    </div>
  );
}
