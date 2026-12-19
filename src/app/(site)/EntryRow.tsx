"use client";

import { useState } from "react";
import { Star } from "@/components/Star";
import { MathText } from "@/components/MathText";
import { creditsFor, fieldColor, type Entry } from "@/lib/log";
import s from "./day.module.css";

export function EntryRow({ e }: { e: Entry }) {
  const [open, setOpen] = useState(false);
  const credits = creditsFor(e);
  const hasDetails = Boolean(e.explain || e.imageCaption);

  return (
    <div className={s.entryLine}>
      {e.image && (
        <img className={s.entryShot} src={e.image} alt={e.imageCaption ?? ""} loading="lazy" />
      )}
      <div className={s.entryBody}>
        <p>
          {e.breakthrough && <Star />}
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
              <span className={s.claimed}>Claimed</span>
            </span>
          )}
          {hasDetails && (
            <span>
              <span className={s.sep} aria-hidden="true">
                ·
              </span>
              <button
                type="button"
                className={s.explainBtn}
                aria-expanded={open}
                onClick={() => setOpen((v) => !v)}
              >
                {open ? "Hide" : "Explain"}
              </button>
            </span>
          )}
        </div>
        {hasDetails && open && (
          <div className={s.explainBox}>
            {e.explain && (
              <div className={s.explainText}>
                <MathText text={e.explain} />
              </div>
            )}
            {e.imageCaption && <p className={s.explainCaption}>{e.imageCaption}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
