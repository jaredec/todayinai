import type { Metadata } from "next";
import { standings } from "@/lib/standings";
import { logDays } from "@/lib/today";
import { LatestBreakthroughs, Progress, Pulse, Releases, Side } from "./Boxes";
import { Today } from "./Today";

export const metadata: Metadata = { title: "Today in AI" };

export default function Page() {
  return (
    <Today
      days={logDays()}
      boards={standings(1)}
      pulse={<Pulse />}
      side={
        <Side>
          <LatestBreakthroughs />
          <Releases />
          <Progress title="Open problems" href="/problems" />
        </Side>
      }
    />
  );
}
