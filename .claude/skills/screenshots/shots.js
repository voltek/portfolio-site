// Captures and checks pages with Edge headless (Chrome on Linux), at real phone widths. Plain Node (22+, for WebSocket),
// no npm. The checks step of .github/workflows/checks.yml runs it with --check on every built page.
//   node .claude/skills/screenshots/shots.js <page.html or http://…>... [options]
//   (an address, for a page served by tools/serve.js: 404.html loads from the root, which a file cannot)
//   --width=390,1440  --theme=light,dark (default light)  --height=900  --query="open&today=2027-09-15"
//   --click=<css>   click it before capturing (repeatable, in order)
//   --el=<css>      capture only that element        --full   whole page, in pieces that stay readable
//   --check         no images                        --out=<dir>  --name=<suffix>
//   --missing       the addresses given are missing on purpose: their own 404 (with 404.html) is expected, not an error
//   --sweep         no images and no --width: one load per page and theme, then every width from 320 to 1920 px in
//                   steps of 10, measured: anything past the screen's sides, text cut off by a box that clips it or out
//                   of its card, a short label (button, chip, bar link) on two lines, pieces overlapping in a bar or a
//                   button group, labels under the case shots overlapping. Prints each defect with the widths where it
//                   shows. Loads with reduced motion only: errors that need the animations are --check's.
// Every page is first loaded with its animations on, on a 2x screen, for JavaScript errors, failed requests, sideways
// overflow and, from 360 px up, images stretched past their pixels (blurry); the images are taken at 1x with reduced motion, so they are
// settled. Exit 1 if anything was found.
const fs = require("fs"), os = require("os"), path = require("path"), { spawn } = require("child_process"), { pathToFileURL } = require("url");
const EDGE = [process.env.CHROME_PATH, "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe", "/usr/bin/google-chrome", "/usr/bin/chromium"].find(p => p && fs.existsSync(p));
const stop = why => { console.log(why); process.exit(2); };

const KNOWN = ["width", "theme", "height", "query", "click", "el", "full", "check", "out", "name", "missing", "sweep"], opt = { click:[] }, pages = [];
for (const a of process.argv.slice(2)) {
  const m = a.match(/^--([a-z]+)(?:=([\s\S]*))?$/);
  if (!m) pages.push(a);
  else if (!KNOWN.includes(m[1])) stop(`unknown option ${a}`);
  else if (m[1] === "click") opt.click.push(m[2]);
  else opt[m[1]] = m[2] ?? true;
  if (m && !["full", "check", "missing", "sweep"].includes(m[1]) && !m[2]) stop(`--${m[1]} needs a value`);
}
const isUrl = p => /^https?:\/\//.test(p);
// an address without its query or fragment, as the browser writes it ("http://host" → "http://host/")
const bare = u => { try { const x = new URL(u); return x.origin + x.pathname; } catch (e) { return u; } };
// the address the browser opens: the page's file or address, with the theme and --query added to its own query
const target = (page, theme) => { const u = new URL(isUrl(page) ? page : pathToFileURL(path.resolve(page)).href);
  u.searchParams.set("theme", theme); for (const [k, v] of new URLSearchParams(opt.query || "")) u.searchParams.set(k, v);
  return u.href; };
