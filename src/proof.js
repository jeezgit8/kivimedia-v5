"use strict";
/* Kivi Media V4 — proof. Pairs with proof.css. Plain JS, no libraries.
   1) Numbers marked data-num count up once when they come into view (number bar, Meet Ziv).
   2) Transformation deck: a pinned stack. Each card rises over the last one with weight, and lands by
      wiping its big number and its "After" panel in. */
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;   // static final state stays
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;

  /* ---------- counters ---------- */
  function count(el) {
    const d = el.dataset, end = el.textContent, to = +d.num, from = +(d.from || 0), dec = +(d.dec || 0), t0 = performance.now();
    el.style.display = "inline-block"; el.style.minWidth = el.offsetWidth + "px";   // no reflow while it counts
    (function frame(now) {
      const t = clamp((now - t0) / 1500), v = from + (to - from) * (1 - Math.pow(1 - t, 4));
      el.textContent = t < 1 ? (d.pre || "") + v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + (d.suf || "") : end;
      if (t < 1) requestAnimationFrame(frame); else el.style.minWidth = el.style.display = "";
    })(t0);
  }
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); count(e.target); } }), { threshold: .6 });
    document.querySelectorAll("[data-num]").forEach(el => io.observe(el));
  }

  /* ---------- deck ---------- */
  const scene = document.querySelector(".tc-scene");
  if (!scene || kmStatic) return;
  const stage = scene.querySelector(".tc-stage"), cards = [...scene.querySelectorAll(".tc-card")], n = cards.length;
  scene.closest(".results").classList.add("tc-on");

  function measure() {
    const vh = stage.offsetHeight;
    scene.style.height = Math.round(vh * (1 + (n - 1) * kmPace.step / .91)) + "px";
  }
  /* q = position in card units; each card gets a short dwell, so it lands and holds */
  const follow = kmFollow(() => {
    const r = scene.getBoundingClientRect(), vh = stage.offsetHeight;
    if (r.bottom < -50 || r.top > innerHeight + 50) return null;
    return clamp((-r.top / (r.height - vh) - .03) / .91) * (n - 1);
  }, q => {
    const i = Math.min(n - 2, Math.floor(q)), cur = i + kmSmooth(clamp((q - i - (1 - kmPace.move) / 2) / kmPace.move));
    const near = scene.getBoundingClientRect().top < innerHeight * .5;
    cards.forEach((c, k) => {
      const into = k ? clamp(cur - k + 1) : 1, under = Math.max(0, Math.min(2, cur - k));
      c.style.transform = into < 1 ? "translate3d(0," + ((1 - into) * 115).toFixed(2) + "%,0)" : "translate3d(0," + (under * -13).toFixed(1) + "px,0) scale(" + (1 - under * .035).toFixed(4) + ")";
      c.style.visibility = into <= 0 || cur - k > 2.05 ? "hidden" : "";
      c.style.setProperty("--dim", (Math.min(1, under) * .3).toFixed(3));
      if (near && into > .8) c.classList.add("is-hit"); else if (into < .4 || !near && !k) c.classList.remove("is-hit");
    });
  });
  const refit = () => { measure(); follow.snap(); };
  refit();
  addEventListener("scroll", follow.kick, { passive: true });
  kmResize(refit);
})();
