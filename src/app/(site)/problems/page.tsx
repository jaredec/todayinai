import type { Metadata } from "next";
import { loadDataset } from "@/lib/data";
import { Problems } from "./Problems";

export const metadata: Metadata = { title: "Open problems · Today in AI" };

export default function Page() {
  const { problems } = loadDataset();
  return <Problems problems={problems} />;
}
