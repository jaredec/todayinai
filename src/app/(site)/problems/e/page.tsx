import type { Metadata } from "next";
import { loadItems } from "../_ideas/items";
import { IdeaE } from "./IdeaE";

export const metadata: Metadata = { title: "Open problems, idea E · Today in AI", robots: { index: false } };

export default function Page() {
  return <IdeaE items={loadItems()} />;
}
