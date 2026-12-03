// Every built page in _site/: what a search engine, a share card and a browser tab need, and no value left unfilled.
// Internal links are checked by tools/build.js itself. Run after the build: node --test "tests/*.test.js"
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("fs"), path = require("path");

const site = path.join(__dirname, "..", "_site");
const SITE_URL = "https://alanhernandez.dev/";
const pages = fs.existsSync(site) ? fs.readdirSync(site).filter(f => f.endsWith(".html")) : [];

test("the site is built", () => {
  assert.ok(pages.length, "no pages in _site/: run node tools/build.js first");
  for (const p of ["index.html", "cartoon.html"]) assert.ok(pages.includes(p), `${p} is missing`);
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
