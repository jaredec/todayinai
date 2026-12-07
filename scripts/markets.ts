/**
 * Refreshes `data/markets.json`: how the S&P 500, chip stocks and hyperscalers moved at the last market close, read
 * from Yahoo Finance's daily charts. A session still trading is left out, so each figure is a full day's move, and a
 * group is the plain average of its stocks' moves.
 */
import { writeFileSync } from "node:fs";
import { marketsSchema } from "../src/lib/markets";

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
      meta: { currentTradingPeriod: { regular: { start: number; end: number } } };
      timestamp: number[];
      indicators: { quote: { close: (number | null)[] }[] };
    }[];
  };
};

const etDay = (t: number) => new Date(t * 1000).toLocaleDateString("en-CA", { timeZone: "America/New_York" });

/** The last full session's close-to-close move, in percent, and its day. */
async function lastMove(symbol: string) {
  const res = await fetch(
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=1mo&interval=1d`,
    { headers: { "user-agent": "Mozilla/5.0 (todayinai.org)" } },
  );
  if (!res.ok) throw new Error(`Yahoo Finance answered ${res.status} for ${symbol}`);
  const [{ meta, timestamp, indicators }] = ((await res.json()) as Chart).chart.result;
  const { start, end } = meta.currentTradingPeriod.regular;
  const now = Date.now() / 1000;
  const bars = timestamp
    .map((t, i) => ({ t, close: indicators.quote[0].close[i] }))
    .filter((b): b is { t: number; close: number } => b.close != null)
    .filter((b) => !(b.t >= start && now < end));
  if (bars.length < 2) throw new Error(`Yahoo Finance returned fewer than two closed sessions for ${symbol}`);
  const [before, last] = bars.slice(-2);
  return { date: etDay(last.t), close: last.close, change: (last.close / before.close - 1) * 100 };
}

async function main() {
  const groups = await Promise.all(
    GROUPS.map(async (g) => {
      const moves = await Promise.all(g.symbols.map(lastMove));
      const dates = new Set(moves.map((m) => m.date));
      if (dates.size > 1) throw new Error(`${g.label}: stocks closed on different days (${[...dates].join(", ")})`);
      const change = moves.reduce((sum, m) => sum + m.change, 0) / moves.length;
      const close = moves.length === 1 ? { close: Math.round(moves[0].close * 100) / 100 } : {};
      return { ...g, date: moves[0].date, ...close, change: Math.round(change * 10) / 10 };
    }),
  );
  const markets = marketsSchema.parse({
    source: "Yahoo Finance",
    url: "https://finance.yahoo.com/markets/",
    groups,
  });
  writeFileSync("data/markets.json", `${JSON.stringify(markets, null, 2)}\n`);
  for (const g of groups) console.log(`${g.label} ${g.change}% at the ${g.date} close`);
}

main();
