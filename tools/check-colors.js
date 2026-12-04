// The named-colors check (DESIGN.md → The Token-Layer Rule): it fails on a literal color (#hex, rgb(), hsl()) in an
// ordinary CSS declaration of src/: the <style> blocks of its pages and the .css partials. Passes: a custom property
// (a role in tokens.css, which is not in src/, or a local token on a prop's selector: --th:#2A2A2A), so a prop that
// needs its own paint is never blocked; #000 in a mask (alpha, not color). Not read: url(data:…) images, SVG
// attributes and SVG built in JS (illustrations). It proves colors are named, not well placed: review still judges an
// interface color declared as a local token. Runs in tools/build.js after check-copies.js (and so in checks).
// Usage: node tools/check-colors.js
const fs = require("fs"), path = require("path");
const src = path.join(__dirname, "..", "src");

const files = [src, path.join(src, "partials")].flatMap(d => fs.readdirSync(d).filter(f => /\.(html|css)$/.test(f)).map(f => path.join(d, f)));
const LITERAL = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?)\(/g;
const found = [];
for (const f of files) {
  const text = fs.readFileSync(f, "utf8");
  const blocks = f.endsWith(".css") ? [text] : [...text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]);
  for (const block of blocks) {
    // comments and data images out; then each declaration with the selector (or keyframe step) it sits in
    const css = block.replace(/\/\*[\s\S]*?\*\//g, "").replace(/url\(\s*(["']?)data:[\s\S]*?\1\s*\)/g, "url()");
    const open = []; let buf = "";
    for (const ch of css) {
      if (ch === "{") { open.push(buf.trim()); buf = ""; continue; }
      if (ch !== ";" && ch !== "}") { buf += ch; continue; }
      const m = buf.trim().match(/^([\w-]+)\s*:([\s\S]*)$/); buf = "";
      if (m && !m[1].startsWith("--")) {
        const lits = m[2].match(LITERAL) || [];
        const mask = /mask/.test(m[1]) && lits.every(l => /^#000(000)?$/i.test(l));
        if (lits.length && !mask) found.push(`${path.relative(src, f).replace(/\\/g, "/")}: ${open[open.length - 1]} { ${m[1]} } writes ${[...new Set(lits)].join(" ")}`);
      }
      if (ch === "}") open.pop();
    }
  }
}
if (found.length) {
  console.log(found.join("\n"));
  console.log(`${found.length} literal colors in src/: an interface color is a role in tokens.css (var(--…)); a prop's own paint is a token on its selector (--name:#…)`);
  process.exit(1);
}
console.log(`colors: every color in src/ is named (${files.length} files)`);
