"use client";

import { useState, type ReactNode } from "react";
import { Star } from "@/components/Star";
import { dailyColor } from "@/lib/logos";
import type { Feat, Update } from "@/lib/today";
import { Source } from "./Source";
import s from "./today.module.css";

/** An advancement's byline: who did it, its field in that science's color, and its date when given. */
export function Byline({ feat: f, date }: { feat: Feat; date?: string }) {
  const parts: ReactNode[] = [
    f.org,
    f.field && (
      <span key="field" style={{ color: dailyColor(f.field) }}>
        {f.field[0].toUpperCase() + f.field.slice(1)}
      </span>
    ),
    date,
  ].filter(Boolean);
  return <>{parts.flatMap((p, i) => (i ? [" · ", p] : [p]))}</>;
}

/** Matches the stylesheet's phone breakpoint, where an item opened by default stays closed. */
const PHONE = "(max-width: 600px)";

/** One item as a plain headline that opens to the full sentence and its source, and its image when it has one. */
export function Headline({
  item,
  fallback,
  dated,
  star,
  byline,
  open = false,
}: {
  item: Update;
  fallback: string;
  dated?: boolean;
  star?: boolean;
  byline?: ReactNode;
  open?: boolean;
}) {
  const [toggled, setToggled] = useState<boolean>();
  const shown = toggled ?? open;
  const toggle = () =>
    setToggled(!(toggled ?? (open && !matchMedia(PHONE).matches)));
  return (
    <li data-auto={(open && toggled === undefined) || undefined}>
      <button
        type="button"
        className={s.row}
        aria-expanded={shown}
        onClick={toggle}
      >
        <span>
          {item.headline ?? fallback}
          {star && <Star className={s.mark} />}
          {byline && <span className={s.byline}>{byline}</span>}
        </span>
      </button>
      {shown && item.image && (
        <img className={s.photo} src={item.image.src} alt={item.image.alt} />
      )}
      {shown && (
        <p className={s.detail}>
          {item.why} <Source update={item} dated={dated} unnamed={!!byline} />
        </p>
      )}
    </li>
  );
}
