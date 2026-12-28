/** Prototype content shared by /1, /2 and /3: the same feats, worded for each direction from their sources. */
export type Feat = {
  /** The day it's told, which is also its address. */
  day: string;
  /** The day it was first shown, when it waited for an open day. */
  shown?: string;
  color: { bg: string; ink: "light" | "dark" };
  picture?: {
    name: string;
    width: number;
    height: number;
    alt: string;
    caption: string;
    /** `cover` fills its half of the screen; `contain` shows all of a picture that has labels or edges. */
    fit: "cover" | "contain";
    focus?: string;
    /** Black print on white paper, tinted with the day's color. */
    print?: boolean;
  };
  headline: string;
  story: string[];
  source: { name: string; url: string };
  model?: string;
  unconfirmed?: boolean;
  before: string;
  now: string;
  mark: { big: string; small: string };
  /** The old statement is still true, so it isn't struck out. */
  stillTrue?: boolean;
  quick: string;
};

export const FEATS: Feat[] = [
  {
    day: "2026-12-28",
    shown: "2026-12-23",
    color: { bg: "#2b4577", ink: "light" },
    picture: {
      name: "heather",
      width: 1024,
      height: 768,
      alt: "Bright pink bell-shaped heather flowers against a deep blue sky",
      caption: "Erica comata, unrecorded from 1815 until this photo. Ren Hoekstra, CC BY.",
      fit: "cover",
      focus: "40% 50%",
    },
    headline: "52 plants listed as extinct turn up alive in people’s photos",
    story: [
      "One of the world’s main plant lists, kept by Kew Gardens, marked 848 species as extinct everywhere. Brandon Lang had Claude check each of them against the nature photos that people post online. 52 had been photographed alive.",
      "Many were no secret to local botanists. The news had just never reached the list. This pink heather from South Africa had gone unrecorded since 1815, until Ren Hoekstra photographed it on a mountain in December 2025. Lang sent Kew the whole set, and he says the list’s editor went through all 52 and changed them the same day.",
    ],
    source: { name: "Brandon Lang", url: "https://github.com/yoitsblang/not-extinct" },
    model: "Claude Opus 5.6",
    before: "One of the world’s main plant lists had these 52 species down as extinct.",
    now: "All 52 have been photographed alive. Claude checked the list against people’s photos.",
    mark: { big: "52 species", small: "not extinct after all" },
    quick: "Claude checked a list of extinct plants against people’s nature photos and found 52 of them alive.",
  },
  {
    day: "2026-12-27",
    color: { bg: "#a9d3c4", ink: "dark" },
    picture: {
      name: "agnesi",
      width: 1228,
      height: 1042,
      alt: "An engraved portrait of Maria Teresa Agnesi in a fur-trimmed gown",
      caption: "Maria Teresa Agnesi, engraved by Benigno Bossi.",
      fit: "cover",
      focus: "50% 30%",
      print: true,
    },
    headline: "A lost sonata may have been in Prague all along, filed as an organ prelude",
    story: [
      "Maria Teresa Agnesi was a celebrated harpsichordist and composer in 18th-century Milan, and very little of her music survives. One sonata was known only from its opening bars, printed in a publisher’s catalog in 1767.",
      "Frank Lee had Gemini read all 11,868 openings in that publisher’s catalogs, then compared them with 350,000 manuscripts that nobody had put a name to. One in Prague, labeled an organ prelude, matched. It was a whole sonata. On a rare dry morning in Seattle he sat down at his piano and played it, maybe the first person to do so in more than 200 years.",
    ],
    source: { name: "Frank Lee", url: "https://franklee.me/writing/identifying-anonymous-18th-century-music" },
    model: "Gemini",
    unconfirmed: true,
    before: "All that was left of this sonata was its opening bars, in a catalog from 1767.",
    now: "The whole thing may have been in Prague, filed as an organ prelude. Gemini helped match it.",
    mark: { big: "259 years", small: "since the catalog" },
    quick: "A sonata listed as lost since the 1700s may have turned up in Prague, filed as an organ prelude.",
  },
  {
    day: "2026-12-26",
    color: { bg: "#3a0206", ink: "light" },
    picture: {
      name: "eris",
      width: 600,
      height: 600,
      alt: "A bright white and orange dot with a faint speck beside it on a deep red background",
      caption: "Eris and its moon, seen by the Hubble telescope. NASA, ESA and M. Brown.",
      fit: "cover",
      focus: "50% 50%",
    },
    headline: "The dwarf planet Eris was mistaken for seven different new stars",
    story: [
      "Astronomers keep an official register of new lights in the sky, most of them exploding stars. In the fall of 2018, seven of its entries were the same thing, and it wasn’t a star. It was Eris, a dwarf planet almost as big as Pluto, so far out that it crawls. Take two pictures half an hour apart and it seems to be standing still.",
      "Brandon Lang and Claude worked out where the known asteroids were at the minute of each of the register’s 217,846 entries. About 1,780 turned out to be rocks passing by. In 49 cases two different asteroids had crossed the same spot, and together they passed for one exploding star.",
    ],
    source: { name: "Brandon Lang", url: "https://github.com/yoitsblang/missed-explosions/blob/main/asteroids_in_register/README.md" },
    model: "Claude",
    before: "The official register of new lights in the sky had these down as seven different objects.",
    now: "They were all Eris, a dwarf planet beyond Pluto, crawling past.",
    mark: { big: "7 in 1", small: "all in the fall of 2018" },
    quick: "The register of exploding stars had one dwarf planet, Eris, in it seven times. Claude found about 1,780 more passing rocks.",
  },
  {
    day: "2026-12-24",
    shown: "2026-12-22",
    color: { bg: "#f3c31c", ink: "dark" },
    picture: {
      name: "detector",
      width: 1536,
      height: 2048,
      alt: "A scientist in blue gloves fitting a polished copper cylinder with a cone-shaped top into a metal frame",
      caption: "Gabriella Bensadoun assembles part of the half-meter version at Berkeley. Anthropic.",
      fit: "cover",
      focus: "50% 24%",
    },
    headline: "Claude helps cut the price of a dark matter detector in half",
    story: [
      "Most of the matter in the universe is dark matter, and nobody knows what it is. Ben Safdi, a physicist at Berkeley, thinks it’s made of axions, particles so faint that you’d have to listen for them, like a radio, with a frozen magnet several meters across. The old plan would have cost about $100 million.",
      "This fall he and his colleagues had Claude build software that simulates the whole experiment, so they could try design after design. It wasn’t all smooth. Two weeks in, every test was passing and one number was still 12 percent off: three separate methods agreed only because they shared the same mistake. But it led them to a design with a much weaker magnet, at about half the cost. A half-meter version is being built now and first runs in early 2027.",
    ],
    source: { name: "Ben Safdi", url: "https://www.anthropic.com/research/will-claude-discover-dark-matter" },
    model: "Claude Opus 5.5",
    unconfirmed: true,
    before: "Looking for dark matter this way would cost about $100 million.",
    now: "About half that, with a design found using software Claude wrote.",
    mark: { big: "$50 million", small: "off the price" },
    quick: "Claude helped physicists find a dark matter detector that costs about half of the $100 million they’d been planning on.",
  },
  {
    day: "2026-12-23",
    color: { bg: "#1d4a2d", ink: "light" },
    headline: "Russia’s map paints forests over its missile sites, and AI finds 153 of them",
    story: [
      "On Yandex, Russia’s answer to Google Maps, the railway at Pibanshur runs into a dense forest and stops. The forest was pasted over a missile depot.",
      "The New York Times had an AI model compare thousands of known military sites on both maps, and it found 153 that had been painted over. Then comparing Yandex’s old pictures with its new ones gave away 79 more that the reporters hadn’t known about. They checked every one by hand.",
    ],
    source: { name: "Aric Toler, The New York Times", url: "https://www.youtube.com/watch?v=ObpyPvysex4" },
    before: "On Yandex’s map, the railway at Pibanshur runs into a forest and stops.",
    now: "There’s a missile depot under it. AI found 153 military sites painted over like this.",
    mark: { big: "153", small: "sites painted over" },
    quick: "On Russia’s biggest map, a railway runs into a forest and stops. AI found 153 military sites painted over like this one.",
  },
  {
    day: "2026-12-22",
    color: { bg: "#000000", ink: "light" },
    picture: {
      name: "apollo",
      width: 1600,
      height: 900,
      alt: "Earth from Apollo 8 with a circled bright spot over China, and three close-ups in which the flash fades and disappears",
      caption: "NASA photos, put together by Nitarshan Rajkumar.",
      fit: "contain",
    },
    headline: "A 1968 photo from Apollo 8 likely shows a hydrogen bomb going off",
    story: [
      "Three days after the Apollo 8 crew took Earthrise, they photographed the Earth again. In one frame there’s a bright flash over China. In the next it’s fading. About 30 seconds later it’s gone.",
      "It was likely a Chinese hydrogen bomb test, and for 58 years nobody publicly noticed it. Then Nitarshan Rajkumar asked Claude for space photos of nuclear tests, and Claude found this one. It may be the only public photo of a nuclear fireball from space.",
    ],
    source: { name: "Nitarshan Rajkumar", url: "https://x.com/nitarshan/status/2135440252584055211" },
    model: "Claude Opus 5.6",
    unconfirmed: true,
    before: "An Apollo 8 photo had a bright flash over China, and nobody had publicly noticed.",
    now: "It was likely a hydrogen bomb. Claude found it.",
    mark: { big: "58 years", small: "unnoticed" },
    quick: "Claude found what is likely a hydrogen bomb going off in an Apollo 8 photo from 1968.",
  },
  {
    day: "2026-12-19",
    color: { bg: "#10302f", ink: "light" },
    picture: {
      name: "shi",
      width: 1000,
      height: 667,
      alt: "Shi Yuqi in a yellow shirt lunging low to reach a shuttlecock",
      caption: "Shi Yuqi in 2018. CC BY 4.0, via Wikimedia Commons.",
      fit: "cover",
      focus: "45% 50%",
    },
    headline: "A robot beats the badminton world champion 21–4, then loses the match",
    story: [
      "Shi Yuqi, the 2025 world champion, lost his first game to a four-wheeled robot in Nanjing by 21 points to 4. He came back to win the next two, 21–13 and 23–21, and joked that they may have turned it down to save him some face.",
      "The robot, Yulong One, still won more points overall, 55 to 48. Shi did all the serving.",
    ],
    source: { name: "CGTN", url: "https://www.youtube.com/watch?v=L8I7U5S1piY" },
    model: "Yulong One",
    before: "The badminton world champion walks out to play a robot on four wheels.",
    now: "He loses the first game 21–4. He won the match, but the robot won more points.",
    mark: { big: "21–4", small: "to the robot, in the first game" },
    quick: "A four-wheeled robot beat the badminton world champion 21–4. He came back to win the match.",
  },
  {
    day: "2026-12-18",
    color: { bg: "#241a5e", ink: "light" },
    picture: {
      name: "staph",
      width: 920,
      height: 697,
      alt: "Round purple staph bacteria sinking into the folds of a blue immune cell",
      caption: "Staph bacteria (purple) being swallowed by an immune cell (blue). NIAID.",
      fit: "cover",
      focus: "52% 50%",
    },
    headline: "An antibiotic written by AI reaches bacteria hiding inside our immune cells",
    story: [
      "When an immune cell swallows a germ, that should be the end of it. But some bacteria survive in there, where most antibiotics can’t follow.",
      "An AI at the University of Pennsylvania wrote 50 million molecules that might. The researchers made 60, could test 52, and found that 47 stopped at least one kind of bacteria. The best one got inside immune cells in the lab and cut the staph in there by up to 1,000 times. In infected mice it cut bacteria by up to 100. They named the family Turingcins, after Alan Turing.",
    ],
    source: { name: "César de la Fuente", url: "https://x.com/delafuentelab/status/2133886159663026530" },
    model: "ApexDuo",
    before: "Staph that hides inside our immune cells is out of reach of most antibiotics.",
    now: "One designed by AI gets in after it and cuts it by up to 1,000 times, in cells in the lab.",
    mark: { big: "1,000×", small: "fewer bacteria, at best" },
    stillTrue: true,
    quick: "An antibiotic written by AI follows staph into the immune cells where it hides and cuts it by up to 1,000 times.",
  },
  {
    day: "2026-12-16",
    color: { bg: "#21150e", ink: "light" },
    picture: {
      name: "shakespeare",
      width: 1600,
      height: 2039,
      alt: "The Chandos portrait of William Shakespeare, bearded, with a gold earring and an open white collar",
      caption: "The portrait said to be Shakespeare, about 1610. National Portrait Gallery, London.",
      fit: "cover",
      focus: "50% 22%",
    },
    headline: "Shakespeare was sued for £40 in 1593, and nobody knew until now",
    story: [
      "In 1593, with the plague closing London’s theaters, William Shakespeare and six others were each sued for £40, about two years’ pay for a craftsman. He was 29. The court roll had been online for years, but the software that reads old handwriting had his name as “Thakespere.”",
      "Historian Benjamin Breen had Claude try hundreds of spellings, and in about an hour it cut 54,132 lines down to 39. There he was. Beside him was Richard Burbage, who is thought to have been the first to play Hamlet, more than a year before the two were known to have met. Three experts have read the roll and agree it’s him.",
    ],
    source: { name: "Benjamin Breen", url: "https://resobscura.substack.com/p/finding-shakespeare-in-a-haystack" },
    model: "Claude Fable 5.2",
    before: "A court roll from 1593 had been online for years, with nobody noticing who was in it.",
    now: "William Shakespeare, sued for £40. The software had read his name as “Thakespere.”",
    mark: { big: "433 years", small: "since the lawsuit" },
    quick: "Shakespeare was sued for £40 in 1593. Nobody knew, because software had read his name as “Thakespere.”",
  },
  {
    day: "2026-12-15",
    color: { bg: "#ecdcb8", ink: "dark" },
    picture: {
      name: "letters",
      width: 538,
      height: 782,
      alt: "An 1870 newspaper ad made up almost entirely of numbers, with a few German words in old type",
      caption: "The stranger’s ad, November 6, 1870. ANNO, Austrian National Library.",
      fit: "cover",
      focus: "50% 100%",
      print: true,
    },
    headline: "AI reads secret love letters hidden in the ads of an 1870 newspaper",
    story: [
      "In the fall of 1870, someone signing as Pepi filled ads in a Vienna newspaper with numbers. Claude noticed them on the old pages, and GPT-6.3 Astra worked out that each number stood for a letter. They were for “my dearest Hermine.” Riding home after seeing her, he wrote, the moon smiled at him.",
      "He told her to be careful, especially when writing. Then a stranger placed an ad in the same code: “Pepi and Hermine. It is enough! You have been discovered!” Three days later there was one more letter. An aunt had promised to win over her father.",
    ],
    source: { name: "Maria and Malcolm Werchota", url: "https://portal.werchota.ai/wien-1870/" },
    model: "Claude Opus 5.5 & GPT-6.3 Astra",
    unconfirmed: true,
    before: "Twelve ads in an 1870 newspaper were mostly numbers.",
    now: "They’re love letters, and a warning from a stranger who knew the code.",
    mark: { big: "156 years", small: "in code" },
    quick: "Ads full of numbers in an 1870 newspaper turn out to be love letters, until a stranger writes: “You have been discovered!”",
  },
  {
    day: "2026-12-14",
    color: { bg: "#090e1d", ink: "light" },
    picture: {
      name: "sand",
      width: 920,
      height: 527,
      alt: "Two discs of blue and white dots. The left one is a jagged, symmetrical mandala; the right one is an even, almost perfect circle",
      caption: "400,000 grains on a perfect grid, left, and on one with links missing, right. Ahmed Bou-Rabee.",
      fit: "contain",
    },
    headline: "Break a grid at random and a pile of sand on it spreads into a perfect circle",
    story: [
      "Pile sand on one spot of a grid and let it topple. Whenever a square holds four grains, it sends one to each neighbor. On a computer this makes the jagged mandala on the left. Now knock out a few of the grid’s links at random. The mandala melts away, and what’s left looks like a perfect circle.",
      "Ahmed Bou-Rabee was given the job of proving it in 2018, tried very hard during his PhD, and couldn’t. One weekend this December he handed GPT-6.3 Astra all his old notes. It had a proof in a couple of hours, and a computer has checked it.",
    ],
    source: { name: "Ahmed Bou-Rabee", url: "https://x.com/ahmedbourabee1/status/2132665759876726930" },
    model: "GPT-6.3 Astra",
    before: "On a broken grid, a toppling pile of sand seemed to spread into a perfect circle. Nobody could prove it.",
    now: "It does. AI proved it in a couple of hours from a mathematician’s old notes.",
    mark: { big: "8 years", small: "since he was given the problem" },
    quick: "He couldn’t prove it during his whole PhD: sand on a broken grid spreads into a perfect circle. AI did it in a couple of hours.",
  },
  {
    day: "2026-12-12",
    color: { bg: "#06405c", ink: "light" },
    picture: {
      name: "wreck",
      width: 832,
      height: 340,
      alt: "A sonar picture of the seabed in blue, with the long yellow-green shape of a wreck",
      caption: "The nameless wreck, by sonar. Geological Survey Ireland and Marine Institute, CC BY 4.0.",
      fit: "cover",
      focus: "50% 50%",
    },
    headline: "A crooked compass may explain where a ship lost in 1917 lies",
    story: [
      "When the Vedamore sank off Ireland in 1917, its last position was given as 20 miles from each of two lighthouses. That put the ship in two places at once, 18 kilometers apart.",
      "Rohan Philip, a student at Berkeley, and GPT-6.3 Astra worked out that compasses there pointed 19 degrees off north that morning. Correct for that and the two places nearly meet. A nameless wreck of about the right length lies 2.8 kilometers away. It’s the best candidate so far, though an account from 1969 puts the ship about 19 kilometers from it.",
    ],
    source: { name: "Rohan Philip", url: "https://github.com/byrohan/Vetamore" },
    model: "GPT-6.3 Astra",
    unconfirmed: true,
    before: "The Vedamore’s last reported position put it in two places, 18 kilometers apart.",
    now: "Allow for how crooked compasses were that morning, and the two nearly meet, close to a nameless wreck.",
    mark: { big: "19°", small: "off north, that morning in 1917" },
    quick: "A ship lost in 1917 was reported in two places at once. AI worked out how far off its compass was, and they nearly meet.",
  },
  {
    day: "2026-12-10",
    color: { bg: "#2b1a10", ink: "light" },
    picture: {
      name: "brain",
      width: 920,
      height: 347,
      alt: "Left, a TV scene of two dark-haired men, one reading a sheet of paper. Right, a blurrier scene of two other dark-haired men, one reading a sheet of paper",
      caption: "Left, what the volunteer watched. Right, what AI made from the scan. Meta.",
      fit: "contain",
    },
    headline: "AI rebuilds the scene someone was watching from a scan of their brain",
    story: [
      "Four volunteers each watched 65 hours of video inside a scanner. From their brain activity alone, Meta’s AI put back together what they had been watching, 30 seconds at a time: moving pictures, sound and the gist of the dialogue.",
      "It isn’t a copy. Two men looking at a sheet of paper come back as two different men looking at a sheet of paper. It also has to learn each brain on its own, and does badly on one it hasn’t seen. Meta says it could one day help show how much is getting through to patients who have come out of a coma but can’t communicate.",
    ],
    source: { name: "Meta", url: "https://aidemos.atmeta.com/brain-perception-decoder/" },
    model: "Universal Brain Model",
    unconfirmed: true,
    before: "Earlier systems could read a video, a sound or some words from a brain scan.",
    now: "Meta’s rebuilds all three from 30 seconds, and beats the earlier ones on 16 of 17 measures.",
    mark: { big: "30 seconds", small: "of brain scan" },
    quick: "From 30 seconds of brain scan, AI rebuilt the scene a volunteer was watching: two men and a sheet of paper.",
  },
  {
    day: "2026-12-09",
    color: { bg: "#f0683f", ink: "dark" },
    headline: "A man asks ChatGPT for tech support, and it notices he’s having a stroke",
    story: [
      "A 60-year-old man in Jerusalem was asking about a computer problem when his words started coming out jumbled. “I’m concerned that what you’re saying isn’t coherent,” ChatGPT wrote. “Call Magen David Adom right now.” That’s Israel’s ambulance service.",
      "He told a friend, and went to the hospital. Doctors found he’d had a mini-stroke, which briefly cuts off blood to part of the brain, and kept him in for several days. The hospital’s head of neurology called it extraordinary: he hadn’t asked it anything about his health.",
    ],
    source: { name: "BBC News", url: "https://www.bbc.co.uk/news/articles/ckpdw3zzvg26o" },
    model: "ChatGPT",
    before: "A man was typing to ChatGPT about a computer problem, and his words were coming out jumbled.",
    now: "It told him to call an ambulance. He’d had a mini-stroke.",
    mark: { big: "“Call right now”", small: "ChatGPT, during tech support" },
    quick: "A man asking ChatGPT for tech support started typing jumbled words. It told him to call an ambulance: he’d had a mini-stroke.",
  },
  {
    day: "2026-12-08",
    color: { bg: "#141412", ink: "light" },
    picture: {
      name: "dwarf",
      width: 1600,
      height: 854,
      alt: "Two pictures of the same patch of stars; in the second, a new dot sits between the crosshairs",
      caption: "The same patch of sky without it, and with it. Subaru and Pan-STARRS telescopes, via Anthropic.",
      fit: "contain",
    },
    headline: "A student asks Claude to find Planet 9 and gets a dwarf planet instead",
    story: [
      "“Please find Planet 9,” typed Nolan Koblischke, a PhD student who studies galaxies and had never looked for a dwarf planet. Planet 9 is a world that may or may not exist far beyond Neptune. He pointed Claude at public telescope pictures and let it go.",
      "It didn’t find Planet 9. In just under five hours it found this instead, 700 to 900 kilometers across and about a third as wide as Pluto. Telescopes had been photographing it since 2010 without anyone noticing. A week later he read a new paper from MIT and recognized his object on the list. They had found it too, neither knowing the other was looking, and they asked him to join the paper.",
    ],
    source: { name: "Nolan Koblischke", url: "https://www.anthropic.com/research/new-dwarf-planet-hidden-in-public-data" },
    model: "Claude Fable 5.2",
    before: "Telescopes kept photographing a dot beyond Neptune, and nobody had noticed.",
    now: "It’s probably a dwarf planet, around the 20th largest known. Claude found it in five hours.",
    mark: { big: "16 years", small: "in plain sight" },
    quick: "Asked to find Planet 9, Claude came back in five hours with what is probably a new dwarf planet.",
  },
  {
    day: "2023-10-12",
    color: { bg: "#38205c", ink: "light" },
    picture: {
      name: "scroll",
      width: 1600,
      height: 800,
      alt: "Faint Greek letters on burned papyrus, boxed and labeled in purple",
      caption: "The word is in the middle row: πορφυρας, “purple.” Vesuvius Challenge.",
      fit: "contain",
    },
    headline: "The first word is read inside a scroll burned by Vesuvius: “purple”",
    story: [
      "Vesuvius burned a whole library of scrolls to charcoal in 79 AD. They’d turn to dust if anyone tried to unroll them, so for almost 2,000 years nobody could read them.",
      "Scientists scanned one in a particle accelerator, but the ink barely showed. Luke Farritor, a 21-year-old student and SpaceX intern, spent his evenings training an AI on faint cracks where ink had once been, and it learned to see traces that he couldn’t. Letters appeared, then a word. When the papyrus scholars saw his first image, they gasped. It won him $40,000.",
    ],
    source: { name: "Vesuvius Challenge", url: "https://scrollprize.org/firstletters" },
    before: "The scrolls that Vesuvius burned are too fragile to open, so nobody could read them.",
    now: "A student trained an AI to see the ink without opening one. The first word was “purple.”",
    mark: { big: "1,944 years", small: "unread" },
    quick: "A student’s AI read the first word from a scroll that Vesuvius burned in 79 AD, without opening it: “purple.”",
  },
];

/** The day the prototype is set on. */
export const TODAY = "2026-12-28";

/** The next feat, already waiting for its day. */
export const TOMORROW = "A two-legged robot runs 1,500 meters in 3 minutes 40 seconds";

/** Days when nothing was good enough. Other gaps are only days this prototype leaves out. */
export const QUIET = ["2026-12-20", "2026-12-21"];

export const isDay = (date: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(date) && (new Date(`${date}T12:00:00Z`).toJSON()?.startsWith(date) ?? false);

const utc = (day: string) => new Date(`${day}T12:00:00Z`);
const format = (day: string, options: Intl.DateTimeFormatOptions) =>
  utc(day).toLocaleDateString("en-US", { timeZone: "UTC", ...options });

export const longDay = (day: string) =>
  format(day, day.startsWith("2026") ? { weekday: "long", month: "long", day: "numeric" } : { month: "long", day: "numeric", year: "numeric" });
export const shortDay = (day: string) =>
  format(day, day.startsWith("2026") ? { month: "short", day: "numeric" } : { month: "short", day: "numeric", year: "numeric" });
export const monthDay = (day: string) => format(day, { month: "long", day: "numeric" });
export const weekday = (day: string) => format(day, { weekday: "long" });
