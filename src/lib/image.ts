import { readFileSync } from "node:fs";
import { join } from "node:path";

/** A JPEG's size, from its frame header, so the page reserves its space before it loads. */
export function imageSize(src: string) {
  const b = readFileSync(join(/* turbopackIgnore: true */ process.cwd(), "public", src));
  for (let i = 2; i < b.length - 9; i += 2 + b.readUInt16BE(i + 2)) {
    const marker = b[i + 1];
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker))
      return { width: b.readUInt16BE(i + 7), height: b.readUInt16BE(i + 5) };
  }
  throw new Error(`${src} is not a JPEG`);
}
