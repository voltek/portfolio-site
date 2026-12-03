// The Firefox and WebKit (Safari's engine) pass over the built pages, with Playwright: the one npm dev tool of the repo,
// local only and not in checks (where shots.js runs Edge on every change). Run it by hand before delivering a change to
// interaction, theme or motion. WebKit here is the engine, not Safari on an iPhone: taps, sticky heads and scroll on a
// phone stay a check by hand. Setup once: npm install, then npm run browsers:install.
//   node tools/browsers.js [--engine=firefox,webkit] [--out=<dir>] [--port=8095]
// Every page (EN and ES, and the 404 at a missing address), at 320, 390 and 1440, light and dark: JavaScript errors,
// failed requests, sideways scroll, text cut off by a clipping box (lost, at any width) and, from 360 px up (the
// floor of the design, DESIGN.md), text pushed out of its block and the card captures: below it a look that crowds
// stays. Then what only a real engine can show:
//   theme      the system theme changed live (no saved choice) is followed
//   finale     Cartoon's contact sparkles, once the finale lands, sit clear of its text and buttons
//   raised     Cartoon's raised buttons still answer a hover with reduced motion on (no lift, a deeper shadow)
//   viewer     a case's screenshot viewer opens in dark, with its picture loaded
//   video      a case's play button starts the demo video
// Captures of the finale, the hover, the viewer, the employer blocks and the episode cards go to --out to look at.
// Exit 1 if anything was found.
const fs = require("fs"), os = require("os"), path = require("path"), { spawn } = require("child_process");
let pw; try { pw = require("playwright"); } catch (e) { console.log("no Playwright: run npm install, then npm run browsers:install"); process.exit(2); }

const arg = (k, d) => (process.argv.find(a => a.startsWith(`--${k}=`)) || "").slice(k.length + 3) || d;
const engines = arg("engine", "firefox,webkit").split(","), port = +arg("port", 8095);
const out = path.resolve(arg("out", path.join(os.tmpdir(), "browsers")));
const site = path.join(__dirname, "..", "_site");
if (!fs.existsSync(site)) { console.log("no _site/ yet: run node tools/build.js first"); process.exit(2); }
if (engines.some(e => !["firefox", "webkit"].includes(e))) { console.log("--engine takes firefox, webkit or both"); process.exit(2); }
if (!Number.isInteger(port) || port < 1) { console.log("--port takes a number"); process.exit(2); }
// a run's captures replace the last run's: an old one left beside them would look current
fs.mkdirSync(out, { recursive:true });
for (const f of fs.readdirSync(out)) if (f.endsWith(".png")) fs.rmSync(path.join(out, f));

const base = `http://localhost:${port}/`;
const pages = [...fs.readdirSync(site).filter(f => f.endsWith(".html") && f !== "404.html"),
  ...fs.readdirSync(path.join(site, "es")).filter(f => f.endsWith(".html") && f !== "404.html").map(f => `es/${f}`)];
const cases = pages.filter(p => fs.readFileSync(path.join(site, p), "utf8").includes('class="lb'));
// below FLOOR a page is checked for errors, sideways scroll and lost text only: a look that crowds there stays
// (DESIGN.md → Layout; shots.js keeps the same FLOOR)
const WIDTHS = [320, 390, 1440], FLOOR = 360, THEMES = ["light", "dark"], found = [];
const fail = (where, what) => { found.push(`${where}: ${what}`); };
const shotName = s => s.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "");

// text that leaves its block: the employer blocks (Quick), the episode cards and their credits (Cartoon). It counts when
// something cuts it (a clipping box around it) or when it reaches 8 px past: a "·" ending a line a few px past the
// block's rule cuts nothing and reads fine (Alan). Text for screen readers only (.sr, a 1 px box) is never seen.
// loose: also the 8 px case, a crowded look, checked only from FLOOR up; text a clipping box cuts is lost at any width
const pushedOut = loose => [...document.querySelectorAll(".employer, .card, .credits")].flatMap(box => {
  const b = box.getBoundingClientRect(); if (!b.width) return [];
  const cut = el => { for (let a = el.parentElement; a; a = a.parentElement) if (getComputedStyle(a).overflowX !== "visible") return a.getBoundingClientRect(); return null; };
  return [...box.querySelectorAll("dt, dd, li, p, h3, b, a, span")].filter(el => { const r = el.getBoundingClientRect();
    if (!r.width || el.closest(".sr") || getComputedStyle(el).position === "absolute") return false;
    const c = cut(el);
    return (loose && (r.right > b.right + 8 || r.left < b.left - 8)) || (c && (r.right > c.right + 1 || r.left < c.left - 1)); })
    .map(el => `${box.className.split(" ")[0]} › "${el.textContent.trim().slice(0, 30)}"`); });

