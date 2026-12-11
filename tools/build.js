// Builds the site into _site/ (gitignored): checks the data, fills each page template in src/ from data/portfolio.js
// with its renderer in tools/pages/, and copies what the pages load. Plain Node, no npm dependencies.
// Runs locally to preview and in .github/workflows/deploy.yml, which deploys _site/ to GitHub Pages.
// Usage: node tools/build.js                    build against today
//        node tools/build.js --today=2027-09-15  build as if it were another day
const fs = require("fs"), path = require("path"), { spawnSync } = require("child_process");
const root = path.join(__dirname, ".."), out = path.join(root, "_site");
const data = require(path.join(root, "data", "portfolio.js"));
const { C, LANGS, withLang, initials, esc, pageUrl, context, fillTemplate } = require("./pages/common.js");
const { printCv } = require("./cv.js");

const arg = k => (process.argv.find(a => a.startsWith(`--${k}=`)) || "").split("=")[1];
const now = arg("today") ? C.parse(arg("today")) : new Date();
const pad = n => String(n).padStart(2, "0");
const day = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

// 1) the checks before the build, each in its own process: a failure, or a check that could not run, stops the build
const run = (file, stop, args = []) => {
  const r = spawnSync(process.execPath, [path.join(__dirname, file), ...args], { encoding: "utf8" });
  if (r.status === 0) return r.stdout;
  process.stdout.write(r.stdout || r.stderr || (r.error ? `${file} could not run: ${r.error.message}\n` : ""));
  console.log(`build stopped: ${stop}`); process.exit(1);
};
// the data check: errors stop the build, warnings are only counted here (node tools/check-data.js lists them)
const summary = run("check-data.js", "fix the data errors above", arg("today") ? [`--today=${arg("today")}`] : []).trim().split("\n").pop();
// the copy detector: a piece two pages have lives once in src/partials/
run("check-copies.js", "share the copies above");
// the named-colors check: no literal color in a CSS declaration of src/
run("check-colors.js", "name the colors above");

