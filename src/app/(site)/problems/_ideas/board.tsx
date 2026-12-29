import type { Item, Tone } from "./items";
import { count, PhotoCredit, src } from "./parts";
import s from "./board.module.css";

/** "Open" on a tile reads as a button that opens it. */
export const statusWord = (item: Item) =>
  item.tone === "solved" ? "Solved" : item.tone === "unconfirmed" ? "Unconfirmed" : "Unsolved";

const fullDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });

export function Intro({ items }: { items: Item[] }) {
  return (
    <div className={s.intro}>
      <p>
        AI has solved {count(items, "solved")} of these {items.length} hard problems in math, science and medicine.
      </p>
      <p>Pick any one to see what it is. Solved ones say who did it.</p>
    </div>
  );
}

export type Filter = "all" | Tone;
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "solved", label: "Solved" },
  { id: "unconfirmed", label: "Unconfirmed" },
  { id: "open", label: "Unsolved" },
];

export function Filters({ of, current, onPick }: { of: Item[]; current: Filter; onPick: (id: Filter) => void }) {
  const groups = FILTERS.map((f) => ({ ...f, n: f.id === "all" ? of.length : count(of, f.id) })).filter((f) => f.n);
  if (groups.length < 3) return null;
  return (
    <>
      <div className={s.filters} role="group" aria-label="Show">
        {groups.map((f) => (
          <button key={f.id} type="button" aria-pressed={current === f.id} onClick={() => onPick(f.id)}>
            {f.label} <span>{f.n}</span>
          </button>
        ))}
      </div>
      {count(of, "unconfirmed") > 0 && (
        <p className={s.meaning}>Unconfirmed means claimed but not checked. Those don&apos;t count as solved.</p>
      )}
    </>
  );
}

function Who({ item }: { item: Item }) {
  if (item.tone === "open") return <p className={s.who}>Unsolved</p>;
  const verb =
    item.tone === "unconfirmed" ? "Unconfirmed claim by " : item.disproved ? "Proved false by " : "Solved by ";
  return (
    <p className={s.who}>
      {item.by.map((b, i) => (
        <span key={b.name + b.url}>
          {i === 0 ? verb : "Also solved separately by "}
          <a href={b.url} target="_blank" rel="noopener noreferrer">
            {b.with ? `${b.name} with ${b.with}` : b.name}
          </a>
          {i === 0 && item.date && ` · ${fullDate(item.date)}`}
        </span>
      ))}
    </p>
  );
}

export function Details({ item, onClose }: { item: Item; onClose: () => void }) {
  return (
    <div className={s.details}>
      <div className={s.top}>
        <h2 id="problem">{item.title}</h2>
        <button type="button" onClick={onClose}>
          Close
        </button>
      </div>
      <div className={s.text}>
        <p>{item.what}</p>
        <Who item={item} />
      </div>
      {item.picture && (
        <figure>
          <img src={src(item)} alt={item.picture.caption} width={item.picture.width} height={item.picture.height} />
          <figcaption>
            <PhotoCredit item={item} />
          </figcaption>
        </figure>
      )}
    </div>
  );
}
