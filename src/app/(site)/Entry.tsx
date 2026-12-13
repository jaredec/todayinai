"use client";

import { useState } from "react";
import { Star } from "@/components/Star";
import type { Entry as Item } from "@/lib/log";
import s from "./day.module.css";

/** Matches the stylesheet's phone breakpoint, where an entry opened by default stays closed. */
const PHONE = "(max-width: 600px)";

/** One entry as its headline and field, opening to the full sentence and its source. */
export function Entry({ entry: e, color, open = false }: { entry: Item; color?: string; open?: boolean }) {
  const [toggled, setToggled] = useState<boolean>();
  const shown = toggled ?? open;
  const toggle = () => setToggled(!(toggled ?? (open && !matchMedia(PHONE).matches)));

  return (
    <li data-title={e.title} data-auto={(open && toggled === undefined) || undefined}>
      <button type="button" className={s.row} aria-expanded={shown} onClick={toggle}>
        <span>
          {e.breakthrough && <Star />}
          {e.headline ?? e.title}
          {e.field && (
            <span className={s.field} style={{ color }}>
              {e.field[0].toUpperCase() + e.field.slice(1)}
            </span>
          )}
        </span>
      </button>
      <p className={s.detail} hidden={!shown}>
        {e.why}{" "}
        {e.url ? (
          <a href={e.url} target="_blank" rel="noopener noreferrer">
            {e.org}
          </a>
        ) : (
          e.org
        )}
      </p>
    </li>
  );
}
