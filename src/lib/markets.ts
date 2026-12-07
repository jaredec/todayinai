import { z } from "zod";
import data from "../../data/markets.json";

/** How AI stocks moved at the last close, refreshed by `npm run markets`. */
export const marketsSchema = z.object({
  stocks: z.object({
    source: z.string().min(1),
    name: z.string().min(1),
    symbol: z.string().min(1),
    url: z.url(),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    close: z.number().positive(),
    /** Percent change from the close before. */
    change: z.number(),
  }),
});
export type Markets = z.infer<typeof marketsSchema>;

export const loadMarkets = (): Markets => marketsSchema.parse(data);
