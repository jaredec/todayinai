import type { Metadata } from "next";
import { loadLog } from "@/lib/log";
import { entryPicture, licenseUrl, type Credit } from "@/lib/pictures";
import s from "../day.module.css";
import c from "./credits.module.css";

export const metadata: Metadata = {
  title: "Picture credits · Today in AI",
  description: "Who made each picture on Today in AI, and its license.",
};

export default function Page() {
  const { days, entries } = loadLog();
  const pictures = days.flatMap((day) => entries.filter((e) => e.date === day).map((e) => entryPicture(e)));
  return (
    <main className={s.page}>
      <h1 className={c.title}>Picture credits</h1>
      <p className={c.note}>Pictures are cropped and resized to fit the page.</p>
      <ul className={c.credits}>
        {pictures.map((p) => p && <Row key={p.src} p={p} />)}
      </ul>
    </main>
  );
}

function Row({ p }: { p: Credit }) {
  const deed = licenseUrl(p.license);
  return (
    <li>
      <a href={p.source} target="_blank" rel="noopener noreferrer">
        {p.alt}
      </a>
      . {p.credit && `${p.credit}. `}
      {deed ? (
        <a href={deed} target="_blank" rel="license noopener noreferrer">
          {p.license}
        </a>
      ) : (
        p.license
      )}
      .
    </li>
  );
}
