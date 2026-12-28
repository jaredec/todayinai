import type { AiEvent } from "./metrics";

/** A breakthrough's field. */
export const FIELDS = ["math", "biology", "medicine", "chemistry", "physics", "weather", "games", "vision"] as const;
export type Field = (typeof FIELDS)[number];

/**
 * Each breakthrough has its own icon at public/logos/bt-<icon>.svg: a Lucide or Tabler icon that fits that
 * breakthrough, stroked at 1.75 in its field's color.
 */
export const FIELD_COLORS: Record<Field, string> = {
  math: "#3f63a0",
  biology: "#3f8a4a",
  medicine: "#c0463a",
  chemistry: "#2a8a8a",
  physics: "#d07a34",
  weather: "#3b8bbf",
  games: "#424242",
  vision: "#6a5d8f",
};

/** The timeline colors the sciences by field and groups the rest (games, weather, vision) as "other". */
export const SCIENCES = ["math", "biology", "medicine", "chemistry", "physics"] as const satisfies readonly Field[];
export type FieldGroup = (typeof SCIENCES)[number] | "other";
export const FIELD_GROUPS: readonly FieldGroup[] = [...SCIENCES, "other"];
const OTHER_COLOR = "#8a8a8a";

export const fieldGroup = (f: Field): FieldGroup => ((SCIENCES as readonly Field[]).includes(f) ? (f as FieldGroup) : "other");
export const groupColor = (g: FieldGroup) => (g === "other" ? OTHER_COLOR : FIELD_COLORS[g]);

/** Fields for the Today page: the sciences, computer science, then plain labels for the rest. */
export const DAILY_FIELDS = [...SCIENCES, "computer science", "engineering", "software", "security", "history"] as const;
export type DailyField = (typeof DAILY_FIELDS)[number];

/** Lab marks in public/logos, for releases. Real marks only. */
export const LOGOS = [
  "amazon", "anthropic", "claude", "copilot", "deepmind", "deepseek", "gemini", "gemma", "google", "grok", "hunyuan", "ibm",
  "kimi", "meta", "microsoft", "midjourney", "minimax", "mistral", "openai", "qwen", "stability", "xai", "zhipu",
] as const;
export type Logo = (typeof LOGOS)[number];

const BY_PRODUCT: [RegExp, Logo][] = [
  [/^Claude/, "claude"],
  [/^Gemini/, "gemini"],
  [/^Gemma/, "gemma"],
  [/^Grok/, "grok"],
  [/^Llama|^LLaMA|^Code Llama/, "meta"],
  [/^Qwen/, "qwen"],
  [/^Kimi/, "kimi"],
  [/^MiniMax/, "minimax"],
  [/^Hy\d|^Hunyuan/, "hunyuan"],
  [/Copilot/, "copilot"],
];

const BY_ORG: Record<string, Logo[]> = {
  OpenAI: ["openai"],
  Anthropic: ["anthropic"],
  Google: ["google"],
  DeepMind: ["deepmind"],
  "Google DeepMind": ["deepmind"],
  IBM: ["ibm"],
  Microsoft: ["microsoft"],
  Meta: ["meta"],
  xAI: ["xai"],
  Mistral: ["mistral"],
  Midjourney: ["midjourney"],
  Alibaba: ["qwen"],
  DeepSeek: ["deepseek"],
  "Moonshot AI": ["kimi"],
  "Zhipu AI": ["zhipu"],
  "Stability AI": ["stability"],
  Amazon: ["amazon"],
  MiniMax: ["minimax"],
  Tencent: ["hunyuan"],
};

/** The images shown for an event, most important first. Empty if nothing fits. */
export function logosFor(e: AiEvent): string[] {
  if (e.icon) return [`/logos/bt-${e.icon}.svg`];
  const product = BY_PRODUCT.find(([re]) => re.test(e.title));
  if (product) return [`/logos/${product[1]}.svg`];
  if (PNG_MARKS[e.org]) return [PNG_MARKS[e.org]];
  return (BY_ORG[e.org] ?? []).map((l) => `/logos/${l}.svg`);
}

/** Real marks for labs whose mark only comes as a PNG, so aren't in LOGOS. */
const PNG_MARKS: Record<string, string> = {
  "Thinking Machines": "/logos/thinking-machines.png",
};

const labLogo = (lab: string, model: string) => BY_ORG[lab]?.[0] ?? BY_PRODUCT.find(([re]) => re.test(model))?.[1];

/** The lab's mark beside a model on the Leaderboard, or the product's when the lab has none (Copilot for GitHub). */
export function labMark(lab: string, model: string): string | undefined {
  if (PNG_MARKS[lab]) return PNG_MARKS[lab];
  const logo = labLogo(lab, model);
  return logo && `/logos/${logo}.svg`;
}

/** Each lab's color, taken from its own marks in public/logos (Anthropic's from the Claude mark); black for the rest. */
const LAB_COLORS: Partial<Record<Logo, string>> = {
  anthropic: "#d97757",
  claude: "#d97757",
  google: "#4285f4",
  gemini: "#4285f4",
  gemma: "#4285f4",
  deepmind: "#4285f4",
  meta: "#0867df",
  qwen: "#082dff",
  kimi: "#1783ff",
  deepseek: "#4d6bfe",
  minimax: "#e2167e",
  zhipu: "#3859ff",
  mistral: "#fa500f",
};

export const labColor = (lab: string, model: string) => LAB_COLORS[labLogo(lab, model) as Logo] ?? "#111";

/** A science's color on the Today page, or none for the plain labels. */
export const dailyColor = (field?: string) => FIELD_COLORS[field as Field] as string | undefined;
