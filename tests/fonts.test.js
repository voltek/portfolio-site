// Cartoon's trimmed faces (tools/fonts.js) hold only the glyphs their words use: every character the built pages set in
// them, in both languages, must be in KEEP, or the browser falls back to another font for it.
// Run after the build: node --test "tests/*.test.js"
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("fs"), path = require("path");
const { KEEP } = require("../tools/fonts.js");

const keep = family => Object.values(KEEP).find(k => k.family === family).chars;
// where each face shows: Pacifico through --script (.star i, .inter small); both as the props' SVG text
const svg = (family, html) => [...html.matchAll(new RegExp(`font-family="${family}"[^>]*>([^<]*)<`, "g"))];
const shown = {
  Pacifico: html => [...html.matchAll(/class="star"[^>]*>[\s\S]*?<i>([^<]*)<\/i>/g), ...html.matchAll(/class="inter[^"]*"[\s\S]*?<small>([^<]*)<\/small>/g), ...svg("Pacifico", html)],
  "Gochi Hand": html => svg("Gochi Hand", html),
};

for (const page of ["cartoon.html", "es/cartoon.html"]) {
  const html = fs.readFileSync(path.join(__dirname, "../_site", page), "utf8");
  for (const [family, find] of Object.entries(shown)) {
    test(`${page}: ${family} has every character it shows`, () => {
      const texts = find(html).map(m => m[1]);
      assert.ok(texts.length, `no ${family} text found: update the pattern in this test`);
      const missing = [...new Set(texts.join(""))].filter(c => !keep(family).includes(c));
      assert.deepEqual(missing, [], `add them to KEEP in tools/fonts.js and run it`);
    });
  }
}
