import type { Metadata } from "next";
import Link from "next/link";
import { loadDataset, type Problem } from "@/lib/data";
import { loadLog } from "@/lib/log";
import { formatDay, toDay } from "@/lib/metrics";
import s from "../day.module.css";
import o from "./problems.module.css";

export const metadata: Metadata = {
  title: "Open problems · Today in AI",
  description: "Big problems AI hasn’t solved, with how far it has got on each.",
};

export default function Page() {
  const { entries } = loadLog();
  return (
    <main className={s.page}>
      <h1 className={o.title}>Open problems</h1>
      <ul className={`${s.list} ${o.problems}`}>
        {loadDataset().problems.map((p) => (
          <Row
            key={p.id}
            p={p}
            told={entries.some((e) => e.date === p.solved?.date && e.url === p.solved.url)}
          />
        ))}
      </ul>
    </main>
  );
}

function Row({ p, told }: { p: Problem; told: boolean }) {
  const sources = [...(p.whySources ?? []), ...(p.solved ? [p.solved, ...(p.solved.check ? [p.solved.check] : [])] : (p.soFarSources ?? []))];
  const solved = p.solved && (
    <>
      Solved{" "}
      <time dateTime={p.solved.date}>
        {formatDay(toDay(p.solved.date), { month: "long", day: "numeric", year: "numeric" })}
      </time>
    </>
  );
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
              {told ? <Link href={`/#${p.solved.date}`}>{solved}</Link> : solved}.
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
