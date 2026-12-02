  // ---------- the bar's menu (Quick's world and Cartoon): one copy, included by the build as {{>bar-menu.js}}, then
  // barMenu(bar, nav, menu) with the bar, the element that holds its links and the menu button; it returns { isOpen, shut }.
  // Opening moves focus to the first link without scrolling (a plain focus() scrolls the page under the bar). It closes
  // with Esc, a tap outside the bar, focus leaving the bar, or the page scrolling on (it would cover what the visitor is
  // now reading); each page closes it on its own links
  function barMenu(bar, nav, menu){
    let openedAt = 0;
    const isOpen = () => nav.classList.contains("open");
    const shut = back => { nav.classList.remove("open"); menu.setAttribute("aria-expanded", "false"); if (back) menu.focus({ preventScroll:true }); };
    menu.addEventListener("click", () => { if (isOpen()) return shut(false);
      nav.classList.add("open"); menu.setAttribute("aria-expanded", "true"); openedAt = scrollY;
      const first = nav.querySelector("a"); if (first) first.focus({ preventScroll:true }); });
    addEventListener("keydown", e => { if (e.key === "Escape" && isOpen()) shut(true); });
    addEventListener("pointerdown", e => { if (isOpen() && !bar.contains(e.target)) shut(false); });
    bar.addEventListener("focusout", e => { if (isOpen() && e.relatedTarget && !bar.contains(e.relatedTarget)) shut(false); });
    addEventListener("scroll", () => { if (isOpen() && Math.abs(scrollY - openedAt) > 24) shut(false); }, { passive:true });
    return { isOpen, shut };
  }
