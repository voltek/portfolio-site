# DATA.md — how to change the portfolio

Every page and both CVs draw `data/portfolio.js`, and each case page also its `data/cases/<page>.js`: a change is an
edit there and nowhere else. Lengths, years, episode numbers and "Now building" are computed (`lib/calc.js`); never
type them. After any edit, `node tools/build.js` (it runs `check-data.js` first); `node tools/check-data.js --calc`
prints every computed value to review.

Alan asks for a change in his own words ("I started at X", "ModernNotes is done"), never by field. Each recipe's
**Ask Alan** line lists what to get from him before editing; what a public repo already shows, read there instead.

## Rules that hold in every recipe

- **Three highlights per card.** What does not fit goes to the CV.
- **Dates:** `"2026-07"` (counts from the month's first day) or `"2026-07-15"`; `end: null` while ongoing. `work` stays
  oldest first: that order is the episode order.
- **An English text written or changed brings its Spanish** in the same change: `{ en, es }`, also where only the site
  shows it: the build draws every page in Spanish too, under `/es/`. A plain string is a site text still without
  Spanish; Alan approves both languages together in the delivery note (`tools/copy.js`). Every shown plain string is
  counted, whatever its length; names are not (skills, stack and library items, people, employers, projects, source paths, files, code identifiers such as
  `GetNotesUseCase`), and a name whose Spanish differs has it in `cv.terms` (one of 4+ words counts until it is
  listed there, with itself when written alike). `check-data` stops the build unless the
  count equals `SPANISH_DEBT`, so translating one lowers it in the same change; a text the same in both languages is
  `{ en: x, es: x }`. A page reads a text through `tr()` (`tools/pages/common.js`), never directly: the build draws
  every page twice, English at the root and Spanish under `es/`, and `tr()` gives the page's language.

## I finished a project

**Ask Alan:** only whether the end is the repo's last commit; whether its case study needs a closing word is his call.

In its `work` entry: `status: "completed"` and `end: "YYYY-MM-DD"` (the last commit). Nothing else: "Now building",
its length and its skills' years follow.

## I started a project

**Ask Alan:** the repo link (start, stack and screens come from it), what the app is in one line, and whether the
project now in progress is completed. Draft the three highlights from the repo for his yes.

1. Add a `work` entry at the end: `id` (two letters, unique), `type: "project"`, `status: "in-progress"`, `start`,
   `end: null`, `what`, three `highlights`, `stack`, `links.repo`, and `cartoon.title` + `cartoon.prop` for its episode (an
   unknown prop draws the generic one). It takes "Now" on both landings from any older project in progress: ask Alan
   whether that one is completed, and bring its `proof` rows (the `new-case-study` skill covers this).
2. Screens are optional: `shots` with `label`, `alt` and `on` (`"quick"`, `"cartoon"`, `"case"`).
3. Add its id to the `at` of every skill it uses.

## New job

**Ask Alan:** the start date; the company that hired him, his role and the client, if any; what the product is and
his stack there; three highlights he can defend (until he has them, whether to wait); whether he stops looking for
work (step 3).

1. Add a `work` entry in date order with `type: "job"`, `start`, `end: null`, `studio`, `role` (or `employer` if it is a
   place under an employer listed in `employers`), `what`, three `highlights`, `stack`, `cartoon`. A place under an employer also needs `note`
   (what it is, with its name on Quick and the CV), and a new employer its dates, `role`, `place` and
   `note` (and `kind`, what it is, if its name does not say).
2. Add its id to the `at` of the skills used there.
3. `profile.status` (open to work) does not change by itself: change it, with Alan's yes, if he stops looking.

## New app screenshots (or a new photo)

**Ask Alan:** the PNGs, which screens they replace, and where each shows (Quick, Cartoon, the case).

Pages never load the original (a raw PNG is ~450 KB, Quick's whole first load budget is ~300 KB); the build publishes
only its WebP copies.

1. Save the original PNG in `assets/projects/<app>/` with a short lowercase name (`search_results.png`); it stays in
   the repo as the source. The photo is `assets/alan.png` (`profile.photo.src`) and its cut-out, transparent,
   `assets/alan-cutout.png` (`profile.cutout.src`): zero its alpha under 8 first, or Cartoon's sticker shadows turn
   the faint specks black. Never encode the cut-out with ffmpeg: its WebP alpha leaves 1/255 on the background.
2. List it in the project's `shots` with `label`, `alt` (what the screen shows) and `on`. Quick shows one, Cartoon up to
   three, the case study all.
3. Run `node tools/images.js` (Edge headless): it makes `name-240.webp`, `name-480.webp` and `name.webp` (the cut-out,
   shown large: `-480`, `-960` and a sharper full copy, `lib/images.js` → `LARGE`) for originals whose hash changed (`data/images.lock.json`; `--all` remakes every one). Commit the copies and the lock file.
4. `check-data` warns if a copy is missing, stale or over its budget (`lib/images.js`).

## New demo video (case studies)

**Ask Alan:** the raw recording (step 1 tells him how), or which flow to record if he wants the agent to drive the
emulator.

One short MP4 in the repo, never Git LFS (Pages does not serve it); the page loads it only on play. It goes in the case
file's `video` (`data/cases/<page>.js`), in the middle of the screens strip.

1. **Record what screenshots cannot show:** one flow, as long as it needs and at most 30 s, portrait, from the
   emulator, something that moves (a list reordering, a loading state, a transition). Demo data only, system demo mode
   on, no sound.
   `adb shell screenrecord /sdcard/demo.mp4` (stop with Ctrl+C), then `adb pull /sdcard/demo.mp4 demo-raw.mp4`; the raw
   file stays out of the repo. Recorded this way, touches sent with `adb shell input` do not show, and the keyboard can
   show what was copied on the computer: empty the clipboard first.
2. **Compress** (ffmpeg comes from winget; open a new terminal if it is not found):

   ```
   ffmpeg -i demo-raw.mp4 -an -vf "scale=-2:960,fps=30" -c:v libx264 -preset slow -crf 28 -pix_fmt yuv420p -movflags +faststart assets/projects/<app>/demo.mp4
   ffmpeg -ss 2 -i assets/projects/<app>/demo.mp4 -frames:v 1 -vf "scale=-2:960" -c:v libwebp -quality 80 assets/projects/<app>/demo-poster.webp
   ```

   Under 3 MB: if it weighs more, raise `-crf` to 30 or 32 and check it still looks sharp. `-ss` picks the poster
   frame: one that repeats no screenshot of the strip.
3. **List it** in `video`: `src`, `poster` and `alt` (`{ en, es }`, what the video shows). Only the case page uses it.

## The share images (assets/og.jpg, assets/projects/<page>/og.jpg)

1200×630 each, no date and no status, each with its Spanish twin beside it (`og-es.jpg`, for the `/es/` pages). The landings' `assets/og.jpg` is made from `profile` (name, `title`, `share.line`
with its `**…**` highlight, `stack`, `links.site`, the cut-out's full copy). A case's is made from `profile` (name, `title`, `links.site`), its project's `name` and its case file's `share`:
`line` (`{ en, es }`, a sentence that holds whatever the status, its `**…**` the highlight), `stack` (the footer's names)
and `shot` (one of the project's `shots`, standing on the rule); a case without `share` shares the landings' image.
When one of those (or `tokens.css`) changes, `check-data` warns: run `node tools/og.js` (Edge headless) and commit the
JPEGs with `data/og.lock.json`; under 300 KB or WhatsApp may show no picture. Each page's `og:image` carries `?v=` and
the image's fingerprint, so a new image gets a new address and the apps that keep previews fetch it again.

## New skill

**Ask Alan:** where he used it and how deep (what he built with it), then check it against `FACTS.md` → *What can be
claimed* before choosing its `level`.

1. Add it to `skills`, in its row by how often Android openings ask for it, with `name`, `level` (`core` · `strong` ·
   `familiar`), `at` (where it was used) and, if useful, a one-line `note`. `ai: true` sends it to the "AI-assisted
   development" row (strong, if the pages show it; its line, `copy.skills.levels.ai`, names the project behind it);
   `legacy: true` sends it to "Apps with XML Views"; `pages: false` keeps it for the CV only (with `at: []` if no
   place stands behind it); `cv` is its name there when it says more. A name that changes in Spanish goes in
   `cv.terms`.
2. Years come from `at`. To narrow one place, `{ id: "ag", end: "2017-12" }` instead of `"ag"`; `{ id: "ob", part: true }`
   is a place where it was used only some of the time (the matrix's hollow dot, no years); `len: false` keeps the
   length off the pages (a skill used in only part of a job). The pages show a length
   only for Core (chips and matrix rows), and there only when client work alone gives a year or more (`node tools/check-data.js --calc` lists them).

## New block in the learning path (or a block changes status)

**Ask Alan:** which block closed; its files, PRs and decision records come from the repo.

The path changes only when a block closes, so it never announces what comes next inside a block.

1. In `learningPath.blocks` of the project it proves: change `status` (`done` · `now` · `next` · `goal`), add a block
   (`n` in order; `title` and `note` as `{ en, es }`), or add `steps` as `[{ en, es }, "done", files]`: a step is
   only ever done (what is still to come is the block's status).
2. A `now` block shows only what is done: no "next: …" in its note (`check-data` stops the build). Future blocks stay
   `next`. Every step, and every done block without steps, carries its `files` (the case's
   link syntax: `repo:`, `adr:`, `pr:`).
3. Set `learningPath.updated` to today's date: it is shown as a fact and does not move by itself.
4. Quick's line counts the blocks and Cartoon's map draws one stop per block by its `short` name (`{ en, es }`;
   `check-data` requires it), so neither page needs a change.

## Re-pin GameStack

When Alan says a project's repo moved, run the `sync-project` skill with its id. Proof rows are `check: true` (no
counts), say where they show with `on` (the CV takes Quick's) and name their evidence in `files`; `pin` holds the commit and day the claims were checked.

## New case study

The `new-case-study` skill runs the whole flow (truth, copy, landings); this is its build part. Every case is drawn by
`src/case.html` and `tools/pages/case.js`; nothing is written in HTML.

1. Set `links.caseStudy` to the page's file name (`gamestack.html`); until step 2 exists the build fails on the
   links unless the page is in `PENDING` (`tools/build.js`), which lists them as "not there yet".
2. Write `data/cases/<page>.js` (copy `data/cases/modernnotes.js`, which explains its conventions). The header comes
   from the project's entry; the case file holds what only the case says, approved by Alan first. With that
   file the page joins the build.
3. Sections are optional: leave one out (`why`, `ai` …) and it leaves the page and the bar. Keep each idea once.
4. `pin` is the commit every code link points to, and its date. A file is `"path"` under `roots.main`, `"path:15–22"`
   with its lines, `"test:path"` under another root. `"pr:209"`, `"issue:159"` and `"commit:a00cf8c"` open that on GitHub;
   a path that ends in `/` opens the folder; a decision record under the `adr` root shows its number.
5. `stack` takes the Skills used at the project (same names; of "MVI · MVVM", the part that applies) plus the libraries
   named in `libs`; `check-data` checks the tags and the diagram's limits.
6. `ai.stages` is the strip by actor (at most 8 stages, 3 `actors`), `ai.harness` lists its pieces by group, each with a
   `kind` (`blocks`, `waits`, `guides`: copy.case.harness) and its files,
   and `next` draws its `roadmap` (status `designed` = an approved mockup) and `learningPath`.
7. "Next case" goes from the newest project with a case study to the oldest, then back to the newest.
8. Finish it as `.claude/rules/design.md` → *The finish* says.
