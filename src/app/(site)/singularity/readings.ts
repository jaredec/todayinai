export const READINGS = [
  {
    name: "Extreme slowdown",
    lines: ["EXTREME", "SLOWDOWN"] as const,
    from: 0,
    to: 20,
    stroke: "#b9382c",
    fill: "#f9e8e6",
    headline: { before: "", accent: "Extreme slowdown", after: " has stalled AI progress" },
  },
  {
    name: "Slowing",
    lines: ["SLOWING"] as const,
    from: 20,
    to: 45,
    stroke: "#b58105",
    fill: "#fbf3da",
    headline: { before: "AI progress is ", accent: "slowing", after: "" },
  },
  {
    name: "Steady",
    lines: ["STEADY"] as const,
    from: 45,
    to: 55,
    stroke: "#6f6e69",
    fill: "#f0efe9",
    headline: { before: "AI progress is ", accent: "steady", after: "" },
  },
  {
    name: "Accelerating",
    lines: ["ACCELERATING"] as const,
    from: 55,
    to: 80,
    stroke: "#2b7a4b",
    fill: "#e5f3ea",
    headline: { before: "AI progress is ", accent: "accelerating", after: "" },
  },
  {
    name: "Extreme acceleration",
    lines: ["EXTREME", "ACCELERATION"] as const,
    from: 80,
    to: 100,
    stroke: "#1b6238",
    fill: "#d7eee0",
    headline: { before: "", accent: "Extreme acceleration", after: " is driving AI" },
  },
] as const;

export const readingFor = (score: number) => READINGS.find((r) => score < r.to) ?? READINGS[READINGS.length - 1];
