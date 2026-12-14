import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";
import { buildSingularityIndex } from "@/lib/index-live";
import { IndexView, IndicatorChart } from "./IndexView";
import { readingFor } from "./readings";
import s from "../day.module.css";

export const metadata: Metadata = { title: "Singularity Index · Today in AI" };

export default function Page() {
  const { score, activeCount, comparisons, indicators, timeline } = buildSingularityIndex();
  const ordered = [...indicators].sort((a, b) => Number(a.score === null) - Number(b.score === null));

  return (
    <main className={s.page}>
      <IndexView score={score} points={timeline} comparisons={comparisons} />

      <section className={s.indexSection} aria-labelledby="si-indicators-heading">
        <h2 id="si-indicators-heading" className={s.indexHeading}>
          {activeCount} Singularity Index indicators
        </h2>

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

                <p className={s.indDesc}>
                  {ind.description}{" "}
                  <span className={s.indSources}>
                    (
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
                    )
                  </span>
                </p>

                <div className={s.indBar} aria-hidden="true">
                  <span className={s.indMid} />
                  {active && r && <span className={s.indFill} style={{ width: `${pct}%`, background: r.stroke }} />}
                </div>

                {active && r && ind.series.length >= 2 && (
                  <IndicatorChart name={ind.name} points={ind.series} accent={r.stroke} />
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <section className={s.indexSection} aria-labelledby="si-method-heading">
        <h2 id="si-method-heading" className={s.indexHeading}>
          How the Singularity Index is calculated
        </h2>
        <p className={s.indexProse}>
          An equal-weighted daily average of the four signals above on a 0 to 100 scale, where <b>50</b> is steady
          progress and <b>80+</b> is extreme acceleration. Daily readings are archived from Dec 13, 2026 onward;
          earlier 1-year history blends historical Polymarket AGI odds, breakthrough and release pace, and key 2026
          sentiment milestones.
        </p>
      </section>
    </main>
  );
}
