import type { Metadata } from "next";
import { loadItems } from "../_ideas/items";
import { IdeaD } from "./IdeaD";

export const metadata: Metadata = { title: "Open problems, idea D · Today in AI", robots: { index: false } };

export default function Page() {
  return <IdeaD items={loadItems()} />;
}
