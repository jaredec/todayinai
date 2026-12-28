import type { Metadata, Viewport } from "next";
import type { CSSProperties } from "react";
import { FEATS, shortDay } from "@/lib/feats";
import s from "./three.module.css";

export const metadata: Metadata = { title: "Quick log · Today in AI" };
export const viewport: Viewport = { themeColor: "#fcfcfa" };

export default function Page() {
  return (
    <div className={s.page}>
      <h1 className={s.top}>Today in AI</h1>
      <main className={s.grid}>
        {FEATS.map((f, i) => (
          <article key={f.day} className={s.feat}>
            {f.picture ? (
              <img
                src={`/images/directions/${f.picture.name}-small.jpg`}
                width={640}
                height={480}
                alt={f.picture.alt}
                loading={i < 8 ? "eager" : "lazy"}
              />
            ) : (
              <p className={s.tile} data-ink={f.color.ink} style={{ "--bg": f.color.bg } as CSSProperties}>
                <b>{f.mark.big}</b> {f.mark.small}
              </p>
            )}
            <p className={s.quick}>{f.quick}</p>
            <p className={s.small}>
              <span>{shortDay(f.day)}</span>
              {f.unconfirmed && <b>Unconfirmed</b>}
              <a href={f.source.url} target="_blank" rel="noopener noreferrer">
                Source
              </a>
            </p>
          </article>
        ))}
      </main>
    </div>
  );
}
