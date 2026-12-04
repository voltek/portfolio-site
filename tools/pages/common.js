// Helpers every page renderer shares: escaping, the **…** highlight, computed values marked for the browser to
// recompute (data-calc), the SEO head and the small data set the browser needs for that recomputation.
const C = require("../../lib/calc.js");
const IMG = require("../../lib/images.js");

// The language of the page being drawn: build.js draws each page once per language inside withLang(); outside it
// (the CV, og.js) it is English. A site text is a plain string (a name), or { en, es }, of which tr() gives the page's
// language; a Spanish page with a text still missing its Spanish stops the build (check-data counts them).
const LANGS = ["en", "es"];
let LANG = "en";
const lang = () => LANG;
const withLang = (l, f) => { const was = LANG; LANG = l; try { return f(); } finally { LANG = was; } };
const tr = s => {
  if (!(s && typeof s === "object" && typeof s.en === "string")) return s;
  if (typeof s[LANG] !== "string") throw new Error(`no ${LANG} for "${s.en.slice(0, 60)}"`);
  return s[LANG];
};
// a proof row keeps its label and note plain, their Spanish beside them in es: { label, note } (check-data): the row in
// the page's language
const proofRow = r => { if (LANG === "en") return r;
  if (!r.es) throw new Error(`no ${LANG} for the proof row "${r.label}"`);
  return { ...r, ...r[LANG] }; };
// a name in the page's language: cv.terms holds the Spanish of every skill, stack or place name that changes (DATA.md)
const TERMS = require("../../data/portfolio.js").cv.terms;
const term = s => LANG === "es" && typeof s === "string" && TERMS[s] || s;
// every text a page draws goes through esc(): the page's language, then its name in that language, escaped
const esc = s => String(term(tr(s))).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// a skill's name: "Google Maps · Places" never breaks before its dot
const skillName = s => esc(s).replace(/ · /g, "&nbsp;· ");
// a stack in one line, plain text (the CV: an ATS reads it) or HTML for the pages, where no name breaks in two and no line
// starts with "·"
const stackLine = list => list.join(" · ");
const stackHtml = list => list.map((t, i) => `<span class="nb">${esc(t)}${i < list.length - 1 ? "&nbsp;·" : ""}</span>`).join(" ");
// **…** → the page's highlight (Quick: <em>)
const md = (s, tag = "em") => s.replace(/\*\*(.+?)\*\*/g, `<${tag}>$1</${tag}>`);

// The context of one build: the data, the build day and what is computed once from both.
const context = (data, now) => ({ data, now, careerYears: C.careerYears(data, now), androidYears: C.androidYears(data, now), lang: LANG });

// is this place (or employer) still running? Only then can its length change after the build.
const open = (data, id) => {
  const w = data.work.find(x => x.id === id) || data.employers[id];
  return w.end == null;
};
const lapseOf = (ctx, id) => {
  const w = ctx.data.work.find(x => x.id === id) || ctx.data.employers[id];
  return C.lapse(w.start, w.end, ctx.now, ctx.lang);
};

// A computed value as HTML: the build-day value, marked so live.js recomputes it on the reading day.
// Values that can no longer change (a finished place) go out as plain text.
const calc = {
  career: ctx => `<span data-calc="career">${ctx.careerYears}</span>`,
  android: ctx => `<span data-calc="android">${ctx.androidYears}</span>`,
  lapse: (ctx, id) => open(ctx.data, id) ? `<span data-calc="lapse" data-id="${id}">${lapseOf(ctx, id)}</span>` : lapseOf(ctx, id),
  // a skill's length on the pages (C.skillLength: "7+ yrs" or nothing); marked while a place that adds years still runs
  len: (ctx, i) => {
    const s = ctx.data.skills[i], v = C.skillLength(s, ctx.data, ctx.now, ctx.lang);
    const emp = r => { const w = ctx.data.work.find(x => x.id === (r.id || r)); return w && w.employer && ctx.data.employers[w.employer].end == null; };
    const live = s.len !== false && s.at.some(r => typeof r === "object" ? !r.part && r.end === undefined && open(ctx.data, r.id) : open(ctx.data, r) || (s.span && emp(r)));
    return live ? `<span data-calc="skill-len" data-i="${i}">${v}</span>` : v;
  },
  // a place's years, short ("’20–26"), for the place matrix's column heads and key line
  years: (ctx, w) => { const v = C.yearSpanShort([w], ctx.now);
    return w.end == null ? `<span data-calc="years-short" data-ids="${w.id}">${v}</span>` : v; }
};

