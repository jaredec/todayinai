import Link from "next/link";
import { MathText } from "@/components/MathText";
import { Star } from "@/components/Star";
import { creditFor, entryHref, fieldColor, headlineOf, type Entry } from "@/lib/log";
import { imageSize } from "@/lib/image";
import s from "./day.module.css";

export function Headline({ e, link = true }: { e: Entry; link?: boolean }) {
  const text = (
    <>
      {e.breakthrough && <Star />}
      <MathText text={headlineOf(e)} />
    </>
  );
  return link ? <Link href={entryHref(e)}>{text}</Link> : text;
}

/** Field, who did it (linked to the primary source) and whether anyone beyond them has checked it. */
export function Meta({ e }: { e: Entry }) {
  return (
    <div className={s.meta}>
      {e.field && (
        <>
          <span className={s.field} style={{ color: fieldColor(e.field) }}>
            {e.field[0].toUpperCase() + e.field.slice(1)}
          </span>
          <i aria-hidden="true">·</i>
        </>
      )}
      {e.url ? (
        <a href={e.url} target="_blank" rel="noopener noreferrer" title="Open the source">
          {creditFor(e)}
        </a>
      ) : (
        creditFor(e)
      )}
      <i aria-hidden="true">·</i>
      <span className={s.status} data-status={e.status}>{e.status === "claimed" ? "Unconfirmed" : "Confirmed"}</span>
    </div>
  );
}

export function Figure({ e }: { e: Entry }) {
  if (!e.image) return null;
  const { width, height } = imageSize(e.image);
  return (
    <figure className={s.figure} data-shape={width / height >= 1.25 ? "wide" : "tall"}>
      <img src={e.image} width={width} height={height} alt={e.imageCaption ?? e.title} />
      {e.imageCaption && <figcaption>{e.imageCaption}</figcaption>}
    </figure>
  );
}

/** The exact statement, under the name specialists know it by. */
export function Detail({ e }: { e: Entry }) {
  if (!e.explain) return null;
  return (
    <p className={s.detailText}>
      <b>
        <MathText text={e.title} />.
      </b>{" "}
      <MathText text={e.explain} />
    </p>
  );
}

/** A story told in full: the day's lead in large type with its picture, or one of the entries under it. */
export function Story({ e, lead }: { e: Entry; lead?: boolean }) {
  const H = lead ? "h3" : "h4";
  return (
    <article className={lead ? s.lead : s.story}>
      {lead && <Figure e={e} />}
      <H>
        <Headline e={e} />
      </H>
      <p>
        <MathText text={e.why} />
      </p>
      <Meta e={e} />
      {e.explain && (
        <details className={s.detail}>
          <summary>In detail</summary>
          <Detail e={e} />
        </details>
      )}
    </article>
  );
}

export function Line({ e }: { e: Entry }) {
  return (
    <article className={s.line}>
      <h4>
        <Headline e={e} />
      </h4>
      <Meta e={e} />
    </article>
  );
}
