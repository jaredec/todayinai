import type { Metadata } from "next";
import { buildSingularityIndex } from "@/lib/index-live";
import { IndexView, IndicatorCard } from "./IndexView";
import s from "../day.module.css";

export const metadata: Metadata = { title: "Singularity Index · Today in AI" };

export default function Page() {
  const { score, activeCount, comparisons, indicators, timeline } = buildSingularityIndex();
  const ordered = [...indicators].sort((a, b) => Number(a.score === null) - Number(b.score === null));

  return (
    <main className={s.indexPage} data-wide="true">
      <IndexView score={score} points={timeline} comparisons={comparisons} />

      <section className={s.indexSection} aria-labelledby="si-indicators-heading">
        <h2 id="si-indicators-heading" className={s.indexHeading}>
          {activeCount} Singularity Index indicators
        </h2>

        <ul className={s.indicators}>
          {ordered.map((ind) => (
            <IndicatorCard key={ind.id} ind={ind} />
          ))}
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
