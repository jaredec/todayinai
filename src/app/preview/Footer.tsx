import Link from "next/link";
import { Star } from "@/components/Star";
import { loadDataset, loadModels } from "@/lib/data";
import { SCIENCES } from "./sciences";
import s from "./today.module.css";

const X = "https://x.com/solvedbyai";

const PAGES = [
  { href: "/preview", label: "Today" },
  { href: "/preview/models", label: "Models" },
  { href: "/preview/breakthroughs", label: "Breakthroughs" },
  { href: "/preview/problems", label: "Open problems" },
];

/** The site's map at the foot of every page: what it is, where to follow it, its pages, its sources, when it last changed. */
export function Footer() {
  const { benchmarks } = loadModels();
  const updated = new Date(loadDataset().meta.updated).toLocaleString("en-US", {
    timeZone: "America/New_York",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
  const columns = [
    { heading: "Today in AI", links: PAGES },
    {
      heading: "Models",
      links: benchmarks.map((b) => ({ href: `/preview/models#${b.category.toLowerCase()}`, label: b.category })),
    },
    {
      heading: "Open problems",
      links: SCIENCES.map((f) => ({ href: `/preview/problems#${f.id}`, label: f.label })),
    },
    { heading: "Sources", links: benchmarks.map((b) => ({ href: b.url, label: b.name, out: true })) },
  ];

  return (
    <footer className={s.footer}>
      <div className={s.footInner}>
        <div className={s.footAbout}>
          <Link href="/preview" className={s.footBrand}>
            <Star className={s.logo} />
            Today in AI
          </Link>
          <p>What AI did today, the models in front and the open problems it&apos;s closing in on.</p>
          <a className={s.follow} href={X} target="_blank" rel="noreferrer">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
              <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
            </svg>
            Follow @solvedbyai
          </a>
        </div>
        {columns.map((c) => (
          <nav key={c.heading} aria-label={c.heading}>
            <h2>{c.heading}</h2>
            <ul>
              {c.links.map((l) => (
                <li key={l.href}>
                  {"out" in l ? (
                    <a href={l.href} target="_blank" rel="noreferrer">
                      {l.label}
                    </a>
                  ) : (
                    <Link href={l.href}>{l.label}</Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className={s.footBottom}>
        <span>Updated {updated} ET</span>
        <span>© {updated.match(/\d{4}/)?.[0]} Today in AI</span>
      </div>
    </footer>
  );
}
