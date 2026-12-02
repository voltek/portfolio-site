  // ---------- the theme button of every page: one copy, included by the build as {{>theme-toggle.js}}, then themeToggle(btn)
  // with the button (data-to-dark and data-to-light hold its labels). A click is remembered (one choice for every page);
  // until then the page follows the system setting, live (?theme= forces one). Coming back with Back (the page restored
  // from memory) or a theme changed in another tab: it follows the saved choice
  function themeToggle(btn){
    const root = document.documentElement, sys = matchMedia("(prefers-color-scheme: dark)"), forced = new URLSearchParams(location.search).has("theme");
    let chosen = false; try { chosen = !!localStorage.getItem("ah-theme"); } catch (e) {}
    const set = (v, save) => { root.dataset.theme = v; btn.setAttribute("aria-label", v === "dark" ? btn.dataset.toLight : btn.dataset.toDark);
      if (save) { chosen = true; try { localStorage.setItem("ah-theme", v); } catch (e) {} } };
    set(root.dataset.theme, false);
    btn.addEventListener("click", () => set(root.dataset.theme === "dark" ? "light" : "dark", true));
    sys.addEventListener("change", ev => { if (!chosen && !forced) set(ev.matches ? "dark" : "light", false); });
    const follow = () => { if (forced) return; try { const t = localStorage.getItem("ah-theme"); if (t === "dark" || t === "light") set(t, false); } catch (e) {} };
    addEventListener("pageshow", e => { if (e.persisted) follow(); }); addEventListener("storage", e => { if (e.key === "ah-theme") follow(); });
  }
