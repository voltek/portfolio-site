// Every built page in _site/: what a search engine, a share card and a browser tab need, and no value left unfilled.
// Internal links are checked by tools/build.js itself. Run after the build: node --test "tests/*.test.js"
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("fs"), path = require("path");

const site = path.join(__dirname, "..", "_site");
const pages = fs.existsSync(site) ? fs.readdirSync(site).filter(f => f.endsWith(".html")) : [];

test("the site is built", () => {
  assert.ok(pages.length, "no pages in _site/: run node tools/build.js first");
  for (const p of ["index.html", "cartoon.html"]) assert.ok(pages.includes(p), `${p} is missing`);
});

const attr = (html, re) => (html.match(re) || [])[1];

for (const page of pages) {
  test(page, () => {
    const html = fs.readFileSync(path.join(site, page), "utf8");
    assert.ok(attr(html, /<html\b[^>]*\blang="([^"]+)"/), "no lang on <html>");
    assert.ok((attr(html, /<title>([^<]*)<\/title>/) || "").trim(), "no title");
    assert.ok(attr(html, /<meta name="description" content="([^"]+)"/), "no description");
    assert.match(html, /<link rel="icon" href="[^"]+"/, "no favicon");
    assert.ok(attr(html, /<meta property="og:image" content="([^"]+)"/), "no share image");
    // what a reader sees: scripts and styles may say "undefined" on purpose
    const text = html.replace(/<script\b[\s\S]*?<\/script>/g, "").replace(/<style\b[\s\S]*?<\/style>/g, "");
    for (const bad of ["NaN", "undefined", "{{"]) {
      const at = text.indexOf(bad);
      assert.equal(at, -1, `"${bad}" on the page: …${text.slice(Math.max(0, at - 60), at + 60)}…`);
    }
  });
}
