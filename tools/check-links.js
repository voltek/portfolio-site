// Checks every GitHub link on the built pages (tools/build.js checks the local ones): a pinned file or folder exists at
// its commit and its #L lines are inside the file; a commit, issue, pull request, repo or profile exists; a link to this
// repo's README section finds its heading. A hiring manager clicks these to audit the code: a 404 there costs the most.
// One tree per pinned commit (GitHub API) and the raw file only when a link names lines. Only a "not found" fails; a
// network error or a rate limit is retried, then reported as a warning, so GitHub being slow cannot stop a merge.
// Free: public API, GITHUB_TOKEN in the Action (1,000 requests an hour), none needed locally (60 an hour; a run uses ~10).
// Usage: node tools/check-links.js   after node tools/build.js
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, ".."), site = path.join(root, "_site");
const THIS_REPO = "voltek/portfolio-site";

// English at the root, Spanish in es/
const pages = ["", "es/"].flatMap(d => fs.existsSync(path.join(site, d)) ? fs.readdirSync(path.join(site, d)).filter(f => f.endsWith(".html")).map(f => d + f) : []);
if (!pages.length) { console.log("no pages in _site/: run node tools/build.js first"); process.exit(1); }

// every github.com link, with the pages it is on
const links = new Map();
for (const p of pages)
  for (const [, url] of fs.readFileSync(path.join(site, p), "utf8").matchAll(/href="(https:\/\/github\.com\/[^"]+)"/g))
    links.set(url, [...(links.get(url) || []), p]);

const errors = [], warnings = [];
const headers = { "User-Agent": "portfolio-link-check", ...(process.env.GITHUB_TOKEN && { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }) };
// a "not found" is the answer (null); anything else is retried twice, then thrown
const get = async (url, raw) => {
  for (let i = 0; ; i++) {
    let why;
    try {
      const r = await fetch(url, { headers: raw ? { "User-Agent": headers["User-Agent"] } : { ...headers, Accept: "application/vnd.github+json" } });
      if (r.status === 404 || r.status === 422) return null;
      if (r.ok) return raw ? r.text() : r.json();
      why = `HTTP ${r.status}`;
    } catch (e) { why = e.message; }
    if (i === 2) throw Error(`${url}: ${why}`);
    await new Promise(res => setTimeout(res, 1500 * (i + 1)));
  }
};
const once = new Map(), memo = (key, f) => { if (!once.has(key)) once.set(key, f()); return once.get(key); };
const tree = (repo, sha) => memo(`tree ${repo} ${sha}`, async () => {
  const t = await get(`https://api.github.com/repos/${repo}/git/trees/${sha}?recursive=1`);
  if (t?.truncated) warnings.push(`${repo}@${sha}: the tree is too large to list whole; some paths were not checked`);
  return t && new Map(t.tree.map(e => [e.path, e.type]));
});
const lines = (repo, sha, file) => memo(`raw ${repo} ${sha} ${file}`, async () => {
  const s = await get(`https://raw.githubusercontent.com/${repo}/${sha}/${file.split("/").map(encodeURIComponent).join("/")}`, true);
  return s == null ? null : s.split("\n").length - (s.endsWith("\n") ? 1 : 0);
});
// GitHub's id for a heading: lowercase, punctuation and emoji dropped, spaces to dashes
const slug = h => h.trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, "").replace(/\s/g, "-");

const check = async (url) => {
  const u = new URL(url), [owner, repo, kind, ref, ...rest] = u.pathname.split("/").filter(Boolean).map(decodeURIComponent);
  const full = `${owner}/${repo}`, hash = decodeURIComponent(u.hash.slice(1));
  if (!repo) return (await get(`https://api.github.com/users/${owner}`)) ? null : "no such GitHub account";
  if (!kind) {
    if (!(await get(`https://api.github.com/repos/${full}`))) return "no such public repo";
    if (hash && full === THIS_REPO) {
      const ids = [...fs.readFileSync(path.join(root, "README.md"), "utf8").matchAll(/^#{1,6}\s+(.+)$/gm)].map(m => slug(m[1]));
      if (!ids.includes(hash)) return `README.md has no heading with the id #${hash}`;
    }
    return null;
  }
  if (kind === "commit") return (await get(`https://api.github.com/repos/${full}/commits/${ref}`)) ? null : "no such commit";
  if (kind === "issues" || kind === "pull") return (await get(`https://api.github.com/repos/${full}/issues/${ref}`)) ? null : `no such ${kind === "pull" ? "pull request" : "issue"}`;
  if (kind === "blob" || kind === "tree") {
    const t = await tree(full, ref);
    if (!t) return `no commit ${ref} in ${full}`;
    const p = rest.join("/").replace(/\/$/, "");
    if (!p) return kind === "tree" ? null : "a file link without a file";
    const want = kind === "blob" ? "blob" : "tree";
    if (t.get(p) !== want) return t.has(p) ? `${p} is a ${t.get(p) === "tree" ? "folder" : "file"} at ${ref}, not a ${want === "tree" ? "folder" : "file"}` : `${p} does not exist at ${ref}`;
    const m = hash.match(/^L(\d+)(?:-L(\d+))?$/);
    if (m) {
      const n = await lines(full, ref, p), last = +(m[2] || m[1]);
      if (n == null) return `${p} could not be read at ${ref}`;
      if (+m[1] > last) return `#${hash}: the range runs backwards`;
      if (last > n) return `#${hash} is past the end of ${p}, which has ${n} lines at ${ref}`;
    }
    return null;
  }
  warnings.push(`${url}: a kind of GitHub link this check does not know (${kind}); not checked`);
  return null;
};

(async () => {
  const urls = [...links.keys()];
  // a few at a time: GitHub limits bursts
  for (let i = 0; i < urls.length; i += 6)
    await Promise.all(urls.slice(i, i + 6).map(async url => {
      try { const bad = await check(url); if (bad) errors.push(`${url}\n    ${bad} (on ${links.get(url).join(", ")})`); }
      catch (e) { warnings.push(`not checked, GitHub did not answer: ${e.message}`); }
    }));
  // a workflow command's message escapes %, CR and LF
  const esc = s => s.replace(/%/g, "%25").replace(/\r/g, "%0D").replace(/\n/g, "%0A");
  for (const w of warnings) console.log(process.env.GITHUB_ACTIONS ? `::warning title=GitHub links::${esc(w)}` : `warn  ${w}`);
  for (const e of errors) console.log(`ERROR ${e}`);
  console.log(`${errors.length} errors · ${warnings.length} warnings · ${urls.length} GitHub links on ${pages.length} pages`);
  process.exit(errors.length ? 1 : 0);
})();
