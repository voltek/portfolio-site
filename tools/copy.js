// Every text in data/ that a branch adds, changes or removes against main, English beside Spanish: the list Alan reads
// in the delivery note before he approves a PR (deliver-change). data/ is the one home of the copy and git is the record
// of what was approved: what is on main passed Alan's yes, so nothing else keeps an approval state.
// Usage: node tools/copy.js            the working tree against main
//        node tools/copy.js <ref>      against another ref (origin/main, a commit)
// A text is any string in data/ except references (repo:, adr:, pr:…), file paths, addresses, dates and ids; an
// { en, es } pair counts as one text. Words a calculation prints ("Present", "yrs") live in lib/calc.js and its tests.
const fs = require("fs"), path = require("path"), vm = require("vm"), { execFileSync } = require("child_process");
const root = path.join(__dirname, "..");

const NOT_TEXT = /^(https?:|mailto:|[a-z]+:[^\s]|assets\/|\d{4}(-\d\d){0,2}$|[a-z0-9-]+$|#)|\.(png|webp|jpe?g|mp4|svg|pdf|kts?|md|ya?ml|json)(:[\d–-]+)?$|^[\w.-]+\/[\w./-]*$/;
const isText = s => /\p{L}/u.test(s) && !NOT_TEXT.test(s);

// path → { en, es }: es undefined = a plain string, Spanish not written yet. An array element with an id is named by it,
// so adding a job does not renumber every text after it.
function texts(o, p = "", out = new Map()) {
  if (typeof o === "string") { if (isText(o)) out.set(p, { en: o }); return out; }
  if (!o || typeof o !== "object") return out;
  if (typeof o.en === "string" && "es" in o) { out.set(p, { en: o.en, es: o.es }); return out; }
  // cv.terms maps an English name to its Spanish: each entry is one pair
  if (p === "cv.terms") { for (const [en, es] of Object.entries(o)) out.set(`${p}.${en}`, { en, es }); return out; }
  const named = Array.isArray(o) && o.every(x => x && typeof x === "object" && typeof x.id === "string");
  for (const [k, v] of Object.entries(o)) texts(v, named ? `${p}[${v.id}]` : `${p}${p ? "." : ""}${k}`, out);
  return out;
}

// what changed, in data order. A text that only moved (an item inserted above it renumbers the list) is left out: it is
// unchanged somewhere on main, and what stood at its place still stands somewhere in the branch.
function diff(before, after) {
  const id = t => JSON.stringify([t.en, t.es]);
  const was = new Set([...before.values()].map(id)), is = new Set([...after.values()].map(id));
  const out = [];
  for (const [k, v] of after) {
    if (!before.has(k)) { if (!was.has(id(v))) out.push({ kind: "added", key: k, after: v }); continue; }
    const b = before.get(k);
    if (id(b) !== id(v) && !(was.has(id(v)) && is.has(id(b)))) out.push({ kind: "changed", key: k, before: b, after: v });
  }
  for (const [k, v] of before) if (!after.has(k) && !is.has(id(v))) out.push({ kind: "removed", key: k, before: v });
  return out;
}

const load = src => { const module = { exports: {} }; vm.runInNewContext(src, { module, exports: module.exports, self: undefined }); return module.exports; };
function snapshot(read, list) {
  const all = new Map();
  texts(load(read("data/portfolio.js")), "", all);
  for (const f of list()) texts(load(read(`data/cases/${f}`)), `cases.${f.replace(/\.js$/, "")}`, all);
  return all;
}
const git = (...a) => execFileSync("git", a, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });

function report(changes) {
  const es = t => t.es === undefined ? "(no Spanish yet)" : t.es === null ? "(Spanish pending)" : t.es;
  const lines = [];
  for (const c of changes) {
    lines.push(`${c.kind.padEnd(8)} ${c.key}`);
    if (c.kind === "changed") {
      if (c.before.en !== c.after.en) lines.push(`  en − ${c.before.en}`, `  en + ${c.after.en}`); else lines.push(`  en   ${c.after.en}`);
      if (c.before.es !== c.after.es) lines.push(`  es − ${es(c.before)}`, `  es + ${es(c.after)}`); else lines.push(`  es   ${es(c.after)}`);
    } else {
      const t = c.after || c.before, sign = c.after ? "+" : "−";
      lines.push(`  en ${sign} ${t.en}`, `  es ${sign} ${es(t)}`);
    }
  }
  const n = k => changes.filter(c => c.kind === k).length;
  lines.push(changes.length ? `${n("changed")} changed, ${n("added")} added, ${n("removed")} removed` : "No text in data/ changed.");
  return lines.join("\n");
}

if (require.main === module) {
  const ref = process.argv.slice(2).find(a => !a.startsWith("--")) || "main";
  try { git("rev-parse", "--verify", `${ref}^{commit}`); } catch { console.error(`copy.js: unknown ref "${ref}"`); process.exit(2); }
  const before = snapshot(f => git("show", `${ref}:${f}`),
    () => git("ls-tree", "--name-only", `${ref}`, "data/cases/").split("\n").filter(f => f.endsWith(".js")).map(f => path.basename(f)));
  const after = snapshot(f => fs.readFileSync(path.join(root, f), "utf8"),
    () => fs.readdirSync(path.join(root, "data", "cases")).filter(f => f.endsWith(".js")));
  console.log(report(diff(before, after)));
}

module.exports = { texts, diff, report, isText };
