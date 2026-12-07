import type { Metadata } from "next";
import { loadDataset } from "@/lib/data";
import { Shell } from "../Shell";
import s from "../today.module.css";
import { List } from "./List";

export const metadata: Metadata = { title: "Preview · Breakthroughs · Today in AI", robots: { index: false } };

export default function Page() {
  const breakthroughs = [...loadDataset().tracks.breakthroughs]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((b) => ({ ...b, breakthrough: true }));

  return (
    <Shell>
      <header className={s.title}>
        <h1>Breakthroughs</h1>
      </header>
      <List breakthroughs={breakthroughs} />
    </Shell>
  );
}
