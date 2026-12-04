// The CV's body, one language at a time, from data/portfolio.js (its own copy is data.cv). tools/cv.js prints it.
const { C, esc, skillName, skillRows, md: mark, stackLine } = require("./common.js");
const IMG = require("../../lib/images.js");

const bare = u => u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
const link = (href, label = bare(href)) => `<a href="${esc(href)}">${esc(label)}</a>`;
const DOT = '<span class="sep"> · </span>';

module.exports = ({ data, now, careerYears, androidYears }, lang, { phone, fullName } = {}) => {
  // a Spanish text missing (check-data stops the build on it) would go out in English, never as "null"
  const p = data.profile, cv = data.cv, t = o => o[lang] == null ? o.en : o[lang];
  const fill = s => C.fill(s, { careerYears, androidYears });
  const md = s => mark(esc(fill(s)), "strong");
  const term = s => lang === "es" && cv.terms[s] || s;
  const month = s => s == null ? null : s.slice(0, 7);
  const when = o => `<span class="when">${C.range(month(o.start), month(o.end), lang)}</span>`;
  const bullets = list => `<ul>${list.map(b => `<li>${md(b)}</li>`).join("")}</ul>`;

  const contact = [link(`mailto:${p.email}`, p.email), phone && link(`tel:${phone.replace(/[^+\d]/g, "")}`, phone), link(p.links.linkedin), link(p.links.github), cv.siteLink && link(p.links.site)].filter(Boolean).join(DOT);
  const top = `<header class="top">
  <div>
    <h1>${esc(lang === "es" && fullName || p.name)}</h1>
    <p class="title">${esc(t(p.title))}</p>
    <p class="meta">${md(t(cv.status))}</p>
    <p class="meta">${contact}</p>
  </div>${cv.photo.includes(lang) ? `\n  <img src="${esc(IMG.copiesOf(p.photo.src)[480])}" alt="">` : ""}
</header>
<p class="summary">${md(t(cv.summary))}</p>
<p class="overlap">${md(t(cv.overlap))}</p>`;

  // the pages' rows, with the CV-only skills; years only for Core, as on the pages
  const skills = skillRows(data.skills).map(([k, list]) => {
    const items = list.map(s => { const y = k === "core" && C.skillLength(s, data, now, lang);
      return `${skillName(term(s.cv || s.name))}${y ? ` <span class="yr">${y}</span>` : ""}`; });
    return `<div class="lv lv-${k}"><h3>${esc(t(cv.levels[k]))}${k === "core" ? ` <span class="lvsub">(${esc(t(cv.levels.coreNote))})</span>` : ""}</h3> <p>${items.join(", ")}</p></div>`;
  }).join("\n");

  const entry = (w, kind, sub, extra = []) => `<article class="entry ${kind}">
  <header><h3>${esc(term(w.name))}</h3> <span class="sub">${sub}</span> ${when(w)}</header>
  <p class="what">${md(t(w.lede || w.what))}</p>
  ${bullets([...w.highlights.filter(h => h.cv !== false).map(t), ...extra])}
  <p class="stack">${esc(stackLine(w.stack.map(term)))}</p>
</article>`;
  const newest = data.work.slice().reverse();

  const projects = newest.filter(w => w.type === "project").map(w => entry(w, "own",
    `${esc(t(cv.kind.project))} · ${esc(t(cv.kind[w.status]))}${w.links && w.links.repo ? DOT + link(w.links.repo) : ""}`,
    (w.proof || []).filter(r => r.es && r.on.includes("quick")).map(r => lang === "es" ? r.es : r).map(r => C.fill(`**${r.label}**: ${r.note}`, { careerYears, androidYears, pin: w.pin, updated: w.learningPath && w.learningPath.updated, lang }))));

  // this site, after the builds: one line of what it is, no dates, highlights or stack (it is proof of the method, not web skill)
  const site = cv.thisSite;
  projects.push(`<article class="entry own">
  <header><h3>${esc(t(site.name))}</h3> <span class="sub">${esc(t(site.tag))}${DOT}${link(site.repo)}</span></header>
  <p class="what">${md(t(site.what))}</p>
</article>`);

  // newest first; an employer's places go together under its line
  const job = w => entry(w, "client", esc(w.employer ? t(w.note) : `${t(w.studio)} · ${t(w.role)}`), (w.cv && w.cv.more || []).map(t));
  const jobs = newest.filter(w => w.type === "job"), done = new Set();
  const experience = jobs.map(w => {
    if (!w.employer) return job(w);
    if (done.has(w.employer)) return "";
    done.add(w.employer);
    const e = data.employers[w.employer];
    return `<section class="employer">
<header class="emp"><h3>${esc(e.name)}</h3> <span class="sub">${[e.role, ...(e.kind ? [e.kind] : []), e.place].map(x => esc(t(x))).join(" · ")}</span> ${when(e)}</header>
${jobs.filter(x => x.employer === w.employer).map(job).join("\n")}
</section>`;
  });

  const ed = p.education, h = k => `<h2>${esc(t(cv.h[k]))}</h2>`;
  const body = [
    top,
    `<section>${h("skills")}<div class="skills">${skills}</div></section>`,
    `<section>${h("projects")}${projects.join("\n")}</section>`,
    `<section>${h("experience")}${experience.filter(Boolean).join("\n")}</section>`,
    `<section class="how">${h("how")}${bullets(cv.how.map(t))}</section>`,
    `<div class="last"><section>${h("education")}<p>${esc(t(ed.degree))} · ${esc(t(ed.school))} · ${ed.start}–${ed.end}</p></section>`,
    `<section>${h("languages")}<p>${p.languages.map(l => `${esc(t(l.name))}, ${esc(t(l.level))}`).join(" · ")}</p></section></div>`
  ].join("\n");
  return { body, lang };
};
