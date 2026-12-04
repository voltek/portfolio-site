---
name: Alan Hernández — Portfolio
description: Rules shared by Quick, Cartoon and every page of Quick's world. Each world's palette, faces and material live in its surface brief; the tokens live in tokens.css.
---

<!-- The bento / glass / Aurum-Aqua system is an anti-reference (its old DESIGN.md: private commit df28821). -->

# Design System: Alan Hernández — Portfolio

## Overview

Two pages, two worlds, one data file. The **Quick** (`index.html`, the main door; world `read`) is sober and plain: easy to scan and to find things in. The CV, the case studies and the 404 page share its world. **Cartoon** (`cartoon.html`; world `cartoon`) is the expressive version: a Saturday-morning cartoon program. Each has a light and a dark theme; the Spanish copies under `/es/` use the same CSS. The worlds share only the data, the status colors, purple for own builds and the role logic below; neither borrows the other's colors, fonts or outlines.

## Colors

Each world brings its own palette (see its surface brief); `tokens.css` is the list of values.

**The Token-Layer Rule.** Every role color, shadow and timing of the interface comes from `tokens.css`: the shared block on `:root`, each world on `:root[data-world="read"]` or `:root[data-world="cartoon"]`, each dark theme on `[data-theme="dark"]` over its world. Pages and partials name roles (`var(--…)`), never literal colors. The roles every world defines are named in its header comment. Colors painted into an illustration (Cartoon's TV set, film strip, episode backdrops, inline SVG attributes, SVG built in JS as data URIs) stay local to that prop, as tokens on its selector where it has several; `#000` in a mask is alpha, not color. `tools/check-colors.js` stops the build on a literal color in a declaration of `src/`. The case diagrams read the `--dg-*` roles; their bands and lanes fall back to `--cell` where a theme sets no `--dg-band`.

Shared across both worlds:

- **Purple = own builds** (`--own`: GameStack, ModernNotes); client work has its own blue in each world (`--client`, and `--client-mark` where it is a small mark that carries meaning), never grey.
- Status colors (`--wip` in progress, `--done` completed) appear only on status.

### Named Rules
**The One-Clickable-Color Rule.** Whatever the palette, exactly one color role means "you can click this": `--go`. In Quick's world a link's underline on paper is the deeper `--go-line`, so it holds 3:1. An accent used for emphasis or evidence is never clickable, and the clickable color is never decoration: text selection has its own role (`--select` in Quick's world, `--sel` in Cartoon's), never `--go`.

**The Status-Means-Status Rule.** In-progress and completed colors appear only on status (project state, availability). They never double as brand or decoration.

## Typography

Faces belong to each world (see its surface brief); they are served from the site and named by role in `tokens.css`. Half years are written "5.5", never "½".

### Named Rules
**The No-Gradient-Text Rule.** Text never carries a gradient fill (`background-clip: text`). Emphasis comes from weight, size, or a solid highlight, at most once per section.

## Layout

Designed and polished from 360 px phones to wide desktop (content width `min(1240px, 100% - 32px)`: 16 px side gutters on phones). Below 360 px the only rule is no horizontal scroll and no text cut off (WCAG 1.4.10 Reflow, checked at 320 px); a look that crowds there stays. The first viewport is about Alan, never one project. Both pages have a sticky top bar with the current section marked, and each links to the other version from it.
The jump to a section is set in one place only: `scroll-padding-top` on `html` = the bar's height + about 16 px (smaller
on phones). Never add a `scroll-margin-top` on the sections as well: the two add up and the previous section shows.

## Components

**One copy of a shared piece.** A piece two pages share lives once in `src/partials/` and is included with `{{>name}}`; a page never copies or restyles it (`tools/check-copies.js` fails on a copy).