// "AH": the bar's mark where the name does not fit (Cartoon on phones, Quick's world at the narrowest)
const initials = name => { const [first, ...rest] = name.split(" "); return first[0] + rest.join(" ")[0]; };

// A roadmap step's status on the landing: "designed" is drawn as "next" there; only the case tells them apart.
const landingStatus = s => s === "designed" ? "next" : s;

// The Skills rows in reading order, on Quick, Cartoon and the CV: the levels, with the AI skills in a row of their own
// after Strong and the XML Views era last. An empty row is left out; each keeps the data's order.
const skillRows = list => {
  const level = lv => list.filter(s => !s.legacy && !s.ai && s.level === lv);
  return [["core", level("core")], ["strong", level("strong")], ["ai", list.filter(s => s.ai && !s.legacy)], ["familiar", level("familiar")], ["legacy", list.filter(s => s.legacy)]].filter(([, l]) => l.length);
};

// The Skills detail's place matrix, shared by Quick and Cartoon (each draws it in its own world): the places as columns,
// client jobs oldest first and then own builds, and per skill how each place used it: "on", "part" (some of the time,
// the hollow dot) or "". say() is what the dots tell a screen reader, with the legend's words.
const matrix = data => {
  const jobs = data.work.filter(w => w.type === "job"), builds = data.work.filter(w => w.type === "project");
  const places = [...jobs, ...builds];
  const state = s => places.map(w => { const r = s.at.find(r => (typeof r === "string" ? r : r.id) === w.id); return !r ? "" : r.part ? "part" : "on"; });
  const say = (s, legend) => { const st = state(s), names = test => places.filter((w, i) => test(w, st[i])).map(w => term(w.name));
    return [[legend.client, names((w, x) => x === "on" && w.type === "job")], [legend.own, names((w, x) => x === "on" && w.type === "project")], [legend.part, names((w, x) => x === "part")]]
      .filter(([, n]) => n.length).map(([k, n]) => `${tr(k)}: ${n.join(", ")}.`).join(" "); };
  return { jobs, builds, places, state, say };
};

// {places}: how many client places an employer has (the cards Quick lists under its note), in words
const placesWord = (data, id) => {
  const n = data.work.filter(w => w.employer === id && w.type === "job").length, word = (data.copy.experience.count || {})[n];
  if (!word) throw new Error(`employers.${id}: no copy.experience.count[${n}] for {places}`);
  return tr(word);
};
// A text from the data as HTML: escaped, highlighted, its templates filled. `id` is the entry {lapse} refers to
// and whose places {places} counts in words; `pin` and `updated` feed {pinDate} and {updated} (facts, never recomputed).
const text = (ctx, s, { id, pin, updated, tag } = {}) => md(esc(s), tag)
  .replace(/\[\[(.*?)\]\]/g, (m, x) => `<span data-differ${C.differ(ctx) ? "" : " hidden"}>${x}</span>`)
  .replace(/\{careerYears\}/g, () => calc.career(ctx))
  .replace(/\{androidYears\}/g, () => calc.android(ctx))
  .replace(/\{lapse\}/g, () => calc.lapse(ctx, id))
  .replace(/\{places\}/g, () => esc(placesWord(ctx.data, id)))
  .replace(/\{(pinDate|updated)\}/g, m => C.fill(m, { pin, updated, lang: ctx.lang }));

// What live.js needs to recompute the marked values: places, employers and skills, without any copy.
// year: the build year (the last column of a year grid), so the browser knows how many years to add.
const calcData = (data, year) => JSON.stringify({
  year,
  work: data.work.map(({ id, type, name, start, end, employer }) => ({ id, type, name, start, end, employer })),
  employers: Object.fromEntries(Object.entries(data.employers).map(([k, { name, start, end }]) => [k, { name, start, end }])),
  skills: data.skills.map(({ name, at, len, span }) => ({ name, at, len, span }))
}).replace(/</g, "\\u003c");

