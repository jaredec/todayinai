export const READINGS = [
  {
    name: "Extreme slowdown",
    lines: ["Extreme", "slowdown"] as const,
    from: 0,
    to: 20,
    stroke: "#9e3b2e",
    fill: "#f5eae7",
    headline: { before: "AI progress is in ", accent: "extreme slowdown", after: "" },
  },
  {
    name: "Slowing",
    lines: ["Slowing"] as const,
    from: 20,
    to: 45,
    stroke: "#8a6220",
    fill: "#f6f0e1",
    headline: { before: "AI progress is ", accent: "slowing", after: "" },
  },
  {
    name: "Steady",
    lines: ["Steady"] as const,
    from: 45,
    to: 55,
    stroke: "#6f6e69",
    fill: "#efeee8",
    headline: { before: "AI progress is ", accent: "steady", after: "" },
  },
  {
    name: "Accelerating",
    lines: ["Accelerating"] as const,
    from: 55,
    to: 80,
    stroke: "#467554",
    fill: "#ebf2ec",
    headline: { before: "AI progress is ", accent: "accelerating", after: "" },
  },
  {
    name: "Extreme acceleration",
    lines: ["Extreme", "acceleration"] as const,
    from: 80,
    to: 100,
    stroke: "#2f6b47",
    fill: "#e3eee6",
    headline: { before: "AI progress is in ", accent: "extreme acceleration", after: "" },
  },
] as const;

export const readingFor = (score: number) => READINGS.find((r) => score < r.to) ?? READINGS[READINGS.length - 1];
