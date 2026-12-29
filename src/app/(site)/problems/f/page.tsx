import type { Metadata } from "next";
import { loadItems } from "../_ideas/items";
import { IdeaF } from "./IdeaF";

export const metadata: Metadata = { title: "Open problems, idea F · Today in AI", robots: { index: false } };

export default function Page() {
  return <IdeaF items={loadItems()} />;
}
