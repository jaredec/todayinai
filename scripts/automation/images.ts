/**
 * Fetches and optimizes any images referenced by `from` (in data/discussions.json) or `imageFrom` (in
 * data/daily.json and data/breakthroughs.json) that aren't saved locally yet. An image that can't be fetched is
 * dropped cleanly from its entry so publishing never fails.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import sharp from "sharp";
import { discussionsSchema, type Discussion } from "../../src/lib/data";

const FILE = "data/discussions.json";
const W = 1200;
const H = 675;
const MARK = 260;
const ENTRY_MAX_W = 920;

async function render(input: Buffer, tile?: boolean) {
  if (tile) {
    const mark = await sharp(input, { density: 600 })
      .resize({ width: MARK, height: MARK, fit: "inside" })
      .png()
      .toBuffer();
    return sharp({ create: { width: W, height: H, channels: 3, background: "#f2f2ef" } })
      .composite([{ input: mark }])
      .jpeg({ quality: 85 });
  }
  const { width = 0, height = 0 } = await sharp(input).metadata();
  if (width / height >= 1.3)
    return sharp(input).resize({ width: W }).flatten({ background: "#fff" }).jpeg({ quality: 85 });
  const back = await sharp(input).resize(W, H, { fit: "cover" }).blur(40).modulate({ brightness: 0.85 }).toBuffer();
  const front = await sharp(input).resize({ width: W, height: H, fit: "inside" }).toBuffer();
  return sharp(back)
    .composite([{ input: front }])
    .jpeg({ quality: 85 });
}

type EntryWithImage = { image?: string; imageCaption?: string; imageFrom?: string };

async function fetchEntryImages(file: string) {
  const rows: EntryWithImage[] = JSON.parse(readFileSync(file, "utf8"));
  let dirty = false;
  for (const row of rows) {
    if (!row.image || !row.imageFrom) continue;
    const dest = `public${row.image}`;
    if (existsSync(dest)) {
      delete row.imageFrom;
      dirty = true;
      continue;
    }
    try {
      const res = await fetch(row.imageFrom, { headers: { "User-Agent": "TodayInAI/1.0 (https://todayinai.org)" } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      mkdirSync(dirname(dest), { recursive: true });
      await sharp(Buffer.from(await res.arrayBuffer()))
        .flatten({ background: "#ffffff" })
        .resize({ width: ENTRY_MAX_W, withoutEnlargement: true })
        .jpeg({ quality: 86, mozjpeg: true })
        .toFile(dest);
      console.log(`Saved ${row.image}`);
      delete row.imageFrom;
      dirty = true;
    } catch (e) {
      console.error(`Dropped ${row.image}, from ${row.imageFrom}: ${e}`);
      delete row.image;
      delete row.imageCaption;
      delete row.imageFrom;
      dirty = true;
    }
  }
  if (dirty) {
    writeFileSync(file, `[\n${rows.map((r) => `  ${JSON.stringify(r)}`).join(",\n")}\n]\n`);
  }
}

async function main() {
  const stories: Discussion[] = JSON.parse(readFileSync(FILE, "utf8"));
  discussionsSchema.parse(stories);
  let dropped = false;
  for (const story of stories)
    for (const u of story.updates) {
      const image = u.image;
      if (!image?.from || existsSync(`public${image.src}`)) continue;
      try {
        const res = await fetch(image.from, { headers: { "User-Agent": "TodayInAI/1.0 (https://todayinai.org)" } });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const out = await render(Buffer.from(await res.arrayBuffer()), image.tile);
        await out.toFile(`public${image.src}`);
        console.log(`Saved ${image.src}`);
      } catch (e) {
        console.error(`Dropped ${image.src}, from ${image.from}: ${e}`);
        delete u.image;
        dropped = true;
      }
    }
  if (dropped) writeFileSync(FILE, `${JSON.stringify(stories, null, 2)}\n`);

  await fetchEntryImages("data/daily.json");
  await fetchEntryImages("data/breakthroughs.json");
}

main();
