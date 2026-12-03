// tools/copy.js on small made-up data: which strings are texts, and what a branch changed against main.
// Run: node --test "tests/*.test.js"
const test = require("node:test"), assert = require("node:assert/strict");
const { texts, diff, report } = require("../tools/copy.js");

test("isText: words are texts; references, paths, addresses, dates and ids are not", () => {
  const t = texts({
    a: "Search end to end", b: { en: "Room", es: "Room" }, c: "repo:.claude/settings.json", d: "core/data/AuthRepositoryImpl.kt:20–43",
    e: "https://github.com/voltek", f: "2026-07", g: "in-progress", h: "assets/alan.png", i: "adr:0033-drift.md", j: "Kotlin"
  });
  assert.deepEqual([...t.keys()], ["a", "b", "j"]);
  assert.deepEqual(t.get("b"), { en: "Room", es: "Room" });
  assert.equal(t.get("a").es, undefined);
});

test("texts: an element with an id is named by it; cv.terms pairs each name with its Spanish", () => {
  const t = texts({ work: [{ id: "gs", what: "An app" }], cv: { terms: { "Unit testing": "Pruebas unitarias" } } });
  assert.deepEqual([...t.keys()], ["work[gs].what", "cv.terms.Unit testing"]);
  assert.deepEqual(t.get("cv.terms.Unit testing"), { en: "Unit testing", es: "Pruebas unitarias" });
});

test("diff: changed, added and removed texts; a text that only moved is left out", () => {
  const before = texts({ a: { en: "One", es: "Uno" }, list: ["First thing here", "Second thing here"], gone: "Old line" });
  const after = texts({ a: { en: "One", es: "Una" }, list: ["New thing first", "First thing here", "Second thing here"] });
  const d = diff(before, after);
  // the inserted line shows where it landed; the two it pushed down are not listed
  assert.deepEqual(d.map(c => `${c.kind} ${c.key}`), ["changed a", "changed list.0", "removed gone"]);
  assert.equal(d[1].after.en, "New thing first");
  const r = report(d);
  assert.match(r, /es − Uno\n {2}es \+ Una/);
  assert.match(r, /removed  gone/);
  assert.equal(report([]), "No text in data/ changed.");
});
