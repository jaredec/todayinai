/**
 * Sets data/meta.json `updated` to now (Pacific time, with its offset) and `asOf` to today, as AGENTS.md asks,
 * and gives each new Today page entry its `added` time: every daily entry without one, and breakthroughs from the last 30 days.
 */
import { readFileSync, writeFileSync } from "node:fs";

const now = new Date();
const parts = Object.fromEntries(
  new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
    timeZoneName: "longOffset",
  })
    .formatToParts(now)
    .map((p) => [p.type, p.value]),
);
const offset = parts.timeZoneName.replace("GMT", "") || "+00:00";
const day = `${parts.year}-${parts.month}-${parts.day}`;
const stamp = `${day}T${parts.hour}:${parts.minute}:${parts.second}${offset}`;

const meta = JSON.parse(readFileSync("data/meta.json", "utf8"));
meta.updated = stamp;
if (day > meta.asOf) meta.asOf = day;
writeFileSync("data/meta.json", JSON.stringify(meta, null, 2) + "\n");
console.log(`meta: updated ${meta.updated}, asOf ${meta.asOf}`);

/** Stamps entries dated on or after `since`, keeping the file's one-entry-per-line layout (`pad` is the space inside each brace). */
function stampAdded(file: string, pad: string, since = "") {
  const entries = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>[];
  const fresh = entries.filter((e) => !e.added && String(e.date) >= since);
  if (!fresh.length) return;
  for (const e of fresh) e.added = stamp;
  const line = (e: Record<string, unknown>) =>
    `  {${pad}${Object.entries(e).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(", ")}${pad}}`;
  writeFileSync(file, `[\n${entries.map(line).join(",\n")}\n]\n`);
  console.log(`${file}: added ${fresh.map((e) => e.title).join("; ")}`);
}

stampAdded("data/daily.json", "");
stampAdded("data/breakthroughs.json", " ", new Date(now.getTime() - 30 * 86_400_000).toISOString().slice(0, 10));
