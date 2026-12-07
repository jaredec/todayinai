import { cacheLife } from "next/cache";
import { loadMarkets, type Markets } from "./markets";
import { readMarkets } from "./yahoo";

/** The latest figures, read again at most about once a minute, or the saved close if Yahoo Finance doesn't answer. */
export async function liveMarkets(): Promise<Markets> {
  "use cache";
  cacheLife("minutes");
  return readMarkets().catch((e) => {
    console.error(`Markets: ${e}`);
    return loadMarkets();
  });
}