**Skills by level.** Three levels in words (Core, Strong, Familiar) plus two rows of their own, "AI-assisted development" after Strong (its line says the level, its chips wear Strong's color) and "Apps with XML Views" last; a row with no skills is not drawn. The level reads from the row, the color (`--lv1`–`--lv3`) and the chip size: one hue in three solid steps, **never a dashed or dotted outline** (it reads as "I don't have it"), and **no color legend** (the row names are the legend). Never bars, stars, percentages or scores. Only Core's chips carry years ("Kotlin 7+ yrs", rounded down). Where each skill was used sits behind a collapsible detail: a place matrix (one column per place, oldest to newest: client jobs, a gap, own builds), a filled dot where it was used and a hollow one for "some of the time"; no years axis, no bars. Exact dates belong to the CV.

**The Employer Block (Quick).** An employer with several places (clients, or its own work) is one block: its name larger than theirs, the tenure in
bold ink, and one `--client-mark` line in the dates column with a dot at the employer and at each place, ending at the
last one. Names share one column; under a place goes what it is (`note`), never the employer again. No panel behind it.

**The Bar Menu Rule (Quick's world: Quick, the case studies and any new page that inherits it; Alan).** A new page uses
this bar exactly, never a redesign. Sections inline while they fit; when they don't (measured by the
script, not a fixed width), they go behind a menu button. The open menu is a panel on the field color; each item fills
the **whole width** of the panel (its hover and current background is the full row, never just the word); the current
item has the darker field background (`--field-2`) **plus a 3 px bar in the field's text color (`--on-field`) on its
left edge**. Opening it moves focus to the first item without scrolling the page; it closes with any link in the bar, Esc, a tap
outside, focus leaving the bar, or scrolling more than 24 px. The bar always stays at the top, on phones too. The marked section is
the last one whose top passed under the bar (at the end of the page, the last one in view); a section chosen in the bar
stays marked until the visitor scrolls by hand. A page's own always-visible action (Quick: "Cartoon"; a case
study: "Contact") stays outside the menu. The name is the home link and looks the same everywhere; on a case study it returns to the exact place on the
landing when the visitor came from there, else to the landing's top. Its pieces are
partials: `bar-read.css` and `bar-read.js`; `current-section.js`, `theme-toggle.js` and `bar-menu.js` serve Cartoon's
own bar too.

**The Contact Rule (Quick's world: Quick, the case studies, and any new page that ends with contact; Alan).** "Let's
talk" is one piece, never rebuilt: `src/partials/contact-read.html`, `contact-read.css` (which also carries the world's
buttons) and `copy-email.js`. Its words come from `profile` in
`data/portfolio.js`, so a change there reaches every page. A page adds only the gap above it (Quick: 88 px) and gives
its renderer `githubIcon`. Cartoon ends with its own "finale" in its own world, reading the same `profile` data.

**Text links (Quick's world).** Every text link is underlined from the start in `--go-line` (2 px; 3 px for a
large title link) and the underline thickens on hover; it never appears only on hover. Bar items (a 2 px border under the
current one) and the diagram's pieces (the box says it is clickable) are the exceptions.

## Elevation & Depth

Material and depth belong to each world; their shadows are tokens too. Colored glow is not a default hover effect; a world that literally emits light may use it as its own material.

**The One-Clock Rule.** Every transition reads its time from the shared timing tokens (`--t-quick`, `--t`, `--t-slow`, `--t-swap`), which `tokens.css` sets to 0 under `prefers-reduced-motion`.

## Do's and Don'ts

### Do:
- **Do** use one hover for every button (they rise and the shadow grows, no tilt); secondary links only change color.
- **Do** react to hover and press only on things that are clickable. Text cells, tags and labels stay still.
- **Do** tilt objects (props, badges, stickers) if the world tilts anything; lists, panels and text blocks stay straight.
- **Do** give every image (avatar, screenshots) a designed empty state, so paths can be declared before the files exist.
- **Do** switch every animation off under `prefers-reduced-motion`. An animation missing from that block is unfinished.
- **Do** hold WCAG 2.2 AA: contrast for text and UI components in every state, including hover and focus; touch targets
  of 24 px or their spacing (not 44 px); a link's accessible name contains its visible text.
- **Do** compute anything time-based from the dates (axis end, spans, "now"); never hard-code the current year.

### Don't:
- **Don't** write a literal color, shadow or duration in a page or partial for an interface role; add or reuse a token.
- **Don't** inherit the retired bento grid, glass panes, aurora field or Aurum/Aqua gradients.
- **Don't** use gradient text, or ornament that carries no meaning in the chosen world.
- **Don't** add hover effects to non-interactive elements.