// A page's address in a language: English at the root, Spanish under /es/ at the same name (DECISIONS.md → The site in
// Spanish). shareFile: a share image's file in that language (tools/og.js draws both).
const pageUrl = (site, file, l = LANG) => site + (l === "en" ? "" : `${l}/`) + (file === "index.html" ? "" : file);
const shareFile = (f, l = LANG) => l === "en" ? f : f.replace(/\.jpg$/, `-${l}.jpg`);
const LOCALE = { en: "en_US", es: "es_MX" };

// <title>, description, canonical, the page's twin in the other language (hreflang), share previews (Open Graph) and the JSON-LD Person, for the page at `file`.
// A case study passes its own description (its lede), type "article", its own share image and no Person: the Person
// lives on the landing.
const head = (ctx, { title, file, themeColor, desc: own, type = "profile", person: withPerson = true, image: img, imageAlt }) => {
  const p = ctx.data.profile, site = p.links.site, url = pageUrl(site, file);
  const desc = own || C.fill(tr(ctx.data.copy.page.description), { careerYears: ctx.careerYears, androidYears: ctx.androidYears });
  // ?v= the image's own fingerprint: LinkedIn, WhatsApp and Slack keep a preview by its address, so a new image takes a new one
  const imgFile = shareFile(img || "assets/og.jpg");
  const image = site + imgFile + "?v=" + IMG.hashOf(require("path").join(__dirname, "..", "..", imgFile)).slice(0, 8);
  const person = {
    "@context": "https://schema.org", "@type": "Person", "@id": `${site}#person`, // one person in both languages
    name: p.name, alternateName: p.alternateName, jobTitle: tr(p.title), url: site,
    image: site + IMG.copiesOf(p.photo.src).full, email: `mailto:${p.email}`,
    sameAs: [p.links.linkedin, p.links.github], knowsAbout: p.stack
  };
  return [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(desc)}">`,
    `<link rel="canonical" href="${url}">`,
    ...LANGS.map(l => `<link rel="alternate" hreflang="${l}" href="${pageUrl(site, file, l)}">`),
    `<link rel="alternate" hreflang="x-default" href="${pageUrl(site, file, "en")}">`,
    ...Object.entries(themeColor).map(([scheme, c]) => `<meta name="theme-color" content="${c}" media="(prefers-color-scheme: ${scheme})">`),
    // the VK mark (tools/favicon.js): the SVG where the browser takes one, the .ico (at the root, where browsers look
    // without being told) for the rest, and the icon a phone puts on its home screen
    `<link rel="icon" href="favicon.ico" sizes="32x32">`,
    `<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">`,
    `<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">`,
    `<meta property="og:type" content="${type}">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(desc)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${image}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${esc(imageAlt || `${p.name} · ${tr(p.title)}`)}">`,
    `<meta property="og:locale" content="${LOCALE[LANG]}">`,
    ...LANGS.filter(l => l !== LANG).map(l => `<meta property="og:locale:alternate" content="${LOCALE[l]}">`),
    `<meta name="twitter:card" content="summary_large_image">`,
    withPerson ? `<script type="application/ld+json">${JSON.stringify(person).replace(/</g, "\\u003c")}</script>` : ""
  ].filter(Boolean).join("\n");
};

// Fills a template: {{a.b.c}} is a value of the data, escaped; {{@name}} is HTML from the page renderer.
// Anything left unresolved stops the build.
// {{>name}} first: a piece shared by several pages, src/partials/name as is (DESIGN.md, the Bar Menu Rule)
const partials = tpl => tpl.replace(/\{\{>([\w.-]+)\}\}/g, (m, name) => require("fs").readFileSync(require("path").join(__dirname, "..", "..", "src", "partials", name), "utf8"));
// A { en, es } put inside a larger string, instead of drawn with esc() or text(), stops the build.
const fillTemplate = (tpl, data, parts, file) => noObject(file, partials(tpl).replace(/\{\{(@?)([\w.]+)\}\}/g, (m, raw, key) => {
  if (raw) {
    if (!(key in parts)) throw new Error(`${file}: no renderer for {{@${key}}}`);
    return parts[key];
  }
  const v = tr(key.split(".").reduce((o, k) => o == null ? o : o[k], data));
  if (typeof v !== "string") throw new Error(`${file}: {{${key}}} is not a text in the data`);
  return esc(v);
}));
const noObject = (file, html) => {
  const m = html.match(/.{0,60}\[object Object\]/);
  if (m) throw new Error(`${file}: a text in two languages was not drawn as text: "${m[0]}"`);
  return html;
};

