import type { Metadata } from "next";
import { loadModels } from "@/lib/data";
import { Shell } from "../Shell";
import { Board } from "./Board";

export const metadata: Metadata = { title: "Preview · Models · Today in AI", robots: { index: false } };

export default function Page() {
  return (
    <Shell>
      <Board benchmarks={loadModels().benchmarks} />
    </Shell>
  );
}
