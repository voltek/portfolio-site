  // ---------- before the first paint, on every page of the site (the CV is always light): one copy, included by the
  // build as {{>theme-first.js}} in the head's first script. The parts that need JS show only with it (.js); the theme
  // is the visitor's saved choice (one for every page), else the system setting (?theme= forces one, for previews)
  document.documentElement.classList.add("js");
  (() => { let t = null; try { t = localStorage.getItem("ah-theme"); if (t !== "dark" && t !== "light") t = null; } catch (e) {}
    const q = new URLSearchParams(location.search).get("theme");
    document.documentElement.dataset.theme = q === "dark" || q === "light" ? q : t || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"); })();
