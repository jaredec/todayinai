import type { Metadata, Viewport } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { FEATS, longDay } from "@/lib/feats";
import { OPEN_PROBLEMS, type OpenProblem } from "@/lib/open-problems";
import s from "./problems.module.css";

export const metadata: Metadata = {
  title: "Open problems · Today in AI",
  description: "What AI hasn’t done yet.",
};
export const viewport: Viewport = { themeColor: "#ffffff" };

export default function Page() {
  return (
    <>
      <header className={s.bar}>
        <Link href="/">Today in AI</Link>
      </header>
      <main>
        <div className={s.intro}>
          <h1>Open problems</h1>
          <p>What AI hasn’t done yet. When it solves one, we cross it out and tell the story in the log.</p>
        </div>
        {OPEN_PROBLEMS.map((p) => (
          <Problem key={p.id} p={p} />
        ))}
      </main>
      <footer className={s.end}>
        <Link href="/">What AI did today</Link>
      </footer>
    </>
  );
}

/** Open problems are plain white. A solved one gets the color of its story in the log. */
function Problem({ p }: { p: OpenProblem }) {
  const story = p.solved ? FEATS.find((f) => (f.original ?? f.day) === p.solved) : undefined;
  const pic = p.picture;
  return (
    <article
      id={p.id}
      className={s.problem}
      data-ink={story?.color.ink ?? "dark"}
      data-solved={p.solved ? "" : undefined}
      style={story && ({ "--bg": story.color.bg } as CSSProperties)}
    >
      <div className={s.inner}>
        <h2>{p.solved ? <s>{p.task}</s> : p.task}</h2>
        {pic && (
          <figure data-print={pic.print}>
            <img src={`/images/problems/${pic.name}.jpg`} width={pic.width} height={pic.height} alt={pic.alt} loading="lazy" />
            <figcaption>{pic.caption}</figcaption>
          </figure>
        )}
        <div className={s.words}>
          {p.solved && (
            <p className={s.date}>
              Solved <time dateTime={p.solved}>{longDay(p.solved, true)}</time>
            </p>
          )}
          <p>{p.why}</p>
          {p.soFar && (
            <p>
              <b>AI so far:</b> {p.soFar}
            </p>
          )}
          <p className={s.small}>
            {p.unconfirmed && <b>Unconfirmed</b>}
            {p.sources.map((x) => (
              <a key={x.url} href={x.url} target="_blank" rel="noopener noreferrer">
                {x.name}
              </a>
            ))}
            {story && <Link href={`/#${p.solved}`}>Told in the log</Link>}
          </p>
        </div>
      </div>
    </article>
  );
}
