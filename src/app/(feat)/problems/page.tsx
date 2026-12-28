import type { Metadata, Viewport } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { loadDataset, type Problem } from "@/lib/data";
import { FEATS, longDay, monthDay } from "@/lib/feats";
import s from "./problems.module.css";

export const metadata: Metadata = {
  title: "Open problems · Today in AI",
  description: "Big problems AI hasn’t solved, with how far it has got on each.",
};
export const viewport: Viewport = { themeColor: "#ffffff" };

export default function Page() {
  return (
    <>
      <header className={s.bar}>
        <Link href="/">Today in AI</Link>
      </header>
      <main>
        <h1 className={s.title}>Open problems</h1>
        {loadDataset().problems.map((p) => (
          <Row key={p.id} p={p} />
        ))}
      </main>
      <footer className={s.end}>
        <Link href="/">What AI did today</Link>
      </footer>
    </>
  );
}

/** Open problems are plain white. A solved one gets the color of its story in the log. */
function Row({ p }: { p: Problem }) {
  const story = p.solved ? FEATS.find((f) => (f.original ?? f.day) === p.solved?.date) : undefined;
  const pic = p.picture;
  const sources = [...(p.whySources ?? []), ...(p.solved ? [p.solved] : (p.soFarSources ?? []))];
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
              Solved <time dateTime={p.solved.date}>{longDay(p.solved.date, true)}</time>
            </p>
          )}
          <p>{p.why}</p>
          <p>
            {p.solved ? (
              p.solved.how
            ) : (
              <>
                <b>AI so far:</b> {p.soFar}
              </>
            )}
          </p>
          <p className={s.small}>
            {p.unconfirmed && !p.solved && <b>Unconfirmed</b>}
            {sources.map((x) => (
              <a key={x.url} href={x.url} target="_blank" rel="noopener noreferrer">
                {x.name}
              </a>
            ))}
            {story && <Link href={`/#${p.solved?.date}`}>Told in the log</Link>}
            {!p.solved && <span>Updated {monthDay(p.updated)}</span>}
          </p>
        </div>
      </div>
    </article>
  );
}
