import type { Metadata } from "next";
import { loadItems } from "../_ideas/items";
import { IdeaA } from "./IdeaA";

export const metadata: Metadata = { title: "Open problems, idea A · Today in AI", robots: { index: false } };

export default function Page() {
  return <IdeaA items={loadItems()} />;
}
