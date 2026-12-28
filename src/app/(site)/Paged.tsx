"use client";

import { useState, type ReactNode } from "react";
import s from "./day.module.css";

const PAGE = 7;

/** Shows a week of days at a time. */
export function Paged({ days }: { days: ReactNode[] }) {
  const [shown, setShown] = useState(PAGE);
  return (
    <>
      <div id="today" className={s.feed}>
        {days.slice(0, shown)}
      </div>
      {shown < days.length && (
        <button type="button" className={s.loadMore} onClick={() => setShown((n) => n + PAGE)}>
          Earlier days
        </button>
      )}
    </>
  );
}
