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
  image?: string;
  imageCaption?: string;
  explain?: string;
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

/** Maximum entries a day shows on the single-day page (`posts/queue.json` sets the day's actual threshold up to this cap). */
export const TOP = 10;

/** Default number of highlights per day in the rolling stream on `/`. */
export const HIGHLIGHTS = 3;

/** All entries for one day: breakthroughs first, then `posts/queue.json` order, then newest first. */
export function dayEntries(entries: Entry[], date: string) {
  const day = entries.filter((e) => e.date === date).reverse();
  const ranking = (queue as Record<string, string[]>)[date] ?? [];
  const rank = (e: Entry) => (ranking.includes(e.title) ? ranking.indexOf(e.title) : ranking.length + day.indexOf(e));
  return [...day].sort((a, b) => Number(!!b.breakthrough) - Number(!!a.breakthrough) || rank(a) - rank(b));
}

/** A day's curated entries: breakthroughs first, then only the titles ranked in posts/queue.json (up to TOP); falls back to newest first if unranked. */
export function top(entries: Entry[], date: string) {
  const day = entries.filter((e) => e.date === date).reverse();
  const ranking = (queue as Record<string, string[]>)[date] ?? [];
  const chosen = ranking.length > 0 ? day.filter((e) => e.breakthrough || ranking.includes(e.title)) : day;
  const rank = (e: Entry) => (ranking.includes(e.title) ? ranking.indexOf(e.title) : ranking.length + day.indexOf(e));
  return chosen.sort((a, b) => Number(!!b.breakthrough) - Number(!!a.breakthrough) || rank(a) - rank(b)).slice(0, TOP);
}

/** A day's front-page highlights: all breakthroughs plus top-ranked entries up to HIGHLIGHTS. */
export function highlights(entries: Entry[], date: string) {
  const ranked = top(entries, date);
  const btCount = ranked.filter((e) => e.breakthrough).length;
  return ranked.slice(0, Math.max(HIGHLIGHTS, btCount));
}

export function creditsFor(e: Entry): { text: string; link?: boolean }[] {
  if (e.pilot) {
    return [...(e.model ? [{ text: e.model }] : []), { text: e.pilot, link: true }];
  }
  if (e.model) {
    const orgHead = e.org.toLowerCase().split(" ")[0];
    if (e.model.toLowerCase().includes(orgHead)) {
      return [{ text: e.model, link: true }];
    }
    return [{ text: e.model }, { text: e.org, link: true }];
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
