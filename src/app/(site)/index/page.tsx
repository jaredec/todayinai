import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";
import { buildSingularityIndex } from "@/lib/index-live";
import { IndexView } from "./IndexView";
import { readingFor } from "./readings";
import s from "../day.module.css";

export const metadata: Metadata = { title: "Singularity Index · Today in AI" };

export default function Page() {
  const { score, activeCount, indicators, timeline } = buildSingularityIndex();
  const ordered = [...indicators].sort((a, b) => Number(a.score === null) - Number(b.score === null));

  return (
    <main className={s.page}>
      <IndexView score={score} activeCount={activeCount} points={timeline} />

      <ul className={s.indicators}>
        {ordered.map((ind) => {
          const active = ind.score !== null;
          const pct = active ? Math.round(ind.score!) : 0;
          const r = active ? readingFor(ind.score!) : null;
          return (
            <li key={ind.id} className={s.indicator} data-pending={!active || undefined}>
              <div className={s.indTop}>
                <span className={s.indName}>{ind.name}</span>
                <span className={s.indRight}>
                  {active && r ? (
                    <>
                      <span className={s.indReading} style={{ color: r.stroke }}>
                        {r.name}
                      </span>
                      <span className={s.indScore}>{pct}</span>
                    </>
                  ) : (
                    <>
                      <span className={s.indPending}>Pending</span>
                      <span className={s.indScore}>—</span>
                    </>
                  )}
                </span>
              </div>
              <div className={s.indBar} aria-hidden="true">
                <span className={s.indMid} />
                {active && r && <span className={s.indFill} style={{ width: `${pct}%`, background: r.stroke }} />}
              </div>
              <div className={s.indSub}>
                <span>{ind.stat}</span>
                <span className={s.indSources}>
                  {ind.sources.map((src, idx) => (
                    <Fragment key={src.label}>
                      {idx > 0 && " · "}
                      {src.url?.startsWith("http") ? (
                        <a href={src.url} target="_blank" rel="noopener noreferrer">
                          {src.label}
                        </a>
                      ) : src.url ? (
                        <Link href={src.url}>{src.label}</Link>
                      ) : (
                        <span>{src.label}</span>
                      )}
                    </Fragment>
                  ))}
                </span>
              </div>
            </li>
          );
        })}
      </ul>

      <p className={s.indexFoot}>
        Mean of {activeCount === 5 ? "5 signals" : `${activeCount} active signals`} · updated daily · 50 = steady, 75+ = extreme acceleration.
      </p>
    </main>
  );
}
