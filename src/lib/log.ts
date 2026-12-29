import queue from "../../posts/queue.json";
import { loadDataset } from "./data";

export type Entry = {
  date: string;
  title: string;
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
  imageAlt?: string;
  imageCaption?: string;
  imageCredit?: string;
  imageLicense?: string;
  imageSource?: string;
  imageFocus?: [number, number];
  imageWhole?: boolean;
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

/** Who did it, with which model, unless the title or the name already says it. */
export function creditFor(e: Entry) {
  const name = e.pilot ?? e.org;
  const said = !e.model || [e.title, name].some((x) => x.includes(e.model!)) || e.model.includes(name);
  return { name, model: said ? undefined : e.model };
}
