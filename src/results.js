"use strict";
/* Kivi Media V4 — Results (#results). Pairs with results.css. Plain JS, no libraries.
   Pinned growth scene: the revenue curve draws with scroll, the figure counts $1.2M → $1.8M,
   the headline arrives word by word, then the scene shrinks into a card and a CTA bar rises.
   Below it, the sticky image swaps to match the statement row in view. */
(function () {
  const sec = document.getElementById("results"), scene = sec && sec.querySelector(".rs-scene");
  if (!scene) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const easeOut = t => 1 - Math.pow(1 - t, 3);

  /* ruled split: image follows the row in the middle of the screen (both modes) */
  const rows = [...sec.querySelectorAll(".rs-row")], frames = [...sec.querySelectorAll(".rs-frame img")];
  if ("IntersectionObserver" in window && frames.length) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const i = +e.target.dataset.i;
      frames.forEach((f, k) => f.classList.toggle("is-on", k === i));
    }), { rootMargin: "-45% 0px -45% 0px" });
    rows.forEach(r => io.observe(r));
  }
  if (reduced) return;                                   // static final state stays

  const stage = scene.querySelector(".rs-stage"), card = scene.querySelector(".rs-card");
  const img = scene.querySelector(".rs-media img"), path = scene.querySelector(".rs-curve");
  const clipR = scene.querySelector(".rs-clip-r");
  const marker = scene.querySelector(".rs-marker"), num = scene.querySelector(".rs-n");
  const bar = scene.querySelector(".rs-bar"), title = scene.querySelector(".rs-title");

  /* headline words (screen readers still get the plain heading text) */
  let wi = 0;
  (function walk(node) {
    [...node.childNodes].forEach(ch => {
      if (ch.nodeType === 3) {
        const f = document.createDocumentFragment();
        ch.textContent.split(/(\s+)/).forEach(w => {
          if (!w) return;
          if (/^\s+$/.test(w)) { f.append(document.createTextNode(w)); return; }
          const o = document.createElement("span"), n = document.createElement("span");
          o.className = "rs-w"; n.className = "rs-wi"; n.style.setProperty("--i", wi++); n.textContent = w;
          o.append(n); f.append(o);
        });
        ch.replaceWith(f);
      } else if (ch.nodeType === 1) walk(ch);
    });
  })(title);

  img.loading = "eager";
  const len = path.getTotalLength();
  scene.style.setProperty("--len", len.toFixed(1));
  sec.classList.add("rs-on");

  const fmt = v => "$" + (v >= 1.795 ? "1.8" : v.toFixed(2)) + "M";
  let lastN = "";
  let queued = false;
  function sync() {
    queued = false;
    const vh = innerHeight, r = scene.getBoundingClientRect();
    if (r.bottom < -50 || r.top > vh + 50) return;
    const p = clamp(-r.top / (r.height - vh));

    /* 1) growth: curve, fill, marker, number, slow pull-back of the photo */
    const g = easeIO(clamp((p - .04) / .5));
    path.style.strokeDashoffset = (len * (1 - g)).toFixed(1);
    const pt = path.getPointAtLength(len * Math.max(g, .001));
    clipR.setAttribute("width", (pt.x + 20).toFixed(1));
    marker.style.left = (pt.x / 10).toFixed(2) + "%";
    marker.style.top = (pt.y / 6).toFixed(2) + "%";
    marker.style.opacity = g > .02 ? 1 : 0;
    const n = fmt(1.2 + .6 * g);
    if (n !== lastN) { num.textContent = n; lastN = n; }
    img.style.transform = "scale(" + (1.24 - .18 * g).toFixed(4) + ")";

    stage.classList.toggle("is-in", r.top < vh * .5);
    stage.classList.toggle("is-grown", g > .985);
    stage.classList.toggle("is-told", p > .5);

    /* 2) shrink into a card, CTA bar rises */
    const s = easeIO(clamp((p - .7) / .2));
    card.style.clipPath = s > 0 ? "inset(" + (s * 2.6).toFixed(2) + "% " + (s * 2.6).toFixed(2) + "% " + (s * 4.5).toFixed(2) + "% " + (s * 2.6).toFixed(2) + "% round " + (s * 32).toFixed(1) + "px)" : "";
    const b = easeOut(clamp((p - .76) / .16));
    bar.style.opacity = b.toFixed(3);
    bar.style.transform = b >= 1 ? "none" : "translate3d(0," + ((1 - b) * 140).toFixed(1) + "%,0)";
    bar.style.pointerEvents = b > .5 ? "" : "none";
    stage.classList.toggle("is-bar", b > .15);
  }
  const request = () => { if (!queued) { queued = true; requestAnimationFrame(sync); } };
  addEventListener("scroll", request, { passive: true });
  addEventListener("resize", request);
  sync();
})();
