"use client";

import Link from "next/link";
import { Fragment } from "react";
import type { Item, Tone } from "./items";
import s from "./ideas.module.css";

export const FIELDS = [
  { id: "math", label: "Math" },
  { id: "physics", label: "Physics" },
  { id: "chemistry", label: "Chemistry" },
  { id: "biology", label: "Biology" },
  { id: "medicine", label: "Medicine" },
] as const;
export type FieldId = (typeof FIELDS)[number]["id"];

export const TONES: { id: Tone; label: string }[] = [
  { id: "solved", label: "Solved" },
  { id: "unconfirmed", label: "Unconfirmed" },
  { id: "open", label: "Open" },
];

export const src = (item: Item) => `/images/problems/ideas/${item.picture!.name}.webp`;

export const day = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

export const count = (items: Item[], tone: Tone) => items.filter((i) => i.tone === tone).length;

export const Heading = () => <h1 className={s.hidden}>Open problems</h1>;

export function Ideas({ current }: { current: "a" | "b" | "c" | "d" }) {
  return (
    <nav className={s.ideas} aria-label="Ideas">
      {(["d", "a", "b", "c"] as const).map((id) => (
        <Link key={id} href={`/problems/${id}`} aria-current={id === current ? "page" : undefined}>
          Idea {id.toUpperCase()}
        </Link>
      ))}
      <Link href="/problems">The page now</Link>
    </nav>
  );
}

/** Color for solved, gray for open, half and half for unconfirmed. */
export function Photo({ item, eager }: { item: Item; eager?: boolean }) {
  return (
    <span className={s.photo} data-tone={item.tone}>
      <img src={src(item)} alt="" loading={eager ? "eager" : "lazy"} />
      {item.tone === "unconfirmed" && <img src={src(item)} alt="" loading="lazy" className={s.half} />}
    </span>
  );
}

export function Credits({ item }: { item: Item }) {
  return item.by.map((b, i) => (
    <Fragment key={b.name + b.url}>
      {i > 0 && ", "}
      <a href={b.url} target="_blank" rel="noopener noreferrer">
        {b.with ? `${b.name} with ${b.with}` : b.name}
      </a>
    </Fragment>
  ));
}

export function Status({ item }: { item: Item }) {
  return (
    <p className={s.status} data-tone={item.tone}>
      {item.tone === "open" ? (
        "Open"
      ) : (
        <>
          {item.tone === "unconfirmed" ? "Unconfirmed · " : item.disproved ? "Disproved by " : "Solved by "}
          <Credits item={item} />
          {item.date && ` · ${day(item.date)}`}
        </>
      )}
    </p>
  );
}

export function PhotoCredit({ item }: { item: Item }) {
  const p = item.picture;
  if (!p) return null;
  return (
    <p className={s.credit}>
      {p.caption}.{" "}
      <a href={p.url} target="_blank" rel="noopener noreferrer">
        {p.artist ? `${p.artist}, ${p.license}` : p.license === "public domain" ? "Public domain" : p.license}
      </a>
    </p>
  );
}
