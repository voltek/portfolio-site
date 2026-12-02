// The copy detector: a piece two pages have lives once in src/partials/ (DESIGN.md, .claude/rules/design.md). It fails
// when a non-trivial line (40+ characters, whitespace aside) appears in two files of the page templates in src/ and the
// partials in src/partials/: a page that rewrites a partial's line instead of including it fails too. A copy kept on purpose goes in DELIBERATE with its line as is; an entry that no longer repeats fails too,
// so the list only holds what is still true. Runs first thing in tools/build.js (and so in checks).
// Usage: node tools/check-copies.js
const fs = require("fs"), path = require("path");
const src = path.join(__dirname, "..", "src");

const DELIBERATE = [
  // every page has it by nature, one line each
  '<meta name="viewport" content="width=device-width, initial-scale=1">',
  '<link rel="stylesheet" href="tokens.css">',
  "*{box-sizing:border-box;margin:0;padding:0}",
  '<a class="skip" href="#main">{{copy.aria.skip}}</a>',
  '<script type="application/json" id="calc-data">{{@calcData}}</script>',
  "const root = document.documentElement, $ = id => document.getElementById(id);",
  // Quick and Cartoon draw Skills and its detail each in its own world: only these lines of each version match
  '<ul class="stack" aria-label="{{copy.aria.stack}}">{{@stack}}</ul>',
  '<div class="tiers" id="tiers">{{@tiers}}</div>',
  '.more[aria-expanded="true"] svg{transform:rotate(180deg)}',
  ".dhead .more{margin-top:0;grid-column:1/-1;justify-self:start}",
  ".dots,.cols{grid-template-columns:repeat(var(--jobs),26px) 6px repeat(var(--builds),26px);column-gap:3px}",
  '/* the pill\'s "·" go before each phrase; the one that starts a line falls outside the clip (as in .stack) */',
  'const stuck = () => head.classList.toggle("stuck", head.getBoundingClientRect().top - sk.getBoundingClientRect().top > .5);',
  'addEventListener("scroll", stuck, { passive:true });',
  // Quick and the case studies: the case's chips, links, section heads and bar sit on other surfaces; these lines match
  ".chip i{width:8px;height:8px;border-radius:50%;flex:none}",
  ".tlink:hover{text-decoration-thickness:3px}",
  ".head{display:grid;grid-template-columns:minmax(0,4fr) minmax(0,8fr);gap:48px;align-items:end;padding-bottom:20px;border-bottom:2px solid var(--head-rule)}",
  '<nav aria-label="{{copy.aria.primary}}" id="nav">{{@nav}}</nav>',
  // Cartoon and Quick's world partials: Cartoon draws its bar, theme button and contact in its own world (other sizes,
  // strokes and surfaces); only these lines of each version match. Its theme and menu logic are the shared partials
  ".wrap{width:min(1240px,100% - 32px);margin:0 auto}",
  ".sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}",
  '.theme .sun,:root[data-theme="dark"] .theme .moon{display:none}',
  ':root[data-theme="dark"] .theme .sun{display:block}',
  '<button class="theme" id="theme" type="button" aria-label="{{copy.aria.toDark}}" data-to-dark="{{copy.aria.toDark}}" data-to-light="{{copy.aria.toLight}}">',
  '<svg class="moon" viewBox="0 0 20 20" aria-hidden="true"><path d="M15.5 12.6A6.5 6.5 0 017.4 4.5a6.5 6.5 0 108.1 8.1z" fill="currentColor"/></svg>',
  ".cv{position:relative;display:inline-block}",
  ".cv summary{list-style:none;cursor:pointer}",
  ".cv summary::-webkit-details-marker{display:none}",
  ".cv[open] .caret{transform:rotate(180deg)}",
  ".btn.copy .ok,.btn.copy.done .cp{display:none}",
];

const norm = l => l.trim().replace(/\s+/g, " ");
const seen = new Map();   // line → ["quick.html:12", "partials/bar-read.css:3", ...]
const files = [...fs.readdirSync(src).filter(f => f.endsWith(".html")).sort(),
  ...fs.readdirSync(path.join(src, "partials")).sort().map(f => `partials/${f}`)];
for (const f of files)
  fs.readFileSync(path.join(src, f), "utf8").split(/\r?\n/).forEach((raw, i) => {
    const l = norm(raw);
    if (l.length < 40) return;
    if (!seen.has(l)) seen.set(l, []);
    seen.get(l).push(`${f}:${i + 1}`);
  });
const pages = at => new Set(at.map(a => a.split(":")[0])).size;
const kept = new Set(DELIBERATE.map(norm));

const errors = [];
for (const [l, at] of seen) if (pages(at) > 1 && !kept.has(l))
  errors.push(`${at.join(" ")}: the same line in two files; share it from src/partials/ (or list it in DELIBERATE)\n    ${l.slice(0, 140)}`);
for (const l of kept) if (!seen.has(l) || pages(seen.get(l)) < 2)
  errors.push(`DELIBERATE lists a line no longer in two files: remove it\n    ${l.slice(0, 140)}`);

if (errors.length) { console.log(errors.join("\n")); console.log(`copies: ${errors.length} errors`); process.exit(1); }
console.log(`copies: 0 errors · ${kept.size} deliberate`);
