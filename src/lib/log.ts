import { loadDataset } from "./data";
import { FIELD_COLORS } from "./logos";

export type Entry = {
  date: string;
  title: string;
  headline?: string;
  org: string;
  why: string;
  field?: string;
  url?: string;
  status: "proven" | "claimed";
  breakthrough?: boolean;
};

/**
 * Every entry since the log began, breakthroughs among them as proven, and the days that have any, newest first.
 * `data/daily.json` is earliest announced first, so a day reads newest first by reversing it.
 */
export function loadLog() {
  const { daily, tracks } = loadDataset();
  const first = daily.map((e) => e.date).sort()[0];
  const entries: Entry[] = [
    ...tracks.breakthroughs
      .filter((b) => b.date >= first)
      .map((b) => ({ ...b, status: "proven" as const, breakthrough: true })),
    ...daily,
  ];
  const days = [...new Set(entries.map((e) => e.date))].sort().reverse();
  return { days, entries };
}

/** One day's entries in a section: breakthroughs first, then newest announced first. */
export function section(entries: Entry[], date: string, status: Entry["status"]) {
  const day = entries.filter((e) => e.date === date && e.status === status);
  return [...day.filter((e) => e.breakthrough), ...day.filter((e) => !e.breakthrough).reverse()];
}

const OTHER_COLORS: Record<string, string> = {
  "computer science": "#7a4fa0",
  engineering: "#8a6d3b",
  software: "#5b6b7c",
  security: "#a0405f",
  history: "#8a6a4a",
};

export const fieldColor = (field: string) =>
  (FIELD_COLORS as Record<string, string>)[field] ?? OTHER_COLORS[field] ?? "#888";
