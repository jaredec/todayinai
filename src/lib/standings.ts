import { loadModels, loadRankings, type Models } from "./data";
import { toDay } from "./metrics";

type Benchmark = Models["benchmarks"][number];

/** How far a model moved since about a week ago: places up (negative down), or "new" to the board. */
export type Move = number | "new";

export type Standing = Omit<Benchmark, "rows"> & {
  rows: (Benchmark["rows"][number] & { rank: string; shown: string; move?: Move })[];
  since?: string;
};

export function showScore(b: Pick<Benchmark, "unit">, score: number) {
  if (b.unit === "%") return `${score.toFixed(1)}%`;
  return score < 1000 ? score.toFixed(1) : Math.round(score).toLocaleString("en-US");
}

/**
 * The top `n` on each benchmark, ranked with ties on the shown score marked "=", and each model's move since the
 * newest saved order at least a week older than the latest one. With no order that old, no moves.
 */
export function standings(n: number): Standing[] {
  const rankings = loadRankings();
  const days = Object.keys(rankings).sort();
  const latest = days.at(-1);
  const since = latest && days.filter((d) => toDay(d) <= toDay(latest) - 7).at(-1);
  return loadModels().benchmarks.map((b) => {
    const shown = b.rows.map((r) => showScore(b, r.score));
    const before = since ? rankings[since][b.category] : undefined;
    return {
      ...b,
      since: before && since,
      rows: b.rows.slice(0, n).map((r, i) => {
        const first = shown.indexOf(shown[i]);
        const was = before?.indexOf(r.model) ?? -1;
        return {
          ...r,
          rank: `${first + 1}${shown.lastIndexOf(shown[i]) !== first ? "=" : ""}`,
          shown: shown[i],
          move: before ? (was < 0 ? "new" : was - i) : undefined,
        };
      }),
    };
  });
}
