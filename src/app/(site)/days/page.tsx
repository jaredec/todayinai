import type { Metadata } from "next";
import { logDays } from "@/lib/today";
import { LatestBreakthroughs, Progress, Releases, Side } from "../Boxes";
import { Today } from "../Today";

export const metadata: Metadata = { title: "Past days · Today in AI" };

export default function Page() {
  return (
    <Today
      days={logDays()}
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
