import queue from "../../posts/queue.json";
import { loadDataset } from "./data";
import { FIELD_COLORS } from "./logos";

export type Entry = {
  date: string;
  title: string;
  headline?: string;
  org: string;
  model?: string;
  pilot?: string;
  why: string;
  field?: string;
  url?: string;
  status: "proven" | "claimed";
  breakthrough?: boolean;
  hidden?: boolean;
  image?: string;
  imageCaption?: string;
  imageLicense?: string;
  imageSize?: [number, number];
};

/** Every entry the page shows, breakthroughs among them as proven, and the days that have any, newest first. */
export function loadLog() {
  const { daily, tracks } = loadDataset();
  const entries: Entry[] = [
    ...tracks.breakthroughs.map((b) => ({ ...b, status: "proven" as const, breakthrough: true })),
    ...daily,
  ].filter((e) => !e.hidden);
  const days = [...new Set(entries.map((e) => e.date))].sort().reverse();
  return { days, entries };
}

/** One day's entries: breakthroughs first, then in `posts/queue.json` order, then newest first. */
export function dayEntries(entries: Entry[], date: string) {
  const day = entries.filter((e) => e.date === date).reverse();
  const ranking = (queue as Record<string, string[]>)[date] ?? [];
  const rank = (e: Entry) => (ranking.includes(e.title) ? ranking.indexOf(e.title) : ranking.length + day.indexOf(e));
  return [...day].sort((a, b) => Number(!!b.breakthrough) - Number(!!a.breakthrough) || rank(a) - rank(b));
}

export function creditsFor(e: Entry): { text: string; link?: boolean }[] {
  const model = e.model !== e.title && e.model;
  if (e.pilot) {
    return [...(model ? [{ text: model }] : []), { text: e.pilot, link: true }];
  }
  if (model) {
    const orgHead = e.org.toLowerCase().split(" ")[0];
    if (model.toLowerCase().includes(orgHead)) {
      return [{ text: model, link: true }];
    }
    return [{ text: model }, { text: e.org, link: true }];
  }
  return [{ text: e.org, link: true }];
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
