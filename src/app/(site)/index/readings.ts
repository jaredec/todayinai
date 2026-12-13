export const READINGS = [
  {
    name: "AI winter",
    from: 0,
    to: 10,
    arcFrom: 0,
    arcTo: 22,
    stroke: "#b9382c",
    fill: "#f9e8e6",
    means: "AI is improving at a third of the pace it used to, or less.",
  },
  {
    name: "Slowing",
    from: 10,
    to: 50,
    arcFrom: 22,
    arcTo: 50,
    stroke: "#b58105",
    fill: "#fbf3da",
    means: "AI is improving more slowly than it used to.",
  },
  {
    name: "Speeding up",
    from: 50,
    to: 90,
    arcFrom: 50,
    arcTo: 78,
    stroke: "#2b7a4b",
    fill: "#e5f3ea",
    means: "AI is improving faster than it used to.",
  },
  {
    name: "Singularity",
    from: 90,
    to: 100,
    arcFrom: 78,
    arcTo: 100,
    stroke: "#1b6238",
    fill: "#d7eee0",
    means: "AI is improving three or more times faster than it used to.",
  },
] as const;

export const readingFor = (score: number) => READINGS.find((r) => score < r.to) ?? READINGS[READINGS.length - 1];

/** Maps a 0–100 score piecewise-linearly onto the visual 0–100 dial arc so extreme end wedges stay legible. */
export function visualPosFor(score: number) {
  const clamped = Math.max(0, Math.min(100, score));
  const r = readingFor(clamped);
  const t = (clamped - r.from) / (r.to - r.from);
  return r.arcFrom + t * (r.arcTo - r.arcFrom);
}
