/**
 * Clears and saves one picture for an entry. The license is read where the picture comes from, never taken on the
 * word of whoever suggested it: from the Wikimedia Commons or iNaturalist API, or from the page itself. Anything
 * unclear throws, so the entry runs without a picture.
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import sharp from "sharp";
import { IMAGE_LICENSES } from "../../src/lib/data";

export type Suggestion = {
  date: string;
  title: string;
  /** The page that shows the picture and states its license. */
  source?: string;
  /** The picture itself. Not needed for a Commons or iNaturalist page. */
  file?: string;
  shows?: string;
  caption?: string;
  credit?: string;
  license?: string;
  focus?: [number, number];
  whole?: boolean;
};

type Cleared = { file: string; source: string; license: string; credit?: string };

const MAX_WIDTH = 1000;
const MAX_HEIGHT = 1400;
/** `validate-data` asks for the same. */
const MIN_SIDE = 300;
const MAX_BYTES = 40_000_000;

async function get(url: string): Promise<Response> {
  const load = (from: string) =>
    fetch(from, {
      headers: { "user-agent": "TodayInAI/1.0 (https://todayinai.org)" },
      signal: AbortSignal.timeout(60_000),
    });
  let res = await load(url);
  const wait = Number(res.headers.get("retry-after"));
  if (res.status === 429 && wait > 0 && wait <= 90) {
    await new Promise((r) => setTimeout(r, (wait + 1) * 1000));
    res = await load(url);
  }
  // Springer Nature often refuses its full-size figures but not the next size down.
  if (!res.ok && url.startsWith("https://media.springernature.com/full/")) res = await load(url.replace("/full/", "/lw1200/"));
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${url}`);
  return res;
}

const ENTITIES: Record<string, string> = { amp: "&", quot: '"', "#39": "'", "#039": "'", nbsp: " ", lt: "<", gt: ">" };
const plain = (html = "") =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&([#\w]+);/g, (all, name) => ENTITIES[name] ?? all)
    .replace(/\s+/g, " ")
    .trim();

/** The Commons page a picture is on, from that page's address or the file's own. */
export function commonsPage(url?: string) {
  if (!url) return;
  const { hostname, pathname } = new URL(url);
  if (/^commons\.(m\.)?wikimedia\.org$/.test(hostname)) return pathname.match(/^\/wiki\/(File:.+)$/)?.[1];
  const name = hostname === "upload.wikimedia.org" && pathname.match(/^\/wikipedia\/commons\/(?:thumb\/)?\w\/\w\w\/([^/]+)/)?.[1];
  return name ? `File:${name}` : undefined;
}

type CommonsInfo = {
  error?: { info: string };
  query?: {
    pages: Record<
      string,
      { imageinfo?: { thumburl: string; extmetadata: Record<string, { value: string } | undefined> }[]; categories?: { title: string }[] }
    >;
  };
};

async function fromCommons(page: string): Promise<Cleared> {
  const query = `action=query&format=json&redirects=1&prop=imageinfo|categories&cllimit=100&iiprop=url|extmetadata&iiextmetadatafilter=LicenseShortName|Artist&iiurlwidth=1280&titles=${page}`;
  for (let tries = 1; ; tries++) {
    const json = (await (await get(`https://commons.wikimedia.org/w/api.php?${query}`)).json()) as CommonsInfo;
    if (json.error && tries < 4) {
      await new Promise((r) => setTimeout(r, tries * 5000));
      continue;
    }
    const found = Object.values(json.query?.pages ?? {})[0];
    const info = found?.imageinfo?.[0];
    if (!info) throw new Error(json.error?.info ?? `Commons has no ${page}`);
    if (found.categories?.some((c) => /AI[- ]generated|PD[- ]algorithm/i.test(c.title))) throw new Error("it was made by AI");
    // "CC BY-SA 3.0 de" is the same license, ported to one country's law.
    const license = (info.extmetadata.LicenseShortName?.value ?? "none").replace(/^(CC BY\S* \d\.\d) \w+$/, "$1");
    const artist = plain(info.extmetadata.Artist?.value);
    return {
      file: info.thumburl,
      source: `https://commons.wikimedia.org/wiki/${page}`,
      license,
      credit: /^unknown/i.test(artist) ? undefined : artist || undefined,
    };
  }
}

type Observation = {
  user: { name?: string; login: string };
  photos: { id: number; url: string; license_code: string | null }[];
};

/** The photo named by `file`, or the observation's first. iNaturalist's Creative Commons licenses are all version 4.0. */
async function fromINaturalist(id: string, file?: string): Promise<Cleared> {
  const json = (await (await get(`https://api.inaturalist.org/v1/observations/${id}`)).json()) as { results: Observation[] };
  const seen = json.results[0];
  const wanted = file?.match(/\/photos\/(\d+)/)?.[1];
  const photo = wanted ? seen?.photos.find((p) => String(p.id) === wanted) : seen?.photos[0];
  if (!photo) throw new Error(`iNaturalist observation ${id} has no such photo`);
  const code = photo.license_code ?? "none";
  const license = code === "cc0" ? "CC0" : `${code.replace(/^cc-/, "CC ").toUpperCase()} 4.0`;
  return {
    file: photo.url.replace(/\/square\./, "/large."),
    source: `https://www.inaturalist.org/observations/${id}`,
    license,
    credit: `${seen.user.name || seen.user.login}, iNaturalist`,
  };
}

/** "CC-BY 4.0 International" and "public domain", as `IMAGE_LICENSES` writes them. */
function standardLicense(s: string) {
  if (/^(public domain|pd)\b/i.test(s)) return "Public domain";
  if (/^cc[- ]?(0|zero)\b/i.test(s)) return "CC0";
  const [, kind, version] = s.match(/^(?:cc|creative commons)[- ](by(?:[- ](?:nc|nd|sa))*)[- ](\d\.\d)\b/i) ?? [];
  return kind ? `CC ${kind.toUpperCase().replace(/ /g, "-")} ${version}` : s;
}

