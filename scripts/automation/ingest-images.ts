/**
 * Ingests owner-filed GitHub issues titled "Images: …" (from the Image Grok Bot) and attaches `image`,
 * `imageCaption`, and `imageFrom` to matching entries in data/daily.json or data/breakthroughs.json.
 *
 * Rules:
 * - Only accepts open issues opened by the repository owner.
 * - Matches entries strictly by (date, title).
 * - Never overwrites an entry that already has an `image`.
 * - Labels processed issues `queued` without commenting or closing (so GitHub doesn't email the owner).
 *
 * Run `npx tsx scripts/automation/images.ts` right afterward to download/optimize `imageFrom` locally and strip it.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";

type Entry = {
  date: string;
  title: string;
  image?: string;
  imageCaption?: string;
  imageFrom?: string;
  [k: string]: unknown;
};

type ImageSuggestion = {
  date: string;
  title: string;
  url: string;
  caption: string;
};

type GitHubIssue = {
  number: number;
  title: string;
  body: string | null;
  labels: { name: string }[];
  pull_request?: unknown;
};

const FILES = ["data/daily.json", "data/breakthroughs.json"] as const;

function stripWrapping(value: string): string {
  let s = value.trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'")) || (s.startsWith("`") && s.endsWith("`"))) {
    s = s.slice(1, -1).trim();
  }
  const mdLink = s.match(/^\[[^\]]*\]\((https:\/\/[^)\s]+)\)$/);
  if (mdLink) return mdLink[1];
  const angle = s.match(/^<(https:\/\/[^>\s]+)>$/);
  if (angle) return angle[1];
  return s;
}

function isValidImageUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === "https:";
  } catch {
    return false;
  }
}

export function parseImagesIssue(body: string): ImageSuggestion[] {
  const out: ImageSuggestion[] = [];
  const lines = body.replace(/\r\n/g, "\n").split("\n");

  // 1. Parse key-value blocks (e.g. "- date: ...\n  title: ...\n  url: ...\n  caption: ...")
  let cur: Partial<ImageSuggestion> = {};
  const flush = () => {
    if (cur.date && cur.title && cur.url && /^\d{4}-\d{2}-\d{2}$/.test(cur.date) && isValidImageUrl(cur.url)) {
      out.push({
        date: cur.date,
        title: cur.title,
        url: cur.url,
        caption: cur.caption ?? "",
      });
    }
    cur = {};
  };

  let inFence = false;
  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (trimmed.startsWith("```")) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    // Markdown table row: | 2026-12-16 | Title | https://... | Caption |
    if (trimmed.startsWith("|") && trimmed.endsWith("|")) {
      const cells = trimmed
        .slice(1, -1)
        .split("|")
        .map((c) => stripWrapping(c));
      if (cells.length >= 3 && /^\d{4}-\d{2}-\d{2}$/.test(cells[0]) && isValidImageUrl(cells[2])) {
        out.push({
          date: cells[0],
          title: cells[1],
          url: cells[2],
          caption: cells[3] ?? "",
        });
      }
      continue;
    }

    const kv = trimmed.match(/^(?:[-*]\s+)?(?:\*\*)?(date|title|url|image|image_url|imageFrom|caption|imageCaption)(?:\*\*)?\s*:\s*(.+)$/i);
    if (kv) {
      const key = kv[1].toLowerCase();
      const val = stripWrapping(kv[2]);
      if (key === "date") {
        if (cur.date || cur.title || cur.url) flush();
        cur.date = val;
      } else if (key === "title") {
        if (cur.title && cur.url) flush();
        cur.title = val;
      } else if (key === "url" || key === "image" || key === "image_url" || key === "imagefrom") {
        cur.url = val;
      } else if (key === "caption" || key === "imagecaption") {
        cur.caption = val;
      }
    } else if (trimmed === "" || trimmed === "---") {
      if (cur.date && cur.title && cur.url) flush();
    }
  }
  flush();

  // Dedupe by (date, title), keeping first
  const seen = new Set<string>();
  return out.filter((s) => {
    const k = `${s.date}\0${s.title}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

function normalizeTitle(s: string): string {
  return s
    .trim()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\s+/g, " ")
    .toLowerCase();
}

function slugify(title: string): string {
  return (
    title
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48)
      .replace(/-+$/, "") || "entry"
  );
}

function allocatePath(date: string, title: string, used: Set<string>): string {
  const base = `/images/entries/${date}-${slugify(title)}`;
  for (let n = 1; n < 100; n++) {
    const candidate = n === 1 ? `${base}.jpg` : `${base}-${n}.jpg`;
    if (!used.has(candidate) && !existsSync(`public${candidate}`)) {
      used.add(candidate);
      return candidate;
    }
  }
  throw new Error(`Could not allocate unique image path for ${date} ${title}`);
}

function loadFiles(): { file: string; rows: Entry[]; dirty: boolean }[] {
  return FILES.map((file) => ({
    file,
    rows: JSON.parse(readFileSync(file, "utf8")) as Entry[],
    dirty: false,
  }));
}

function findEntry(datasets: { file: string; rows: Entry[]; dirty: boolean }[], date: string, title: string) {
  for (const ds of datasets) {
    const exact = ds.rows.find((r) => r.date === date && r.title === title);
    if (exact) return { ds, entry: exact };
  }
  const norm = normalizeTitle(title);
  for (const ds of datasets) {
    const loose = ds.rows.find((r) => r.date === date && normalizeTitle(r.title) === norm);
    if (loose) return { ds, entry: loose };
  }
  return null;
}

async function main() {
  const repo = process.env.GITHUB_REPOSITORY ?? "jaredec/todayinai";
  const token = process.env.GITHUB_TOKEN ?? process.env.GH_TOKEN;
  const targetIssue = process.env.ISSUE_NUMBER ? Number(process.env.ISSUE_NUMBER) : null;

  if (!token) {
    console.log("ingest-images: skipped (no GITHUB_TOKEN).");
    return;
  }

  const owner = repo.split("/")[0];
  const headers: Record<string, string> = {
    accept: "application/vnd.github+json",
    authorization: `Bearer ${token}`,
    "user-agent": "todayinai-ingest-images/1.0",
  };

  const res = await fetch(`https://api.github.com/repos/${repo}/issues?state=open&creator=${owner}&per_page=50`, {
    headers,
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`GitHub issues fetch failed: HTTP ${res.status}`);
  const issues = (await res.json()) as GitHubIssue[];

  const datasets = loadFiles();
  const usedPaths = new Set<string>();
  for (const ds of datasets) {
    for (const r of ds.rows) if (r.image) usedPaths.add(r.image);
  }

  let applied = 0;

  for (const issue of [...issues].reverse()) {
    if (issue.pull_request) continue;
    if (!/^images:/i.test(issue.title)) continue;
    const alreadyQueued = issue.labels.some((l) => l.name === "queued");
    if (alreadyQueued && issue.number !== targetIssue) continue;

    const suggestions = parseImagesIssue(issue.body ?? "");
    if (!suggestions.length) {
      console.warn(`ingest-images: no valid image items parsed from #${issue.number} (${issue.title})`);
    }

    for (const s of suggestions) {
      const hit = findEntry(datasets, s.date, s.title);
      if (!hit) {
        console.warn(`ingest-images: #${issue.number} no matching entry for (${s.date}, "${s.title}")`);
        continue;
      }
      if (hit.entry.image) {
        console.log(`ingest-images: #${issue.number} skipping (${s.date}, "${hit.entry.title}") — already has image`);
        continue;
      }
      const path = allocatePath(s.date, hit.entry.title, usedPaths);
      hit.entry.image = path;
      if (s.caption) hit.entry.imageCaption = s.caption;
      hit.entry.imageFrom = s.url;
      hit.ds.dirty = true;
      applied++;
      console.log(`ingest-images: #${issue.number} staged ${path} for (${s.date}, "${hit.entry.title}")`);
    }

    if (!alreadyQueued) {
      const labelRes = await fetch(`https://api.github.com/repos/${repo}/issues/${issue.number}/labels`, {
        method: "POST",
        headers: { ...headers, "content-type": "application/json" },
        body: JSON.stringify({ labels: ["queued"] }),
        signal: AbortSignal.timeout(20_000),
      });
      if (!labelRes.ok) {
        console.warn(`ingest-images: failed to label #${issue.number} queued: HTTP ${labelRes.status}`);
      }
    }
  }

  for (const ds of datasets) {
    if (!ds.dirty) continue;
    writeFileSync(ds.file, `[\n${ds.rows.map((r) => `  ${JSON.stringify(r)}`).join(",\n")}\n]\n`);
    console.log(`ingest-images: updated ${ds.file}`);
  }

  if (!applied) console.log("ingest-images: no new images staged.");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
