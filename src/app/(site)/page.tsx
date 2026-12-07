import type { Metadata } from "next";
import { logDays } from "@/lib/today";
import { LatestBreakthroughs, Progress, Releases, Ribbon, Side } from "./Boxes";
import { Front } from "./Front";

export const metadata: Metadata = { title: "Today in AI" };

export default function Page() {
  return (
    <Front
      days={logDays()}
      ribbon={<Ribbon />}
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