const AGENCIES: Record<string, RegExp> = {
  nasa: /^(NASA|National Aeronautics)\b/i,
  noaa: /^(NOAA|National Oceanic)\b/i,
  nih: /^(NIH|NIAID|National Institutes? of)\b/i,
  cdc: /^(CDC|Centers for Disease Control)\b/i,
  usgs: /^(USGS|U\.?S\.? Geological Survey)\b/i,
  loc: /^(The )?Library of Congress\b/i,
};

/** The license links a paper was published with, for journals that don't let scripts read their pages. */
async function paperLicenses(source: string) {
  const { hostname, pathname } = new URL(source);
  const article = /(^|\.)nature\.com$/.test(hostname) && pathname.match(/^\/articles\/([\w-]+)/)?.[1];
  const doi = article ? `10.1038/${article}` : pathname.match(/\b10\.\d{4,9}\/[\w.()/-]+/)?.[0].replace(/(v\d+)?(\.full|\/full|\.abstract)?(\.pdf)?\/?$/, "");
  if (!doi) return "";
  if (/(^|\.)(bio|med)rxiv\.org$/.test(hostname)) {
    const server = hostname.includes("medrxiv") ? "medrxiv" : "biorxiv";
    const json = (await (await get(`https://api.biorxiv.org/details/${server}/${doi}`)).json()) as { collection?: { license: string }[] };
    const code = json.collection?.at(-1)?.license ?? "";
    return code === "cc0" ? "creativecommons.org/publicdomain/zero" : code.startsWith("cc_") ? `creativecommons.org/licenses/${code.slice(3).replace(/_/g, "-")}/4.0` : "";
  }
  const json = (await (await get(`https://api.crossref.org/works/${doi}`)).json()) as { message: { license?: { URL: string }[] } };
  return (json.message.license ?? []).map((l) => l.URL).join("\n");
}

/** Any other page has to say the license itself. One that also mentions a stricter license is unclear, so it fails. */
async function fromPage(s: Suggestion): Promise<Cleared> {
  const { source, file, credit } = s;
  const license = s.license && standardLicense(s.license);
  if (!source || !file || !license) throw new Error("it needs a source, a file and a license");
  if (!(IMAGE_LICENSES as readonly string[]).includes(license)) throw new Error(`its license is ${license}`);
  const agency = AGENCIES[new URL(source).hostname.match(/(?:^|\.)(\w+)\.gov$/)?.[1] ?? ""];
  if (license === "Public domain" && agency) {
    // These sites also show other people's pictures, which aren't in the public domain.
    if (!agency.test(credit ?? "")) throw new Error("a public domain picture there should be credited to the agency");
    return { file, source, license, credit };
  }
  const page = await get(source)
    .then((res) => res.text())
    .catch(async (e) => (await paperLicenses(source).catch(() => "")) || Promise.reject(e));
  const [, kind, version] = license.match(/^CC (BY(?:-SA)?) (\d\.\d)$/) ?? [];
  const says = kind
    ? page.includes(`creativecommons.org/licenses/${kind.toLowerCase()}/${version}`) && !/creativecommons\.org\/licenses\/by-n[cd]/i.test(page)
    : license === "CC0"
      ? /creativecommons\.org\/publicdomain\/zero/i.test(page)
      : /creativecommons\.org\/publicdomain\/mark|no known copyright restrictions|in the public domain/i.test(page);
  if (!says) throw new Error(`${source} doesn't clearly say ${license}`);
  if (kind && !credit) throw new Error(`${license} needs a credit`);
  return { file, source, license, credit };
}

export async function clear(s: Suggestion): Promise<Cleared> {
  const page = commonsPage(s.source) ?? commonsPage(s.file);
  const observation = s.source?.match(/^https:\/\/(?:www\.)?inaturalist\.[a-z.]+\/observations\/(\d+)/)?.[1];
  const cleared = page ? await fromCommons(page) : observation ? await fromINaturalist(observation, s.file) : await fromPage(s);
  if (!(IMAGE_LICENSES as readonly string[]).includes(cleared.license)) throw new Error(`its license is ${cleared.license}`);
  if (cleared.license.startsWith("CC BY") && !cleared.credit && !(cleared.credit = s.credit)) throw new Error(`${cleared.license} needs a credit`);
  return cleared;
}

/** Saves the picture to `public${path}` and returns what to record on its entry. */
export async function savePicture(s: Suggestion, path: string) {
  const { file, source, license, credit } = await clear(s);
  if (!s.shows) throw new Error("it doesn't say what the picture shows");
  const dest = `public${path}`;
  if (existsSync(dest)) throw new Error(`${dest} already exists`);
  const res = await get(file);
  if (Number(res.headers.get("content-length") ?? 0) > MAX_BYTES) throw new Error("the file is too big");
  const picture = await sharp(Buffer.from(await res.arrayBuffer()))
    .autoOrient()
    .flatten({ background: "#ffffff" })
    .resize({ width: MAX_WIDTH, height: MAX_HEIGHT, fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer({ resolveWithObject: true });
  const { width, height } = picture.info;
  if (Math.min(width, height) < MIN_SIDE) throw new Error(`it's only ${width}x${height}`);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, picture.data);
  return {
    image: path,
    imageAlt: s.shows.replace(/\.$/, ""),
    imageCaption: s.caption?.replace(/\.$/, ""),
    imageCredit: credit,
    imageLicense: license,
    imageSource: source,
    imageFocus: s.focus,
    imageWhole: s.whole || undefined,
  };
}
