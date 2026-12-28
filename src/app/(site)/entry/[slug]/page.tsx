import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MathText } from "@/components/MathText";
import { allEntries, entrySlug, findEntry, headlineOf, loadLog, plainText, planDay } from "@/lib/log";
import { formatDay, toDay } from "@/lib/metrics";
import { Detail, Figure, Headline, Line, Meta } from "../../Entry";
import s from "../../day.module.css";

export const instant = false;

export function generateStaticParams() {
  return allEntries().map((e) => ({ slug: entrySlug(e) }));
}

export async function generateMetadata({ params }: PageProps<"/entry/[slug]">): Promise<Metadata> {
  const e = findEntry((await params).slug);
  if (!e) return {};
  const title = plainText(headlineOf(e));
  const description = plainText(e.why);
  return {
    title: `${title} · Today in AI`,
    description,
    openGraph: { title, description, type: "article", publishedTime: e.date },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function Page({ params }: PageProps<"/entry/[slug]">) {
  const e = findEntry((await params).slug);
  if (!e) notFound();
  const { days, entries } = loadLog();
  const inLog = days.includes(e.date);
  const { ranked, rest } = planDay(entries, e.date);
  const more = ranked.filter((o) => o.title !== e.title).slice(0, 3);
  const total = ranked.length + rest.length;
  const day = formatDay(toDay(e.date), { month: "long", day: "numeric", year: "numeric" });

  return (
    <main className={s.page}>
      <article className={s.entry}>
        <p className={s.when}>{inLog ? <Link href={`/day/${e.date}`}>{day}</Link> : day}</p>
        <h1>
          <Headline e={e} link={false} />
        </h1>
        <p className={s.why}>
          <MathText text={e.why} />
        </p>
        <Meta e={e} />
        <Figure e={e} />
        <Detail e={e} />
        {e.url && (
          <p className={s.source}>
            <a href={e.url} target="_blank" rel="noopener noreferrer">
              Read the source at {new URL(e.url).hostname.replace(/^www\./, "")}
            </a>
          </p>
        )}
      </article>
      {inLog && total > 1 && (
        <section className={s.more}>
          <h2 className={s.alsoHead}>{more.length ? "Also that day" : "From that day"}</h2>
          <ul>
            {more.map((o) => (
              <li key={o.title}>
                <Line e={o} />
              </li>
            ))}
          </ul>
          <Link href={`/day/${e.date}`} className={s.loadMore}>
            See all {total} entries
          </Link>
        </section>
      )}
    </main>
  );
}
