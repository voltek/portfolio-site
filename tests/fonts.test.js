// Cartoon's trimmed faces (tools/fonts.js) hold only the glyphs their words use: every character the built pages set in
// them, in both languages, must be in KEEP, and each file must be the one KEEP makes (data/fonts.lock.json), or the
// browser falls back to another font for a missing glyph.
// Run after the build: node --test "tests/*.test.js"
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("fs"), path = require("path");
const { KEEP, LOCK, hash } = require("../tools/fonts.js");

const root = path.join(__dirname, "..");
const keep = family => Object.values(KEEP).find(k => k.family === family).chars;
const text = s => s.replace(/<[^>]*>/g, "");
// where each face shows: Pacifico through --script (SCRIPT below), both as the props' SVG text
const SCRIPT = [".star i", ".inter small"];
const svg = (family, html) => [...html.matchAll(new RegExp(`font-family="${family}"[^>]*>([^<]*)<`, "g"))].map(m => m[1]);
const shown = {
  Pacifico: html => [...[...html.matchAll(/class="star"[^>]*>[\s\S]*?<i>([\s\S]*?)<\/i>/g),
    ...html.matchAll(/class="inter[^"]*"[^>]*>[\s\S]*?<small>([\s\S]*?)<\/small>/g)].map(m => text(m[1])), ...svg("Pacifico", html)],
  "Notepad Hand": html => svg("Notepad Hand", html),
};

test("each trimmed font is the one KEEP makes: run node tools/fonts.js after changing KEEP", () => {
  const lock = JSON.parse(fs.readFileSync(LOCK, "utf8"));
  for (const [file, { chars }] of Object.entries(KEEP)) {
    assert.equal(lock[file]?.chars, chars, `${file}: KEEP changed since the font was made`);
    assert.equal(hash(path.join(root, "assets/fonts", file)), lock[file].sha256, `${file} is not the file tools/fonts.js made`);
  }
});

test("--script is used only where this test looks for it", () => {
  const css = fs.readFileSync(path.join(root, "src/cartoon.html"), "utf8");
  const used = [...css.matchAll(/([^{}]+)\{[^}]*font-family:var\(--script\)/g)].map(m => m[1].trim());
  assert.deepEqual(used, SCRIPT, "a new use of --script: add its text to `shown` here and its characters to KEEP");
});

for (const page of ["cartoon.html", "es/cartoon.html"]) {
  const html = fs.readFileSync(path.join(root, "_site", page), "utf8");
  for (const [family, find] of Object.entries(shown)) {
    test(`${page}: ${family} has every character it shows`, () => {
      const texts = find(html);
      assert.ok(texts.length, `no ${family} text found: update the pattern in this test`);
      const missing = [...new Set(texts.join(""))].filter(c => !keep(family).includes(c));
      assert.deepEqual(missing, [], `add them to KEEP in tools/fonts.js and run it`);
    });
  }
}