const missing = pages.filter(p => !isUrl(p) && !fs.existsSync(p));
if (!EDGE) stop("no Edge found: set CHROME_PATH");
if (!pages.length) stop("which page?");
if (missing.length) stop(`no such page: ${missing.join(", ")}`);
const widths = (opt.width || "390,1440").split(",").map(Number), themes = (opt.theme || "light").split(","), height = +(opt.height || 900);
const out = path.resolve(opt.out || "."), PIECE = 1600;
if (themes.some(t => !["light", "dark"].includes(t))) stop("--theme takes light, dark or both");
// images are named after the page, and after its folder too when two pages share the name
// (an address: its path, "es/missing" → "es-missing")
const base = p => path.basename(p, ".html"), urlName = p => new URL(p).pathname.replace(/^\/|\.html$|\/$/g, "").replace(/\//g, "-") || "index";
const names = new Map(pages.map(p => [p, isUrl(p) ? urlName(p) : pages.some(q => !isUrl(q) && path.resolve(q) !== path.resolve(p) && base(q) === base(p))
  ? `${path.basename(path.dirname(path.resolve(p)))}-${base(p)}` : base(p)]));
if (!opt.sweep && new Set(names.values()).size < names.size) stop("two pages would save over each other: capture them with different --out");
if (widths.some(w => !(w > 0)) || !(height > 0)) stop("--width and --height take numbers");
if (opt.sweep && ["width", "el", "full", "check", "out", "name"].some(k => opt[k])) stop("--sweep sets its own widths and takes no images: drop --width, --el, --full, --check, --out and --name");
if (!opt.check && !opt.sweep) fs.mkdirSync(out, { recursive:true });

const profile = fs.mkdtempSync(path.join(os.tmpdir(), "shots-"));
const edge = spawn(EDGE, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files", "--no-first-run",
  ...(process.env.CI ? ["--no-sandbox"] : []), "--remote-debugging-port=0", `--user-data-dir=${profile}`, "about:blank"], { stdio:["ignore", "ignore", "pipe"] });
const gone = new Promise(r => { edge.once("exit", r); edge.once("error", r); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const limit = (p, ms, what) => { let t;
  return Promise.race([p, new Promise((_, no) => { t = setTimeout(() => no(Error(`${what} took over ${ms / 1000} s`)), ms); })]).finally(() => clearTimeout(t)); };

// what each step runs inside the page
const inPage = (fn, ...args) => `(${fn})(${args.map(a => JSON.stringify(a)).join(",")})`;
// elements past the right edge that no ancestor clips: the ones that make the page scroll sideways
const overflow = w => {
  const d = document.documentElement, over = Math.max(d.scrollWidth, innerWidth); if (over <= w) return null;
  const clipped = e => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).overflowX !== "visible") return true; };
  const name = e => e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + [...e.classList].map(c => "." + c).join("");
  const who = [...document.body.querySelectorAll("*")].filter(e => e.getBoundingClientRect().right > w + 1 && !clipped(e));
  return `${over} px (${who.slice(-3).map(name).join(", ") || "no element found"})`;
};
const click = css => { const e = document.querySelector(css); if (!e) throw Error("--click matches nothing: " + css); e.click(); };
const box = css => {
  const e = document.querySelector(css); if (!e) throw Error("--el matches nothing: " + css);
  const r = e.getBoundingClientRect(); if (!r.width || !r.height) throw Error("--el is not visible: " + css);
  const x = Math.max(0, r.x - 12), y = Math.max(0, r.y + scrollY - 12);
  return { x, y, width:r.right + 12 - x, height:r.bottom + scrollY + 12 - y, scale:1 };
};
// images shown larger than their pixels allow on this screen (the check pass runs at 2x): blurry. Over 1.2x is reported:
// a large copy can only be as wide as its original (the cut-out, 1448 px, is 1.1x on the widest 2x screens). The file's
// own pixels come from loading the same URL again without srcset (from the cache); naturalWidth is already divided by
// the density srcset picked, so it is the image's size in CSS px. Vector images (SVG) never blur and are left out.
const STRETCH = 1.2;
// below FLOOR a page is checked for errors and sideways scroll only: a look that crowds there stays (DESIGN.md →
// Layout; tools/browsers.js keeps the same FLOOR)
const FLOOR = 360;
// the sweep: from, to, step (px)
const SWEEP = [320, 1920, 10];
const stretched = async max => (await Promise.all([...document.images].filter(i => i.complete && i.naturalWidth && i.getClientRects().length
  && !/\.svg([?#]|$)|^data:image\/svg/i.test(i.currentSrc || i.src)).map(async i => {
  const px = new Image(); px.src = i.currentSrc || i.src; await px.decode().catch(() => {}); if (!px.naturalWidth) return null;
  // the content box in layout px (not the box on screen: a rotated image's box is wider than the image)
  const cs = getComputedStyle(i), w = i.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight),
    h = i.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom), iw = i.naturalWidth, ih = i.naturalHeight;
  // how much the image is scaled from its CSS size to the size drawn; "fill" stretches each side on its own
  const fit = cs.objectFit, contain = Math.min(w / iw, h / ih);
  const drawn = fit === "fill" ? Math.max(w / px.naturalWidth, h / px.naturalHeight)
    : iw / px.naturalWidth * (fit === "cover" ? Math.max(w / iw, h / ih) : fit === "contain" ? contain : fit === "scale-down" ? Math.min(1, contain) : 1);
  const k = drawn * devicePixelRatio;
  return k > max ? `${px.src.split("/").pop()} ×${k.toFixed(2)}` : null;
}))).filter(Boolean);
// the images on screen finish loading before a capture, with or without the walk
const settle = async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  for (let k = 0; k < 30 && [...document.images].some(i => !i.complete && i.getClientRects().length); k++) await wait(100);
  await wait(200);
};
// through the whole page and back: lazy images load, and whatever appears on scroll has appeared
const walk = async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight) { scrollTo({ top:y, behavior:"instant" }); await wait(60); }
  scrollTo({ top:0, behavior:"instant" });
};

