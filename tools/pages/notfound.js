// 404.html: the page GitHub Pages shows at any address that does not exist, at the root or under es/. One page in both
// languages (Pages serves one 404 per site): each message carries its lang, the English first; on an es/ address the
// page's script puts the Spanish first and makes it the page's language. Not a page to index: no canonical, no share
// card, no sitemap entry. Its addresses start at the root (build.js), since it shows at any depth.
const { withLang, esc } = require("./common.js");

module.exports = ctx => {
  const nf = ctx.data.copy.notFound, name = ctx.data.profile.name;
  const msg = l => withLang(l, () => `<div class="msg" lang="${l}">
    <h2>${esc(nf.heading)}</h2>
    <p>${esc(nf.body)}</p>
    <a class="btn go" href="/${l === "en" ? "" : `${l}/`}">${esc(nf.home)}</a>
  </div>`);
  const title = l => withLang(l, () => `${esc(nf.title)} · ${esc(name)}`);
  return {
    head: [
      `<title>${title("en")}</title>`,
      `<meta name="robots" content="noindex">`,
      `<meta name="theme-color" content="#1F3FBF" media="(prefers-color-scheme: light)">`,
      `<meta name="theme-color" content="#1A35A3" media="(prefers-color-scheme: dark)">`,
      `<link rel="icon" href="favicon.ico" sizes="32x32">`,
      `<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">`
    ].join("\n"),
    msgs: msg("en") + "\n  " + msg("es"),
    // what the page says outside the messages, in Spanish for an es/ address: the tab, the skip link, the theme button
    es: withLang("es", () => JSON.stringify({ title: `${nf.title.es} · ${name}`, skip: ctx.data.copy.aria.skip.es,
      toDark: ctx.data.copy.aria.toDark.es, toLight: ctx.data.copy.aria.toLight.es }).replace(/</g, "\\u003c")),
    twin: ""
  };
};
