import { z } from "zod";
import data from "../../data/markets.json";

/** How the S&P 500, chip stocks and hyperscalers are moving, read from Yahoo Finance by `src/lib/yahoo.ts`. */
export const marketsSchema = z.object({
  source: z.string().min(1),
  url: z.url(),
  /** True while the market is open, so each figure is today's move so far. */
  live: z.boolean().optional(),
  groups: z.array(
    z.object({
      label: z.string().min(1),
      /** What the figure tracks, shown on hover. */
      name: z.string().min(1),
      symbols: z.array(z.string().min(1)).min(1),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      /** The latest price, for a group of one. */
      close: z.number().positive().optional(),
      /** Percent change from the close before, averaged over `symbols`. */
      change: z.number(),
    }),
  ),
});
export type Markets = z.infer<typeof marketsSchema>;

/** The last close, as `npm run markets` saved it. */
export const loadMarkets = (): Markets => marketsSchema.parse(data);
