import katex from "katex";
import { Fragment } from "react";

const INLINE_MATH = /\\\(([\s\S]+?)\\\)/g;

/**
 * Renders plain text with optional inline LaTeX delimited by `\(...\)`.
 * Leaves strings without `\(` untouched so dollar signs and normal prose never collide.
 */
export function MathText({ text }: { text: string }) {
  if (!text.includes("\\(")) return text;

  const parts: { kind: "text" | "math"; value: string }[] = [];
  let last = 0;
  for (const match of text.matchAll(INLINE_MATH)) {
    const start = match.index ?? 0;
    if (start > last) parts.push({ kind: "text", value: text.slice(last, start) });
    parts.push({ kind: "math", value: match[1] });
    last = start + match[0].length;
  }
  if (last < text.length) parts.push({ kind: "text", value: text.slice(last) });

  return (
    <>
      {parts.map((part, idx) =>
        part.kind === "text" ? (
          <Fragment key={idx}>{part.value}</Fragment>
        ) : (
          <span
            key={idx}
            dangerouslySetInnerHTML={{
              __html: katex.renderToString(part.value, {
                throwOnError: false,
                strict: "ignore",
                output: "html",
              }),
            }}
          />
        ),
      )}
    </>
  );
}
