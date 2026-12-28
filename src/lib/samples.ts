/** Two ideas for the log, written by hand to look at before either goes into `data/`. */
export type Picture = { src: string; width: number; height: number; alt: string; caption: string; focus?: string };

/** A day with nothing new retells a breakthrough from the log. */
export const QUIET_DAY: { day: string; from: string; title: string; picture: Picture } = {
  day: "2026-12-21",
  from: "1997-05-11",
  title: "Deep Blue's win over Garry Kasparov",
  picture: {
    src: "/images/problems/deep-blue.jpg",
    width: 1275,
    height: 1700,
    alt: "A black cabinet about the size of a wardrobe, with IBM’s logo on it, on display in a museum",
    caption: "Deep Blue at the Computer History Museum in California. Christina Xu, CC BY 2.0.",
    focus: "50% 0%",
  },
};

/** A story that touches an open problem ends on what is still unsolved. */
export const UNSOLVED: { title: string; line: string; picture: Picture } = {
  title: "A half-price dark matter detector",
  line: "Nobody has ever caught a single particle of dark matter.",
  picture: {
    src: "/images/problems/detector.jpg",
    width: 1280,
    height: 1707,
    alt: "A scientist in blue gloves fitting a polished copper cylinder with a cone-shaped top into a metal frame",
    caption: "Gabriella Bensadoun assembles part of a half-meter version at Berkeley. Anthropic.",
    focus: "50% 22%",
  },
};
