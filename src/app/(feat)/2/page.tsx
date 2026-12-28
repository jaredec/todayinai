import type { Metadata, Viewport } from "next";
import { FEATS, longDay } from "@/lib/feats";
import { Strike } from "./Strike";
import s from "./two.module.css";

export const metadata: Metadata = { title: "Before and now · Today in AI" };
export const viewport: Viewport = { themeColor: "#fcfcfa" };

export default function Page() {
  return (
    <div className={s.page}>
      <header className={s.top}>
        <h1>Today in AI</h1>
      </header>
      <main>
        {FEATS.map((f) => (
          <article key={f.day} className={s.feat}>
            <p className={s.date}>{longDay(f.day)}</p>
            <p className={s.mark}>
              <b>{f.mark.big}</b> {f.mark.small}
            </p>
            <div className={s.words}>
              <p className={s.before}>{f.stillTrue ? f.before : <Strike>{f.before}</Strike>}</p>
              <p className={s.now}>{f.now}</p>
              <p className={s.small}>
                {f.unconfirmed && <b>Unconfirmed</b>}
                <a href={f.source.url} target="_blank" rel="noopener noreferrer">
                  {f.source.name}
                </a>
              </p>
            </div>
            {f.picture && (
              <img
                className={s.picture}
                src={`/images/directions/${f.picture.name}-small.jpg`}
                width={640}
                height={480}
                alt={f.picture.alt}
                loading="lazy"
              />
            )}
          </article>
        ))}
      </main>
    </div>
  );
}
