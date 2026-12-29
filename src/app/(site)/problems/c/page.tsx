import type { Metadata } from "next";
import { loadItems } from "../_ideas/items";
import { IdeaC } from "./IdeaC";

export const metadata: Metadata = { title: "Open problems, idea C · Today in AI", robots: { index: false } };

export default function Page() {
  return <IdeaC items={loadItems()} />;
}
