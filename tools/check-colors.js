// The named-colors check (DESIGN.md → The Token-Layer Rule): it fails on a literal color (#hex, a color function such
// as rgb() or oklch(), a color keyword such as white) in an ordinary CSS declaration of src/: the <style> blocks and
// style="" attributes of its pages, and the .css partials. Passes: a custom property (a role in tokens.css, which is not
// in src/, or a local token on a prop's selector: --th:#2A2A2A), so a prop that needs its own paint is never blocked;
// black, with or without alpha, in a mask (alpha, not color). Not read: url(…) images, SVG attributes, and JavaScript
// (SVG built in JS is an illustration). It proves colors are named, not well placed: review still judges an interface
// color declared as a local token. Runs in tools/build.js after check-copies.js (and so in checks).
// Usage: node tools/check-colors.js
const fs = require("fs"), path = require("path");
const src = path.join(__dirname, "..", "src");

const KEYWORDS = "aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen";
// a hex color, a color function (whole), or a keyword that is not part of a name or a function (tan() is math)
const LITERAL = new RegExp(String.raw`#[0-9a-f]{3,8}(?![\w-])|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^()]*(?:\([^()]*\)[^()]*)*\)|(?<![\w-])(?:${KEYWORDS.split(" ").join("|")})(?![\w(-])`, "gi");
// black at any alpha: #000, #0000, #000000, #000000XX, rgb(0 0 0 / a), rgba(0,0,0,a), black
const BLACK = /^(#000(0|000|000[0-9a-f]{2})?|rgba?\(\s*0\s*[, ]\s*0\s*[, ]\s*0\s*([,/]\s*[\d.]+%?\s*)?\)|black)$/i;

// url(…) out whole, quotes and nested parentheses kept together: data images and #fragments are not colors
const dropUrls = css => {
  let out = "", i = 0;
  for (let at; (at = css.slice(i).search(/\burl\(/i)) >= 0;) {
    out += css.slice(i, i + at) + "url()"; let j = i + at + 4, depth = 1, quote = null;
    for (; j < css.length && depth; j++) {
      const c = css[j];
      if (quote) { if (c === "\\") j++; else if (c === quote) quote = null; }
      else if (c === '"' || c === "'") quote = c; else if (c === "(") depth++; else if (c === ")") depth--;
    }
    i = j;
  }
  return out + css.slice(i);
};
// comments, url(…) and quoted strings out ("Ep #101", a "{" in content), so the split below sees only structure
const clean = css => dropUrls(css.replace(/\/\*[\s\S]*?\*\//g, "")).replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, '""');

// the literal colors in one file's text (a .css file, or a page whose <style> blocks and style="" are read), one line each
const scan = (where, text) => {
  const found = [];
  const declaration = (label, d) => {
    const m = d.trim().match(/^([\w-]+)\s*:([\s\S]*)$/); if (!m || m[1].startsWith("--")) return;
    const lits = m[2].match(LITERAL) || [];
    if (!lits.length || /mask/i.test(m[1]) && lits.every(l => BLACK.test(l))) return;
    found.push(`${where}: ${label} { ${m[1]} } writes ${[...new Set(lits)].join(" ")}`);
  };
  const block = css => {
    const open = []; let buf = "";
    for (const ch of clean(css)) {
      if (ch === "{") { open.push(buf.trim()); buf = ""; continue; }
      if (ch !== ";" && ch !== "}") { buf += ch; continue; }
      declaration(open[open.length - 1] || "(top level)", buf); buf = "";
      if (ch === "}") open.pop();
    }
  };
  if (where.endsWith(".css")) block(text);
  else {
    for (const m of text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)) block(m[1]);
    for (const m of text.replace(/<script\b[\s\S]*?<\/script>/g, "").matchAll(/\sstyle="([^"]*)"/g)) for (const d of clean(m[1]).split(";")) declaration("style attribute", d);
  }
  return found;
};
if (require.main !== module) return module.exports = { scan };

const files = [src, path.join(src, "partials")].flatMap(d => fs.readdirSync(d).filter(f => /\.(html|css)$/.test(f)).map(f => path.join(d, f)));
const found = files.flatMap(f => scan(path.relative(src, f).replace(/\\/g, "/"), fs.readFileSync(f, "utf8")));
if (found.length) {
  console.log(found.join("\n"));
  console.log(`${found.length} literal colors in src/: an interface color is a role in tokens.css (var(--…)); a prop's own paint is a token on its selector (--name:#…)`);
  process.exit(1);
}
console.log(`colors: every color in src/ is named (${files.length} files)`);
