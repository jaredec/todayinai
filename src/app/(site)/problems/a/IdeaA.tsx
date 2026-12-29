"use client";

import { useState, type CSSProperties } from "react";
import site from "../../day.module.css";
import type { Item } from "../_ideas/items";
import { Box, count, FIELDS, Ideas, PhotoCredit, src, Status, TONES, type FieldId } from "../_ideas/parts";
import old from "../problems.module.css";
import s from "./a.module.css";

/** The best-known problems that have a picture, in the order the first tab shows them. */
const FAMOUS = [
  "math|Riemann hypothesis",
  "medicine|Alzheimer's drug that halts decline",
  "biology|Protein folding",
  "physics|Room-temperature superconductor",
  "math|P versus NP",
  "biology|Elephant calf with mammoth traits",
  "math|Navier–Stokes problem",
  "physics|Net electricity from fusion",
  "medicine|HIV cure",
  "math|Goldbach conjecture",
  "biology|Fruit fly brain connectome",
  "physics|Dark matter detection",
  "medicine|ALS drug that halts progression",
  "math|Collatz conjecture",
  "medicine|Universal antivenom",
  "math|Kakeya conjecture",
  "biology|Northern white rhino calf",
  "physics|Planet Nine",
  "biology|Working virus genome designed from scratch",
  "math|Moving sofa problem",
  "medicine|Regrowing teeth",
  "chemistry|Cement without CO₂ emissions",
  "math|Sunflower conjecture",
  "medicine|Malaria vaccine with 90% protection",
  "biology|Mouse brain connectome",
  "physics|Useful quantum advantage",
  "math|Matrix multiplication exponent",
  "biology|Cultivated meat at price parity",
  "chemistry|Solid-state lithium-metal battery",
  "medicine|Universal flu vaccine",
  "math|Smooth 4D Poincaré conjecture",
  "biology|Blight-resistant American chestnut",
  "math|Lonely runner conjecture",
  "medicine|Artificial womb",
  "chemistry|Spider silk at industrial scale",
  "math|Ramsey number R(5,5)",
];

/** Puts the open detail right after its tile's row, for the column count at each width. */
const after = (index: number, wide: number, narrow: number) =>
  ({
    "--wide": (Math.floor(index / wide) + 1) * wide * 2 - 1,
    "--narrow": (Math.floor(index / narrow) + 1) * narrow * 2 - 1,
  }) as CSSProperties;

const reveal = (el: HTMLLIElement | null) => el?.scrollIntoView({ block: "nearest", behavior: "smooth" });

function Detail({ item, style }: { item: Item; style: CSSProperties }) {
  return (
    <li ref={reveal} className={s.detail} style={style}>
      {item.picture && <img src={src(item)} alt={item.picture.caption} />}
      <div>
        <b>{item.title}</b>
        <p>{item.what}</p>
        <Status item={item} />
        <PhotoCredit item={item} />
      </div>
    </li>
  );
}

export function IdeaA({ items }: { items: Item[] }) {
  const [tab, setTab] = useState<"famous" | FieldId>("famous");
  const [open, setOpen] = useState<string | null>(null);

  const shown = tab === "famous" ? items : items.filter((i) => i.field === tab);
  const wall =
    tab === "famous" ? FAMOUS.flatMap((id) => items.find((i) => i.id === id) ?? []) : shown.filter((i) => i.picture);
  const rest = tab === "famous" ? [] : shown.filter((i) => !i.picture);
  const openAt = (list: Item[]) => list.findIndex((i) => i.id === open);

  const pick = (id: typeof tab) => {
    setTab(id);
    setOpen(null);
  };
  const toggle = (id: string) => setOpen((cur) => (cur === id ? null : id));

  return (
    <main className={site.page}>
      <Ideas current="a" />
      <div className={`${old.head} ${old.probHead} ${s.head}`}>
        <h1>Open problems</h1>
        <span className={old.count}>
          {count(shown, "solved")} of {shown.length} solved
        </span>
      </div>

      <div className={old.subtabs} role="tablist" aria-label="Field">
        {[{ id: "famous" as const, label: "Famous" }, ...FIELDS].map((f) => (
          <button
            key={f.id}
            type="button"
            role="tab"
            aria-selected={f.id === tab}
            data-label={f.label}
            onClick={() => pick(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className={s.legend}>
        {TONES.map((t) => (
          <span key={t.id}>
            <Box tone={t.id} />
            {t.id === "solved" ? "Solved, in color" : t.label}
          </span>
        ))}
      </div>

      <ol className={s.wall}>
        {wall.map((item, i) => (
          <li key={item.id} style={{ order: i * 2 }}>
            <button
              type="button"
              className={s.tile}
              data-tone={item.tone}
              aria-expanded={open === item.id}
              onClick={() => toggle(item.id)}
            >
              <span className={s.photo}>
                <img src={src(item)} alt="" loading={i < 12 ? "eager" : "lazy"} />
                {item.tone === "unconfirmed" && <img src={src(item)} alt="" loading="lazy" className={s.half} />}
                <Box tone={item.tone} />
              </span>
              <span className={s.name}>{item.title}</span>
              <span className={s.srOnly}>{TONES.find((t) => t.id === item.tone)!.label}</span>
            </button>
          </li>
        ))}
        {openAt(wall) >= 0 && <Detail key={open} item={wall[openAt(wall)]} style={after(openAt(wall), 4, 3)} />}
      </ol>

      {tab === "famous" ? (
        <section className={s.rest}>
          <h2>All {items.length}</h2>
          {FIELDS.map((f) => {
            const list = items.filter((i) => i.field === f.id);
            return (
              <button
                key={f.id}
                type="button"
                className={s.row}
                onClick={() => {
                  pick(f.id);
                  window.scrollTo({ top: 0 });
                }}
              >
                <span>{f.label}</span>
                <span>
                  {count(list, "solved")} of {list.length}
                </span>
                <span className={s.dots} aria-hidden="true">
                  {list.map((i) => (
                    <i key={i.id} data-tone={i.tone} />
                  ))}
                </span>
              </button>
            );
          })}
        </section>
      ) : (
        <section className={s.rest}>
          <h2>
            The other {rest.length}
            <span>{count(rest, "solved")} solved</span>
          </h2>
          <ol className={s.compact}>
            {rest.map((item, i) => (
              <li key={item.id} style={{ order: i * 2 }}>
                <button
                  type="button"
                  className={s.cell}
                  data-tone={item.tone}
                  aria-expanded={open === item.id}
                  aria-label={`${item.title}, ${TONES.find((t) => t.id === item.tone)!.label}`}
                  title={item.title}
                  onClick={() => toggle(item.id)}
                >
                  {item.n}
                </button>
              </li>
            ))}
            {openAt(rest) >= 0 && <Detail key={open} item={rest[openAt(rest)]} style={after(openAt(rest), 10, 10)} />}
          </ol>
        </section>
      )}
    </main>
  );
}
