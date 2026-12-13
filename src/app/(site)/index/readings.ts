export const READINGS = [
  {
    name: "AI winter",
    from: 0,
    to: 10,
    vFrom: 0,
    vTo: 20,
    stroke: "#b9382c",
    fill: "#f9e8e6",
    means: "AI is improving at a third of the pace it used to, or less.",
  },
  {
    name: "Slowing",
    from: 10,
    to: 50,
    vFrom: 20,
    vTo: 50,
    stroke: "#b58105",
    fill: "#fbf3da",
    means: "AI is improving more slowly than it used to.",
  },
  {
    name: "Speeding up",
    from: 50,
    to: 90,
    vFrom: 50,
    vTo: 80,
    stroke: "#2b7a4b",
    fill: "#e5f3ea",
    means: "AI is improving faster than it used to.",
  },
  {
    name: "Singularity",
    from: 90,
    to: 100,
    vFrom: 80,
    vTo: 100,
    stroke: "#1b6238",
    fill: "#d7eee0",
    means: "AI is improving three or more times faster than it used to.",
  },
] as const;

export const readingFor = (score: number) => READINGS.find((r) => score < r.to) ?? READINGS[READINGS.length - 1];