// An image from the data as its light WebP copies (tools/images.js): `size` is how wide it shows, in CSS px, or a
// sizes value when that changes with the screen ("(max-width: 900px) 30vw, 160px"), so the browser picks the 240 or
// 480 copy for the screen. The original is never loaded. `big` is for a large image (the cut-out in the heroes): its
// own copies instead (lib/images.js → LARGE), and its width and height, so it holds its space before it loads.
const srcset = (src, size, big) => {
  const c = IMG.copiesOf(src, big), full = big && IMG.fullSize(src);
  const set = big ? [...IMG.LARGE.sizes.map(w => [c[w], w]), [c.full, full[0]]] : IMG.SIZES.map(w => [c[w], w]);
  return `src="${esc(set[0][0])}" srcset="${set.map(([f, w]) => `${esc(f)} ${w}w`).join(", ")}" sizes="${typeof size === "number" ? `${size}px` : size}"${big ? ` width="${full[0]}" height="${full[1]}"` : ""}`;
};

// "Open to work · Mexico City (UTC−6) · …": it breaks between its phrases, never inside one; the "·" are drawn by the
// pages' CSS before each phrase and clipped at the start of a line, so no line starts or ends with one. After the time zone goes
// an empty, hidden clock phrase that live.js fills with the local time (the build's time would be wrong by reading time).
const status = p => { const phrases = tr(p.status).split(" · ");
  const clock = p.timeZone ? ` <span class="clock" data-tz="${esc(p.timeZone)}" hidden><time></time></span>` : "";
  return phrases.map((s, i) => `<span>${esc(s).replace(/(\(UTC[^)]*\))/, '<span class="tz">$1</span>')}</span>${/\(UTC/.test(s) && i < phrases.length - 1 ? clock : ""}`).join(" "); };

// Icons more than one page draws
const ICON = {
  check: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 6" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  github: `<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38v-1.33c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.06-.49.06-.49.8.06 1.23.83 1.23.83.71 1.22 1.87.87 2.33.66.07-.52.28-.87.5-1.07-1.78-.2-3.65-.89-3.65-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.28.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0 0 8 0z"/></svg>`,
  doc: `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2h7l4 4v12H5z M12 2v4h4 M8 10h5M8 13.5h5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg>`
};

// The CV's two PDFs (tools/cv.js prints them) and the button that asks for the language: a menu of its own (details), drawn
// by each page in its world; src/partials/cv-menu.js closes it. download saves the file and leaves the reader where they
// are; a browser that ignores it (some in-app ones) opens a new tab instead.
const CV_FILES = { en: "alan-hernandez-cv.pdf", es: "alan-hernandez-cv-es.pdf" };
const cvMenu = (ctx, cls, stroke) => { const cta = ctx.data.copy.cta;
  return `<details class="cv"><summary class="btn ${cls}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2v11M5.5 8.5L10 13l4.5-4.5M3 17h14" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round"/></svg>${esc(cta.cv)}<svg class="caret" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></summary><span class="cvmenu">${
    Object.entries(CV_FILES).map(([lang, f]) => `<a href="${f}" download target="_blank" rel="noopener" type="application/pdf" hreflang="${lang}"><span lang="${lang}">${esc(cta.cvIn[lang])}</span> <small>${esc(cta.cvKind)}</small></a>`).join("")}</span></details>`; };

// the learning path counted: true whichever blocks are in progress (Quick's card, the case's opening)
const pathCount = (copy, L) => { const count = s => L.blocks.filter(b => b.status === s).length, now = count("now");
  return tr(now ? copy.path.line : copy.path.lineNone).replace("{done}", count("done")).replace("{now}", now).replace("{total}", L.blocks.length); };

module.exports = { term, proofRow, placesWord, initials, LANGS, lang, withLang, pageUrl, shareFile, pathCount, CV_FILES, cvMenu, C, tr, esc, landingStatus, skillName, skillRows, md, stackLine, stackHtml, context, open, lapseOf, calc, matrix, text, calcData, head, fillTemplate, srcset, status, ICON };
