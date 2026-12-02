// Where a group of items wraps: loads a page in a frame at every width from --from to --to and prints each width where
// its rows change ("/" between rows, items by their first word). Plain Node, Edge headless, no npm.
//   node .claude/skills/screenshots/rows.js <page.html> --group=<css> [--items=<css>] [--from=300] [--to=1440] [--step=10]
// --items picks the items inside the group (default: its children). Items that overlap vertically by half the shorter
// one share a row; an item with no box of its own (display:contents) counts as its children, a hidden one is skipped.
const fs = require("fs"), os = require("os"), path = require("path"), { spawnSync } = require("child_process"), { pathToFileURL } = require("url");
const EDGE = [process.env.CHROME_PATH, "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe"].find(p => p && fs.existsSync(p));
const stop = why => { console.log(why); process.exit(2); };

const opt = { from:"300", to:"1440", step:"10" }, pages = [];
for (const a of process.argv.slice(2)) {
  const m = a.match(/^--(group|items|from|to|step)=([\s\S]*)$/);
  if (m && !m[2]) stop(`--${m[1]} needs a value`);
  if (m) opt[m[1]] = m[2]; else if (a.startsWith("--")) stop(`unknown option ${a}`); else pages.push(a);
}
if (!EDGE) stop("no Edge found: set CHROME_PATH");
if (pages.length !== 1 || !fs.existsSync(pages[0])) stop("one page that exists, please");
if (!opt.group) stop("--group=<css> is required");
const [from, to, step] = [opt.from, opt.to, opt.step].map(Number);
if (!(from > 0 && to >= from && step > 0)) stop("--from, --to and --step take numbers, from ≤ to");

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "rows-"));
const cfg = { url:pathToFileURL(path.resolve(pages[0])).href, group:opt.group, items:opt.items || null, from, to, step };
fs.writeFileSync(path.join(tmp, "rows.html"), `<!DOCTYPE html><html><head><title>rows</title></head><body><pre id="o"></pre><div id="h"></div><script>
const c = ${JSON.stringify(cfg).replace(/</g, "\\u003c")}, out = [];
const name = e => (e.textContent.trim().split(/\\s+/)[0] || e.getAttribute("aria-label") || e.getAttribute("class") || e.tagName).slice(0, 12);
(async () => { try {
  const widths = [];
  for (let w = c.from; w <= c.to; w += c.step) widths.push(w);
  if (widths.at(-1) !== c.to) widths.push(c.to);
  let prev = "";
  for (const w of widths) {
    const f = document.createElement("iframe");
    f.style.cssText = "border:0;height:900px;width:" + w + "px";
    h.replaceChildren(f);
    await new Promise(r => { f.onload = r; f.src = c.url; });
    await f.contentDocument.fonts.ready;
    await new Promise(r => setTimeout(r, 150));
    const g = f.contentDocument.querySelector(c.group);
    let s;
    if (!g) s = "no " + c.group;
    else {
      const rows = [];
      const boxes = e => f.contentWindow.getComputedStyle(e).display === "contents" ? [...e.children].flatMap(boxes)
        : e.getClientRects().length ? [e] : [];
      for (const e of [...(c.items ? g.querySelectorAll(c.items) : g.children)].flatMap(boxes)) {
        const { top:t, bottom:b } = e.getBoundingClientRect();
        let row = rows.find(r => Math.min(r.b, b) - Math.max(r.t, t) > Math.min(r.b - r.t, b - t) / 2);
        if (!row) rows.push(row = { t, b, n:[] });
        row.n.push(name(e));
      }
      s = rows.sort((x, y) => x.t - y.t).map(r => r.n.join("+")).join(" / ");
    }
    if (s !== prev) out.push(w + ": " + s), prev = s;
  }
  o.textContent = out.join("\\n");
} catch (e) { o.textContent = "failed: " + e.message; } })();
</script></body></html>`);

const run = spawnSync(EDGE, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files", "--no-first-run",
  `--user-data-dir=${path.join(tmp, "profile")}`, "--virtual-time-budget=600000", "--dump-dom",
  pathToFileURL(path.join(tmp, "rows.html")).href], { encoding:"utf8", timeout:280000, maxBuffer:64 << 20 });
const m = (run.stdout || "").match(/<pre id="o">([\s\S]*?)<\/pre>/);
try { fs.rmSync(tmp, { recursive:true, force:true, maxRetries:10 }); } catch { console.log(`left behind: ${tmp}`); }
if (!m || !m[1].trim()) stop(`Edge returned no rows${run.error ? `: ${run.error.message}` : ""}`);
console.log(m[1].replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&"));
