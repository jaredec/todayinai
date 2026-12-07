import type { Metadata } from "next";
import { loadModels } from "@/lib/data";
import { Shell } from "../Shell";
import { Board } from "./Board";

export const metadata: Metadata = { title: "Leaderboard · Today in AI" };

export default function Page() {
  return (
    <Shell>
      <Board benchmarks={loadModels().benchmarks} />
    </Shell>
  );
}
