import type { Metadata } from "next";
import Link from "next/link";
import { loadDataset, type Problem } from "@/lib/data";
import { formatDay, toDay } from "@/lib/metrics";
import s from "../day.module.css";
import o from "./problems.module.css";

export const metadata: Metadata = {
  title: "Open problems · Today in AI",
  description: "Big problems AI hasn’t solved, with how far it has got on each.",
};

export default function Page() {
  return (
    <main className={s.page}>
      <h1 className={o.title}>Open problems</h1>
      <ul className={`${s.list} ${o.problems}`}>
        {loadDataset().problems.map((p) => (
          <Row key={p.id} p={p} />
        ))}
      </ul>
    </main>
  );
}

function Row({ p }: { p: Problem }) {
  const sources = [...(p.whySources ?? []), ...(p.solved ? [p.solved] : (p.soFarSources ?? []))];
  return (
    <li id={p.id}>
      {p.picture && (
        <img
          className={o.picture}
          src={`/images/problems/${p.picture.name}.jpg`}
          width={p.picture.width}
          height={p.picture.height}
          alt={p.picture.alt}
          loading="lazy"
        />
      )}
      <p>
        <b>{p.solved ? <s>{p.task}.</s> : `${p.task}.`}</b>{" "}
        {p.solved ? (
          <>
            <b>
              <Link href={`/#${p.solved.date}`}>
                Solved{" "}
                <time dateTime={p.solved.date}>
                  {formatDay(toDay(p.solved.date), { month: "long", day: "numeric", year: "numeric" })}
                </time>
              </Link>
              .
            </b>{" "}
            {p.why} {p.solved.how}
          </>
        ) : (
          <>
            {p.why} AI so far: {p.soFar}
          </>
        )}
      </p>
      <div className={s.meta}>
        {sources.map((x, i) => (
          <span key={x.url}>
            {i > 0 && (
              <span className={s.sep} aria-hidden="true">
                ·
              </span>
            )}
            <a href={x.url} target="_blank" rel="noopener noreferrer">
              {x.name}
            </a>
          </span>
        ))}
        {p.unconfirmed && !p.solved && (
          <span>
            <span className={s.sep} aria-hidden="true">
              ·
            </span>
            <span className={s.claimed}>Unconfirmed</span>
          </span>
        )}
        {p.picture && <div>Picture: {p.picture.caption}</div>}
      </div>
    </li>
  );
}
