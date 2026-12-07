/**
 * Rebuilds data/models.json from each benchmark's own published data: the top models on each, best run per model,
 * with the source's interval where it gives one, and adds the day's order to data/rankings.json so the site can show
 * how models move. Run with `npm run models`.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { modelsSchema, rankingsSchema, type Models } from "../src/lib/data";
import { labMark } from "../src/lib/logos";

const TOP = 25;
const RANKINGS = "data/rankings.json";
const today = new Date().toLocaleDateString("en-CA", {
  timeZone: "America/New_York",
});

type Benchmark = Models["benchmarks"][number];
type Row = Benchmark["rows"][number];

const LABS: Record<string, string> = {
  google: "Google",
  "google deepmind": "Google",
  deepmind: "Google",
  anthropic: "Anthropic",
  openai: "OpenAI",
  meta: "Meta",
  "meta ai": "Meta",
  xai: "xAI",
  alibaba: "Alibaba",
  deepseek: "DeepSeek",
  moonshot: "Moonshot AI",
  "moonshot ai": "Moonshot AI",
  zai: "Zhipu AI",
  "z.ai": "Zhipu AI",
  "z.ai (zhipu ai)": "Zhipu AI",
  "zhipu ai": "Zhipu AI",
  mistral: "Mistral",
  "mistral ai": "Mistral",
  github: "GitHub",
  xiaomi: "Xiaomi",
  tencent: "Tencent",
  amazon: "Amazon",
  microsoft: "Microsoft",
};
const lab = (org: string) => LABS[org.trim().toLowerCase()] ?? org.trim();

/** Routers that answer with other labs' models, so their score belongs to no one model. */
const ROUTERS = /^Copilot Fusion\b/;

/**
 * One row per model, its best run, named without the effort setting ("Claude Opus 5 (Max)" is "Claude Opus 5") and
 * with Claude's family name where a source drops it ("Opus 5.5", "Anthropic Opus 4.6").
 */
function top(rows: Row[]): Row[] {
  const best = new Map<string, Row>();
  for (const r of rows) {
    if (ROUTERS.test(r.model)) continue;
    const model = r.model
      .replace(/\s*\([^)]*\)\s*$/, "")
      .replace(/^(Anthropic )?(?=(Opus|Sonnet|Haiku|Fable|Mythos) )/, "Claude ")
      .trim();
    const kept = best.get(model);
    if (!kept || r.score > kept.score) best.set(model, { ...r, model });
  }
  return [...best.values()].sort((a, b) => b.score - a.score).slice(0, TOP);
}

async function get(url: string) {
  const res = await fetch(url, {
    headers: { "user-agent": "Mozilla/5.0 (todayinai.org)" },
  });
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return res.text();
}

function csv(text: string): Record<string, string>[] {
  const lines: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') cell += text[++i];
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(cell);
      cell = "";
    } else if (c === "\n") {
      row.push(cell);
      lines.push(row);
      row = [];
      cell = "";
    } else if (c !== "\r") cell += c;
  }
  if (cell || row.length) {
    row.push(cell);
    lines.push(row);
  }
  const [head, ...body] = lines;
  return body.map((r) =>
    Object.fromEntries(head.map((h, i) => [h, r[i] ?? ""])),
  );
}

/** The JSON array or object starting at `start` in `text`. */
function jsonAt(text: string, start: number) {
  let depth = 0;
  let str = false;
  for (let i = start; i < text.length; i++) {
    const c = text[i];
    if (str) {
      if (c === "\\") i++;
      else if (c === '"') str = false;
    } else if (c === '"') str = true;
    else if (c === "[" || c === "{") depth++;
    else if ((c === "]" || c === "}") && --depth === 0)
      return JSON.parse(text.slice(start, i + 1));
  }
  throw new Error("unterminated JSON");
}

async function epoch(): Promise<Benchmark> {
  const rows = csv(await get("https://epoch.ai/data/eci_scores.csv"))
    .filter((r) => r.eci)
    .map((r) => ({
      model: r["Display name"] || r.Model,
      lab: lab(r.Organization),
      score: Number(r.eci),
      low: Number(r.eci_ci_low),
      high: Number(r.eci_ci_high),
    }));
  return {
    category: "Overall",
    name: "Epoch Capabilities Index",
    about:
      "One score from more than 50 benchmarks, the harder ones counting more.",
    url: "https://epoch.ai/benchmarks/eci",
    date: today,
    unit: "",
    rows: top(rows),
  };
}

type TbRow = {
  metadata: {
    model_display: { label: string };
    model_org: { label: string };
    agent_display: { label: string };
  };
  metrics: { accuracy: number; accuracy_ci95_half_width?: number };
};

