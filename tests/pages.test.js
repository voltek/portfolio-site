// Every built page in _site/: what a search engine, a share card and a browser tab need, and no value left unfilled.
// Internal links are checked by tools/build.js itself. Run after the build: node --test "tests/*.test.js"
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("fs"), path = require("path");

const site = path.join(__dirname, "..", "_site");
const SITE_URL = "https://alanhernandez.dev/";
// English at the root, Spanish in es/ at the same names; 404.html, one page in both languages, has its own test
const html = dir => fs.existsSync(path.join(site, dir)) ? fs.readdirSync(path.join(site, dir)).filter(f => f.endsWith(".html") && f !== "404.html").map(f => dir + f) : [];
const pages = [...html(""), ...html("es/")];

test("the site is built", () => {
  assert.ok(pages.length, "no pages in _site/: run node tools/build.js first");
  for (const p of ["index.html", "cartoon.html"]) assert.ok(pages.includes(p), `${p} is missing`);
});

test("every page has its twin in the other language", () => {
  const en = pages.filter(p => !p.startsWith("es/")), es = pages.filter(p => p.startsWith("es/")).map(p => p.slice(3));
  assert.deepEqual(es.sort(), en.sort());
});

// the page's own address, in its language (the landing is its folder)
const urlOf = (file, lang) => SITE_URL + (lang === "es" ? "es/" : "") + (file === "index.html" ? "" : file);

test("the sitemap lists every page with its twins", () => {
  const map = fs.readFileSync(path.join(site, "sitemap.xml"), "utf8");
  assert.ok(!map.includes("<lastmod>"), "the sitemap stamps a lastmod (a build-day date Google learns to ignore)");
  for (const p of pages) {
    const lang = p.startsWith("es/") ? "es" : "en", file = p.replace(/^es\//, "");
    const entry = map.split("<url>").find(u => u.includes(`<loc>${urlOf(file, lang)}</loc>`));
    assert.ok(entry, `${p} is not in the sitemap`);
    for (const [a, l] of [["en", "en"], ["es", "es"], ["x-default", "en"]])
      assert.ok(entry.includes(`hreflang="${a}" href="${urlOf(file, l)}"`), `${p}: the sitemap has no ${a} alternate`);
  }
});

// every <name ...> tag as a map of its attributes, whatever their order or quotes
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b([^>]*)>`, "gi"))].map(m =>
  Object.fromEntries([...m[1].matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)].map(a => [a[1].toLowerCase(), a[2] ?? a[3] ?? a[4]])));

for (const page of pages) {
  test(page, () => {
    const html = fs.readFileSync(path.join(site, page), "utf8");
    assert.ok((tags(html, "html")[0] || {}).lang, "no lang on <html>");
    assert.ok(((html.match(/<title>([^<]*)<\/title>/i) || [])[1] || "").trim(), "no title");
    const metas = tags(html, "meta"), links = tags(html, "link");
    // its language, its own address and its twin's (DECISIONS.md → The site in Spanish)
    const lang = page.startsWith("es/") ? "es" : "en", file = page.replace(/^es\//, ""), other = lang === "en" ? "es" : "en";
    assert.equal(tags(html, "html")[0].lang, lang, "<html lang> is not the page's folder's language");
    assert.equal((links.find(l => l.rel === "canonical") || {}).href, urlOf(file, lang), "the canonical is not the page's own address");
    for (const [a, l] of [["en", "en"], ["es", "es"], ["x-default", "en"]])
      assert.equal((links.find(l2 => l2.rel === "alternate" && l2.hreflang === a) || {}).href, urlOf(file, l), `no ${a} alternate`);
    assert.equal((metas.find(m => m.property === "og:locale") || {}).content, lang === "es" ? "es_MX" : "en_US", "og:locale");
    const twin = tags(html, "a").find(a => (a.class || "").split(/\s+/).includes("lang"));
    // a link to a folder ("es/", "../") lands on its index.html
    const landsOn = href => { const to = new URL(href, `https://x/${page}`).pathname.slice(1); return to === "" || to.endsWith("/") ? to + "index.html" : to; };
    assert.ok(twin && twin.hreflang === other && landsOn(twin.href) === (other === "es" ? "es/" : "") + file, "the bar's language link does not go to the twin");
    // one address per page: a link to the home page names its folder, never index.html (Search Console lists /index.html apart)
    assert.ok(!/\shref="(?![a-z]+:|\/\/)[^"]*index\.html/i.test(html), "a link names index.html: link to its folder instead");
    assert.ok((metas.find(m => m.name === "description") || {}).content, "no description");
    assert.ok(links.some(l => (l.rel || "").split(/\s+/).includes("icon") && l.href), "no favicon");
    const og = (metas.find(m => m.property === "og:image") || {}).content || "";
    assert.ok(og.startsWith(SITE_URL), `share image "${og}" is not an absolute ${SITE_URL} address`);
    assert.ok(fs.existsSync(path.join(site, og.slice(SITE_URL.length).split("?")[0])), `share image ${og} is not in _site/`);
    // what a reader or a search engine sees: other scripts and styles may say "undefined" on purpose
    const text = html.replace(/<!--[\s\S]*?-->/g, "")
      .replace(/<script\b(?![^>]*application\/ld\+json)[^>]*>[\s\S]*?<\/script>/g, "")
      .replace(/<style\b[\s\S]*?<\/style>/g, "");
    for (const bad of [/\bNaN\b/, /\bundefined\b/, /\{\{/]) {
      const m = bad.exec(text);
      assert.equal(m, null, m && `"${m[0]}" on the page: …${text.slice(Math.max(0, m.index - 60), m.index + 60)}…`);
    }
  });
}

