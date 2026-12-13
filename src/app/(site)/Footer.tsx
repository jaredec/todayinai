import { loadDataset } from "@/lib/data";
import { NoteTrigger } from "./Disclaimer";
import s from "./day.module.css";

export function Footer() {
  const updated = new Date(loadDataset().meta.updated).toLocaleString("en-US", {
    timeZone: "America/New_York",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
  return (
    <footer className={s.footer}>
      <span>Updated {updated} ET</span>
      <span className={s.footerLinks}>
        <NoteTrigger />
        <a href="https://x.com/solvedbyai" target="_blank" rel="noreferrer">
          @solvedbyai
        </a>
      </span>
    </footer>
  );
}