async function terminalBench(): Promise<Benchmark> {
  const page = (await get("https://www.tbench.ai/leaderboard")).replaceAll(
    '\\"',
    '"',
  );
  const at = page.indexOf('"rows":[{"id"');
  if (at < 0) throw new Error("Terminal-Bench: no rows on the page");
  const updated = page
    .slice(0, at)
    .match(/"updated_at":"(\d{4}-\d{2}-\d{2})/g)
    ?.at(-1)
    ?.slice(-10);
  const rows = (jsonAt(page, at + 7) as TbRow[]).map((r) => {
    const half = r.metrics.accuracy_ci95_half_width;
    return {
      model: r.metadata.model_display.label,
      lab: lab(r.metadata.model_org.label),
      agent: r.metadata.agent_display.label,
      score: r.metrics.accuracy,
      ...(half !== undefined && {
        low: r.metrics.accuracy - half,
        high: r.metrics.accuracy + half,
      }),
    };
  });
  return {
    category: "Coding",
    name: "Terminal-Bench 4.1",
    about:
      "Hard tasks done in a computer's terminal, by a model working in an agent.",
    url: "https://www.tbench.ai/leaderboard",
    date: updated ?? today,
    unit: "%",
    rows: top(rows),
  };
}

const text = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .trim();

/** ARC Prize's standard harness only; its competition entries and other harnesses aren't comparable. */
async function arc(): Promise<Benchmark> {
  const page = await get("https://arcprize.org/leaderboard");
  const rows: Row[] = [];
  for (const card of page.split('data-model-key="').slice(1)) {
    const [org, name] = JSON.parse(
      text(card.slice(0, card.indexOf('"'))),
    ) as string[];
    if (org.startsWith("ARC Prize")) continue;
    for (const tr of card.match(/<tr[^>]*>[\s\S]*?<\/tr>/g) ?? []) {
      const cells = [...tr.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((m) =>
        text(m[1]),
      );
      const score = cells[4]?.match(/(\d+(?:\.\d+)?)%$/)?.[1];
      if (score)
        rows.push({ model: name, lab: lab(org), score: Number(score) });
    }
  }
  return {
    category: "Reasoning",
    name: "ARC-AGI-3",
    about:
      "Puzzle games the model has never seen, played to a goal it must work out; people score 100%.",
    url: "https://arcprize.org/leaderboard",
    date: today,
    unit: "%",
    rows: top(rows),
  };
}

type ArenaRow = {
  model_name: string;
  organization: string;
  rating: number;
  rating_lower: number;
  rating_upper: number;
  leaderboard_publish_date: string;
};

async function arena(): Promise<Benchmark> {
  const url = new URL("https://datasets-server.huggingface.co/filter");
  url.search = new URLSearchParams({
    dataset: "lmarena-ai/leaderboard-dataset",
    config: "text_style_control",
    split: "latest",
    where: `"category"='overall'`,
    orderby: `"rating" DESC`,
    length: "100",
  }).toString();
  const data = JSON.parse(await get(url.toString())) as {
    rows: { row: ArenaRow }[];
  };
  const list = data.rows.map((r) => r.row);
  return {
    category: "Chat",
    name: "Arena",
    about: "Blind votes from people choosing the better of two answers.",
    url: "https://arena.ai/leaderboard/chat/text",
    date: list[0].leaderboard_publish_date,
    unit: "",
    rows: top(
      list.map((r) => ({
        model: r.model_name,
        lab: lab(r.organization),
        score: r.rating,
        low: r.rating_lower,
        high: r.rating_upper,
      })),
    ),
  };
}

async function main() {
  const models = modelsSchema.parse({
    benchmarks: await Promise.all([epoch(), terminalBench(), arc(), arena()]),
  });
  for (const b of models.benchmarks) {
    if (b.rows.length < 10)
      throw new Error(
        `${b.name}: only ${b.rows.length} rows; the page may have changed`,
      );
    console.log(
      `${b.name}, ${b.date}: ${b.rows.length} rows, led by ${b.rows[0].model}`,
    );
    for (const r of b.rows)
      if (!labMark(r.lab, r.model))
        console.warn(
          `  no mark for ${r.lab} (${r.model}); add its real one to src/lib/logos.ts`,
        );
  }
  const round = (_: string, v: unknown) =>
    typeof v === "number" ? Math.round(v * 100) / 100 : v;
  const body = models.benchmarks
    .map(({ rows, ...head }) => {
      const start = JSON.stringify(head, round, 2)
        .slice(0, -2)
        .replace(/\n/g, "\n    ");
      return `${start},\n      "rows": [\n${rows.map((r) => `        ${JSON.stringify(r, round)}`).join(",\n")}\n      ]\n    }`;
    })
    .join(",\n    ");
  writeFileSync(
    "data/models.json",
    `{\n  "benchmarks": [\n    ${body}\n  ]\n}\n`,
  );

  const rankings = rankingsSchema.parse(
    existsSync(RANKINGS) ? JSON.parse(readFileSync(RANKINGS, "utf8")) : {},
  );
  rankings[today] = Object.fromEntries(
    models.benchmarks.map((b) => [b.category, b.rows.map((r) => r.model)]),
  );
  const days = Object.keys(rankings).sort();
  writeFileSync(
    RANKINGS,
    `{\n${days
      .map(
        (d) =>
          `  "${d}": {\n${Object.entries(rankings[d])
            .map(([c, m]) => `    ${JSON.stringify(c)}: ${JSON.stringify(m)}`)
            .join(",\n")}\n  }`,
      )
      .join(",\n")}\n}\n`,
  );
}

main();
