"use client";

import { useEffect, useState } from "react";
import type { Problem } from "@/lib/data";
import s from "../day.module.css";

const FIELDS = [
  { id: "math", label: "Math" },
  { id: "physics", label: "Physics" },
  { id: "chemistry", label: "Chemistry" },
  { id: "biology", label: "Biology" },
  { id: "medicine", label: "Medicine" },
] as const;

type FieldId = (typeof FIELDS)[number]["id"];

/** Ranked open problems by science, with links on the solver's name or lab. */
export function Problems({ problems }: { problems: Problem[] }) {
  const [field, setField] = useState<FieldId>("math");

  useEffect(() => {
    const read = () => {
      const id = decodeURIComponent(location.hash.slice(1)).toLowerCase();
      if (FIELDS.some((f) => f.id === id)) setField(id as FieldId);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  const pick = (id: FieldId) => {
    setField(id);
    history.replaceState(history.state, "", `#${id}`);
  };

  const ranked = problems.filter((p) => p.field === field);
  const settled = ranked.filter((p) => p.status === "Solved" || p.status === "Disproved").length;
  const claimed = ranked.filter((p) => p.status === "Claimed").length;

  return (
    <main className={s.page}>
      <div className={s.head}>
        <h1>Open problems</h1>
        <span className={s.count}>
          {claimed > 0 ? `${settled} settled · ${claimed} claimed of ${ranked.length}` : `${settled} of ${ranked.length} settled`}
        </span>
      </div>
      <div className={s.subtabs} role="tablist" aria-label="Field">
        {FIELDS.map((f) => (
          <button
            key={f.id}
            type="button"
            role="tab"
            aria-selected={f.id === field}
            onClick={() => pick(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>
      <ol className={s.problems}>
        {ranked.map((p, i) => {
          const isSettled = p.status === "Solved" || p.status === "Disproved";
          const isClaimed = p.status === "Claimed";
          return (
            <li key={p.title} data-settled={isSettled ? "true" : undefined} data-claimed={isClaimed ? "true" : undefined}>
              <span className={s.rank}>{i + 1}.</span>
              <span className={s.probBody}>
                <span className={s.probTitle}>{p.title}</span>
                {p.status && p.by && (
                  <span className={s.probCredit}>
                    {" "}
                    <span className={isClaimed ? s.probClaimed : s.probStatus}>{p.status}</span>
                    <span className={s.sep} aria-hidden="true">
                      ·
                    </span>
                    {p.by.map((c, j) => (
                      <span key={`${c.name}-${j}`}>
                        {j > 0 && ", "}
                        <a href={c.url} target="_blank" rel="noopener noreferrer">
                          {c.name}
                        </a>
                        {c.with ? ` (${c.with})` : ""}
                      </span>
                    ))}
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ol>
    </main>
  );
}
