// Checks what the data checker cannot: nothing private is tracked or added, and (in a pull request) the title, body and
// branch follow CLAUDE.md → Conventions. Main only ever receives the squashed PR (title + body), so those are what is checked.
// Runs in .github/workflows/checks.yml; locally, `node tools/check-repo.js` checks the tracked paths and this branch's
// commits since origin/main for private values. The pull request comes in through the environment: PR_TITLE, PR_BODY,
// PR_BRANCH, BASE_SHA, HEAD_SHA, and the PUSH_GUARD secret.
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");

const errors = [];
const err = m => errors.push(m);
const { PR_TITLE: title, PR_BODY: body, PR_BRANCH: branch } = process.env;

// The private values (personal email, phone, salary): the pre-push hook's patterns, here too, because that hook runs
// only in a clone that has _private/ (not a scratch worktree, another machine or GitHub's editor). In the pull request
// they come from the PUSH_GUARD secret; locally from _private/push-guard.txt. This log is public: an error names where
// a value is, never the value (show). The branch is already pushed by then: this stops the merge into main, not the push.
const guardFile = path.join(__dirname, "..", "_private", "push-guard.txt");
const guard = process.env.PUSH_GUARD || (fs.existsSync(guardFile) ? fs.readFileSync(guardFile, "utf8") : "");
// grep -E → JavaScript: POSIX classes (inside their brackets) and GNU word edges; any other class is refused, never guessed
const POSIX = { space: "\\s", digit: "\\d", alpha: "a-zA-Z", alnum: "a-zA-Z0-9", upper: "A-Z", lower: "a-z", xdigit: "0-9A-Fa-f",
  blank: " \\t", punct: "!-\\/:-@\\[-`{-~", cntrl: "\\x00-\\x1f\\x7f", graph: "\\x21-\\x7e", print: "\\x20-\\x7e" };
const pats = guard.split(/\r?\n/).filter(l => l.trim() && !/^\s*#/.test(l)).map((l, i) => {
  const bad = [...l.matchAll(/\[:(\w+):\]/g)].map(m => m[1]).filter(k => !POSIX[k]);
  if (bad.length) { err(`private-value pattern ${i + 1} uses [:${bad[0]}:], which this check cannot translate: rewrite it in push-guard.txt and the secret`); return null; }
  try { return new RegExp(l.replace(/\[:(\w+):\]/g, (m, k) => POSIX[k]).replace(/\\[<>]/g, "\\b"), "i"); }
  catch { err(`private-value pattern ${i + 1} does not compile as a JavaScript regex: fix it in push-guard.txt and the secret`); return null; }
}).filter(Boolean);
// a line at a time, as grep reads
const hit = s => s != null && String(s).split(/\r?\n/).some(l => pats.some(p => p.test(l)));
const show = s => hit(s) ? "(not shown: it holds a private value)" : s;

// 1) private, third-party or generated paths never enter this repo (the same list as .gitignore)
const PRIVATE = /^(_private\/|_comps\/|_site\/|\.impeccable\/hook\.cache\.json$|\.claude\/skills\/impeccable\/|\.claude\/agents\/impeccable-|\.claude\/settings\.local\.json$)/;
const tracked = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).split("\0").filter(Boolean);
for (const f of tracked.filter(f => PRIVATE.test(f))) err(`tracked path must stay private: ${show(f)}`);

// 2) the pull request
const TYPES = "feat|fix|refactor|docs|chore|perf|ci";
const SCOPES = "quick|cartoon|case|cv|data|build|tokens|assets|harness|repo|deploy|readme";

