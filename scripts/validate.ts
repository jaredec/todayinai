import { existsSync, readFileSync } from "node:fs";
import queue from "../posts/queue.json";
import { loadDataset, loadDiscussions } from "../src/lib/data";
import { logosFor } from "../src/lib/logos";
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

const ids = new Set<string>();
for (const p of openProblems) {
  const where = `problems: ${p.id}`;
  if (ids.has(p.id)) problems.push(`${where}: duplicate`);
  ids.add(p.id);
  if (Number.isNaN(toDay(p.updated)) || toDay(p.updated) > today) problems.push(`${where}: "updated" isn't a day up to today`);
  if (p.picture && !existsSync(`public/images/problems/${p.picture.name}.jpg`))
    problems.push(`${where}: no picture at public/images/problems/${p.picture.name}.jpg`);
  if (p.solved) {
    const { date, url, check } = p.solved;
    if (Number.isNaN(toDay(date)) || toDay(date) > today) problems.push(`${where}: "solved" isn't dated a day up to today`);
    if (check?.url === url) problems.push(`${where}: "check" needs a source of its own, not the one that announced the result`);
    const told = [...tracks.breakthroughs, ...daily].find((e) => e.date === date && e.url === url && !e.hidden);
    if (!told && !check)
      problems.push(`${where}: solved, but the log has no entry on ${date} from ${url}; give "solved" a "check", or delete it`);
    if (told && "status" in told && told.status !== "proven") problems.push(`${where}: solved, but its entry in the log isn't proven`);
    continue;
  }
  if (!p.soFar) problems.push(`${where}: needs a "soFar", or "solved"`);
  else if (p.soFar !== "Nowhere." && !p.soFarSources) problems.push(`${where}: "soFar" needs "soFarSources"`);
  const claimed = daily.find((e) => e.status === "claimed" && p.soFarSources?.some((x) => x.url === e.url));
  const checked = p.soFarSources?.every((x) => daily.some((e) => e.status === "proven" && e.url === x.url));
  if (p.unconfirmed && checked) problems.push(`${where}: delete "unconfirmed"; its log entry is proven now`);
  if (claimed && !p.unconfirmed) problems.push(`${where}: needs "unconfirmed": true, like "${claimed.title}" in the log`);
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
