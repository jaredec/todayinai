/**
 * Refreshes `data/markets.json`: how AI stocks moved at the last market close, read from Yahoo Finance's daily chart
 * for one broad AI fund. A session still trading is left out, so the figure is always a full day's move.
 */
import { writeFileSync } from "node:fs";
import { marketsSchema } from "../src/lib/markets";

const SYMBOL = "AIQ";

type Chart = {
  chart: {
    result: {
      meta: { longName: string; currentTradingPeriod: { regular: { start: number; end: number } } };
      timestamp: number[];
      indicators: { quote: { close: (number | null)[] }[] };
    }[];
  };
};

async function main() {
  const res = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${SYMBOL}?range=1mo&interval=1d`, {
    headers: { "user-agent": "Mozilla/5.0 (todayinai.org)" },
  });
  if (!res.ok) throw new Error(`Yahoo Finance answered ${res.status}`);
  const [{ meta, timestamp, indicators }] = ((await res.json()) as Chart).chart.result;
  const { start, end } = meta.currentTradingPeriod.regular;
  const now = Date.now() / 1000;
  const bars = timestamp
    .map((t, i) => ({ t, close: indicators.quote[0].close[i] }))
    .filter((b): b is { t: number; close: number } => b.close != null)
    .filter((b) => !(b.t >= start && now < end));
  if (bars.length < 2) throw new Error("Yahoo Finance returned fewer than two closed sessions");
  const [before, last] = bars.slice(-2);

  const markets = marketsSchema.parse({
    stocks: {
      source: "Yahoo Finance",
      name: meta.longName,
      symbol: SYMBOL,
      url: `https://finance.yahoo.com/quote/${SYMBOL}/`,
      date: new Date(last.t * 1000).toLocaleDateString("en-CA", { timeZone: "America/New_York" }),
      close: Math.round(last.close * 100) / 100,
      change: Math.round((last.close / before.close - 1) * 1000) / 10,
    },
  });
  writeFileSync("data/markets.json", `${JSON.stringify(markets, null, 2)}\n`);
  console.log(`${SYMBOL} ${markets.stocks.change}% at the ${markets.stocks.date} close`);
}

main();
