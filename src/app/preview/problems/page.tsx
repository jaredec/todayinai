import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { loadDataset } from "@/lib/data";
import { creditMarks } from "@/lib/logos";
import { Shell } from "../Shell";
import { Ranking } from "./Ranking";

export const metadata: Metadata = { title: "Preview · Open problems · Today in AI", robots: { index: false } };

export default function Page() {
  const { problems } = loadDataset();
  const srcs = new Set(problems.flatMap((p) => (p.by ?? []).flatMap((c) => creditMarks(c).map((m) => m.src))));
  const css = [...srcs]
    .map((src) => {
      const type = src.endsWith(".png") ? "image/png" : "image/svg+xml";
      const data = readFileSync(path.join(process.cwd(), "public", src)).toString("base64");
      return `.faces [data-mark="${src}"]{background-image:url(data:${type};base64,${data})}`;
    })
    .join("");

  return (
    <Shell>
      <style>{css}</style>
      <Ranking problems={problems} />
    </Shell>
  );
}
