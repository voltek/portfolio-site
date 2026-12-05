// Has a project's repo moved past what the site cites? For each project with a pin, takes the files and folders the
// built pages link at that commit and looks at the repo's HEAD: a cited path that is gone (moved or deleted) is always
// reported; one that changed only for a finished project, since one in progress changes until its next milestone. It
// never fails the deploy: pinned links keep working, the site just shows an older version. The answer to a report is
// the sync-project skill. Free: public API, GITHUB_TOKEN in the Action.
// Usage: node tools/check-pins.js                      after node tools/build.js: prints what moved
//        node tools/check-pins.js --json               the same as one line of JSON (deploy.yml passes it on)
//        node tools/check-pins.js --issues=<json>      in deploy.yml: one open issue per project with something to sync;
//                                                      it opens, gains a comment when a new path moves, closes once in sync
const fs = require("fs"), path = require("path");
const data = require("../data/portfolio.js");
const site = path.join(__dirname, "..", "_site");
const arg = k => (process.argv.find(a => a.startsWith(`--${k}`)) || "").replace(new RegExp(`^--${k}=?`), "") || null;

const headers = { "User-Agent": "portfolio-pin-check", Accept: "application/vnd.github+json",
  ...(process.env.GITHUB_TOKEN && { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }) };
const api = async (url, opts = {}) => {
  const r = await fetch(url.startsWith("http") ? url : `https://api.github.com/${url}`, { ...opts, headers: { ...headers, ...opts.headers } });
  if (!r.ok) throw Error(`${opts.method || "GET"} ${url}: HTTP ${r.status}`);
  return r.status === 204 ? null : r.json();
};

const report = async () => {
  const pages = ["", "es/"].flatMap(d => fs.existsSync(path.join(site, d)) ? fs.readdirSync(path.join(site, d)).filter(f => f.endsWith(".html")).map(f => path.join(site, d, f)) : []);
  if (!pages.length) throw Error("no pages in _site/: run node tools/build.js first");
  const html = pages.map(p => fs.readFileSync(p, "utf8")).join("\n");
  const out = [];
  for (const w of data.work.filter(x => x.pin && x.pin.commit && x.links && x.links.repo)) {
    const repo = w.links.repo.replace("https://github.com/", ""), pin = w.pin.commit, done = w.status !== "in-progress";
    const cited = new Map(); // path → "blob" (file) or "tree" (folder)
    const re = new RegExp(`https://github\\.com/${repo.replace("/", "\\/")}/(blob|tree)/${pin}[0-9a-f]*/([^"#?]+)`, "g");
    for (const [, kind, p] of html.matchAll(re)) cited.set(decodeURIComponent(p).replace(/\/$/, ""), kind);
    const head = await api(`repos/${repo}/commits/HEAD`);
    const sha = head.sha.slice(0, 7), item = { id: w.id, name: w.name, repo, pin, head: sha, done, paths: [] };
    if (!head.sha.startsWith(pin)) {
      const tree = await api(`repos/${repo}/git/trees/${head.sha}?recursive=1`);
      const at = new Map(tree.tree.map(e => [e.path, e.type]));
      // the compare lists at most 300 files: more than that is a sync anyway
      const files = (await api(`repos/${repo}/compare/${pin}...${head.sha}`)).files || [];
      const under = (f, p, kind) => kind === "tree" ? f.startsWith(p + "/") : f === p;
      for (const [p, kind] of cited) {
        if (at.get(p) !== kind) {
          const moved = files.find(f => f.status === "renamed" && under(f.previous_filename, p, kind));
          item.paths.push({ path: p, what: kind === "blob" && moved ? `moved to \`${moved.filename}\`` : "gone" });
        } else if (done && files.some(f => under(f.filename, p, kind))) item.paths.push({ path: p, what: "changed" });
      }
    }
    out.push(item);
  }
  return out;
};

// one issue per project, found by a marker in its body; its last list sits in the body, so only a new path comments
const issues = async (items) => {
  const repo = process.env.GITHUB_REPOSITORY;
  if (!repo) throw Error("--issues runs in the Action (GITHUB_REPOSITORY, GITHUB_TOKEN with issues: write)");
  const open = await api(`repos/${repo}/issues?state=open&per_page=100`);
  const list = it => it.paths.map(p => `- \`${p.path}\`: ${p.what}`).join("\n");
  for (const it of items) {
    const mark = `<!-- pin-check:${it.id} -->`, issue = open.find(i => (i.body || "").includes(mark));
    const title = `${it.name}: ${it.paths.length} cited path${it.paths.length === 1 ? "" : "s"} moved past the pin`;
    const body = `${mark}\n\`${it.repo}\` is at \`${it.head}\`; the site cites it at \`${it.pin}\`. ` +
      `${it.done ? "A finished project: a change to a cited path is listed." : "In progress: only a cited path that is gone is listed; changes wait for the next milestone."}\n\n` +
      `${list(it)}\n\nThe answer is \`sync-project ${it.id}\`. This issue closes itself once the pin is in sync.`;
    if (it.paths.length && !issue) {
      const made = await api(`repos/${repo}/issues`, { method: "POST", body: JSON.stringify({ title, body }) });
      console.log(`${it.name}: opened #${made.number}`);
    } else if (it.paths.length) {
      const fresh = it.paths.filter(p => !issue.body.includes(`\`${p.path}\`: ${p.what}`));
      if (issue.body !== body || issue.title !== title) await api(`repos/${repo}/issues/${issue.number}`, { method: "PATCH", body: JSON.stringify({ title, body }) });
      if (fresh.length) await api(`repos/${repo}/issues/${issue.number}/comments`, { method: "POST", body: JSON.stringify({ body: `Also moved:\n${list({ paths: fresh })}` }) });
      console.log(`${it.name}: #${issue.number} updated${fresh.length ? `, ${fresh.length} new` : ""}`);
    } else if (issue) {
      await api(`repos/${repo}/issues/${issue.number}/comments`, { method: "POST", body: JSON.stringify({ body: `In sync: the site cites \`${it.repo}\` at \`${it.pin}\` and nothing it cites has moved since.` }) });
      await api(`repos/${repo}/issues/${issue.number}`, { method: "PATCH", body: JSON.stringify({ state: "closed", state_reason: "completed" }) });
      console.log(`${it.name}: #${issue.number} closed`);
    } else console.log(`${it.name}: nothing to sync`);
  }
};

(async () => {
  if (arg("issues")) return issues(JSON.parse(arg("issues")));
  const items = await report();
  if (process.argv.includes("--json")) return console.log(JSON.stringify(items));
  for (const it of items) {
    console.log(`${it.name} · ${it.repo} · pinned at ${it.pin} · HEAD ${it.head}${it.done ? "" : " · in progress: only gone paths count"}`);
    console.log(it.paths.length ? it.paths.map(p => `  ${p.path}: ${p.what}`).join("\n") : "  nothing to sync");
  }
})().catch(e => { console.error(e.message); process.exit(1); });
