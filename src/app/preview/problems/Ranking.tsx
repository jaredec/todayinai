"use client";

import type { Problem } from "@/lib/data";
import { creditMarks } from "@/lib/logos";
import s from "../today.module.css";
import { SCIENCES } from "../sciences";
import { useTab } from "../useTab";

const IDS = SCIENCES.map((f) => f.id);

/** Our ranking of reachable open problems in one science at a time, with who has solved each one. */
export function Ranking({ problems }: { problems: Problem[] }) {
  const [field, setField] = useTab<Problem["field"]>(IDS, "math");

  return (
    <>
      <header className={s.title}>
        <h1>Open problems</h1>
      </header>
      <div className={s.tabs} role="tablist" aria-label="Science">
        {SCIENCES.map((f) => (
          <button
            key={f.id}
            type="button"
            role="tab"
            aria-selected={f.id === field}
            data-label={f.label}
            onClick={() => setField(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>
      <ol className={s.ranking}>
        {problems
          .filter((p) => p.field === field)
          .map((p, i) => (
            <li key={p.title}>
              <span className={s.rank}>{i + 1}</span>
              <span>{p.title}</span>
              {p.status && p.by && (
                <>
                  <span className={s.status}>
                    {p.status}{" "}
                    <span className="faces">
                      {p.by.map((c) => (
                        <span key={c.name} className="credit">
                          <a
                            href={c.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={c.with ? `${c.name} with ${c.with}` : c.name}
                          >
                            {creditMarks(c).map((m) => (
                              <span key={m.label} data-mark={m.src} />
                            ))}
                          </a>
                          <span className="card" aria-hidden="true">
                            {c.with ? `${c.name} with ${c.with}` : c.name}
                          </span>
                        </span>
                      ))}
                    </span>
                  </span>
                </>
              )}
            </li>
          ))}
      </ol>
    </>
  );
}
