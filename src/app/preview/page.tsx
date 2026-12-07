import type { Metadata } from "next";
import { standings } from "@/lib/standings";
import { logDays } from "@/lib/today";
import { LatestBreakthroughs, Progress, Releases, Side, SingularityIndex } from "./Boxes";
import { Today } from "./Today";

export const metadata: Metadata = { title: "Preview · Today in AI", robots: { index: false } };

export default function Page() {
  return (
    <Today
      days={logDays()}
      boards={standings(1)}
      side={
        <Side>
          <SingularityIndex />
          <LatestBreakthroughs />
          <Releases />
          <Progress title="Open problems" href="/preview/problems" />
        </Side>
      }
    />
  );
}
