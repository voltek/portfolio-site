  // ---------- arriving from the other version starts at the top, even if the viewer kept the scroll of the page it
  // replaced (the browser's Back button and a #link still restore their own position): one copy, included by the build
  // as {{>top-on-arrival.js}} in Quick and Cartoon
  (() => {
    const nav = performance.getEntriesByType("navigation")[0];
    if (location.hash || (nav && nav.type === "back_forward")) return;
    const toTop = () => { scrollTo({ top:0, behavior:"instant" }); document.documentElement.scrollIntoView({ block:"start", behavior:"instant" }); };
    toTop(); addEventListener("load", toTop);
  })();
