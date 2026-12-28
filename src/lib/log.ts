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
 * `earlier` holds the breakthroughs from before it, newest first.
 * `data/daily.json` is earliest announced first, so a day reads newest first by reversing it.
 */
export function loadLog() {
  const { daily, tracks } = loadDataset();
  const first = daily.map((e) => e.date).sort()[0];
  const breakthroughs: Entry[] = tracks.breakthroughs.map((b) => ({ ...b, status: "proven", breakthrough: true }));
  const entries: Entry[] = [...breakthroughs.filter((b) => b.date >= first), ...daily];
  const earlier = breakthroughs.filter((b) => b.date < first).sort((a, b) => b.date.localeCompare(a.date));
  const days = [...new Set(entries.map((e) => e.date))].sort().reverse();
  return { days, entries, earlier };
}

/** The most entries a day's page tells in full. */
const TOP = 10;

/** How many headlines the front page shows under a day's lead. */
export const FRONT_LINES = 2;

/**
 * One day's entries in order. `ranked` get a headline on the front page and a full description on the day's page:
 * breakthroughs, then the titles in `posts/queue.json`, the first of all being the day's lead. `rest` is everything
 * else, newest first. A day the queue doesn't list has everything ranked; an empty list means nothing leads.
 */
export function planDay(entries: Entry[], date: string) {
  const day = entries.filter((e) => e.date === date).reverse();
  const queued = (queue as Record<string, string[]>)[date] ?? day.map((e) => e.title);
  const order = (e: Entry) => queued.indexOf(e.title) - (e.breakthrough ? 1000 : 0);
  const ranked = day
    .filter((e) => e.breakthrough || queued.includes(e.title))
    .sort((a, b) => order(a) - order(b))
    .slice(0, TOP);
  return { ranked, rest: day.filter((e) => !ranked.includes(e)) };
}

export const headlineOf = (e: Entry) => e.headline ?? e.title;

export const entrySlug = (e: Entry) =>
  `${e.date}-${e.title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f'’]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}`;

export const entryHref = (e: Entry) => `/entry/${entrySlug(e)}`;

/** Text for places that can't render math, such as page titles and share images. */
export const plainText = (text: string) =>
  text.replace(/\\\((.+?)\\\)/g, (_, math: string) => math.replace(/\\([a-z]+)\s*/gi, "$1 ").replace(/[{}\\]/g, "").trim());

/** Who did it and with what: "Jihao Liu with GPT-6.3 Astra", or the lab when no one is named. */
export function creditFor(e: Entry) {
  const who = e.pilot ?? e.org;
  if (!e.model) return who;
  const lab = e.org.toLowerCase().split(" ")[0];
  return !e.pilot && e.model.toLowerCase().includes(lab) ? e.model : `${who} with ${e.model}`;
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

/** Every entry with its own page: the log and the breakthroughs before it. */
export function allEntries() {
  const { entries, earlier } = loadLog();
  return [...entries, ...earlier];
}

export const findEntry = (slug: string) => allEntries().find((e) => entrySlug(e) === slug);
