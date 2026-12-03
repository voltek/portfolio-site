// No English text of data/ shows on a Spanish page: every text whose Spanish differs (tools/copy.js's pairs, the proof
// rows' es, cv.terms) is looked for, as a whole phrase, in what each built es/ page shows and says (text, alt, aria-label,
// title, share tags). A text that only sits inside a name written alike in both languages ("Architecture" inside
// "Clean Architecture") is not a miss. Run after the build: node --test "tests/*.test.js"
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, ".."), dir = path.join(root, "_site", "es");
const { texts } = require(path.join(root, "tools", "copy.js"));

// a feature's name the Spanish case prose cites as is, while its own roadmap step is translated
const CITED = new Set(["Game Detail"]);

const data = require(path.join(root, "data", "portfolio.js"));
const cases = fs.readdirSync(path.join(root, "data", "cases")).filter(f => f.endsWith(".js")).map(f => require(path.join(root, "data", "cases", f)));
const all = [data, ...cases].flatMap(o => texts(o));
const english = all.filter(([, t]) => typeof t.es === "string" && t.es !== t.en).map(([p, t]) => [p, t.en]);
for (const w of data.work) for (const r of w.proof || []) for (const k of ["label", "note"])
  if (r.es && r.es[k] !== r[k]) english.push([`work[${w.id}].proof.${k}`, r[k]]);
// what is written alike in both languages (names, and texts the same in both), longest first; a plain string with a
// Spanish elsewhere (a proof row, a name in cv.terms) is not
const translated = new Set(english.map(([, en]) => en));
const alike = [...new Set(all.filter(([, t]) => t.es === undefined || t.es === t.en).map(([, t]) => t.en))]
  .filter(s => s.length >= 4 && !translated.has(s)).sort((a, b) => b.length - a.length);

const unescape = s => s.replace(/&nbsp;| /g, " ").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const shown = html => unescape(html
  .replace(/<style\b[\s\S]*?<\/style>/g, "").replace(/<script\b(?![^>]*ld\+json)[\s\S]*?<\/script>/g, "").replace(/<!--[\s\S]*?-->/g, "")
  .replace(/<wbr>/g, "")
  .replace(/<[^>]+>/g, tag => " " + (tag.match(/\b(?:alt|aria-label|title|content|data-[\w-]+)="[^"]*"/g) || []).map(a => a.replace(/^[^"]*"|"$/g, "")).join(" ") + " "))
  .replace(/\s+/g, " ");
// the longest piece of a text without its {templates} and **…** or `…` marks: the part a page shows as written
const piece = s => s.replace(/\*\*|`/g, "").split(/\{[^}]+\}/).map(x => x.trim().replace(/\s+/g, " ")).sort((a, b) => b.length - a.length)[0];
const re = s => new RegExp(`(?<![\\p{L}\\p{N}])${s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}])`, "u");

const pages = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith(".html")) : [];
test("the Spanish pages are built", () => assert.ok(pages.length, "no pages in _site/es/: run node tools/build.js first"));
for (const page of pages) test(`es/${page} shows no English text of data/`, () => {
  let text = shown(fs.readFileSync(path.join(dir, page), "utf8"));
  for (const s of alike) text = text.split(s).join(" · ");
  const misses = english.map(([p, en]) => [p, piece(en)]).filter(([, s]) => s.length >= 8 && !CITED.has(s) && re(s).test(text));
  assert.deepEqual(misses.map(([p, s]) => `${p}: "${s.slice(0, 70)}"`), []);
});
