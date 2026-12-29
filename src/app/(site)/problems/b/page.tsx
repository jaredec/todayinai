import type { Metadata } from "next";
import { loadItems } from "../_ideas/items";
import { IdeaB } from "./IdeaB";

export const metadata: Metadata = { title: "Open problems, idea B · Today in AI", robots: { index: false } };

export default function Page() {
  return <IdeaB items={loadItems()} />;
}
