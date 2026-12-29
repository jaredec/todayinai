"use client";

import { useState } from "react";
import { creditMarks } from "@/lib/logos";
import site from "../../day.module.css";
import type { Item, Tone } from "../_ideas/items";
import { Box, count, day, FIELDS, Ideas, PhotoCredit, src, Status, TONES, type FieldId } from "../_ideas/parts";
import old from "../problems.module.css";
import s from "./c.module.css";

const FIRST = 30;

export function IdeaC({ items }: { items: Item[] }) {
  const [field, setField] = useState<FieldId>("math");
  const [filter, setFilter] = useState<Tone | null>(null);
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState<string | null>(null);

  const list = items.filter((i) => i.field === field);
  const matching = filter ? list.filter((i) => i.tone === filter) : list;
  const shown = all ? matching : matching.slice(0, FIRST);
  const label = FIELDS.find((f) => f.id === field)!.label;
  const latest = items
    .filter((i) => i.tone === "solved" && i.date)
    .sort((a, b) => b.date!.localeCompare(a.date!) || a.n - b.n)
    .slice(0, 5);

  const show = (id: FieldId) => {
    setField(id);
    setFilter(null);
    setAll(false);
    setOpen(null);
  };

  return (
    <main className={site.page}>
      <Ideas current="c" />
      <div className={`${old.head} ${old.probHead} ${s.head}`}>
        <h1>Open problems</h1>
        <span className={old.count}>
          {count(items, "solved")} of {items.length} solved
        </span>
      </div>

      <div className={s.bars} role="tablist" aria-label="Field">
        {FIELDS.map((f) => {
          const of = items.filter((i) => i.field === f.id);
          const solved = count(of, "solved");
          return (
            <button key={f.id} type="button" role="tab" aria-selected={f.id === field} onClick={() => show(f.id)}>
              <span>{f.label}</span>
              <span className={s.bar} aria-hidden="true">
                <i style={{ width: `${(solved / of.length) * 100}%` }} />
                <i style={{ width: `${(count(of, "unconfirmed") / of.length) * 100}%` }} />
              </span>
              <span>
                {solved} of {of.length}
              </span>
            </button>
          );
        })}
      </div>

      <h2 className={s.heading}>Just checked off</h2>
      <ol className={s.latest}>
        {latest.map((item) => (
          <li key={item.id}>
            <Box tone="solved" />
            <span>
              <a href={item.by[0].url} target="_blank" rel="noopener noreferrer">
                {item.title}
              </a>
            </span>
            <span className={s.who}>
              {creditMarks(item.by[0])
                .slice(-1)
                .map((m) => (
                  <img key={m.src} src={m.src} alt="" />
                ))}
              {item.by[0].with ?? item.by[0].name}
            </span>
            <time dateTime={item.date}>{day(item.date!)}</time>
          </li>
        ))}
      </ol>

      <div className={s.heading}>
        <h2>{label}</h2>
        <div className={s.filters}>
          {[{ id: null, label: "All" }, ...TONES]
            .filter((t) => !t.id || count(list, t.id) > 0)
            .map((t) => (
              <button
                key={t.label}
                type="button"
                aria-pressed={filter === t.id}
                onClick={() => {
                  setFilter(t.id);
                  setAll(false);
                }}
              >
                {t.label}
              </button>
            ))}
        </div>
      </div>

      <ol className={s.list}>
        {shown.map((item) => {
          const isOpen = open === item.id;
          return (
            <li key={item.id} data-tone={item.tone}>
              <button
                type="button"
                className={s.thumb}
                disabled={!item.picture}
                aria-expanded={item.picture ? isOpen : undefined}
                aria-label={item.picture ? `Picture for ${item.title}` : undefined}
                onClick={() => setOpen(isOpen ? null : item.id)}
              >
                {item.picture ? <img src={src(item)} alt="" loading="lazy" /> : <span>{item.n}</span>}
              </button>
              <div className={s.text}>
                <div className={s.title}>
                  <Box tone={item.tone} />
                  <b>{item.title}</b>
                </div>
                <p>{item.what}</p>
                {item.tone !== "open" && <Status item={item} />}
              </div>
              {isOpen && (
                <figure className={s.large}>
                  <img src={src(item)} alt={item.picture!.caption} />
                  <figcaption>
                    <PhotoCredit item={item} />
                  </figcaption>
                </figure>
              )}
            </li>
          );
        })}
      </ol>
      {matching.length > shown.length && (
        <button type="button" className={s.more} onClick={() => setAll(true)}>
          Show all {matching.length}
        </button>
      )}
    </main>
  );
}
