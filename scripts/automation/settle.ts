/**
 * After a Claude run: drops the candidates it was given from the queue, counts the run toward today's cap, and
 * keeps its summary in `log/` for a week so sweeps can see what earlier runs decided and why.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { etDay, readCandidates, readStatus, STATE_DIR, urlKey, writeCandidates, writeStatus, type Candidate } from "./state";

const [snapshot, summary] = process.argv.slice(2);
const handled = snapshot && existsSync(snapshot) ? (JSON.parse(readFileSync(snapshot, "utf8")) as Candidate[]) : [];
const keys = new Set(handled.map((c) => urlKey(c.url)));
writeCandidates(readCandidates().filter((c) => !keys.has(urlKey(c.url))));

const now = new Date();
const status = readStatus();
const today = etDay(now);
const runs = status.curateDay === today ? (status.curateRuns ?? 0) : 0;
writeStatus({
  ...status,
  lastCurate: now.toISOString(),
  curateDay: today,
  curateRuns: process.env.SWEEP === "true" ? runs : runs + 1,
});

const log = path.join(STATE_DIR, "log");
mkdirSync(log, { recursive: true });
const leads = handled.map((c) => `- ${c.urgent ? "[urgent] " : ""}${c.title}: ${c.url}`).join("\n");
const text = summary && existsSync(summary) ? readFileSync(summary, "utf8") : "No summary written.\n";
writeFileSync(path.join(log, `${now.toISOString().slice(0, 16).replace(":", "")}Z.md`), `${text.trimEnd()}\n\nLeads given:\n${leads || "none"}\n`);
for (const f of readdirSync(log)) if (now.getTime() - Date.parse(`${f.slice(0, 13)}:${f.slice(13, 15)}Z`) > 7 * 864e5) rmSync(path.join(log, f));

console.log(`Settled ${handled.length} candidates.`);
