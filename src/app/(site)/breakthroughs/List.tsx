"use client";

import { useState } from "react";
import { formatDay, toDay } from "@/lib/metrics";
import type { Feat } from "@/lib/today";
import { Mark } from "../Model";
import { Source } from "../Source";
import s from "../today.module.css";

/** Every breakthrough, newest first, by name and date; each opens to what happened. */
export function List({ breakthroughs }: { breakthroughs: (Feat & { icon?: string })[] }) {
  const [open, setOpen] = useState<string[]>([]);

  return (
    <ul className={s.list}>
      {breakthroughs.map((b) => {
        const shown = open.includes(b.title);
        return (
          <li key={b.title}>
            <button
              type="button"
              className={s.row}
              aria-expanded={shown}
              onClick={() => setOpen(shown ? open.filter((t) => t !== b.title) : [...open, b.title])}
            >
              <Mark icon={b.icon} title={b.title} />
              <span className={s.when}>
                {formatDay(toDay(b.date), { month: "short", day: "numeric", year: "numeric" })}
              </span>
            </button>
            {shown && (
              <p className={s.detail}>
                {b.why} <Source update={b} />
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
