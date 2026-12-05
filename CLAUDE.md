# CLAUDE.md

## What this is

Portfolio of Alan Hernández (Senior Android Developer) for technical recruiters (scan) and hiring managers (audit), at
`alanhernandez.dev`. Plain HTML/CSS/JS, no framework; the site ships no npm code. `tools/build.js` fills `src/` from
`data/portfolio.js` into `_site/`; dated numbers come from `lib/calc.js`, never hard-coded.

- **Quick** (`index.html` from `src/quick.html`): the quick read and main door. **Cartoon** (`cartoon.html`): the expressive one.
- Case studies: `data/cases/<case>.js` → `<case>.html` through `src/case.html`. The CV is two PDFs (EN, ES) that the
  build prints from `src/cv.html` with `tools/cv.js` (`--check` reads them back; `--phone --full-name` makes the ones Alan sends).

```sh
node tools/build.js        # runs tools/check-data.js, check-copies.js and check-colors.js first, then src/ + data → _site/
node --test "tests/*.test.js"   # after the build
node tools/serve.js        # http://localhost:8080/  (--port=N)
node tools/browsers.js     # Firefox + WebKit pass (Playwright, local only): before delivering interaction, theme or motion
```

Recipes for data changes: `DATA.md`. Visual rules: `DESIGN.md`. Product truth: `PRODUCT.md`.
Keep shell output short: pipe build, detector, Lighthouse and git output through `tail`/`grep` and report a summary.

## When Alan asks for a change

He asks in his own words, never by field. Route it, get what the recipe's **Ask Alan** line lists, then edit `data/`:

- A job or project started, a project finished, a skill, screenshots, a video, a learning-path block: `DATA.md` →
  its recipe.
- A project's repo moved, or a re-pin: `sync-project <id>`. A new case study: `new-case-study <id>`.
- A look or layout change: `impeccable`, seen with `screenshots`.

## `_private/` (private repo `voltek/portfolio-notes`, gitignored here)

- `handoff/HANDOFF.md`: hot state, injected at session start; rewritten once, at the close (`close-session`). Where it
  and this file disagree, the handoff is newer.
- `handoff/DECISIONS.md` · `FACTS.md`: **grep the heading, read that range; never read them whole.**
  `phases/phase-N.md`: plans read when that phase starts. `sources/`: the case inventory, claims ledgers and what Alan pastes. `archive/`: grep only.
- Hashes older than 10-31 resolve with `git -C _private show <hash>`.

## Hard rules

- **Never fabricate proof**: no metrics, testimonials, benchmarks, inflated leadership or AI work not done. Every claim
  must be defensible in an interview. Source precedence: public repo > `_private/handoff/FACTS.md`.
- `data/` is the one home of every text. A text enters `main` only with Alan's yes on the
  delivery note, which shows it EN beside ES (`tools/copy.js`) with the source of each claim; git is the record.
- Every English text written or changed (site, cases, CV) brings its Spanish in the same change: every page and the
  CV ship in both (Spanish under `/es/`).
- **Below 360 px only sideways scroll, cut-off text and errors are defects** (`DESIGN.md` → Layout): never plan, comp or fix a look
  there, even when a plan item or a capture shows one; name it out of scope to Alan instead.
- ModernNotes is "100% hand-written": Claude never writes code in that repo, only guides and audits.
- Nothing private enters this public repo: phone, salary, personal email, interview notes stay in `_private/`.
- Everything committed to either repo is in English (the CV also ships in Spanish); a source Alan pastes is saved as
  he wrote it.

## Cost: the live site must cost as little as possible

The domain is the only planned cost: static files on GitHub Pages, automation only within free tiers, small downloads.
No backend, database, serverless, paid APIs or services. If something would add a cost, say so and the cheaper
alternative before building it.

## Working with Alan

- Recommend first; when it hinges on something uncertain, say what (no confidence labels). If you disagree with a
  request, or it goes against best practice, say why and wait; never apply your own alternative unasked.
- When he asks whether something is worth it, how it would work or which is better, answer with pros, cons and a
  recommendation and wait for his choice before building or merging it, even if the same message approves the rest.
- Test his framing against evidence (references, `FACTS.md`) and say where it holds or not; he wants grounds, not assent.
- A scope he names (one theme, one surface) stays exactly there; ask before extending. Exception: Quick and Cartoon move
  together (`.claude/rules/design.md`).
- After a second failed fix on the same piece, stop: write what was tried and the root cause, then propose options.
- He is an Android developer, not a web one: explain web/SEO terms in one plain line with how much they matter; when he
  asks for a concept, give the complete explanation in the final reply.
- The goal is a site that looks good and ships soon, without convention ceremony. Small sessions: several small blocks
  may share one, each delivered on its own; a large block is its own session. When one runs long, settle and record
  the open decisions and close before building.

## Conventions

- Commit and PR title: `type(scope): Imperative summary`, ≤ 72 chars. Types: `feat fix refactor docs chore perf ci`.
  Scopes: `quick cartoon case cv data build tokens assets harness repo deploy readme`. Commit body ≤ 6 lines, only the
  why. PR body: `## What changed`, `## Why`, `## Verification`, ≤ 6 lines of text under them (`checks` enforces it).
- Public repo: branches `{type}/{kebab-name}` (GitHub only lets PRs into `main`). Claude commits and pushes its branch
  without asking; a finished block ships through `deliver-change`: `/code-review` before the PR; **Alan's yes**
  opens the PR and a second yes, once the checks pass, merges it and goes on or closes the session.
- Private repo: one commit per session on `main`, `Session <id>: <summary>`; that is the log.
- Retired files are deleted (`git rm`), not archived; the commit names the hash to recover them from.
