/**
 * Refreshes `data/markets.json`, the front page's fallback when Yahoo Finance can't be reached live: how the S&P 500,
 * chip stocks and hyperscalers moved at the last market close.
 */
import { writeFileSync } from "node:fs";
import { readMarkets } from "../src/lib/yahoo";

async function main() {
  const markets = await readMarkets({ closed: true });
  writeFileSync("data/markets.json", `${JSON.stringify(markets, null, 2)}\n`);
  for (const g of markets.groups) console.log(`${g.label} ${g.change}% at the ${g.date} close`);
}

main();
