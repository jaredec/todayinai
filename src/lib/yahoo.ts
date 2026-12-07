/**
 * How the S&P 500, chip stocks and hyperscalers are moving, from Yahoo Finance's daily charts: each figure is the
 * latest session's move from the close before, so while the market is open it is today's move so far, and a group is
 * the plain average of its stocks' moves. With `closed`, a session still trading is left out, for a full day's move.
 */
import { marketsSchema, type Markets } from "./markets";

const GROUPS = [
  { label: "SPY", name: "SPDR S&P 500 ETF", symbols: ["SPY"] },
  { label: "SOXX", name: "iShares Semiconductor ETF", symbols: ["SOXX"] },
  {
    label: "Hyperscalers",
    name: "Microsoft, Amazon, Alphabet, Meta and Oracle, averaged",
    symbols: ["MSFT", "AMZN", "GOOGL", "META", "ORCL"],
  },
];

type Chart = {
  chart: {
    result: {
      meta: { regularMarketPrice: number; currentTradingPeriod: { regular: { start: number; end: number } } };
      timestamp: number[];
      indicators: { quote: { close: (number | null)[] }[] };
    }[];
  };
};

const etDay = (t: number) => new Date(t * 1000).toLocaleDateString("en-CA", { timeZone: "America/New_York" });

async function move(symbol: string, closed: boolean) {
  const res = await fetch(
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=1mo&interval=1d`,
    { headers: { "user-agent": "Mozilla/5.0 (todayinai.org)" }, signal: AbortSignal.timeout(5000) },
  );
  if (!res.ok) throw new Error(`Yahoo Finance answered ${res.status} for ${symbol}`);
  const [{ meta, timestamp, indicators }] = ((await res.json()) as Chart).chart.result;
  const { start, end } = meta.currentTradingPeriod.regular;
  const now = Date.now() / 1000;
  const open = now >= start && now < end;
  const bars = timestamp
    .map((t, i) => ({ t, close: indicators.quote[0].close[i] }))
    .filter((b): b is { t: number; close: number } => b.close != null)
    .filter((b) => !(closed && b.t >= start && now < end));
  if (bars.length < 2) throw new Error(`Yahoo Finance returned fewer than two sessions for ${symbol}`);
  const [before, last] = bars.slice(-2);
  const price = !closed && last.t >= start ? meta.regularMarketPrice : last.close;
  return { date: etDay(last.t), close: price, change: (price / before.close - 1) * 100, open: open && !closed };
}

export async function readMarkets({ closed = false } = {}): Promise<Markets> {
  const read = await Promise.all(
    GROUPS.map(async (g) => {
      const moves = await Promise.all(g.symbols.map((s) => move(s, closed)));
      const dates = new Set(moves.map((m) => m.date));
      if (dates.size > 1) throw new Error(`${g.label}: stocks traded on different days (${[...dates].join(", ")})`);
      const change = moves.reduce((sum, m) => sum + m.change, 0) / moves.length;
      const close = moves.length === 1 ? { close: Math.round(moves[0].close * 100) / 100 } : {};
      const group = { ...g, date: moves[0].date, ...close, change: Math.round(change * 10) / 10 };
      return { group, open: moves.some((m) => m.open) };
    }),
  );
  return marketsSchema.parse({
    source: "Yahoo Finance",
    url: "https://finance.yahoo.com/markets/",
    ...(read.some((r) => r.open) && { live: true }),
    groups: read.map((r) => r.group),
  });
}
