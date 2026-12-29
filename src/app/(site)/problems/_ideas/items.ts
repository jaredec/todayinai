import { loadDataset, type Problem } from "@/lib/data";
import details from "./details.json";

export type Picture = {
  name: string;
  width: number;
  height: number;
  caption: string;
  artist: string;
  license: string;
  url: string;
};
export type Tone = "solved" | "unconfirmed" | "open";
export type Item = {
  id: string;
  field: Problem["field"];
  n: number;
  title: string;
  what: string;
  tone: Tone;
  disproved: boolean;
  by: NonNullable<Problem["by"]>;
  date?: string;
  picture?: Picture;
};

const DETAILS = details as Record<string, { what: string; picture?: Picture }>;
const MONTHS = "January February March April May June July August September October November December".split(" ");

/** OpenAI puts the paper's date in its link, which covers most marks the log has no entry for. */
function dateInLink(url: string): string | undefined {
  const m = url.match(/-([A-Z][a-z]+)-(\d{1,2})-(20\d\d)(?:\/|$)/);
  const month = m ? MONTHS.indexOf(m[1]) + 1 : 0;
  return m && month ? `${m[3]}-${String(month).padStart(2, "0")}-${m[2].padStart(2, "0")}` : undefined;
}

export function loadItems(): Item[] {
  const { problems, daily, tracks } = loadDataset();
  const logged = new Map<string, string>();
  for (const e of [...daily, ...tracks.breakthroughs]) if (e.url) logged.set(e.url, e.date);

  const counts: Record<string, number> = {};
  return problems.map((p) => {
    counts[p.field] = (counts[p.field] ?? 0) + 1;
    const id = `${p.field}|${p.title}`;
    const by = p.by ?? [];
    return {
      id,
      field: p.field,
      n: counts[p.field],
      title: p.title,
      what: DETAILS[id].what,
      picture: DETAILS[id].picture,
      tone: p.status === "Claimed" ? "unconfirmed" : p.status ? "solved" : "open",
      disproved: p.status === "Disproved",
      by,
      date: by.flatMap((b) => logged.get(b.url) ?? dateInLink(b.url) ?? []).sort()[0],
    };
  });
}
