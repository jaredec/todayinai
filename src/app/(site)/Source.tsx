import { formatDay, toDay } from "@/lib/metrics";
import type { Update } from "@/lib/today";
import s from "./today.module.css";

/** Who said it, linked to the source, with its date when `dated`, and its year too when that's `"year"`. */
export function Source({ update, dated }: { update: Update; dated?: boolean | "year" }) {
  const day = formatDay(toDay(update.date), {
    month: "short",
    day: "numeric",
    ...(dated === "year" && { year: "numeric" }),
  });
  const label = dated ? `${update.org}, ${day}` : update.org;
  return update.url ? (
    <a className={s.source} href={update.url} target="_blank" rel="noopener noreferrer">
      {label}
    </a>
  ) : (
    <span className={s.source}>{label}</span>
  );
}
