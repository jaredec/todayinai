import type { Metadata } from "next";
import { buildSingularityIndex } from "@/lib/index-live";
import { IndexView, IndicatorCard } from "./IndexView";
import { READINGS, readingFor } from "./readings";
import s from "../day.module.css";

export const metadata: Metadata = { title: "Singularity Index · Today in AI" };

export default function Page() {
  const { score, activeCount, comparisons, indicators, timeline } = buildSingularityIndex();
  const ordered = [...indicators].sort((a, b) => Number(a.score === null) - Number(b.score === null));
  const activeBand = readingFor(score);

  return (
    <main className={s.page}>
      <div className={s.shell}>
        <aside className={s.railLeft} aria-label="Signals">
          <div className={s.railBlock}>
            <div className={s.railLabel}>Signals</div>
            <ul className={s.railList}>
              {ordered.map((ind) => (
                <li key={ind.id}>
                  <a href={`#si-ind-${ind.id}`} className={s.railRow}>
                    <span>{ind.name}</span>
                    <span className={s.railNum}>{ind.score !== null ? Math.round(ind.score) : "—"}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className={s.railBlock}>
            <div className={s.railLabel}>Notes</div>
            <ul className={s.railList}>
              <li>
                <a href="#si-method-heading" className={s.railRow}>
                  <span>How it is calculated</span>
                </a>
              </li>
            </ul>
          </div>
        </aside>

        <div className={s.shellMain}>
          <div className={s.head}>
            <h1>Singularity Index</h1>
          </div>

          <IndexView score={score} points={timeline} comparisons={comparisons} />

          <section className={s.indexSection} aria-labelledby="si-indicators-heading">
            <h2 id="si-indicators-heading" className={s.indexHeading}>
              {activeCount} indicators
            </h2>

            <ol className={s.indicators}>
              {ordered.map((ind, idx) => (
                <IndicatorCard key={ind.id} ind={ind} index={idx + 1} />
              ))}
            </ol>
          </section>

          <section className={s.indexSection} aria-labelledby="si-method-heading">
            <h2 id="si-method-heading" className={s.indexHeading}>
              How it is calculated
            </h2>
            <p className={s.indexProse}>
              An equal-weighted daily average of the four signals above on a 0 to 100 scale, where <b>50</b> is steady
              and <b>80+</b> is extreme acceleration. Daily readings are archived from Dec 13, 2026 onward; earlier
              1-year history blends historical Polymarket AGI odds, breakthrough and release pace, and key 2026
              sentiment milestones.
            </p>
          </section>
        </div>

        <aside className={s.railRight} aria-label="Scale">
          <div className={s.railBlock}>
            <div className={s.railLabel}>Scale</div>
            <ul className={s.railList}>
              {[...READINGS].reverse().map((band) => {
                const isActive = band.name === activeBand.name;
                const range = band.to === 100 ? `${band.from}–100` : `${band.from}–${band.to - 1}`;
                return (
                  <li key={band.name} className={s.scaleRow}>
                    <span
                      style={isActive ? { color: band.stroke, fontWeight: 600 } : undefined}
                    >
                      {band.name}
                    </span>
                    <span className={s.railNum}>{range}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>
      </div>
    </main>
  );
}