// 2) the pages: template + renderer. The CV is not a page: step 4b prints it. A case study joins by itself: a project
// whose links.caseStudy is "x.html" and that has data/cases/x.js (until then its links fail the build unless the page is in PENDING, step 5).
const renderCase = require("./pages/case.js");
const PAGES = [
  { file: "index.html", template: "src/quick.html", render: require("./pages/quick.js") },
  { file: "cartoon.html", template: "src/cartoon.html", render: require("./pages/cartoon.js") },
  ...data.work.filter(w => w.links && w.links.caseStudy).map(w => [w.links.caseStudy, path.join(root, "data", "cases", w.links.caseStudy.replace(/\.html$/, ".js"))])
    .filter(([, f]) => fs.existsSync(f)).map(([file, f]) => ({ file, template: "src/case.html", render: ctx => renderCase(require(f), ctx) }))
];
// Every page once per language (DECISIONS.md → The site in Spanish): English at the root, Spanish in es/ at the same
// name. What a Spanish page shares with its twin (the styles, scripts, assets and CVs, all at the root) it reaches one
// folder up; its links to the other pages stay in es/. The bar links each page to its twin.
// Only addresses change, never a text: an attribute that holds one, each candidate of a srcset, a CSS url() and the
// screens' addresses a case's viewer reads from its JSON ("src":).
const SHARED = String.raw`(?=assets\/|tokens\.css|lib\/calc\.js|live\.js|favicon\.ico|alan-hernandez-cv)`;
// rebase(html, to): every such address of a shared file, prefixed with to ("../" in es/, "/" in 404.html)
const rebase = (html, to) => html
  .replace(new RegExp(String.raw`(\s(?:href|src|poster|data-full)=")${SHARED}`, "g"), "$1" + to)
  .replace(/(\ssrcset=")([^"]*)"/g, (m, a, v) => `${a}${v.replace(new RegExp(String.raw`(^|,\s*)${SHARED}`, "g"), "$1" + to)}"`)
  .replace(new RegExp(String.raw`(url\(['"]?)${SHARED}`, "g"), "$1" + to)
  .replace(new RegExp(String.raw`("src":")${SHARED}`, "g"), "$1" + to);
const upOne = html => rebase(html, "../");
// strip(html, file): the source comments stay in src/, out of what ships. HTML comments, CSS and JS block comments and
// whole-line JS `//` comments go; a trailing `//` stays (URLs and strings carry it), and so do the data scripts
// (JSON-LD, calc-data, any script not JS), <pre> and <textarea>. A line left empty by a comment goes with it; one
// between code keeps a space (a newline, if it spanned lines). The patterns do not read strings, so each classic
// script must still compile once stripped, or the build stops.
const jsType = attrs => { const t = attrs.match(/\stype\s*=\s*["']?([^"'\s>]+)/i); return !t || /^(module|text\/javascript)$/i.test(t[1]); };
const strip = (html, file) => html
  .replace(/<!--[\s\S]*?-->|<(script|style|pre|textarea)\b([^>]*)>([\s\S]*?)<\/\1>/gi, (m, tag, attrs, body) => {
    if (!tag) return "\0";
    tag = tag.toLowerCase();
    if (tag === "pre" || tag === "textarea" || (tag === "script" && !jsType(attrs))) return m;
    let b = body.replace(/\/\*[\s\S]*?\*\//g, c => c.includes("\n") ? "\x01" : "\0");
    if (tag === "script") {
      b = b.replace(/^[ \t]*\/\/.*$/gm, "\0");
      if (!/type\s*=\s*["']?module/i.test(attrs)) try { new (require("vm").Script)(b.replace(/\0/g, " ").replace(/\x01/g, "\n")); }
        catch (e) { console.log(`${file}: a script no longer compiles once its comments are stripped (${e.message})`); process.exit(1); }
    }
    return `<${tag}${attrs}>${b}</${tag}>`;
  })
  .replace(/^[ \t\0\x01]*[\0\x01][ \t\0\x01]*(\r?\n|$)/gm, "")
  .replace(/[ \t]*[\0\x01]+[ \t]*/g, (m, at, s) => {
    const prev = s[at - 1], next = s[at + m.length];
    return prev && next && !/[\r\n]/.test(prev + next) ? (m.includes("\x01") ? "\n" : " ") : "";
  });
const dirOf = l => l === "en" ? "" : `${l}/`;
const twin = (l, file) => { const o = LANGS.find(x => x !== l), t = data.copy.links.twin;
  return `<a class="theme lang" href="${l === "en" ? "" : "../"}${dirOf(o)}${file === "index.html" ? "" : file}" hreflang="${o}" lang="${o}">${esc(t.short)}<span class="sr"> ${esc(t.name)}</span></a>`; };
fs.rmSync(out, { recursive: true, force: true });
const BUILT = [];   // every page written, as its path in _site/ ("index.html", "es/index.html")
for (const l of LANGS) withLang(l, () => {
  fs.mkdirSync(path.join(out, dirOf(l)), { recursive: true });
  const ctx = context(data, now);
  for (const p of PAGES) {
    const f = dirOf(l) + p.file;
    const html = fillTemplate(fs.readFileSync(path.join(root, p.template), "utf8"), data, { initials: esc(initials(data.profile.name)), ...p.render(ctx), lang: l, twin: twin(l, p.file) }, f);
    fs.writeFileSync(path.join(out, f), strip(l === "en" ? html : upOne(html), f));
    BUILT.push(f);
  }
});
// 404.html: once, in both languages (tools/pages/notfound.js). GitHub Pages shows it at any missing address, at any
// depth, so what it loads starts at the root ("/tokens.css"), as do its links home. Not in the sitemap.
fs.writeFileSync(path.join(out, "404.html"), strip(rebase(withLang("en", () => fillTemplate(fs.readFileSync(path.join(root, "src/404.html"), "utf8"),
  data, { initials: esc(initials(data.profile.name)), ...require("./pages/notfound.js")(context(data, now)) }, "404.html")), "/"), "404.html"));
BUILT.push("404.html");

// 3) what the pages load: the shared tokens, the date functions and their browser runner, and the assets. An original
// with WebP copies (tools/images.js) stays out: the pages load the copies only.
const original = f => /\.(png|jpe?g)$/i.test(f) && fs.existsSync(f.replace(/\.(png|jpe?g)$/i, ".webp"));
const copy = (from, to = from) => fs.cpSync(path.join(root, from), path.join(out, to), { recursive: true, filter: f => !f.endsWith("README.md") && !original(f) });
copy("tokens.css"); copy("lib/calc.js"); copy("src/live.js", "live.js"); copy("assets");
fs.renameSync(path.join(out, "assets/favicon.ico"), path.join(out, "favicon.ico"));   // browsers ask the root for it

// 4) for search engines: the sitemap lists the pages in both languages, each with its twin, robots.txt points to it.
//    No lastmod: a build-day stamp on every page would be wrong, and Google ignores a lastmod it cannot trust.
const site = data.profile.links.site;
fs.writeFileSync(path.join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${LANGS.flatMap(l => PAGES.map(p => `  <url><loc>${pageUrl(site, p.file, l)}</loc>${[...LANGS, "x-default"].map(a =>
  `\n    <xhtml:link rel="alternate" hreflang="${a}" href="${pageUrl(site, p.file, a === "x-default" ? "en" : a)}"/>`).join("")}\n  </url>`)).join("\n")}
</urlset>
`);
fs.writeFileSync(path.join(out, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${site}sitemap.xml\n`);

// 4b) the CV, printed as two PDFs (tools/cv.js)
const cvs = printCv(out, { now });

// 5) every local link and image must exist in _site; only a page still to be built (PENDING) is listed, the rest fail
const PENDING = new Set([]);
const missing = new Set(), broken = new Set();
for (const file of BUILT) {
  const html = fs.readFileSync(path.join(out, file), "utf8"), dir = path.dirname(path.join(out, file));
  const refs = [...html.matchAll(/(?:href|src)="([^"#?]+)/g)].map(m => m[1])
    .concat([...html.matchAll(/srcset="([^"]+)"/g)].flatMap(m => m[1].split(",").map(c => c.trim().split(/\s+/)[0])));
  for (const ref of refs)
    if (!/^([a-z]+:|\/\/)/i.test(ref) && !fs.existsSync(path.join(dir, decodeURI(ref))))
      (PENDING.has(ref) ? missing : broken).add(`${file} → ${ref}`);
  // a link to a place on another built page (a case's "All work" → ./#mn, the folder's index.html) needs that id there
  for (const [, ref, id] of html.matchAll(/href="([\w.-]+\.html|\.\/)#([\w-]+)"/g)) {
    const to = path.join(dir, ref === "./" ? "index.html" : ref);
    if (fs.existsSync(to) && !fs.readFileSync(to, "utf8").match(new RegExp(`\\sid="${id}"`))) broken.add(`${file} → ${ref}#${id} (no such id)`);
  }
}
// an exception only while a page is being made: once built, it must leave PENDING so its links fail like any other
for (const f of PENDING) if (fs.existsSync(path.join(out, f))) broken.add(`PENDING still lists ${f}, which is built now: remove it`);
// the share images (tools/og.js): the landing's, and each case's own when its file has a share
for (const { out: f } of require("./og.js").shareImages(data)) if (!fs.existsSync(path.join(out, f))) broken.add(`share image → ${f} (node tools/og.js)`);

const kb = f => (fs.statSync(path.join(out, f)).size / 1024).toFixed(1) + " KB";
console.log(`built _site/ against ${day} · data: ${summary}`);
for (const f of BUILT) console.log(`  ${f.padEnd(19)} ${kb(f)}`);
for (const f of cvs) console.log(`  ${f.file.padEnd(24)} ${f.pages} pages · ${f.kb} KB${f.long ? `  warn: ${f.long}` : ""}`);
// a CV past its pages is never an error (tools/cv.js, MAX_PAGES): in the Action it shows on the pull request instead
if (process.env.GITHUB_ACTIONS) for (const f of cvs.filter(f => f.long)) console.log(`::warning title=CV::${`${f.file}: ${f.long}`.replace(/%/g, "%25").replace(/\r/g, "%0D").replace(/\n/g, "%0A")}`);
if (missing.size) console.log(`not there yet (a page or file still to make):\n${[...missing].map(m => `  ${m}`).join("\n")}`);
if (broken.size) { console.error(`broken (a local link or file that does not exist):\n${[...broken].map(m => `  ${m}`).join("\n")}`); process.exit(1); }
