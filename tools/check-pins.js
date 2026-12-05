// Has a project's repo moved past what the site cites? For each project with a pin, takes the files and folders the
// built pages link at that commit and looks at the repo's HEAD: a cited path that is gone (moved or deleted) is always
// reported; one that changed only for a finished project, since one in progress changes until its next milestone. It
// never fails the deploy: pinned links keep working, the site just shows an older version. The answer to a report is
// the sync-project skill. Free: public API, GITHUB_TOKEN in the Action.
// Usage: node tools/check-pins.js                      after node tools/build.js: prints what is out of sync
//        node tools/check-pins.js --json               the same as one line of JSON (deploy.yml passes it on)
//        node tools/check-pins.js --issues=<json>      in deploy.yml: one issue per project with something to sync; it
//                                                      opens, gains a comment when a new path moves, closes once in sync
const fs = require("fs"), path = require("path");
const data = require("../data/portfolio.js");
const site = path.join(__dirname, "..", "_site");
const issuesArg = (process.argv.find(a => a.startsWith("--issues=")) || "").slice(9);

const headers = { "User-Agent": "portfolio-pin-check", Accept: "application/vnd.github+json",
  ...(process.env.GITHUB_TOKEN && { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }) };
// a stalled request gives up after 15 s, so the step ends well inside its job
const api = async (url, opts = {}) => {
  const r = await fetch(`https://api.github.com/${url}`, { ...opts, headers: { ...headers, ...opts.headers }, signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw Error(`${opts.method || "GET"} ${url}: HTTP ${r.status}`);
  return r.status === 204 ? null : r.json();
};
const decode = p => { try { return decodeURIComponent(p); } catch { return p; } };
const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// one project: the cited paths out of sync, or `error` when it could not be checked (shown in its issue)
const check = async (w, html) => {
  const repo = w.links.repo.replace("https://github.com/", "").replace(/\.git$|\/+$/g, ""), pin = w.pin.commit;
  const item = { id: w.id, name: w.name, repo, pin, head: null, done: w.status !== "in-progress", paths: [] };
  try {
    const cited = new Map(); // path → "blob" (file) or "tree" (folder)
    const re = new RegExp(`https://github\\.com/${escape(repo)}/(blob|tree)/${pin}[0-9a-f]*/([^"#?]+)`, "g");
    for (const [, kind, p] of html.matchAll(re)) cited.set(decode(p.replace(/&amp;/g, "&")).replace(/\/$/, ""), kind);
    const head = await api(`repos/${repo}/commits/HEAD`);
    item.head = head.sha.slice(0, 7);
    if (head.sha.startsWith(pin)) return item;
    const cmp = await api(`repos/${repo}/compare/${pin}...${head.sha}`), files = cmp.files || [];
    if (files.length >= 300) item.error = `${cmp.total_commits} commits since the pin, too many files for GitHub to list: sync it whole`;
    const tree = await api(`repos/${repo}/git/trees/${head.sha}?recursive=1`);
    if (tree.truncated) { item.error = "the repo is too large to list in one call: run tools/repo-changes.js locally"; return item; }
    const at = new Map(tree.tree.map(e => [e.path, e.type]));
    const under = (f, p, kind) => kind === "tree" ? f.startsWith(p + "/") : f === p;
    for (const [p, kind] of cited) {
      if (at.get(p) !== kind) {
        const moved = files.find(f => f.status === "renamed" && under(f.previous_filename, p, kind));
        item.paths.push({ path: p, what: kind === "blob" && moved ? `moved to \`${moved.filename}\`` : "gone" });
      } else if (item.done && files.some(f => under(f.filename, p, kind))) item.paths.push({ path: p, what: "changed" });
    }
  } catch (e) { item.error = `could not be checked: ${e.message}`; }
  return item;
};

const report = async () => {
  const pages = ["", "es/"].flatMap(d => fs.existsSync(path.join(site, d)) ? fs.readdirSync(path.join(site, d)).filter(f => f.endsWith(".html")).map(f => path.join(site, d, f)) : []);
  if (!pages.length) throw Error("no pages in _site/: run node tools/build.js first");
  const html = pages.map(p => fs.readFileSync(p, "utf8")).join("\n");
  const out = [];
  for (const w of data.work.filter(x => x.pin && x.pin.commit && x.links && x.links.repo)) out.push(await check(w, html));
  return out;
};

// One issue per project, found by a marker in its body; its list sits in the body, so only a new path comments. The
// newest issue of a project decides: closed by this check (in sync), a new one opens next time; closed by hand, it stays
// closed until a path not in it moves, then it reopens.
const issues = async (items) => {
  const repo = process.env.GITHUB_REPOSITORY;
  if (!repo) throw Error("--issues runs in the Action (GITHUB_REPOSITORY, GITHUB_TOKEN with issues: write)");
  const mine = [];
  for (let page = 1; ; page++) {
    const batch = await api(`repos/${repo}/issues?state=all&creator=${encodeURIComponent("github-actions[bot]")}&sort=created&direction=desc&per_page=100&page=${page}`);
    mine.push(...batch.filter(i => !i.pull_request));
    if (batch.length < 100) break;
  }
  const line = p => `- \`${p.path}\`: ${p.what}`;
  const post = (n, body) => api(`repos/${repo}/issues/${n}/comments`, { method: "POST", body: JSON.stringify({ body }) });
  const edit = (n, fields) => api(`repos/${repo}/issues/${n}`, { method: "PATCH", body: JSON.stringify(fields) });
  for (const it of items) {
    const mark = `<!-- pin-check:${it.id} -->`, issue = mine.find(i => (i.body || "").includes(mark)); // newest first
    const out = it.paths.length || it.error;
    if (!out) {
      if (issue && issue.state === "open") {
        await post(issue.number, it.done ? `In sync: the site cites \`${it.repo}\` at \`${it.pin}\` and no cited path has changed since.`
          : `No cited path of \`${it.repo}\` is gone; changes since \`${it.pin}\` wait for the next milestone.`);
        await edit(issue.number, { state: "closed", state_reason: "completed" });
        console.log(`${it.name}: #${issue.number} closed`);
      } else console.log(`${it.name}: nothing to sync`);
      continue;
    }
    const title = it.error ? `${it.name}: the pin check needs a look` : `${it.name}: ${it.paths.length} cited path${it.paths.length === 1 ? "" : "s"} out of sync with the pin`;
    const body = `${mark}\n\`${it.repo}\` is at \`${it.head || "?"}\`; the site cites it at \`${it.pin}\`. ` +
      `${it.done ? "A finished project: a cited path that changed is listed." : "In progress: only a cited path that is gone is listed; changes wait for the next milestone."}\n\n` +
      `${it.error ? `**${it.error}**\n\n` : ""}${it.paths.map(line).join("\n")}\n\n` +
      `The answer is \`sync-project ${it.id}\`; this issue closes itself at the next deploy once nothing is out of sync.`;
    const byHand = issue && issue.state === "closed" && !(issue.closed_by && issue.closed_by.login === "github-actions[bot]");
    if (!issue || (issue.state === "closed" && !byHand)) {
      const made = await api(`repos/${repo}/issues`, { method: "POST", body: JSON.stringify({ title, body }) });
      console.log(`${it.name}: opened #${made.number}`);
      continue;
    }
    const fresh = it.paths.filter(p => !issue.body.includes(line(p)));
    if (byHand && !fresh.length) { console.log(`${it.name}: #${issue.number} closed by hand; nothing new`); continue; }
    if (issue.body !== body || issue.title !== title) await edit(issue.number, { title, body, ...(byHand && { state: "open" }) });
    if (fresh.length) await post(issue.number, `Also out of sync:\n${fresh.map(line).join("\n")}`);
    console.log(`${it.name}: #${issue.number} ${byHand ? "reopened" : "updated"}${fresh.length ? `, ${fresh.length} new` : ""}`);
  }
};

(async () => {
  if (issuesArg) return issues(JSON.parse(issuesArg));
  const items = await report();
  if (process.argv.includes("--json")) return console.log(JSON.stringify(items));
  for (const it of items) {
    console.log(`${it.name} · ${it.repo} · pinned at ${it.pin} · HEAD ${it.head || "?"}${it.done ? "" : " · in progress: only gone paths count"}`);
    if (it.error) console.log(`  ${it.error}`);
    console.log(it.paths.length ? it.paths.map(p => `  ${p.path}: ${p.what}`).join("\n") : it.error ? "" : "  nothing to sync");
  }
})().catch(e => { console.error(e.message); process.exit(1); });
