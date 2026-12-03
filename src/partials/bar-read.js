  // ---------- the top bar of Quick's world: one copy, included by the build as {{>bar-read.js}} (DESIGN.md, the Bar Menu Rule).
  // It needs {{>current-section.js}}, {{>theme-toggle.js}} and {{>bar-menu.js}} before it, #top, .mast with .who and .right,
  // nav#nav with links to the page's sections, #theme and #menu.
  (() => {
    const top = document.getElementById("top"), mast = top.querySelector(".mast");
    const nav = document.getElementById("nav"), menu = document.getElementById("menu");

    themeToggle(document.getElementById("theme"));

    // the menu, only when the sections don't fit: inline while at least 40 px stay free between the name and the rest.
    // Besides barMenu's ways, it closes with any link in the bar (a section, the page's own action, the name)
    const { isOpen, shut } = barMenu(top, nav, menu);
    const who = mast.querySelector(".who"), right = mast.querySelector(".right");
    const fit = () => { const was = mast.classList.contains("compact"); mast.classList.remove("compact");
      const tight = mast.clientWidth - who.offsetWidth - right.offsetWidth < 40; mast.classList.toggle("compact", tight); if (was && !tight) shut(false); };
    new ResizeObserver(fit).observe(mast); document.fonts.ready.then(fit);
    top.addEventListener("click", e => { if (isOpen() && e.target.closest("a")) shut(false); });

    // the shadow once the page moves under the bar
    const stuck = () => top.classList.toggle("stuck", scrollY > 4); addEventListener("scroll", stuck, { passive:true }); stuck();

    // a case's Contact sits beside the menu, as the page's action: it is marked too once the page reaches it
    currentSection(nav, [...right.querySelectorAll('.full[href^="#"]')]);
  })();