// what the width sweep reads at one width, one line per defect. Text hidden on purpose (.sr, a box of 1 px) is left out;
// below FLOOR only what is cut off counts: text past its box is read only where the box clips it, short labels may wrap
const sweep = async (w, floor) => {
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  const out = new Set();
  const name = e => e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + [...e.classList].map(c => "." + c).join("");
  // the element, its parent and its first words: enough to find it
  const path = e => (e.parentElement && e.parentElement !== document.body ? name(e.parentElement) + " > " : "") + name(e)
    + ` "${e.textContent.trim().replace(/\s+/g, " ").slice(0, 30)}"`;
  // a box of display:contents has none of its own: it is shown when something in it is
  const shown = e => getComputedStyle(e).display === "contents" ? [...e.children].some(shown)
    : e.getClientRects().length && e.checkVisibility({ opacityProperty:true, visibilityProperty:true });
  const sr = e => { if (e.closest(".sr")) return true;
    for (let p = e; p && p !== document.body; p = p.parentElement) { if (getComputedStyle(p).display === "contents") continue;
      const r = p.getBoundingClientRect(); if (r.width <= 1 && r.height <= 1) return true; } };
  const clipped = e => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).overflowX !== "visible") return true; };
  const all = [...document.body.querySelectorAll("*")].filter(e => !sr(e) && shown(e));
  // 1. past the screen's sides
  for (const e of all) { const r = e.getBoundingClientRect(); if (r.width && (r.right > w + 1 || r.left < -1) && !clipped(e))
    out.add(`past the side: ${path(e)}`); }
  // 2. text past an edge, each axis on its own. Sideways: its own box where it is painted (a background or a border),
  // then the nearest box that clips it or is painted, else the screen; up and down: the nearest box that clips it. Cut
  // off where that box clips, out of its box where it is painted; text that runs into plain page or padding is not read,
  // nor a box that scrolls on that axis (the screenshot tracks show the rest when scrolled).
  const hid = v => v === "hidden" || v === "clip", rolls = v => v === "auto" || v === "scroll";
  const paints = cs => cs.display !== "inline" && (cs.backgroundColor !== "rgba(0, 0, 0, 0)" || cs.backgroundImage !== "none"
    || parseFloat(cs.borderLeftWidth) || parseFloat(cs.borderRightWidth));
  for (const e of all) { const texts = [...e.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()); if (!texts.length) continue;
    // a label placed on purpose (absolute: a tag that hangs off its card, a stop's name beside its dot) is read
    // against its own box, a box that clips it and the screen only
    const placed = /absolute|fixed/.test(getComputedStyle(e).position), edges = [];
    let x = true;
    for (let p = e; p && p !== document.documentElement; p = p.parentElement) { const cs = getComputedStyle(p);
      if (cs.display === "contents") continue;
      if (rolls(cs.overflowX)) { x = false; break; }
      if (hid(cs.overflowX)) { edges.push({ box:p, x:true, cut:true }); x = false; break; }
      if (paints(cs) && (p === e || !placed)) { edges.push({ box:p, x:true }); if (p !== e) { x = false; break; } } }
    if (x) edges.push({ box:null, x:true });
    for (let p = e; p && p !== document.documentElement; p = p.parentElement) { const cs = getComputedStyle(p);
      if (cs.display === "contents") continue;
      if (rolls(cs.overflowY)) break;
      if (hid(cs.overflowY)) { edges.push({ box:p, x:false, cut:true }); break; } }
    // a quarter of the type's size to spare up and down: a line's box is taller than its letters, so a tight heading is not cut
    const em = parseFloat(getComputedStyle(e).fontSize) / 4;
    const rects = texts.flatMap(n => { const g = document.createRange(); g.selectNodeContents(n); return [...g.getClientRects()].filter(r => r.width > 0.5); });
    for (const { box, x, cut } of edges) { if (!cut && w < floor) continue;
      const r = box ? box.getBoundingClientRect() : { left:0, right:w }, cs = box ? getComputedStyle(box) : null, b = s => cs ? parseFloat(cs[s]) : 0;
      const past = x ? rects.some(t => t.right > r.right - b("borderRightWidth") + 1 || t.left < r.left + b("borderLeftWidth") - 1)
        : rects.some(t => t.bottom > r.bottom - b("borderBottomWidth") + em || t.top < r.top + b("borderTopWidth") - em);
      if (past) out.add(`${cut ? "text cut off" : "text out of its box"}: ${path(e)}`); } }
  // 3. a short label (40 characters at most: a card that is a button is not one) broken onto two lines
  const lines = e => { const rs = [];
    const tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); for (let n; (n = tw.nextNode());) {
      if (!n.textContent.trim() || sr(n.parentElement) || !shown(n.parentElement)) continue;
      const g = document.createRange(); g.selectNodeContents(n); rs.push(...[...g.getClientRects()].filter(r => r.width > 0.5)); }
    rs.sort((a, b) => a.top - b.top); let k = 0, bottom = -1e9;
    for (const r of rs) if (r.top >= bottom - 2) { k++; bottom = r.bottom; } else bottom = Math.max(bottom, r.bottom);
    return k; };
  const LABELS = "button, .btn, .chip, .chips > li, .hchips > *, nav a, .topbar a, .sbtn";
  if (w >= floor) for (const e of all) if (e.matches(LABELS) && e.textContent.trim().length <= 40 && lines(e) > 1) out.add(`label on two lines: ${path(e)}`);
  // 4. overlaps inside a bar or a button group, and between the labels that hang under the case shots (a crowded look
  // below FLOOR stays). A tilted label's box is wider than the label: 3 px of it may meet the next one
  const GROUPS = [[".topbar, nav.top, .ctas, .chips, .hchips", "a, button, li, .nm, img", 1], [".shots", ".lbl", 3]];
  if (w >= floor) for (const [groups, pieces, slack] of GROUPS) for (const g of document.querySelectorAll(groups)) { if (!shown(g)) continue;
    const items = [...g.querySelectorAll(pieces)].filter(e => shown(e) && !sr(e));
    const top = items.filter(e => !items.some(o => o !== e && o.contains(e)));
    for (let i = 0; i < top.length; i++) for (let j = i + 1; j < top.length; j++) {
      const a = top[i].getBoundingClientRect(), b = top[j].getBoundingClientRect();
      if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > slack && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > slack)
        out.add(`overlap in ${name(g)}: ${path(top[i])} × ${path(top[j])}`); } }
  return [...out];
};