if (title != null) {
  if (!new RegExp(`^(${TYPES})\\((${SCOPES})\\): [A-Z]`).test(title)) err(`title "${show(title)}" is not "type(scope): Imperative summary" (types: ${TYPES.replace(/\|/g, " ")}; scopes: ${SCOPES.replace(/\|/g, " ")})`);
  if (title.length > 72) err(`title is ${title.length} characters, the limit is 72`);
  if (/[.]$/.test(title)) err("title ends with a period");
}
if (body != null) {
  // three sections in this order, each with text; at most 6 lines of text under them (headings and bare links do not count)
  const SECTIONS = ["## What changed", "## Why", "## Verification"];
  let fence = false; // a "# comment" inside a code block is not a heading
  const rows = body.split(/\r?\n/).map(l => l.trim()).filter(Boolean).map(l => {
    if (/^(```|~~~)/.test(l)) fence = !fence;
    return { l, head: !fence && /^#{1,6} /.test(l), link: /^https?:\/\/\S+$/.test(l) };
  });
  const heads = rows.filter(r => r.head).map(r => r.l);
  if (heads.join("|") !== SECTIONS.join("|")) err(`body headings are "${heads.map(show).join(", ")}"; they must be exactly: ${SECTIONS.join(", ")}`);
  else for (const h of SECTIONS) {
    const i = rows.findIndex(r => r.head && r.l === h), next = rows.findIndex((r, j) => j > i && r.head);
    if (!rows.slice(i + 1, next < 0 ? rows.length : next).some(r => !r.link)) err(`body section "${h}" has no text`);
  }
  const lines = rows.filter(r => !r.head && !r.link);
  if (lines.length > 6) err(`body has ${lines.length} lines of text, the limit is 6 (headings and links alone do not count)`);
}
if (branch != null && !new RegExp(`^(${TYPES})/[a-z0-9]+(-[a-z0-9]+)*$`).test(branch)) err(`branch "${show(branch)}" is not {type}/{kebab-name}`);

// 3) no private value in what the branch adds: its lines, its file names, its commit messages, the PR itself
let scanned = "";
if (!pats.length) { if (title != null) err("no private-value patterns: set the PUSH_GUARD secret (Settings → Secrets → Actions) from _private/push-guard.txt"); }
else {
  const base = process.env.BASE_SHA || "origin/main", head = process.env.HEAD_SHA || "HEAD";
  const git = (...a) => execFileSync("git", a, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
  const where = new Set();
  // added lines only (removing a value must pass), with their file and line number; a file's header runs from its
  // "diff --git" line to its first "@@", so a hunk line that looks like "--- "/"+++ " is still content
  let file = null, line = 0, header = false;
  for (const l of git("diff", "-U0", "--no-color", "--no-ext-diff", `${base}...${head}`).split("\n")) {
    if (l.startsWith("diff --git ")) { header = true; file = null; if (hit(l)) where.add("a file name the branch adds or renames"); }
    else if (header && /^@@ /.test(l)) { header = false; line = +l.match(/\+(\d+)/)[1]; }
    else if (header) { if (l.startsWith("+++ ")) file = l.slice(4).replace(/^b\//, ""); if (/^(rename|copy) to /.test(l) && hit(l)) where.add("a file name the branch adds or renames"); }
    else if (/^@@ /.test(l)) line = +l.match(/\+(\d+)/)[1];
    else if (l.startsWith("+")) { if (hit(l.slice(1))) where.add(`${show(file)}:${line}`); line++; }
  }
  for (const c of git("log", "--format=%h%x00%B%x01", `${base}..${head}`).split("\x01").map(c => c.trim()).filter(Boolean)) {
    const [sha, msg] = c.split("\0");
    if (hit(msg)) where.add(`the message of commit ${sha}`);
  }
  if (hit(title)) where.add("the pull request title");
  if (hit(body)) where.add("the pull request body");
  if (hit(branch)) where.add("the branch name");
  for (const w of where) err(`a private value (push-guard.txt) in ${w}: remove it from the branch (amend or rebase)`);
  scanned = ` · private values checked against ${base.slice(0, 11)}`;
}

for (const e of errors) console.log(`ERROR ${e}`);
console.log(`${errors.length} errors · ${tracked.length} tracked files${title != null ? " · pull request checked" : ""}${scanned}`);
process.exit(errors.length ? 1 : 0);
