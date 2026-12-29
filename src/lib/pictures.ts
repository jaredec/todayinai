import { dayEntries, loadLog, type Entry } from "./log";

export type Shown = { src: string; alt: string; caption?: string; focus?: [number, number]; whole?: boolean };
export type Credit = { src: string; alt: string; credit?: string; license: string; source: string };

/** The deed for each open license; a public domain picture has none. */
export const licenseUrl = (license: string) => {
  if (license === "CC0") return "https://creativecommons.org/publicdomain/zero/1.0/";
  const [, kind, version] = license.match(/^CC (BY|BY-SA) (\d\.\d)$/) ?? [];
  return kind && `https://creativecommons.org/licenses/${kind.toLowerCase()}/${version}/`;
};

/** An entry's picture, once it's known that the site may show it. */
export function entryPicture(e: Entry): (Shown & Credit) | undefined {
  if (!e.image || !e.imageAlt || !e.imageLicense || !e.imageSource) return;
  return {
    src: e.image,
    alt: e.imageAlt,
    caption: e.imageCaption,
    focus: e.imageFocus,
    whole: e.imageWhole,
    credit: e.imageCredit,
    license: e.imageLicense,
    source: e.imageSource,
  };
}

/** The first `n` pictures on Today, in the order the page shows them. */
export function topPictures(n: number) {
  const { days, entries } = loadLog();
  return days
    .flatMap((date) => dayEntries(entries, date))
    .flatMap((e) => entryPicture(e)?.src ?? [])
    .slice(0, n);
}
