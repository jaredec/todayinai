import { MathText } from "@/components/MathText";
import { creditFor, type Entry } from "@/lib/log";
import { entryPicture } from "@/lib/pictures";
import { Picture } from "./Picture";
import s from "./story.module.css";

/** A bold subject followed by its story, a line saying who did it, linked to the source, and its picture if it has one. */
export function EntryRow({ e, eager }: { e: Entry; eager: boolean }) {
  const { name, model } = creditFor(e);
  const picture = entryPicture(e);

  return (
    <li className={s.story} data-title={e.title} data-status={e.status}>
      {picture && <Picture {...picture} eager={eager} />}
      <div className={s.words}>
        <p>
          <b>
            <MathText text={e.title} />.
          </b>{" "}
          <MathText text={e.why} />
        </p>
        <p className={s.by}>
          {e.url ? (
            <a href={e.url} target="_blank" rel="noopener noreferrer">
              {name}
            </a>
          ) : (
            name
          )}
          {model && `, with ${model}`}
          {e.status === "claimed" && " · Unconfirmed"}
        </p>
      </div>
    </li>
  );
}
