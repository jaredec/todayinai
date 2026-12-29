import { z } from "zod";
import breakthroughs from "../../data/breakthroughs.json";
import daily from "../../data/daily.json";
import releases from "../../data/releases.json";
import meta from "../../data/meta.json";
import discussions from "../../data/discussions.json";
import problems from "../../data/problems.json";
import models from "../../data/models.json";
import rankings from "../../data/rankings.json";
import { DAILY_FIELDS, FIELDS, SCIENCES } from "./logos";
import { makeSeries, type AiEvent, type Meta, type Series, type Track } from "./metrics";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

/** Licenses that let the site show a picture with its credit. */
export const IMAGE_LICENSES = [
  "Public domain", "CC0", "CC BY 2.0", "CC BY 2.5", "CC BY 3.0", "CC BY 4.0", "CC BY-SA 2.0", "CC BY-SA 2.5", "CC BY-SA 3.0", "CC BY-SA 4.0",
] as const;
/** The point every crop keeps in view, as percentages from the left and top. */
const focus = z.tuple([z.number().min(0).max(100), z.number().min(0).max(100)]);

export const eventsSchema = z.array(
  z.object({
    date: isoDate,
    /** The bold subject. */
    title: z.string().min(1),
    /** Not shown. */
    headline: z.string().min(1).optional(),
    org: z.string().min(1),
    model: z.string().min(1).optional(),
    pilot: z.string().min(1).optional(),
    why: z.string().min(1),
    field: z.enum(FIELDS).optional(),
    icon: z.string().regex(/^[a-z0-9-]+$/).optional(),
    url: z.url().optional(),
    image: z.string().regex(/^\/images\//).optional(),
    /** What it shows, for the credits page and people who can't see it. */
    imageAlt: z.string().min(1).optional(),
    /** A few words under it, only when a reader wouldn't know what it shows. */
    imageCaption: z.string().min(1).max(60).optional(),
    imageCredit: z.string().min(1).optional(),
    /** The picture is shown only with a license and the page that states it. */
    imageLicense: z.enum(IMAGE_LICENSES).optional(),
    imageSource: z.url().optional(),
    /** Where to center the crops, if not the middle. */
    imageFocus: focus.optional(),
    /** Its outline matters, as a circle's does, so phones show all of it instead of a wide crop. */
    imageWhole: z.literal(true).optional(),
    /** Source URL for `scripts/automation/images.ts` to download and optimize into `public/images/entries/`. */
    imageFrom: z.url().optional(),
    /** Not shown: the technical name and exact statement, so a later run can find the entry. */
    explain: z.string().min(1).optional(),
    /** Kept in the file but not on the site; remove this to bring it back. */
    hidden: z.boolean().optional(),
    added: z.iso.datetime({ offset: true }).optional(),
  }),
);

/** The Today page: everything notable AI achieved each day, each with its source. */
export const dailySchema = z.array(
  z.object({
    date: isoDate,
    title: z.string().min(1),
    /** Not shown. */
    headline: z.string().min(1).optional(),
    org: z.string().min(1),
    model: z.string().min(1).optional(),
    pilot: z.string().min(1).optional(),
    why: z.string().min(1),
    field: z.enum(DAILY_FIELDS),
    url: z.url(),
    /**
     * `proven` once something beyond the authors' word checks it: a computer-checked proof, peer review, someone
     * independent confirming it, or a certificate anyone can check. Otherwise `claimed`.
     */
    status: z.enum(["proven", "claimed"]),
    image: z.string().regex(/^\/images\//).optional(),
    /** What it shows, for the credits page and people who can't see it. */
    imageAlt: z.string().min(1).optional(),
    /** A few words under it, only when a reader wouldn't know what it shows. */
    imageCaption: z.string().min(1).max(60).optional(),
    imageCredit: z.string().min(1).optional(),
    /** The picture is shown only with a license and the page that states it. */
    imageLicense: z.enum(IMAGE_LICENSES).optional(),
    imageSource: z.url().optional(),
    /** Where to center the crops, if not the middle. */
    imageFocus: focus.optional(),
    /** Its outline matters, as a circle's does, so phones show all of it instead of a wide crop. */
    imageWhole: z.literal(true).optional(),
    /** Source URL for `scripts/automation/images.ts` to download and optimize into `public/images/entries/`. */
    imageFrom: z.url().optional(),
    /** Not shown: the technical name and exact statement, so a later run can find the entry. */
    explain: z.string().min(1).optional(),
    /** Kept in the file but not on the site; remove this to bring it back. */
    hidden: z.boolean().optional(),
    /** When it went on the page, set by `npm run stamp`; each day shows its newest first. */
    added: z.iso.datetime({ offset: true }).optional(),
  }),
);
export type Daily = z.infer<typeof dailySchema>[number];

export const NEWS_TOPICS = ["releases", "products", "policy", "security", "business", "research"] as const;
export type NewsTopic = (typeof NEWS_TOPICS)[number];

/**
 * What the AI world is discussing: each a running story with its developments, shown on every day in `days`, the
 * most discussed first.
 */
export const discussionsSchema = z.array(
  z.object({
    title: z.string().min(1),
    topic: z.enum(NEWS_TOPICS),
    days: z.array(isoDate).min(1),
    updates: z
      .array(
        z.object({
          date: isoDate,
          headline: z.string().min(1).optional(),
          why: z.string().min(1),
          org: z.string().min(1),
          url: z.url(),
          /** Its place among the day's AI topics most discussed on X, 1 first. */
          rank: z.int().positive().optional(),
          /**
           * The story's image, saved in `public/news`, picked as `.github/curate.md` says; `from` is where it came
           * from, for `scripts/automation/images.ts` to fetch, and `tile` sets a mark on a plain tile.
           */
          image: z
            .object({
              src: z.string().regex(/^\/news\/[\w-]+\.(jpg|png)$/),
              alt: z.string(),
              from: z.url().optional(),
              tile: z.boolean().optional(),
            })
            .optional(),
        }),
      )
      .min(1),
  }),
);
export type Discussion = z.infer<typeof discussionsSchema>[number];
export const loadDiscussions = () => discussionsSchema.parse(discussions);

/** Our ranking of reachable open problems in each science, most important first, marked when one is solved. */
export const problemsSchema = z.array(
  z.strictObject({
    field: z.enum(SCIENCES),
    title: z.string().min(1),
    status: z.enum(["Solved", "Disproved", "Claimed"]).optional(),
    by: z.array(z.strictObject({ name: z.string().min(1), with: z.string().min(1).optional(), url: z.url() })).min(1).optional(),
    /** Not shown: who confirmed a result that has no proven entry in the log, outside the people who made it. */
    check: z.strictObject({ name: z.string().min(1), url: z.url() }).optional(),
  }),
);
export type Problem = z.infer<typeof problemsSchema>[number];

/**
 * The leading models on the best benchmark in each category, rebuilt from each source's own data by `npm run models`,
 * with its date: the source's own when it gives one, else the day it was read. `low` and `high` are its interval.
 */
export const modelsSchema = z.object({
  benchmarks: z.array(
    z.object({
      category: z.string().min(1),
      name: z.string().min(1),
      about: z.string().min(1),
      url: z.url(),
      date: isoDate,
      unit: z.enum(["", "%"]),
      rows: z
        .array(
          z.object({
            model: z.string().min(1),
            lab: z.string().min(1),
            agent: z.string().min(1).optional(),
            score: z.number(),
            low: z.number().optional(),
            high: z.number().optional(),
          }),
        )
        .min(1),
    }),
  ),
});
export type Models = z.infer<typeof modelsSchema>;
export const loadModels = () => modelsSchema.parse(models);

/** Each day `npm run models` ran, the models on each benchmark in order. */
export const rankingsSchema = z.record(isoDate, z.record(z.string(), z.array(z.string())));
export const loadRankings = () => rankingsSchema.parse(rankings);

export const metaSchema = z.object({
  asOf: isoDate,
  updated: z.iso.datetime({ offset: true }),
  untracked: z.array(z.tuple([isoDate, isoDate])),
  /** Launch day. From then on `scripts/validate.ts` lets new entries go only under the day they're added. */
  launched: isoDate.optional(),
});

export type Dataset = {
  meta: Meta;
  tracks: Record<Track, AiEvent[]>;
  daily: Daily[];
  problems: Problem[];
};

export function loadDataset(): Dataset {
  return {
    meta: metaSchema.parse(meta),
    tracks: {
      breakthroughs: eventsSchema.parse(breakthroughs),
      releases: eventsSchema.parse(releases),
    },
    daily: dailySchema.parse(daily),
    problems: problemsSchema.parse(problems),
  };
}

export function loadSeries(track: Track): Series {
  const { meta, tracks } = loadDataset();
  return makeSeries(tracks[track], meta);
}
