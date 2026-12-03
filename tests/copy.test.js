// tools/copy.js on small made-up data: which strings are texts, and what a branch changed against main.
// Run: node --test "tests/*.test.js"
const test = require("node:test"), assert = require("node:assert/strict");
const { texts, diff, report } = require("../tools/copy.js");
const keys = o => texts(o).map(([k]) => k);
const kinds = (a, b) => diff(texts(a), texts(b)).map(c => `${c.kind} ${c.key}`);

test("texts: words are texts, short or lowercase ones too; code, references, addresses and dates are not", () => {
  assert.deepEqual(keys({
    since: "since", steps: ["CLAUDE.md", "done"], tag: "CI/CD", b: { en: "Room", es: "Room" }, files: ["repo:.claude/settings.json"],
    file: "core/data/AuthRepositoryImpl.kt", url: "https://github.com/voltek", start: "2026-07", status: "in-progress",
    id: "gs", src: "assets/alan.png", ref: "adr:0033-drift.md", page: "gamestack.html", commit: "4eba15e", level: "Core"
  }), ["since", "steps.0", "tag", "b", "level"]);
});

test("texts: an element with an id is named by it; cv.terms pairs each name with its Spanish", () => {
  const t = texts({ work: [{ id: "gs", what: "An app" }], cv: { terms: { "Unit testing": "Pruebas unitarias" } } });
  assert.deepEqual(t.map(([k]) => k), ["work[gs].what", "cv.terms.Unit testing"]);
  assert.deepEqual(t[1][1], { en: "Unit testing", es: "Pruebas unitarias" });
});

test("diff: an item inserted into a list is one added text, not a chain of renamed ones", () => {
  assert.deepEqual(kinds({ skills: [{ name: "Kotlin" }, { name: "Coroutines" }] }, { skills: [{ name: "Kotlin" }, { name: "Turbine" }, { name: "Coroutines" }] }),
    ["added skills.1.name"]);
});

test("diff: a text removed from a list shows even when the same words stay elsewhere", () => {
  assert.deepEqual(kinds({ stack: ["Compose", "Room", "MVVM"], skills: ["Room"] }, { stack: ["Compose", "MVVM"], skills: ["Room"] }),
    ["removed stack.1"]);
});

test("diff: a change of English or Spanish in place, Spanish pending versus none yet, a removed key", () => {
  const before = { a: { en: "One", es: "Uno" }, b: { en: "Two", es: null }, gone: "Old line" };
  const after = { a: { en: "One", es: "Una" }, b: "Two" };
  const d = diff(texts(before), texts(after));
  assert.deepEqual(d.map(c => `${c.kind} ${c.key}`), ["changed a", "changed b", "removed gone"]);
  const r = report(d);
  assert.match(r, /es − Uno\n {2}es \+ Una/);
  assert.match(r, /es − \(Spanish pending\)\n {2}es \+ \(no Spanish yet\)/);
  assert.equal(report([]), "No text in data/ changed.");
});

test("texts: a proof row gives label and note each as a pair with its es, which is not walked on its own", () => {
  const row = (es) => ({ work: [{ id: "gs", proof: [{ label: "Checks", note: "on every PR", es: { label: "Checks", note: es }, on: ["quick"], check: true }] }] });
  const t = texts(row("en cada PR"));
  assert.deepEqual(t, [["work[gs].proof.0.label", { en: "Checks", es: "Checks" }], ["work[gs].proof.0.note", { en: "on every PR", es: "en cada PR" }]]);
  const d = diff(t, texts(row("en cada pull request")));
  assert.deepEqual(d.map(c => `${c.kind} ${c.key}`), ["changed work[gs].proof.0.note"]);
  assert.match(report(d), /en {3}on every PR\n {2}es − en cada PR\n {2}es \+ en cada pull request/);
});

test("texts: only a proof row pairs its es; any other es object, or an extra Spanish in a row, is still walked", () => {
  assert.deepEqual(keys({ block: { en: { title: "Hi" }, es: { title: "Hola" } } }), ["block.en.title", "block.es.title"]);
  const t = texts({ work: [{ id: "gs", proof: [{ label: "Checks", note: "on PRs", es: { label: "Checks", note: null, aria: "Comprobado" } }] }] });
  assert.deepEqual(t.map(([k, v]) => `${k}=${v.es}`), ["work[gs].proof.0.label=Checks", "work[gs].proof.0.note=undefined", "work[gs].proof.0.es.aria=undefined"]);
});
