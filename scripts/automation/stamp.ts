/**
 * Sets data/meta.json `updated` to now (Pacific time, with its offset) and `asOf` to today, as AGENTS.md asks, and
 * gives each entry new since the last commit an `added` time of now, which places breakthroughs among a day's entries.
 */
import { execSync } from "node:child_process";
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
const time = `${day}T${parts.hour}:${parts.minute}:${parts.second}${offset}`;

const meta = JSON.parse(readFileSync("data/meta.json", "utf8"));
meta.updated = time;
if (day > meta.asOf) meta.asOf = day;
writeFileSync("data/meta.json", JSON.stringify(meta, null, 2) + "\n");
console.log(`meta: updated ${meta.updated}, asOf ${meta.asOf}`);

// Entries sit one per line. Older ones without a time stay without, so they never jump to the top of their day.
for (const file of ["data/daily.json", "data/breakthroughs.json"]) {
  const key = (e: { date: string; title: string }) => `${e.date}|${e.title}`;
  const committed = new Set((JSON.parse(execSync(`git show HEAD:${file}`, { encoding: "utf8" })) as { date: string; title: string }[]).map(key));
  let added = 0;
  const lines = readFileSync(file, "utf8")
    .split("\n")
    .map((line) => {
      if (!/^\s*\{/.test(line) || line.includes('"added":')) return line;
      if (committed.has(key(JSON.parse(line.replace(/,\s*$/, ""))))) return line;
      added++;
      return line.replace(/(\s?)\}(,?)\s*$/, `, "added": "${time}"$1}$2`);
    });
  writeFileSync(file, lines.join("\n"));
  if (added) console.log(`${file}: added ${time} to ${added}`);
}
