"use client";

import { useEffect, useState } from "react";
import s from "./day.module.css";

const KEY = "todayinai:note-v1";
export const OPEN_NOTE_EVENT = "todayinai:open-note";

/** Quick popup disclaimer shown once on first visit (and reopenable from the footer). */
export function Disclaimer() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(KEY)) setOpen(true);
    } catch {
      // Ignore storage access errors.
    }
    const onOpen = () => setOpen(true);
    window.addEventListener(OPEN_NOTE_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_NOTE_EVENT, onOpen);
  }, []);

  const close = () => {
    setOpen(false);
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      // Ignore storage access errors.
    }
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  return (
    <div className={s.backdrop} role="presentation" onClick={close}>
      <div
        className={s.popup}
        role="dialog"
        aria-modal="true"
        aria-labelledby="note-heading"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={s.popupHead}>
          <strong id="note-heading">Note</strong>
          <button type="button" className={s.popupClose} aria-label="Close note" onClick={close}>
            ×
          </button>
        </div>
        <p>
          Today in AI is in its very early stages and is actively being changed and updated. Entries marked{" "}
          <em>claimed, not proven</em> have not yet been computer-checked (e.g., in Lean) or independently verified.
        </p>
        <div className={s.popupActions}>
          <button type="button" className={s.popupOk} onClick={close}>
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}

export function NoteTrigger() {
  return (
    <button type="button" className={s.noteBtn} onClick={() => window.dispatchEvent(new Event(OPEN_NOTE_EVENT))}>
      Note
    </button>
  );
}
