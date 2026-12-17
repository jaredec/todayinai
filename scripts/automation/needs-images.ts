/**
 * Compares data/daily.json and data/breakthroughs.json between a base ref (default HEAD~1) and head ref (default HEAD).
 * If any newly added entries lack an `image`, opens a single GitHub issue titled "Needs images: YYYY-MM-DD" listing them
 * so the Image Grok Bot can wake up immediately and supply clean visuals.
 *
 * Pass `--dry` to print the issue without creating it.
 */
import { execFileSync } from "node:child_process";

type Entry = {
  date: string;
  title: string;
  field?: string;
  why?: string;
  explain?: string;
  url?: string;
  image?: string;
};

const FILES = ["data/daily.json", "data/breakthroughs.json"] as const;

function readEntriesAt(ref: string, file: string): Entry[] {
  try {
    const raw = execFileSync("git", ["show", `${ref}:${file}`], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
    return JSON.parse(raw) as Entry[];
  } catch {
    return [];
  }
}

function keyOf(e: Entry): string {
  return `${e.date}\0${e.title}`;
}

function etToday(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" });
}

function findNewImageless(baseRef: string, headRef: string): Entry[] {
  const added: Entry[] = [];
  for (const file of FILES) {
    const before = new Set(readEntriesAt(baseRef, file).map(keyOf));
    const after = readEntriesAt(headRef, file);
    for (const e of after) {
      if (before.has(keyOf(e))) continue;
      if (e.image) continue;
      added.push(e);
    }
  }
  return added;
}

function formatBody(entries: Entry[], today: string): string {
  const lines: string[] = [
    "Newly published entries without an `image` yet:",
    "",
  ];
  for (const e of entries) {
    lines.push(`- **${e.date} — ${e.title}**${e.field ? ` (${e.field})` : ""}`);
    if (e.why) lines.push(`  - Why: ${e.why}`);
    if (e.explain) lines.push(`  - Explain: ${e.explain}`);
    if (e.url) lines.push(`  - Source: ${e.url}`);
  }
  lines.push(
    "",
    "---",
    `Reply by opening an issue titled \`Images: ${today}\` with only the entries that have a genuinely helpful, clean, non-technical visual (skip entries where none exists):`,
    "",
    "```markdown",
    "- date: YYYY-MM-DD",
    "  title: Exact entry title from above",
    "  url: https://direct-image-url.jpg",
    "  caption: Short plain-language caption crediting the source.",
    "```",
  );
  return `${lines.join("\n")}\n`;
}

async function main() {
  const args = process.argv.slice(2);
  const dry = args.includes("--dry");
  const positional = args.filter((a) => !a.startsWith("-"));
  const baseRef = positional[0] ?? process.env.BASE_REF ?? "HEAD~1";
  const headRef = positional[1] ?? process.env.HEAD_REF ?? "HEAD";

  const entries = findNewImageless(baseRef, headRef);
  if (!entries.length) {
    console.log(`needs-images: no newly added imageless entries between ${baseRef} and ${headRef}.`);
    return;
  }

  const today = etToday();
  const title = `Needs images: ${today}`;
  const body = formatBody(entries, today);

  if (dry) {
    console.log(`TITLE: ${title}\n\n${body}`);
    return;
  }

  const repo = process.env.GITHUB_REPOSITORY ?? "jaredec/todayinai";
  const token = process.env.GITHUB_TOKEN ?? process.env.GH_TOKEN;
  if (!token) {
    console.log("needs-images: skipped (no GITHUB_TOKEN).");
    return;
  }

  const res = await fetch(`https://api.github.com/repos/${repo}/issues`, {
    method: "POST",
    headers: {
      accept: "application/vnd.github+json",
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
      "user-agent": "todayinai-needs-images/1.0",
    },
    body: JSON.stringify({ title, body }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`GitHub create issue failed: HTTP ${res.status} ${await res.text()}`);
  const created = (await res.json()) as { number: number; html_url: string };
  console.log(`needs-images: opened #${created.number} for ${entries.length} new entry(ies) (${created.html_url})`);

  const webhookUrl = process.env.IMAGE_WEBHOOK_URL;
  const webhookKey = process.env.IMAGE_WEBHOOK_KEY;
  if (!webhookUrl || !webhookKey) {
    console.log("needs-images: skipped webhook (IMAGE_WEBHOOK_URL or IMAGE_WEBHOOK_KEY not set).");
    return;
  }

  const hookRes = await fetch(webhookUrl, {
    method: "POST",
    headers: {
      authorization: `Bearer ${webhookKey}`,
      "content-type": "application/json",
      "user-agent": "todayinai-needs-images/1.0",
    },
    body: JSON.stringify({ issue_number: created.number, title }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!hookRes.ok) {
    throw new Error(`Image webhook failed: HTTP ${hookRes.status} ${await hookRes.text()}`);
  }
  console.log(`needs-images: woke Image bot via webhook for #${created.number} (HTTP ${hookRes.status})`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
