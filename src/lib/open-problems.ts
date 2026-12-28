/** Prototype content for /problems: what AI hasn't done yet. Checked against the linked sources on December 28, 2026. */
export type OpenProblem = {
  id: string;
  /** Written as something to do, so that crossing it out reads as done. */
  task: string;
  why: string;
  /** How far AI has got. A solved problem says it all in `why`. */
  soFar?: string;
  unconfirmed?: boolean;
  sources: { name: string; url: string }[];
  picture?: {
    name: string;
    width: number;
    height: number;
    alt: string;
    caption: string;
    /** A drawing on plain paper, tinted with the color around it. */
    print?: boolean;
  };
  /** The day it was solved, which is also its story in the log. */
  solved?: string;
};

export const OPEN_PROBLEMS: OpenProblem[] = [
  {
    id: "als",
    task: "Stop ALS",
    why: "ALS slowly takes away the power to move, then to breathe. Most people die within five years of the first symptoms, with no treatment that can stop it.",
    soFar: "It picked the target for a new drug that was tried in 54 patients. They didn’t get better.",
    sources: [
      { name: "National Institutes of Health", url: "https://www.ninds.nih.gov/health-information/disorders/amyotrophic-lateral-sclerosis-als" },
      { name: "Verge Labs", url: "https://www.vergelabs.blog/p/what-we-learned-from-the-trial-of" },
    ],
    picture: {
      name: "gehrig",
      width: 1280,
      height: 988,
      alt: "Babe Ruth in a white suit hugging a smiling Lou Gehrig in his Yankees uniform",
      caption: "Lou Gehrig, left, with Babe Ruth in 1939, the year ALS ended his career. Murray Becker, public domain.",
    },
  },
  {
    id: "indus-script",
    task: "Read the Indus script",
    why: "About 4,000 years ago, people in the cities of the Indus Valley carved short lines of signs into small stone seals. Nobody has been able to read them.",
    soFar: "Siva Raj and Claude read 61 percent of the complete texts as an early relative of Tamil. Run the same test on Japanese family names, though, and they fit too.",
    unconfirmed: true,
    sources: [
      { name: "Siva Raj", url: "https://doi.org/10.5281/zenodo.23717285" },
      { name: "Harsha Garlapati", url: "https://doi.org/10.5281/zenodo.24579268" },
    ],
    picture: {
      name: "seal",
      width: 1280,
      height: 1174,
      alt: "A square, cream-colored seal impression of an elephant with four signs above its back",
      caption: "An elephant with four signs above it, from an Indus seal. State Museum, Bhopal. Ismoon, CC0.",
    },
  },
  {
    id: "sperm-whales",
    task: "Find out what sperm whales are saying",
    why: "Sperm whales talk to each other in bursts of clicks. If it’s a language, it’s the first one we’ve found outside our own species.",
    soFar: "It led researchers to two sounds that work a bit like our vowels. What any of it means is still unknown.",
    sources: [{ name: "Project CETI", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12594577/" }],
    picture: {
      name: "whales",
      width: 1280,
      height: 853,
      alt: "Sperm whales swimming in a line just under the surface of deep blue water",
      caption: "Sperm whales near the surface. Vitaly Sokol, CC BY 4.0.",
    },
  },
  {
    id: "protein-folding",
    task: "Predict the shape of a protein",
    why: "Proteins do nearly everything in the body. What each one can do depends on the shape it folds into, which could take years in a lab to work out. AlphaFold 2 got the shapes right to about the width of an atom.",
    sources: [],
    picture: {
      name: "protein",
      width: 1280,
      height: 971,
      alt: "A hand-drawn protein: brown ribbons coiled around a barrel of green arrows",
      caption: "An enzyme, drawn by hand by Jane Richardson in 1981. CC BY 3.0.",
      print: true,
    },
    solved: "2020-11-30",
  },
  {
    id: "earthquakes",
    task: "Predict an earthquake",
    why: "Nobody has ever predicted a major earthquake. The best that scientists can do is give the odds of one over the coming years.",
    soFar: "It finds thousands of small quakes that people miss. It has never called a big one in advance.",
    sources: [
      { name: "US Geological Survey", url: "https://www.usgs.gov/faqs/can-you-predict-earthquakes" },
      { name: "Southern Methodist University", url: "https://www.smu.edu/news/research/machine-learning-and-small-undetected-earthquakes" },
    ],
    picture: {
      name: "earthquake",
      width: 1280,
      height: 991,
      alt: "A wide street running through miles of smoking, collapsed buildings",
      caption: "San Francisco after the earthquake of 1906. Public domain.",
    },
  },
  {
    id: "pancreatic-cancer",
    task: "Catch pancreatic cancer in time",
    why: "Found early, it leaves 44 in 100 people alive five years later. Half of all cases are found only after they’ve spread through the body, when it’s 3 in 100.",
    soFar: "On old scans that doctors had read as normal, an AI at the Mayo Clinic caught 73 percent of the cancers, typically about 16 months early. It also raised a false alarm on about one healthy person in five.",
    sources: [
      { name: "National Cancer Institute", url: "https://seer.cancer.gov/statfacts/html/pancreas.html" },
      { name: "Mayo Clinic", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC13242846/" },
    ],
  },
  {
    id: "dark-matter",
    task: "Find out what dark matter is",
    why: "All the atoms in the universe make up only a sixth of its matter. The rest is something we can’t see, known only by the pull of its gravity.",
    soFar: "Claude helped design a detector that could cost half as much. A small version first runs in early 2027.",
    sources: [
      { name: "American Physical Society", url: "https://physics.aps.org/articles/v19/177" },
      { name: "Ben Safdi", url: "https://www.anthropic.com/research/will-claude-discover-dark-matter" },
    ],
    picture: {
      name: "bullet-cluster",
      width: 1280,
      height: 537,
      alt: "Hundreds of galaxies with a glowing pink cloud in the middle and blue clouds on both sides",
      caption: "Two clusters of galaxies that collided. Pink is hot gas. Blue maps the dark matter. NASA, ESA, CSA, STScI and CXC, public domain.",
    },
  },
  {
    id: "housework",
    task: "Do the housework",
    why: "For someone old or ill, help around the house can decide whether they get to stay in it. Robots struggle because no two homes are alike.",
    soFar: "Figure sent its robot into 30 homes it had never seen to make beds, fold towels and tidy up toys. It finished the job 56 percent of the time.",
    unconfirmed: true,
    sources: [{ name: "Figure", url: "https://www.figure.ai/news/helix-2-5-zero-shot-30-home-generalization" }],
  },
  {
    id: "alien-life",
    task: "Find life beyond Earth",
    why: "We know of more than 6,000 planets around other stars. Earth is still the only place where anyone has found life.",
    soFar: "It went through 480 hours of radio recordings from 820 stars and picked out eight promising signals. None of them has been heard again.",
    sources: [
      { name: "NASA", url: "https://science.nasa.gov/exoplanets/search-for-life/" },
      { name: "Peter Ma et al.", url: "https://www.nature.com/articles/s41550-022-01872-z" },
    ],
    picture: {
      name: "telescope",
      width: 1280,
      height: 854,
      alt: "A giant white radio dish on a lattice tower under a deep blue sky",
      caption: "The Green Bank Telescope in West Virginia, which made the recordings. NRAO/AUI/NSF, CC BY 4.0.",
    },
  },
  {
    id: "riemann-hypothesis",
    task: "Prove the Riemann hypothesis",
    why: "It was the most famous open problem in math, a guess from 1859 about how the prime numbers are spread out. Levent Alpöge and Claude found a proof. A computer has checked it.",
    sources: [],
    solved: "2026-11-20",
  },
  {
    id: "consciousness",
    task: "Explain consciousness",
    why: "A brain is three pounds of cells, yet somehow it feels pain and sees red. The two leading explanations were put to the test on 256 people. Neither one held up in full.",
    soFar: "Nowhere.",
    sources: [{ name: "Cogitate Consortium", url: "https://www.nature.com/articles/s41586-025-08888-1" }],
  },
  {
    id: "fusion",
    task: "Get electricity from fusion",
    why: "Fusion is what powers the Sun. On Earth it could give us almost unlimited electricity, but no plant has ever made more than it used.",
    soFar: "On a test machine in San Diego, it saw trouble coming in the hot gas a fifth of a second ahead and steered around it.",
    sources: [
      { name: "International Atomic Energy Agency", url: "https://www-pub.iaea.org/MTCD/publications/PDF/PubID-16135-26-17183E_PAT-017_web.pdf" },
      { name: "Princeton Plasma Physics Laboratory", url: "https://www.pppl.gov/news/2026/pacman-ai-framework-controlling-fusion-systems-safely-makes-key-decisions-milliseconds" },
    ],
    picture: {
      name: "tokamak",
      width: 1280,
      height: 853,
      alt: "A worker in green crouching inside a round metal chamber lined with dark tiles",
      caption: "Inside that machine, DIII-D, during repairs in 2017. Rswilcox, CC BY-SA 4.0.",
    },
  },
  {
    id: "vesuvius-scrolls",
    task: "Read the library that Vesuvius burned",
    why: "The eruption in 79 AD turned a Roman library to charcoal. More than 600 of its scrolls have never been opened, because they crumble when anyone tries.",
    soFar: "In June it read what’s left of one from end to end without opening it. It was a book on ethics.",
    sources: [
      { name: "European Synchrotron", url: "https://www.esrf.fr/home/news/general/content-news/general/the-day-the-herculaneum-scrolls-began-speaking-again.html" },
      { name: "Vesuvius Challenge", url: "https://scrollprize.org/firstscroll" },
    ],
  },
  {
    id: "p-versus-np",
    task: "Settle P versus NP",
    why: "A finished sudoku is quick to check but slow to solve. Nobody has proved it has to be that way. If there’s a fast way to solve every puzzle like it, the codes that protect our bank accounts can be broken.",
    soFar: "In November Claude proved a version of it for algebra, which doesn’t settle the real one.",
    sources: [
      { name: "Clay Mathematics Institute", url: "https://www.claymath.org/millennium/p-vs-np/" },
      { name: "Anthropic", url: "https://github.com/anthropics/formal-math/tree/main/vp-vnp" },
    ],
  },
];