// the page GitHub Pages shows at any missing address, at any depth: both languages, nothing to index, every address
// from the root (a relative one would break under es/ or deeper)
test("404.html", () => {
  const html = fs.readFileSync(path.join(site, "404.html"), "utf8");
  assert.ok(/<meta name="robots" content="noindex">/.test(html), "not marked noindex");
  assert.ok(!/rel="canonical"|property="og:/.test(html), "a canonical or share card on the 404");
  assert.ok(!fs.readFileSync(path.join(site, "sitemap.xml"), "utf8").includes("404"), "the 404 is in the sitemap");
  for (const l of ["en", "es"]) assert.ok(html.includes(`class="msg" lang="${l}"`), `no ${l} message`);
  const rel = [...html.matchAll(/\s(?:href|src|poster|data-full)="([^"#?]+)/g)].map(m => m[1])
    .concat([...html.matchAll(/srcset="([^"]+)"/g)].flatMap(m => m[1].split(",").map(c => c.trim().split(/\s+/)[0])))
    .filter(u => !/^(\/|[a-z]+:)/i.test(u));
  assert.deepEqual(rel, [], "addresses that do not start at the root");
  assert.ok(!/url\(['"]?(?!\/|data:|#)/.test(html), "a CSS url() that does not start at the root");
});

// tools/build.js strips the source comments; data scripts (JSON-LD, calc-data), <pre> and <textarea> keep theirs
test("no page ships a source comment", () => {
  for (const p of [...pages, "404.html"]) {
    const html = fs.readFileSync(path.join(site, p), "utf8")
      .replace(/<(pre|textarea)\b[\s\S]*?<\/\1>|<script\b[^>]*\stype=["']?(?!module|text\/javascript)[^>]*>[\s\S]*?<\/script>/gi, "");
    assert.ok(!html.includes("<!--"), `${p}: an HTML comment`);
    for (const [, body] of html.matchAll(/<(?:script|style)\b[^>]*>([\s\S]*?)<\/(?:script|style)>/gi)) {
      assert.ok(!body.includes("/*"), `${p}: a CSS or JS block comment`);
      assert.ok(!/^[ \t]*\/\//m.test(body), `${p}: a whole-line // comment`);
    }
  }
});
