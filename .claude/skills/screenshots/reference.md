# Screenshots: reference

## Claude in Chrome

The extension (`mcp__claude-in-chrome__*`) is for looking at a page in the real Chrome: interaction, motion, sticky
headers at desktop width. `resize_window` does not give a phone viewport (390 asked, the page saw 1006 px). It only
connects while Chrome is open and logged in to claude.ai. If `tabs_context_mcp` says it is not connected: open Chrome,
then `/mcp` (reconnect) and `/chrome`.

## Lighthouse

Run it headless with Kaspersky's requests blocked. Its injected script stays local (the live site never has it), so
leave its failures out of the scores you judge by and say so; ask Alan to turn the injection off (several manual steps
for him) only when a result cannot be separated from it. Start
`node tools/serve.js --port=8181` in the background, set `CHROME_PATH` to Edge's `msedge.exe`, then

```
npx -y lighthouse@13.4.1 http://localhost:8181/<page>.html [--preset=desktop] \
  --blocked-url-patterns="*kaspersky-labs.com*" --chrome-flags="--headless=new" --output=json --output-path=<scratch>.json
```

One run at a time, no `#` in the URL. Report the four scores, page weight, LCP, TBT and CLS from the JSON (extract them
with `node -e`, never print the JSON). Known: Best practices is 81 everywhere locally, from `is-on-https` alone
(Kaspersky's script, so not the site's).

## Where a group wraps: `rows.js`

`node .claude/skills/screenshots/rows.js _site/index.html --group=".contact .ctas" --items=".mail,.cv,.profiles > *"`
prints only the widths where the rows change, e.g. `525: hello@alanhe / Download+LinkedIn+GitHub`. Run it before
and after a layout fix to find every width that breaks, then capture those widths. An item named by its children's
words run together (`LinkedInGitH`) is a group measured as one box; `--items` splits it.

## Known limits of `shots.js`

- Phone widths are Chromium's emulation, not iOS Safari or a real touch screen. Images are taken from the top of the
  page with reduced motion: sticky bars, scroll states and animations are looked at in Chrome.
- For `--full` and `--el` the whole page is scrolled once before the capture, so what appears on scroll is already
  there; a first-screen capture is taken without scrolling. A capture that leaves the screen (every `--full` piece,
  an `--el` larger than the screen) enlarges the view while it is taken, so a part that watches the scroll (Cartoon's
  bar) may show its scrolled state there.
- In a long run (many pages, `--full`) a large piece (Cartoon's TV at 1440) is sometimes painted tiled or cut off;
  capture that page alone again before blaming a change. Images are named after the page's folder (`_site-index`,
  `es-index`), so a copy of `_site/` elsewhere gives other names. Live text (the pill's clock) differs between runs.
- The stretch check sees `<img>` only: a CSS background or mask image is not measured.
- A class name reused across sections, or a top-level `const top` (clashes with `window.top`), breaks a page silently.

## Comparison images for comps

Every comp or visual option goes to Alan twice, images and live.

1. **Images:** desktop and phone captures combined side by side in one PNG per option (a small page of `<img>`
   captured with `--full` at its width), sent with `SendUserFile`.
2. **Live:** a comparison page in `_comps/<topic>/` that frames the real pages side by side in scaled iframes, with
   desktop/phone and light/dark switches and an "open alone" link per option. Pages there use relative paths with
   copies of `tokens.css`, the fonts and the images, so the same folder works locally and as a private artifact
   (published with the files at the same relative paths). Give Alan the artifact link and the local `file:///C:/…` path.
3. **A capture to WebP:** `ffmpeg -i shot.png -c:v libwebp -quality 80 shot.webp`.
