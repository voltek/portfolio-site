// Every text in data/ that a branch adds, changes or removes, English beside Spanish: the list Alan reads in the
// delivery note before he approves a PR (deliver-change). data/ is the one home of the copy and git is the record of
// what was approved: what is on main passed Alan's yes, so nothing else keeps an approval state.
// Usage: node tools/copy.js            the working tree against where the branch left origin/main (fetched first)
//        node tools/copy.js <ref>      against where it left another ref (main, a commit)
// A text is any string in data/ except what a key marks as code (ids, places, files, dates) and values that are
// addresses, references (repo:, adr:…), dates or commit hashes; an { en, es } pair counts as one text. Words a
// calculation prints ("Present", "yrs") live in lib/calc.js and its tests.
const fs = require("fs"), path = require("path"), vm = require("vm"), { execFileSync } = require("child_process");
const root = path.join(__dirname, "..");

// keys whose strings are never shown as written; ENUM keys hold a code in a lowercase word, a text otherwise
const CODE = new Set("id type prop employer on at layer trunk into piece from to src poster file files roots start end date timeZone email".split(" "));
const ENUM = new Set("status steps level kind photo".split(" "));
const NOT_TEXT = /^(https?:|mailto:|[a-z]+:\S|assets\/)|^\d{4}(-\d\d){0,2}$|^[\w-]+\.html$|^[0-9a-f]{7}$/;
const isText = (s, key) => /\p{L}/u.test(s) && !NOT_TEXT.test(s) && !CODE.has(key) && !(ENUM.has(key) && /^[a-z]+(-[a-z]+)*$/.test(s));

// [path, { en, es }] in data order; es undefined = a plain string, Spanish not written yet. An array element with an id
// is named by it; in a list without ids, elements are numbered and matched by diff() as a sequence.
function texts(o, p = "", key = "", out = []) {
  if (typeof o === "string") { if (isText(o, key)) out.push([p, { en: o }]); return out; }
  if (!o || typeof o !== "object") return out;
  if (typeof o.en === "string" && "es" in o) { if (!CODE.has(key)) out.push([p, { en: o.en, es: o.es }]); return out; }
  // cv.terms maps an English name to its Spanish: each entry is one pair
  if (p === "cv.terms") { for (const [en, es] of Object.entries(o)) out.push([`${p}.${en}`, { en, es }]); return out; }
  // a proof row keeps label and note plain with their Spanish beside them in es: { label, note }: each is one pair (a
  // Spanish that is not a string counts as none yet); any other string in its es is walked as usual
  const side = /^work\[[\w-]+\]\.proof\.\d+$/.test(p) && o.es && typeof o.es === "object" ? o.es : null;
  const paired = k => side && (k === "label" || k === "note") && typeof o[k] === "string" && isText(o[k], k);
  const named = Array.isArray(o) && o.every(x => x && typeof x === "object" && typeof x.id === "string");
  for (const [k, v] of Object.entries(o)) {
    if (paired(k)) { out.push([`${p}.${k}`, { en: v, es: typeof side[k] === "string" ? side[k] : undefined }]); continue; }
    if (side && k === "es") { for (const [sk, sv] of Object.entries(v)) if (!paired(sk)) texts(sv, `${p}.es.${sk}`, sk, out); continue; }
    texts(v, named ? `${p}[${v.id}]` : `${p}${p ? "." : ""}${k}`, Array.isArray(o) ? key : k, out);
  }
  return out;
}

// what changed. Both lists are aligned as sequences (longest common subsequence) on the path with its list numbers
// blanked plus the text, so an item inserted into or removed from a list is one added or removed text, never a chain of
// renamed ones; an unmatched text removed and one added at the same path are one change.
function diff(before, after) {
  const pattern = p => p.replace(/\.\d+(?=\.|$)/g, ".#");
  const id = ([p, t]) => JSON.stringify([pattern(p), t.en, t.es === undefined ? "\u0000" : t.es]);
  const a = before.map(id), b = after.map(id), n = a.length, m = b.length;
  const L = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const removed = [], added = [];
  let i = 0, j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && a[i] === b[j]) { i++; j++; }
    else if (j < m && (i === n || L[i][j + 1] >= L[i + 1][j])) added.push(after[j++]);
    else removed.push(before[i++]);
  }
  const out = [], gone = new Map(removed.map(r => [r[0], r[1]]));
  for (const [k, v] of added) {
    if (gone.has(k)) { out.push({ kind: "changed", key: k, before: gone.get(k), after: v }); gone.delete(k); }
    else out.push({ kind: "added", key: k, after: v });
  }
  for (const [k, v] of gone) out.push({ kind: "removed", key: k, before: v });
  return out;
}

const load = src => { const module = { exports: {} }; vm.runInNewContext(src, { module, exports: module.exports, self: undefined }); return module.exports; };
function snapshot(read, list) {
  const all = texts(load(read("data/portfolio.js")));
  for (const f of list()) texts(load(read(`data/cases/${f}`)), `cases.${f.replace(/\.js$/, "")}`, "", all);
  return all;
}
const git = (...a) => execFileSync("git", a, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });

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
  const fail = m => { console.error(`copy.js: ${m}`); process.exit(2); };
  let ref = process.argv.slice(2).find(a => !a.startsWith("--"));
  if (!ref) { ref = "origin/main"; try { git("fetch", "-q", "origin", "main"); } catch { console.error("copy.js: could not fetch origin/main; using the last one fetched"); } }
  let base;
  try { base = git("merge-base", ref, "HEAD").trim(); } catch { fail(`no common commit with "${ref}"`); }
  let before;
  try {
    before = snapshot(f => git("show", `${base}:${f}`),
      () => git("ls-tree", "--name-only", base, "data/cases/").split("\n").filter(f => f.endsWith(".js")).map(f => path.basename(f)));
  } catch (e) { fail(`could not read data/ at ${base.slice(0, 7)}: ${(e.stderr || e.message).trim().split("\n")[0]}`); }
  const after = snapshot(f => fs.readFileSync(path.join(root, f), "utf8"),
    () => fs.readdirSync(path.join(root, "data", "cases")).filter(f => f.endsWith(".js")));
  console.log(`Texts in data/ against ${ref} at ${base.slice(0, 7)}:`);
  console.log(report(diff(before, after)));
}

module.exports = { texts, diff, report, isText };
