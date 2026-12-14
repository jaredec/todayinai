import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";
import { buildSingularityIndex } from "@/lib/index-live";
import { IndexView, IndicatorChart } from "./IndexView";
import { readingFor } from "./readings";
import s from "../day.module.css";

export const metadata: Metadata = { title: "Singularity Index · Today in AI" };

export default function Page() {
  const { score, activeCount, comparisons, indicators, timeline, forces } = buildSingularityIndex();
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
          The Singularity Index tracks whether AI progress is slowing down, holding steady, or accelerating on a 0 to
          100 scale: <b>0–20</b> is extreme slowdown, <b>20–45</b> slowing, <b>45–55</b> steady, <b>55–80</b>{" "}
          accelerating, and <b>80–100</b> extreme acceleration. It is updated daily as the equal-weighted average of
          four independent AI signals: researcher sentiment on X, the 7-day pace of verified results in Today in AI,
          AGI timelines from Polymarket and Metaculus, and long-term capability, breakthrough, and frontier release
          trends.
        </p>
        <p className={s.indexProse}>
          Every daily reading from Dec 13, 2026 onward is archived permanently on the Timeline. Earlier 1-year history
          combines historical Polymarket AGI market odds, empirical breakthrough and release cadence, and major 2026
          sentiment milestones.
        </p>
      </section>

      <section className={s.indexSection} aria-labelledby="si-forces-heading">
        <h2 id="si-forces-heading" className={s.indexHeading}>
          What&apos;s driving the pace
        </h2>
        <div className={s.forcesGrid}>
          <div>
            <h3 className={s.forcesSub}>Accelerating</h3>
            <ul className={s.forcesList}>
              {forces.up.map((f) => (
                <li key={f.text}>
                  {f.text}{" "}
                  <a href={f.url} target="_blank" rel="noopener noreferrer">
                    {f.source}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className={s.forcesSub}>Holding back</h3>
            <ul className={s.forcesList}>
              {forces.down.map((f) => (
                <li key={f.text}>
                  {f.text}{" "}
                  <a href={f.url} target="_blank" rel="noopener noreferrer">
                    {f.source}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}
