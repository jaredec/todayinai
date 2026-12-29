import { execSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import queue from "../posts/queue.json";
import { loadDataset, loadDiscussions, type Problem } from "../src/lib/data";
import { creditMarks, logosFor, SCIENCES } from "../src/lib/logos";
import { TRACKS, toDay } from "../src/lib/metrics";

const { meta, tracks, daily, problems: openProblems } = loadDataset();
const asOf = toDay(meta.asOf);
const untracked = meta.untracked.map(([a, b]) => [toDay(a), toDay(b)] as const);
const problems: string[] = [];
const icons = new Set<string>();

for (const [a, b] of untracked) if (a > b) problems.push(`meta: untracked range ${a} is backwards`);
for (const track of TRACKS) {
  const seen = new Set<string>();
  for (const e of tracks[track]) {
    const day = toDay(e.date);
    const where = `${track}: ${e.date} ${e.title}`;
    if (Number.isNaN(day)) problems.push(`${where}: invalid date`);
    if (day > asOf) problems.push(`${where}: after asOf ${meta.asOf}`);
    if (untracked.some(([a, b]) => day >= a && day <= b)) problems.push(`${where}: inside an untracked range`);
    if (track === "breakthroughs" && !e.field) problems.push(`${where}: needs a "field"`);
    if (track === "breakthroughs" && !e.icon) problems.push(`${where}: needs an "icon"`);
    if (track === "breakthroughs" && !e.url) problems.push(`${where}: needs a "url" to its paper or announcement`);
    if (e.icon && !existsSync(`public/logos/bt-${e.icon}.svg`)) problems.push(`${where}: no public/logos/bt-${e.icon}.svg`);
    if (e.icon && icons.has(e.icon)) problems.push(`${where}: icon "${e.icon}" is already used`);
    if (e.icon) icons.add(e.icon);
    if (e.image && !existsSync(`public${e.image}`) && !e.imageFrom) problems.push(`${where}: no image at public${e.image}`);
    if (e.image && !e.imageCaption) problems.push(`${where}: image needs an imageCaption for context`);
    if (!logosFor(e).length) problems.push(`${where}: no logo for "${e.org}"; add one to src/lib/logos.ts`);
    const key = `${e.date}|${e.title}`;
    if (seen.has(key)) problems.push(`${where}: duplicate`);
    seen.add(key);
  }
}

/** A shown picture needs its true size, or it's stretched. */
function jpegSize(file: string) {
  const b = readFileSync(file);
  for (let i = 2; i + 8 < b.length; i += 2 + b.readUInt16BE(i + 2)) {
    const marker = b[i + 1];
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker))
      return `${b.readUInt16BE(i + 7)},${b.readUInt16BE(i + 5)}`;
  }
}
for (const e of [...tracks.breakthroughs, ...daily]) {
  if (!e.image || !e.imageLicense || !existsSync(`public${e.image}`)) continue;
  const size = jpegSize(`public${e.image}`);
  if (String(e.imageSize) !== size) problems.push(`${e.date} ${e.title}: imageSize should be [${size}]`);
}

const etDate = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date(meta.updated));
const today = Math.max(toDay(meta.updated.slice(0, 10)), toDay(etDate));
const seen = new Set<string>();
for (const e of daily) {
  const day = toDay(e.date);
  const where = `daily: ${e.date} ${e.title}`;
  if (Number.isNaN(day)) problems.push(`${where}: invalid date`);
  if (day > today) problems.push(`${where}: after the last update, ${meta.updated}`);
  if (tracks.breakthroughs.some((b) => b.date === e.date && b.title === e.title))
    problems.push(`${where}: already a breakthrough that day, which the page adds on its own`);
  if (e.image && !existsSync(`public${e.image}`) && !e.imageFrom) problems.push(`${where}: no image at public${e.image}`);
  if (e.image && !e.imageCaption) problems.push(`${where}: image needs an imageCaption for context`);
  const key = `${e.date}|${e.title}`;
  if (seen.has(key)) problems.push(`${where}: duplicate`);
  seen.add(key);
}

const shown = new Set([...tracks.breakthroughs, ...daily].filter((e) => !e.hidden).map((e) => `${e.date}|${e.title}`));
for (const [date, titles] of Object.entries(queue))
  for (const title of titles)
    if (!shown.has(`${date}|${title}`)) problems.push(`queue: ${date} has no entry on the site called "${title}"`);

for (const field of SCIENCES) {
  const list = openProblems.filter((p) => p.field === field);
  if (list.length < 100) problems.push(`problems: ${field} has only ${list.length}`);
  if (new Set(list.map((p) => p.title)).size !== list.length) problems.push(`problems: ${field} has a duplicate`);
}

type Told = { url?: string; status?: string };
/** Whether the log, hidden entries included, or an outside check stands behind a mark. Breakthroughs are always proven. */
const backed = (p: Problem, log: Told[]) =>
  !!p.check || log.some((e) => e.status !== "claimed" && p.by?.some((b) => b.url === e.url));
const committed = <T>(file: string): T => JSON.parse(execSync(`git show HEAD:data/${file}.json`, { encoding: "utf8", maxBuffer: 1e8 }));
const was = new Map(committed<Problem[]>("problems").map((p) => [`${p.field}|${p.title}`, p]));
const logWas = [...committed<Told[]>("daily"), ...committed<Told[]>("breakthroughs")];
for (const p of openProblems) {
  const where = `problems: ${p.field}: ${p.title}`;
  if (!p.status !== !p.by) problems.push(`${where} needs both a status and who solved it, or neither`);
  for (const c of p.by ?? [])
    if (c.with && !creditMarks(c).some((m) => m.label === c.with))
      problems.push(`${where}: no mark for "${c.with}"; add one to src/lib/logos.ts`);
  if (p.check && (!p.status || p.status === "Claimed")) problems.push(`${where}: a "check" makes it "Solved" or "Disproved"`);
  if (p.check && p.by?.some((b) => b.url === p.check?.url)) problems.push(`${where}: "check" needs a source of its own, not one from "by"`);
  if (!p.status || p.status === "Claimed" || backed(p, [...daily, ...tracks.breakthroughs])) continue;
  // Many marks are older than this rule, so one passes if it was already there without backing.
  const old = was.get(`${p.field}|${p.title}`);
  if (old && JSON.stringify(old) === JSON.stringify(p) && !backed(old, logWas)) continue;
  problems.push(`${where}: ${p.status}, but no proven log entry has a "url" from its "by"; add a "check", mark it "Claimed", or clear it`);
}

for (const story of loadDiscussions())
  for (const u of story.updates)
    if (u.image && !existsSync(`public${u.image.src}`))
      problems.push(`discussions: ${story.title} ${u.date}: no image at public${u.image.src}`);
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`ok: ${TRACKS.map((t) => `${tracks[t].length} ${t}`).join(", ")}, ${daily.length} daily, ${openProblems.length} open problems, as of ${meta.asOf}`);
