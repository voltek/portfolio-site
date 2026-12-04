// The named-colors check (tools/check-colors.js): what it reports and what it lets pass
const test = require("node:test"), assert = require("node:assert/strict");
const path = require("path");
const { scan } = require(path.join(__dirname, "..", "tools", "check-colors.js"));
const css = s => scan("x.css", s);

test("colors: a literal color in a declaration is reported, whole and with its selector", () => {
  assert.deepEqual(css(".a{color:#FFF}"), ["x.css: .a { color } writes #FFF"]);
  assert.deepEqual(css(".b{background:linear-gradient(rgba(1,2,3,.4),rgba(4,5,6,.2))}"), ["x.css: .b { background } writes rgba(1,2,3,.4) rgba(4,5,6,.2)"]);
  assert.equal(css(".c{color:white}").length, 1);
  assert.equal(css(".d{color:oklch(60% .2 30)}").length, 1);
  assert.equal(css(".e{color:RGB(1,2,3)}").length, 1);
  assert.equal(css(".f{border-color:color-mix(in srgb,var(--ink),#fff 20%)}").length, 1);
  assert.deepEqual(css("@keyframes k{50%{fill:#8A6A2A}}"), ["x.css: 50% { fill } writes #8A6A2A"]);
});

test("colors: a page's <style> blocks and style attributes are read, its scripts are not", () => {
  assert.equal(scan("p.html", '<style>.a{color:#f00}</style><div style="color:#ff0000"></div>').length, 2);
  assert.deepEqual(scan("p.html", '<script>el.innerHTML = `<i style="color:#f00"></i>`</script>'), []);
});

test("colors: tokens, black in a mask, images, strings, names and fragments pass", () => {
  assert.deepEqual(css(".a{--th:#2A2A2A;color:var(--th);background:transparent;border-color:currentColor}"), []);
  assert.deepEqual(css(".m{mask-image:linear-gradient(rgba(0,0,0,0),#000 40%,#0000,#00000080,rgb(0 0 0 / 50%),black)}"), []);
  assert.equal(css(".m{mask-image:linear-gradient(#fff,#000)}").length, 1);
  assert.deepEqual(css(".i{background:url(data:image/svg+xml,<svg fill='rgb(1,2,3)'><path fill='rgb(9,9,9)'/></svg>)}"), []);
  assert.deepEqual(css(`.i{background:url("data:image/svg+xml,%3Csvg fill='%23fff'%3E")}`), []);
  assert.deepEqual(css('.d{filter:url(#face)}.e{content:"Ep #101"}.g{filter:url(#cafe-glow)}'), []);
  assert.deepEqual(css(".n{animation:blink 1s;grid-area:top;width:calc(tan(45deg) * 1px)}"), []);
});

test("colors: a brace or semicolon inside a string keeps the selector", () => {
  assert.deepEqual(css('.x{content:"{;}";color:#fff}.y{color:#000}'), ["x.css: .x { color } writes #fff", "x.css: .y { color } writes #000"]);
});
