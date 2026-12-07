/**
 * Saves each top story's image that isn't in public/news yet, from the `from` link curate.md has Claude record: a
 * wide image 1200 pixels across, a square or tall one set on a blurred copy of itself, and a mark (`tile`) centered
 * on a plain #f2f2ef tile. An image that can't be fetched is dropped from its story so publishing still goes ahead.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";
import { discussionsSchema, type Discussion } from "../../src/lib/data";

const FILE = "data/discussions.json";
const W = 1200;
const H = 675;
const MARK = 260;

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
}

main();
