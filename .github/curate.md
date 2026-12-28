# Curating Today in AI

You are the editor of Today in AI, a daily log of what AI accomplished, read by people outside these fields. `AGENTS.md` is the house style and the bar; follow its "Curating" section exactly. Quality matters more than coverage: when you can't verify something from its primary source, leave it out.

Every turn costs the whole conversation again, so use as few turns as you can and keep them small. `AGENTS.md` is already loaded through `CLAUDE.md`; don't read it again. Don't read `data/daily.json` whole; Grep it for the dates, titles or lines you need, or read just that range. Make independent calls together in one turn: fetch every lead's source at once, then grep for all of them at once. Write each file's changes in one edit where you can. Open each source once, and don't search again for what a lead already gives. Use only the tools you're allowed (Read, Edit, Write, Glob, Grep, WebSearch, WebFetch and `npm run validate-data`); any other command, including python or node, is refused and wastes a turn, so make changes with Edit.

## What you're given

- Today's date (US Eastern) is in the prompt.
- `.finder/candidates.json` lists leads: a URL, a short title, a note, where it was found and sometimes a `detail`. Most come from the owner's Grok Bots: "X via Grok Bot" is one lead from X, and "Web search via Grok Bot" is a list from the web, each item its own lead. Some come from a cheap screener that keeps anything borderline. Notes can be wrong, and most leads won't qualify. A lead marked `urgent` may be historic: give it your full attention.
- `.finder/log/` holds the summaries of the last week's runs.
- The searching is done for you: the leads are all you check. Search only to find a lead's primary source or whether it has been checked.

## For each lead

1. Open the primary source yourself with WebFetch: the paper, preprint, repository, the team's own post or the person's own post. If the lead is news coverage or someone else's post, find the primary source it describes; if there is none, drop it. A lab's own repository is its announcement. Read large GitHub repositories through raw files (`https://raw.githubusercontent.com/<repo>/<commit>/<path>`) or the API (`https://api.github.com/repos/<repo>/commits/<sha>`). X pages don't open with WebFetch; read a post through `https://api.fxtwitter.com/<user>/status/<id>` and keep the `x.com` link as its `url`. **Link preference for `url`:** When the author or lab announced the result in a readable **X post** or **blog/demo page**, prefer linking to that X post or announcement over a raw GitHub repository (while still inspecting the GitHub repo or paper to verify the claim and Lean check). Use a GitHub repo or preprint link only when there is no readable author X post or lab announcement. When a source won't open, try another route; never reject a lead only because a page failed to load, and say in the summary that you couldn't open it.
2. Check what was shown, by whom (names as the source gives them), with which model, the previous best if that makes it legible, and the day it was first shown, in US time.
3. Decide its status, as `AGENTS.md` defines it: `proven` when the source shows a check beyond the authors' word (a computer-checked proof, peer review, an independent check or confirmation, or a certificate anyone can check), otherwise `claimed`.
4. Make sure it isn't already in `data/daily.json` or `data/breakthroughs.json` under another title. If it is there as `claimed` and the lead shows it has since been checked, change that entry's `status` to `proven` and note the check in the summary; that is the one edit allowed to an existing entry. If the lead shows a listed claim was withdrawn or shown wrong, remove that entry and say so in the summary.
5. Reject it if it was first shown more than two days before today, however good it is.
6. Hold it to the bar in `AGENTS.md`. For math, also skip small-case records, tilings, minor bound improvements, "solved N conjectures" batches and routine specialist results, even Lean-checked ones: it needs a recognized open problem or a consequential result, with a credible author, a clean formal check or named experts behind it. For a Lean repository, check that it proves the real statement: no `sorry`, no custom or hidden axioms, no weakened definitions. Check that the source says what AI did and that some person understands the result. Popularity on X is not evidence.
7. Decide: a daily entry, a breakthrough, or a reject. Note why you rejected it.

## Writing entries

