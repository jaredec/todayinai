import { log } from "@/components/Log";
import { loadDataset, loadDiscussions } from "./data";
import { logosFor } from "./logos";

export type Feat = {
  date: string;
  title: string;
  headline?: string;
  org: string;
  why: string;
  field?: string;
  url?: string;
  breakthrough: boolean;
};

export type Update = {
  date: string;
  headline?: string;
  why: string;
  org: string;
  url?: string;
  rank?: number;
  /** `mark` is a lab's logo, shown whole on a plain tile rather than cropped like a photo. */
  image?: { src: string; alt: string; mark?: boolean };
};

/** A development in a discussion: one from the day, or else its latest before it. */
export type Thread = { title: string; latest: Update };

export type Day = { date: string; feats: Feat[]; threads: Thread[] };

/**
 * Every day with anything since the log began, newest first. Feats are the day's entries and breakthroughs, newest
 * announced first; threads are the discussions of that day, most discussed first, each with its developments from the
 * day or else its latest before it, and frontier releases as one-day threads.
 */
export function logDays(): Day[] {
  const { daily, tracks } = loadDataset();
  const feats: Feat[] = log(daily, tracks.breakthroughs).items.map((f) => ({ ...f, breakthrough: !!f.breakthrough }));
  const told = loadDiscussions();
  const covered = new Set(told.flatMap((d) => d.updates.map((u) => `${u.date} ${u.url}`)));
  const discussions = [
    ...told,
    ...tracks.releases
      .filter((r) => !covered.has(`${r.date} ${r.url}`))
      .map((r) => ({
        title: r.title,
        days: [r.date],
        updates: [
          {
            date: r.date,
            headline: `${r.org} releases ${r.title}`,
            why: r.why,
            org: r.org,
            url: r.url,
            ...(logosFor(r)[0] && { image: { src: logosFor(r)[0], alt: "", mark: true } }),
          },
        ],
      })),
  ];
  const start = daily.reduce((min, d) => (d.date < min ? d.date : min), daily[0].date);
  const dates = [...new Set([...feats.map((f) => f.date), ...discussions.flatMap((d) => d.days)])].sort().reverse();
  return dates
    .filter((d) => d >= start)
    .map((date) => ({
      date,
      feats: feats.filter((f) => f.date === date),
      threads: discussions
        .filter((d) => d.days.includes(date))
        .flatMap((d) => {
          const today = d.updates.filter((u) => u.date === date).reverse();
          const before = d.updates.filter((u) => u.date < date).slice(-1);
          return (today.length ? today : before).map((latest) => ({ title: d.title, latest }));
        }),
    }));
}
