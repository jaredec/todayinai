import type { Entry } from "./log";

export type Picture = { src: string; width: number; height: number; caption: string };

/** An entry's picture, once its license is known to allow showing it. */
export function pictureFor(e: Entry): Picture | undefined {
  if (!e.image || !e.imageSize || !e.imageLicense) return;
  const [width, height] = e.imageSize;
  return { src: e.image, width, height, caption: `${e.imageCaption} ${e.imageLicense}.` };
}
