import type { CSSProperties } from "react";
import { MathText } from "@/components/MathText";
import { creditsFor, fieldColor, type Entry } from "@/lib/log";
import { pictureFor } from "@/lib/pictures";
import s from "./day.module.css";

/** Its picture if it has one, a bold subject followed by its story, then a small line crediting who did it, linked to the source. */
export function EntryRow({ e, eager }: { e: Entry; eager: boolean }) {
  const credits = creditsFor(e);
  const picture = pictureFor(e);

  return (
    <li data-title={e.title} data-status={e.status}>
      {picture && (
        <img
          src={picture.src}
          width={picture.width}
          height={picture.height}
          alt={picture.caption}
          loading={eager ? "eager" : "lazy"}
          data-tall={picture.height >= picture.width}
          style={{ "--ratio": picture.width / picture.height } as CSSProperties}
        />
      )}
      <div>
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
          {picture && <div>Picture: {picture.caption}</div>}
        </div>
      </div>
    </li>
  );
}
