import type { Metadata } from "next";
import { logDays } from "@/lib/today";
import { LatestBreakthroughs, Progress, Pulse, Releases, Side } from "./Boxes";
import { Today } from "./Today";

export const metadata: Metadata = { title: "Today in AI" };

export default function Page() {
  return (
    <Today
      days={logDays()}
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
