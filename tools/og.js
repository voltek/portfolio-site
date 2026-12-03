// Makes the 1200×630 images link previews show (LinkedIn, Slack, WhatsApp…), with Edge headless: the landing's
// assets/og.jpg and one per case study, assets/projects/<page>/og.jpg (DECISIONS.md → Share image), each also in
// Spanish beside it (og-es.jpg) for the /es/ pages.
// The landing: Quick's hero on the cobalt field (Alan): the name, role and profile.share.line on the left, the cut-out
// standing on the footer's rule on the right, as in the hero (comp B), and a footer with the domain and the stack.
// A case: the same field and footer, the case's name and its share.line (data/cases/<page>.js, **…** highlighted) on
// the left, and its share.shot standing on the rule in place of the cut-out, so the link shows the app, not the person.
// Every text comes from the data and none carries a date or a status. Each image's inputs (its page and the files it
// draws) have a fingerprint in data/og.lock.json: check-data warns when one changed and the image was not made again.
// A JPEG, not a PNG: with the photo a PNG weighs ~290 KB, too near WhatsApp's safe target.
// WhatsApp shows the large preview only for an image under 600 KB (safe target: 300 KB), 300 px wide or more.
const fs = require("fs"), os = require("os"), path = require("path"), crypto = require("crypto");
const root = path.join(__dirname, "..");
const { LANGS, withLang, shareFile, esc, md } = require("./pages/common.js");
const { copiesOf } = require("../lib/images.js");
const LOCK = "data/og.lock.json";

// every share image of the data, in every language: { out, html (to render, with file:/// paths), print (its inputs'
// fingerprint) }
const shareImages = data => LANGS.flatMap(l => withLang(l, () => imagesIn(data, l)));
const imagesIn = (data, lang) => {
  const p = data.profile, domain = p.links.site.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const make = (file, draw) => { const out = shareFile(file, lang);
    const files = [], rel = f => (files.push(f), f), abs = f => "file:///" + path.join(root, f).replace(/\\/g, "/");
    const html = draw(abs), sum = crypto.createHash("sha1").update(draw(rel));
    for (const f of files) sum.update(fs.readFileSync(path.join(root, f)));
    return { out, html, print: sum.digest("hex") };
  };
  const page = (url, style, body, stack, script = "") => `<!doctype html>
<html lang="${lang}" data-world="read" data-theme="light">
<head>
<meta charset="utf-8">
<link rel="stylesheet" href="${url("tokens.css")}">
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{width:1200px;height:630px;overflow:hidden;position:relative;background:var(--field);color:var(--on-field);font-family:var(--text)}
  h1{position:absolute;left:72px;z-index:1;font-family:var(--display);font-weight:800;letter-spacing:-.035em;line-height:.9}
  em{font-style:normal;background:var(--on-field);color:var(--field);padding:.02em .25em;-webkit-box-decoration-break:clone;box-decoration-break:clone}
  /* the rule runs to the right edge: the cut-out (or the phone) stands on it, past the edge as well */
  .rule{position:absolute;left:72px;right:0;bottom:110px;border-top:2px solid var(--field-rule)}
  .dom,.stack{position:absolute;bottom:52px;font-size:26px;font-weight:700;color:var(--on-field-2)}
  .dom{left:72px;letter-spacing:.01em}
  .dom::before{content:"";display:inline-block;width:12px;height:12px;border-radius:50%;background:var(--go);margin-right:12px;vertical-align:2px}
  .stack{right:72px;font-size:24px;font-weight:600}
${style}
</style>
</head>
<body>
${body}
  <div class="rule"></div>
  <p class="dom">${esc(domain)}</p>
  <p class="stack">${stack.map(esc).join(" · ")}</p>${script}
</body>
</html>`;

  // the landing: its share.line, only its **…** highlighted (Quick bolds the phrase whole; the image marks Alan's part)
  const [first, ...rest] = p.name.split(" ");
  const images = [make("assets/og.jpg", url => page(url, `
  h1{top:70px;font-size:132px}
  /* the cut-out stands on the rule, its far shoulder past the edge: only the name may reach it, never the small text */
  .cut{position:absolute;right:-110px;bottom:110px;height:500px;width:auto}
  .role{position:absolute;left:76px;top:340px;font-family:var(--display);font-weight:700;font-size:44px;letter-spacing:-.01em}
  .ai{position:absolute;left:76px;top:412px;font-size:34px;line-height:1.3}`, `
  <img class="cut" src="${url(copiesOf(p.cutout.src, true).full)}" alt="">
  <h1>${esc(first)}<br>${esc(rest.join(" "))}</h1>
  <p class="role">${esc(p.title)}</p>
  <p class="ai">${md(esc(p.share.line))}</p>`, p.stack))];

  // a case: who made it above its name, the line under it, the app's screen on the right
  for (const w of data.work.filter(x => x.links && x.links.caseStudy)) {
    const name = path.basename(w.links.caseStudy, ".html"), file = path.join(root, "data", "cases", `${name}.js`);
    const s = fs.existsSync(file) && require(file).share;
    if (!s) continue;
    images.push(make(`assets/projects/${name}/og.jpg`, url => page(url, `
  .who{position:absolute;left:76px;top:78px;font-family:var(--display);font-weight:700;font-size:30px;color:var(--on-field-2)}
  h1{top:128px;font-size:132px}
  /* the highlight never breaks: it moves whole to the next line */
  .line{position:absolute;left:76px;top:290px;width:700px;font-size:34px;line-height:1.45}
  .line em{white-space:nowrap}
  /* the phone stands behind the rule: only its top shows, as the cut-out's shoulders end at it */
  .phone{position:absolute;right:96px;top:58px;width:300px;height:462px;overflow:hidden;border:10px solid var(--go-ink);border-bottom:0;border-radius:40px 40px 0 0;background:var(--go-ink)}
  .phone img{display:block;width:100%;border-radius:30px 30px 0 0}`, `
  <div class="phone"><img src="${url(s.shot)}" alt=""></div>
  <p class="who">${esc(p.name)} · ${esc(p.title)}</p>
  <h1>${esc(w.name)}</h1>
  <p class="line">${md(esc(s.line))}</p>`, s.stack, `
<script>
  // a name or a line too long for its room shrinks until it clears the phone by 20 px, once the fonts are in
  document.fonts.ready.then(() => {
    const edge = document.querySelector(".phone").getBoundingClientRect().left - 20;
    const right = el => Math.max(...[el, ...el.querySelectorAll("em")].map(x => x.getBoundingClientRect().right));
    for (const el of document.querySelectorAll("h1, .line"))
      for (let px = parseFloat(getComputedStyle(el).fontSize); right(el) > edge && px > 12; px--) el.style.fontSize = px - 1 + "px";
  });
</script>`)));
  }
  return images;
};

