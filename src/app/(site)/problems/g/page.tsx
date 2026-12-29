import type { Metadata } from "next";
import { loadItems } from "../_ideas/items";
import { IdeaG } from "./IdeaG";

export const metadata: Metadata = { title: "Open problems, idea G · Today in AI", robots: { index: false } };

export default function Page() {
  return <IdeaG items={loadItems()} />;
}
