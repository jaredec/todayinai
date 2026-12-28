import type { Metadata, Viewport } from "next";
import { Stream } from "../Stream";

export const metadata: Metadata = { title: "Today in AI" };
export const viewport: Viewport = { themeColor: "#fcfcfa" };

export default function Page() {
  return <Stream plain />;
}