module.exports = { LOCK, shareImages };

if (require.main === module) {
  const { spawnSync } = require("child_process");
  const EDGE = ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe"]
    .find(f => fs.existsSync(f));
  if (!EDGE) { console.log("Edge not found: the image is made with Edge headless"); process.exit(1); }
  const lockFile = path.join(root, LOCK), lock = fs.existsSync(lockFile) ? JSON.parse(fs.readFileSync(lockFile, "utf8")) : {};
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "portfolio-og-"));
  let failed = false;
  shareImages(require(path.join(root, "data", "portfolio.js"))).forEach(({ out, html, print }, i) => {
    // Edge draws into the temp folder: a failure leaves the committed image where it was
    const htmlFile = path.join(tmp, `og-${i}.html`), shot = path.join(tmp, `og-${i}.jpg`), target = path.join(root, out);
    fs.writeFileSync(htmlFile, html);
    spawnSync(EDGE, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
      "--window-size=1200,630", "--virtual-time-budget=3000", `--screenshot=${shot}`, "file:///" + htmlFile.replace(/\\/g, "/")]);
    if (!fs.existsSync(shot)) { console.log(`${out}  failed: Edge made no image`); failed = true; return; }
    fs.copyFileSync(shot, target);
    lock[out] = print;
    const kb = fs.statSync(target).size / 1024;
    console.log(`${out}  1200×630  ${kb.toFixed(1)} KB${kb > 300 ? "  · over 300 KB: WhatsApp may drop it" : ""}`);
  });
  fs.rmSync(tmp, { recursive: true, force: true });
  fs.writeFileSync(lockFile, JSON.stringify(lock, null, 2) + "\n");
  if (failed) process.exit(1);
}