async function sweep(browser, engine) {
  for (const width of WIDTHS) for (const theme of THEMES) {
    const ctx = await browser.newContext({ viewport:{ width, height:900 }, colorScheme:theme });
    for (const p of [...pages, "missing", "es/missing"]) {
      const page = await ctx.newPage(), where = `${engine} ${p} ${width} ${theme}`, missing = p.endsWith("missing");
      page.on("pageerror", e => fail(where, `JS error: ${e.message}`));
      page.on("console", m => { if (m.type() === "error" && !(missing && /404|Not Found/.test(m.text()))) fail(where, `console: ${m.text()}`); });
      page.on("requestfailed", r => { const why = r.failure()?.errorText || "";
        if (!/abort|cancel/i.test(why)) fail(where, `request failed: ${r.url()} (${why})`); });
      page.on("response", r => { if (r.status() >= 400 && !(missing && r.url().split("?")[0] === base + p)) fail(where, `${r.status()} ${r.url()}`); });
      await page.goto(`${base}${p}?theme=${theme}`, { waitUntil:"load" });
      await page.waitForTimeout(300);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (wide > 0) fail(where, `scrolls sideways by ${wide} px`);
      for (const t of await page.evaluate(pushedOut, width >= FLOOR)) fail(where, `text out of its block: ${t}`);
      if (width >= FLOOR && width < 1440 && theme === "light" && !missing) for (const sel of [".employer", ".card"]) {
        const els = await page.locator(sel).filter({ visible:true }).all();
        for (const [i, el] of els.entries()) await el.screenshot({ path:path.join(out, shotName(`${engine}-${p}-${width}-${sel}-${i}`) + ".png") });
      }
      await page.close();
    }
    await ctx.close();
  }
}

async function theme(browser, engine) {
  for (const p of [...pages, "missing", "es/missing"]) {
    const ctx = await browser.newContext({ viewport:{ width:1440, height:900 }, colorScheme:"light" }), page = await ctx.newPage();
    await page.goto(base + p, { waitUntil:"load" });
    const before = await page.evaluate(() => [document.documentElement.dataset.theme, getComputedStyle(document.body).backgroundColor]);
    await page.emulateMedia({ colorScheme:"dark" }); await page.waitForTimeout(400);
    const after = await page.evaluate(() => [document.documentElement.dataset.theme, getComputedStyle(document.body).backgroundColor]);
    if (before[0] !== "light" || after[0] !== "dark") fail(`${engine} ${p} theme`, `system light → dark gave ${before[0]} → ${after[0]}`);
    else if (before[1] === after[1]) fail(`${engine} ${p} theme`, `the page's background stayed ${after[1]}`);
    await ctx.close();
  }
}

async function finale(browser, engine) {
  for (const p of pages.filter(p => /cartoon\.html$/.test(p))) for (const width of [390, 1440]) for (const t of THEMES) {
    const where = `${engine} ${p} ${width} ${t} finale`;
    const ctx = await browser.newContext({ viewport:{ width, height:900 }, colorScheme:t }), page = await ctx.newPage();
    await page.goto(`${base}${p}?theme=${t}`, { waitUntil:"load" });
    const landed = page.evaluate(() => new Promise(r => { document.getElementById("contact").addEventListener("landed", () => r(true), { once:true }); setTimeout(() => r(false), 6000); }));
    await page.locator("#contact").scrollIntoViewIfNeeded();
    if (!await landed) { fail(where, "the finale never landed"); await ctx.close(); continue; }
    await page.waitForTimeout(300);
    const bad = await page.evaluate(() => { const fin = document.getElementById("contact"), f = fin.getBoundingClientRect();
      const blocks = [...fin.querySelectorAll(".ring2, .droid-pal, .narrator, .bubble, .btn, .endcred, .bts")].map(el => el.getBoundingClientRect());
      const sparks = [...fin.querySelectorAll(".spark:not(.out)")];
      return { shown:sparks.length, bad:sparks.map(s => s.getBoundingClientRect()).filter(s =>
        s.left < f.left || s.right > f.right || s.top < f.top || s.bottom > f.bottom
        || blocks.some(b => s.right > b.left && s.left < b.right && s.bottom > b.top && s.top < b.bottom)).length }; });
    if (!bad.shown) fail(where, "no sparkle shown");
    if (bad.bad) fail(where, `${bad.bad} of ${bad.shown} sparkles touch text or a button, or leave the section`);
    await page.locator("#contact").screenshot({ path:path.join(out, shotName(`${engine}-${p}-${width}-${t}-finale`) + ".png") });
    await ctx.close();
  }
}

