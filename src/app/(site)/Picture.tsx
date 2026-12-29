import type { Shown } from "@/lib/pictures";
import s from "./story.module.css";

/** Every picture has the same shape, square beside the words and wide above them on phones, cropped around `focus`. */
export function Picture({ src, alt, caption, focus, whole, eager }: Shown & { eager?: boolean }) {
  return (
    <figure className={s.picture} data-whole={whole}>
      <img
        src={src}
        width={320}
        height={320}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        style={focus && { objectPosition: `${focus[0]}% ${focus[1]}%` }}
      />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