(async () => {
  let found = false;
  try {
    const started = new Promise((yes, no) => { let s = "";
      edge.stderr.on("data", d => { s += d; const m = s.match(/(ws:\/\/\S+)\r?\n/); if (m) yes(m[1]); });
      gone.then(() => no(Error(`Edge closed before starting: ${s.slice(-200)}`))); });
    const ws = new WebSocket(await limit(started, 15000, "starting Edge"));
    await limit(new Promise((yes, no) => { ws.onopen = yes; ws.onerror = () => no(Error("no connection to Edge")); }), 10000, "connecting to Edge");
    let id = 0; const waiting = new Map(), listeners = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data), w = waiting.get(m.id);
      if (w) { waiting.delete(m.id); m.error ? w[1](Error(m.error.message)) : w[0](m.result); } else listeners.get(m.sessionId)?.(m); };
    let lost = false; ws.onclose = () => { lost = true; for (const [, no] of waiting.values()) no(Error("Edge closed")); };
    const send = (method, params = {}, sessionId) => limit(new Promise((yes, no) => {
      waiting.set(++id, [yes, no]); ws.send(JSON.stringify({ id, method, params, sessionId })); }), 30000, method);

    // a fresh context per load: nothing a click stored in one capture reaches the next
    const open = async (page, width, theme, still, errors) => {
      const { browserContextId } = await send("Target.createBrowserContext");
      const { targetId } = await send("Target.createTarget", { url:"about:blank", browserContextId });
      const { sessionId } = await send("Target.attachToTarget", { targetId, flatten:true });
      const cdp = (method, params) => send(method, params, sessionId);
      const run = async js => { const r = await cdp("Runtime.evaluate", { expression:js, returnByValue:true, awaitPromise:true });
        if (r.exceptionDetails) throw Error((r.exceptionDetails.exception?.description || r.exceptionDetails.text).split("\n")[0]);
        return r.result.value; };
      const seen = new Set(); let onLoad;
      listeners.set(sessionId, ({ method, params }) => {
        if (method === "Page.lifecycleEvent" && params.name === "load") { seen.add(params.loaderId); onLoad?.(); }
        if (method === "Runtime.exceptionThrown") { const d = params.exceptionDetails;
          errors.add(`${(d.exception?.description || d.text).split("\n")[0]} @${d.lineNumber + 1}`); }
        if (method === "Runtime.consoleAPICalled" && params.type === "error") errors.add("console.error: " + params.args.map(a => a.value ?? a.description).join(" "));
        // with --missing, an address's own 404 is what was asked for (it answers with 404.html)
        if (method === "Log.entryAdded" && params.entry.level === "error" && !(opt.missing && isUrl(page) && bare(params.entry.url || "") === bare(page))) errors.add(`${params.entry.text} ${params.entry.url || ""}`.trim());
      });
      for (const d of ["Page", "Runtime", "Log"]) await cdp(`${d}.enable`);
      await cdp("Page.setLifecycleEventsEnabled", { enabled:true });
      await cdp("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor:still ? 1 : 2, mobile:width < 900 });
      await cdp("Emulation.setEmulatedMedia", { features:[{ name:"prefers-reduced-motion", value:still ? "reduce" : "no-preference" },
        { name:"prefers-color-scheme", value:theme }] });
      const close = () => { listeners.delete(sessionId); return send("Target.disposeBrowserContext", { browserContextId }); };
      // the walk is skipped for a capture of the first screen: it adds nothing there
      const ready = async (scroll = true) => {
        const { loaderId, errorText } = await cdp("Page.navigate", { url:target(page, theme) });
        if (errorText) throw Error(`the page did not open: ${errorText}`);
        // this navigation's load, never a late one of the blank page
        await limit(new Promise(r => { onLoad = () => seen.has(loaderId) && r(); onLoad(); }), 15000, "loading the page");
        await run("document.fonts.ready.then(() => 1)"); await sleep(300);
        for (const css of opt.click) { await run(inPage(click, css)); await sleep(still ? 300 : 900); }
        if (scroll) await run(inPage(walk));
        await run(inPage(settle));
      };
      return { cdp, run, ready, close };
    };

    // the width sweep: one load per page and theme, then the screen steps through every width, measured only
    if (opt.sweep) for (const page of pages) for (const theme of themes) {
      if (lost) throw Error("Edge closed");
      const errors = new Set(), at = new Map();
      try { const p = await open(page, SWEEP[0], theme, true, errors);
        try { await p.ready(true);
          for (let w = SWEEP[0]; w <= SWEEP[1]; w += SWEEP[2]) {
            await p.cdp("Emulation.setDeviceMetricsOverride", { width:w, height, deviceScaleFactor:1, mobile:w < 900 });
            for (const d of await p.run(inPage(sweep, w, FLOOR))) at.set(d, [...(at.get(d) || []), w]);
          } } finally { await p.close().catch(() => {}); }
      } catch (e) { found = true; console.log(`FAILED ${names.get(page)} ${theme}: ${e.message}`); }
      if (errors.size || at.size) found = true;
      const spans = ws => ws.reduce((s, w) => { const l = s[s.length - 1]; if (l && w - l[1] === SWEEP[2]) l[1] = w; else s.push([w, w]); return s; }, [])
        .map(([a, b]) => a === b ? a : `${a}–${b}`).join(", ");
      console.log(`${names.get(page)} ${theme}, ${SWEEP[0]}–${SWEEP[1]} px: ${errors.size ? "ERRORS " + [...errors].join(" | ") : "no errors"} · ${at.size ? at.size + " defects" : "no defects"}`);
      for (const [d, ws] of at) console.log(`  ${d} at ${spans(ws)}`);
    }
    else for (const page of pages) for (const width of widths) {
      if (lost) throw Error("Edge closed");
      const errors = new Set(), over = new Set(), blur = new Set();
      const load = async (theme, still, then) => { const p = await open(page, width, theme, still, errors);
        try { await p.ready(!still || !!(opt.full || opt.el)); const o = await p.run(inPage(overflow, width)); if (o) over.add(o);
          if (!still && width >= FLOOR) (await p.run(inPage(stretched, STRETCH))).forEach(b => blur.add(b));
          await then?.(p); } finally { await p.close().catch(() => {}); } };
      // one page that fails still reports what it logged, and the rest are checked
      try {
        for (const theme of themes) await load(theme, false);
        for (const theme of opt.check ? [] : themes) await load(theme, true, async p => {
          const clips = [];
          if (opt.el) clips.push(await p.run(inPage(box, opt.el)));
          else if (opt.full) { const h = await p.run("document.documentElement.scrollHeight");
            for (let y = 0; y < h; y += PIECE) clips.push({ x:0, y, width, height:Math.min(PIECE, h - y), scale:1 }); }
          else clips.push({ x:0, y:0, width, height, scale:1 });
          for (const [k, clip] of clips.entries()) {
            // beyond the viewport only when the clip leaves it: Edge enlarges the view for that, which an
            // IntersectionObserver reads as a scroll, so a part that watches the scroll shows its scrolled state
            const beyond = clip.x + clip.width > width || clip.y + clip.height > height;
            const { data } = await p.cdp("Page.captureScreenshot", { format:"png", captureBeyondViewport:beyond, clip });
            const file = path.join(out, [names.get(page), width, theme, opt.name, clips.length > 1 && k + 1].filter(Boolean).join("-") + ".png");
            fs.writeFileSync(file, Buffer.from(data, "base64")); console.log(`saved ${file}`);
          }
        });
      } catch (e) { found = true; console.log(`FAILED ${names.get(page)} at ${width}: ${e.message}`); }
      if (errors.size || over.size || blur.size) found = true;
      console.log(`${names.get(page)} at ${width}: ${errors.size ? "ERRORS " + [...errors].join(" | ") : "no errors"} · ${over.size ? "OVERFLOWS to " + [...over].join(" | ") : "no overflow"}${blur.size ? " · STRETCHED on a 2x screen " + [...blur].join(" | ") : ""}`);
    }
    await send("Browser.close").catch(() => {});
  } catch (e) { console.log(`FAILED: ${e.message}`); found = true; edge.kill(); }
  // Edge is this script's child: it is closed, or killed, before the script ends
  try { await limit(gone, 5000, "closing Edge"); }
  catch (e) { console.log(e.message); edge.kill(); }
  try { fs.rmSync(profile, { recursive:true, force:true, maxRetries:10, retryDelay:100 }); } catch { console.log(`left behind: ${profile}`); }
  process.exit(found ? 1 : 0);
})();
