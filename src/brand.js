"use strict";
/* Kivi Media V4 — font study switch: "original" (option 1) or "proposed" (option 2, default).
   Both use the original Kivi Media colors; only the fonts change.
   The inline <head> script sets html[data-brand] before first paint; this file runs the buttons.
   Link straight to an option with ?brand=original or ?brand=proposed. */
(function () {
  const root = document.documentElement, box = document.querySelector(".brand-switch");
  if (!box) return;
  const buttons = [...box.querySelectorAll("button")];
  const current = () => root.dataset.brand === "original" ? "original" : "proposed";
  let ticket = 0;

  function mark() {
    const b = current();
    buttons.forEach(x => x.setAttribute("aria-pressed", String(x.dataset.set === b)));
  }

  /* the original fonts load on demand; wait for them (1.5s at most) so the page changes in one step */
  function fontsReady() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    const all = Promise.all(['700 40px "Kivi Title"', '700 18px "Kivi Button"', '400 18px "Kivi Body"', '700 18px "Kivi Body"'].map(f => document.fonts.load(f)));
    return Promise.race([all.catch(() => {}), new Promise(r => setTimeout(r, 1500))]);
  }

  /* the text reflows, so remember how far through the current section we are and return there */
  function place() {
    const list = [...document.querySelectorAll("main > section, #footer")];
    const el = list.filter(s => s.getBoundingClientRect().top <= innerHeight / 2).pop() || list[0];
    const r = el.getBoundingClientRect(), k = (innerHeight / 2 - r.top) / r.height;
    return () => {
      const n = el.getBoundingClientRect();
      scrollTo({ top: scrollY + n.top + k * n.height - innerHeight / 2, behavior: "instant" });
    };
  }

  async function set(brand) {
    const mine = ++ticket;
    if (brand === "original") await fontsReady();
    if (mine !== ticket) return;                       // a later click won
    if (brand !== current()) {
      const restore = scrollY > 4 ? place() : null;
      if (brand === "original") root.dataset.brand = "original"; else delete root.dataset.brand;
      if (restore) restore();
      dispatchEvent(new Event("resize"));              // every scene re-measures
    }
    mark();
    try { sessionStorage.setItem("kmV4Brand", brand); } catch (e) {}
    const u = new URL(location.href);
    if (u.searchParams.has("brand")) { u.searchParams.set("brand", brand); history.replaceState(history.state, "", u); }
  }

  /* never cover a call to action or key text: shrink to the two "Aa" samples
     while the full switch would sit on one. On phones it is always small, so there it fades out instead */
  const avoid = [...document.querySelectorAll("main a.button, #footer a.button, .rs-bar p, .cx-text p:last-child, .tc-after, .ev-copy .ev-desc, .hero-bottom, .vo-pause, .ft-legal, .ft-bar span")];
  let full = null, queued = false;
  function measure() { box.classList.remove("is-compact", "is-away"); full = box.getBoundingClientRect(); fit(); }
  function fit() {
    queued = false;
    const hit = avoid.some(el => {
      const r = el.getBoundingClientRect();
      return r.width && r.right > full.left - 8 && r.left < full.right && r.bottom > full.top - 8 && r.top < full.bottom
        && (!el.checkVisibility || el.checkVisibility({ opacityProperty: true, visibilityProperty: true }));
    });
    box.classList.toggle("is-compact", hit);
    box.classList.toggle("is-away", hit && (innerWidth <= 760 || innerHeight <= 500));
  }
  const request = () => { if (!queued) { queued = true; requestAnimationFrame(fit); } };

  buttons.forEach(b => b.addEventListener("click", () => set(b.dataset.set)));
  mark();
  try { sessionStorage.setItem("kmV4Brand", current()); } catch (e) {}   // a ?brand= link carries over to terms.html too
  box.hidden = false;
  measure();
  let settle = 0;
  addEventListener("scroll", () => { request(); clearTimeout(settle); settle = setTimeout(request, 250); }, { passive: true });
  document.addEventListener("transitionrun", request);   // buttons that fade in after the scroll has stopped
  document.addEventListener("transitionend", request);
  addEventListener("resize", measure);
  if (current() === "original") fontsReady().then(() => dispatchEvent(new Event("resize")));
})();
