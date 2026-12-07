import { labMark } from "@/lib/logos";
import s from "./today.module.css";

/** A model with its lab's mark. */
export function Model({ lab, model }: { lab: string; model: string }) {
  const mark = labMark(lab, model);
  return (
    <span className={s.model}>
      {mark ? <img src={mark} alt={lab} width={14} height={14} /> : <span className={s.blank} />}
      <span className={s.name}>{model}</span>
    </span>
  );
}
