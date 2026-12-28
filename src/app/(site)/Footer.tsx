import { loadDataset } from "@/lib/data";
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
      <p>
        Confirmed means something beyond the authors&rsquo; own word has checked the result, such as a computer-checked
        proof, peer review or an independent test. Unconfirmed means nothing has yet.
      </p>
      <span>Updated {updated} ET</span>
      <span className={s.footerLinks}>
        <a href="https://x.com/solvedbyai" target="_blank" rel="noreferrer">
          @solvedbyai
        </a>
      </span>
    </footer>
  );
}