async function raised(browser, engine) {
  for (const p of pages.filter(p => /cartoon\.html$/.test(p))) for (const t of THEMES) {
    const where = `${engine} ${p} ${t} raised`;
    const ctx = await browser.newContext({ viewport:{ width:1440, height:900 }, colorScheme:t, reducedMotion:"reduce" }), page = await ctx.newPage();
    await page.goto(`${base}${p}?theme=${t}`, { waitUntil:"load" });
    const btn = page.locator(".title .ctas .btn").first();
    const look = () => btn.evaluate(b => [getComputedStyle(b).transform, getComputedStyle(b).boxShadow]);
    await page.mouse.move(0, 0); const rest = await look();
    await btn.hover(); await page.waitForTimeout(400); const hover = await look();
    if (hover[0] !== "none") fail(where, `the button moves on hover with reduced motion (${hover[0]})`);
    if (hover[1] === rest[1]) fail(where, "the hover shows nothing: same shadow as at rest");
    await btn.screenshot({ path:path.join(out, shotName(`${engine}-${p}-${t}-raised-hover`) + ".png") });
    await ctx.close();
  }
}

async function viewer(browser, engine) {
  for (const p of cases) for (const width of [390, 1440]) {
    const where = `${engine} ${p} ${width} viewer`;
    const ctx = await browser.newContext({ viewport:{ width, height:900 }, colorScheme:"dark" }), page = await ctx.newPage();
    await page.goto(`${base}${p}?theme=dark`, { waitUntil:"load" });
    await page.locator(".shot").first().click();
    await page.waitForTimeout(600);
    const st = await page.evaluate(() => { const lb = document.querySelector(".lb"), img = lb.querySelector("img");
      return { open:lb.open, loaded:img.complete && img.naturalWidth > 0, bg:getComputedStyle(lb).backgroundColor }; });
    if (!st.open) fail(where, "the viewer did not open");
    else if (!st.loaded) fail(where, "the viewer's picture did not load");
    await page.screenshot({ path:path.join(out, shotName(`${engine}-${p}-${width}-viewer-dark`) + ".png") });
    await page.keyboard.press("Escape"); await page.waitForTimeout(200);
    if (await page.evaluate(() => document.querySelector(".lb").open)) fail(where, "Escape did not close the viewer");
    await ctx.close();
  }
}

async function video(browser, engine) {
  for (const p of cases.filter(p => fs.readFileSync(path.join(site, p), "utf8").includes('class="play'))) {
    const where = `${engine} ${p} video`;
    const ctx = await browser.newContext({ viewport:{ width:1440, height:900 } }), page = await ctx.newPage();
    await page.goto(base + p, { waitUntil:"load" });
    await page.locator(".vid .play").first().click();
    await page.waitForTimeout(1500);
    const v = await page.evaluate(() => { const v = document.querySelector(".vid video");
      return { t:v.currentTime, paused:v.paused, err:v.error && v.error.code, controls:v.controls,
        mp4:v.canPlayType('video/mp4; codecs="avc1.42E01E"'), button:!!document.querySelector(".vid .play") }; });
    if (v.button || !v.controls) fail(where, "the play button stayed, or the controls did not come");
    if (!(v.t > 0) || v.paused) fail(where, `the video did not play (time ${v.t}, paused ${v.paused}, error ${v.err}, H.264 support "${v.mp4}")`);
    await ctx.close();
  }
}

(async () => {
  // another program on the port would answer for the site (on Windows, 8090 is often taken)
  if (await fetch(base).then(() => true, () => false)) { console.log(`port ${port} is taken by another program: pass --port=N`); process.exit(2); }
  const server = spawn(process.execPath, [path.join(__dirname, "serve.js"), `--port=${port}`], { stdio:"ignore" });
  try {
    for (let i = 0; ; i++) { try { await fetch(base); break; } catch (e) { if (i > 50) throw Error("tools/serve.js did not start"); await new Promise(r => setTimeout(r, 100)); } }
    for (const engine of engines) {
      const browser = await pw[engine].launch();
      for (const [name, step] of Object.entries({ sweep, theme, finale, raised, viewer, video })) {
        // a step that breaks (a timeout, a missing element) is a finding; the pass goes on with the next one
        const n = found.length; try { await step(browser, engine); } catch (e) { fail(`${engine} ${name}`, `the step broke: ${e.message.split("\n")[0]}`); }
        console.log(`${engine} ${name}: ${found.length - n ? `${found.length - n} found` : "ok"}`);
      }
      await browser.close();
    }
  } finally { server.kill(); }
  [...new Set(found)].forEach(f => console.log("  " + f));
  console.log(`captures: ${out}`);
  process.exit(found.length ? 1 : 0);
})().catch(e => { console.log(e.message); process.exit(2); });