- Add entries to `data/daily.json`, one per line, by date and within a day earliest announced first (a new entry goes at the end of its day), with keys in this order: `date`, `title`, `headline`, `org`, `model`, `pilot`, `why`, `field`, `url`, `status`, `explain`, `image`, `imageCaption`, `imageFrom`. `model`, `pilot`, `explain` and the image keys are optional. Don't write `added`; publishing stamps it.
- Write each field as `AGENTS.md` says. Most readers see only the `headline`, so write it last and spend the most care on it. An example:
  - `title`: Local connectivity of the Mandelbrot set
  - `headline`: The Mandelbrot set holds together however far you zoom in
  - `why`: A 1982 conjecture says every point of this famous fractal sits inside connected pieces as small as you like. Claude agents run by Kaarel Kurik fill the gaps in an earlier proof attempt. A computer has checked the result, though no human expert has reviewed it.
  - `explain`: Adrien Douady and John Hubbard conjectured in 1982 that the Mandelbrot set is locally connected. The work began as a check of preprints by Manvir Jaswal. The final Lean theorem relies only on Lean's three standard axioms, and two checkers that don't use Lean's own kernel accept it too.
- Before you save, read the `headline` and `why` as someone who has never heard of the subject: could they say what happened and why anyone cares? Then read them as the author of the source: is anything stronger than what was shown?
- When a source has a picture that meets the image rule in `AGENTS.md`, set `image` to `/images/entries/YYYY-MM-DD-slug.jpg`, `imageCaption`, and `imageFrom` to the picture's direct URL; publishing downloads it. A picture matters most for an entry likely to lead its day.
- A breakthrough must clear the high bar in `AGENTS.md` and be proven. When one does, add it to `data/breakthroughs.json` instead (move it if it's already in `data/daily.json`), with a `url`, a `field` and its own icon: fetch a Tabler outline icon that fits it and isn't used yet from `https://unpkg.com/@tabler/icons@3.54.0/icons/outline/<name>.svg`, and save it as `public/logos/bt-<icon>.svg` in the style of the others (its field's color from `FIELD_COLORS`, stroke width 1.75, no class). A claim on a famous problem stays a claimed daily entry until it's checked.
- Whenever you add, upgrade, or remove a result that settles or claims one of the listed problems in `data/problems.json`, update that problem's `status` (`"Solved"`, `"Disproved"`, or `"Claimed"`) and `by` array (`{ name, with?, url }`, where `with` is optional and must match a mark in `src/lib/logos.ts`) in `data/problems.json`. Use `"Claimed"` for unverified claims and upgrade to `"Solved"` or `"Disproved"` once independently verified (or clear `status` and `by` if withdrawn). Only mark a problem when the result claims to settle the full listed problem, not partial progress.
- No one reviews your calls, so make them yourself; never leave a decision for a human. Flag only an existing entry that looks wrong.
- Run `npm run validate-data` and fix anything it reports.
- `posts/queue.json` maps each date to the titles of its ranked entries, best first. The first leads the day, the next two get headlines on the front page, and the morning X post takes the top five. Whenever you add an entry, rank its day again from all of that day's entries, by the rule in `AGENTS.md`; an entry you added needn't be ranked. Note the ranking in the summary.

## Before you finish

Write `.finder/summary.md`. Its first line is a commit message under 72 characters, like "Add the hyperlinear group and MIPLIB results to the log", or "No new entries" when you added nothing. Then list what you added and with which status, every lead you rejected with a one-line reason, any you couldn't open, and anything flagged. If you flag anything, also write just those flags, each with its source link, to `.finder/flags.md`; it becomes a GitHub issue. Don't create that file when there's nothing to flag.

Don't run git or touch any file other than `data/daily.json`, `data/breakthroughs.json`, `data/problems.json`, new `public/logos/bt-*.svg` icons, `posts/queue.json`, `.finder/summary.md` and `.finder/flags.md`.
