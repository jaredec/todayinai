import { MathText } from "@/components/MathText";
import { creditsFor, fieldColor, type Entry } from "@/lib/log";
import s from "./day.module.css";

/** A bold subject followed by its story, then a small line crediting who did it, linked to the source. */
export function EntryRow({ e }: { e: Entry }) {
  const credits = creditsFor(e);

  return (
    <li data-title={e.title} data-status={e.status}>
      <p>
        <b>
          <MathText text={e.title} />.
        </b>{" "}
        <MathText text={e.why} />
      </p>
      <div className={s.meta}>
        {e.field && (
          <span className={s.field} style={{ color: fieldColor(e.field) }}>
            {e.field[0].toUpperCase() + e.field.slice(1)}
          </span>
        )}
        {credits.map((c, j) => (
          <span key={j}>
            {(e.field || j > 0) && (
              <span className={s.sep} aria-hidden="true">
                ·
              </span>
            )}
            {c.link && e.url ? (
              <a href={e.url} target="_blank" rel="noopener noreferrer">
                {c.text}
              </a>
            ) : (
              c.text
            )}
          </span>
        ))}
        {e.status === "claimed" && (
          <span>
            <span className={s.sep} aria-hidden="true">
              ·
            </span>
            <span className={s.claimed}>Unconfirmed</span>
          </span>
        )}
      </div>
    </li>
  );
}
