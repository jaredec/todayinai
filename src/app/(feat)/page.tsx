import type { Metadata, Viewport } from "next";
import { FEATS } from "@/lib/feats";
import { Stream } from "./Stream";

export const metadata: Metadata = { title: "Today in AI" };
export const viewport: Viewport = { themeColor: FEATS[0].color.bg };

export default function Page() {
  return <Stream />;
}
