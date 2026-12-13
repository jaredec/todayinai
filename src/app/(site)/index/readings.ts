export const READINGS = [
  {
    name: "Extreme slowdown",
    lines: ["EXTREME", "SLOWDOWN"] as const,
    from: 0,
    to: 20,
    stroke: "#b9382c",
    fill: "#f9e8e6",
    means: "AI progress has sharply slowed from its earlier pace.",
  },
  {
    name: "Slowing",
    lines: ["SLOWING"] as const,
    from: 20,
    to: 45,
    stroke: "#b58105",
    fill: "#fbf3da",
    means: "AI is improving more slowly than it used to.",
  },
  {
    name: "Steady",
    lines: ["STEADY"] as const,
    from: 45,
    to: 55,
    stroke: "#6f6e69",
    fill: "#f0efe9",
    means: "AI is improving at roughly its earlier pace.",
  },
  {
    name: "Accelerating",
    lines: ["ACCELERATING"] as const,
    from: 55,
    to: 80,
    stroke: "#2b7a4b",
    fill: "#e5f3ea",
    means: "AI is improving faster than it used to.",
  },
  {
    name: "Extreme acceleration",
    lines: ["EXTREME", "ACCELERATION"] as const,
    from: 80,
    to: 100,
    stroke: "#1b6238",
    fill: "#d7eee0",
    means: "AI is improving far faster than its historical pace.",
  },
] as const;

export const readingFor = (score: number) => READINGS.find((r) => score < r.to) ?? READINGS[READINGS.length - 1];
