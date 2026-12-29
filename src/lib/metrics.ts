export type Track = "breakthroughs" | "releases";
export const TRACKS: Track[] = ["breakthroughs", "releases"];

export type AiEvent = { date: string; title: string; headline?: string; org: string; model?: string; pilot?: string; why: string; field?: string; icon?: string; url?: string; image?: string; imageAlt?: string; imageCaption?: string; imageCredit?: string; imageLicense?: string; imageSource?: string; imageFocus?: [number, number]; imageWhole?: boolean; imageFrom?: string; explain?: string; added?: string; hidden?: boolean };
export type Meta = { asOf: string; updated: string; untracked: [string, string][]; launched?: string };
export type DayEvent = AiEvent & { day: number };

type TrackInfo = {
  label: string;
  color: string;
  rgb: [number, number, number];
};

export const TRACK_INFO: Record<Track, TrackInfo> = {
  breakthroughs: { label: "Breakthroughs", color: "#5f9b65", rgb: [75, 143, 58] },
  releases: { label: "Frontier releases", color: "#4a6fa5", rgb: [63, 99, 160] },
};

export const DAY_MS = 864e5;
export const toDay = (iso: string) => Math.round(Date.parse(`${iso}T00:00:00Z`) / DAY_MS);
export const fromDay = (day: number) => new Date(day * DAY_MS);
export const isoDay = (day: number) => fromDay(day).toISOString().slice(0, 10);

const DEFAULT_FORMAT: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric" };
export function formatDay(day: number, options: Intl.DateTimeFormatOptions = DEFAULT_FORMAT) {
  return fromDay(day).toLocaleDateString("en-US", { ...options, timeZone: "UTC" });
}

export type Series = {
  events: DayEvent[];
  byDay: Map<number, DayEvent[]>;
  asOf: number;
  untracked: [number, number][];
};

export function makeSeries(events: AiEvent[], meta: Meta): Series {
  const sorted = events.map((e) => ({ ...e, day: toDay(e.date) })).sort((a, b) => a.day - b.day);
  const byDay = new Map<number, DayEvent[]>();
  for (const e of sorted) byDay.set(e.day, [...(byDay.get(e.day) ?? []), e]);
  return {
    events: sorted,
    byDay,
    asOf: toDay(meta.asOf),
    untracked: meta.untracked.map(([a, b]) => [toDay(a), toDay(b)]),
  };
}
