import { z } from "zod";
import data from "../../data/markets.json";

/** How hyperscalers, chip stocks and the S&P 500 moved at the last close, refreshed by `npm run markets`. */
export const marketsSchema = z.object({
  source: z.string().min(1),
  url: z.url(),
  groups: z.array(
    z.object({
      label: z.string().min(1),
      /** What the figure tracks, shown on hover. */
      name: z.string().min(1),
      symbols: z.array(z.string().min(1)).min(1),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      /** Percent change from the close before, averaged over `symbols`. */
      change: z.number(),
    }),
  ),
});
export type Markets = z.infer<typeof marketsSchema>;

export const loadMarkets = (): Markets => marketsSchema.parse(data);
