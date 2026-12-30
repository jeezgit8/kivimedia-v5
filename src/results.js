"use strict";
/* Kivi Media V4 — Results (#results). Pairs with results.css. Plain JS, no libraries.
   Pinned growth scene: the revenue curve draws with scroll while the number inside the headline counts
   $1.26M → $1.8M, then the scene shrinks into a card and a bar rises with the story and the link.
   The transformation deck below it lives in proof.js. */
(function () {
  const sec = document.getElementById("results"), scene = sec && sec.querySelector(".rs-scene");
  if (!scene) return;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;

  if (kmStatic) return;                                   // static final state stays

  const stage = scene.querySelector(".rs-stage"), card = scene.querySelector(".rs-card");
  const img = scene.querySelector(".rs-media img"), path = scene.querySelector(".rs-curve");
  const clipR = scene.querySelector(".rs-clip-r");
  const marker = scene.querySelector(".rs-marker"), num = scene.querySelector(".rs-n");
  const bar = scene.querySelector(".rs-bar");

  img.loading = "eager";
  const len = path.getTotalLength();
  scene.style.setProperty("--len", len.toFixed(1));
  sec.classList.add("rs-on");

  const fmt = v => "$" + (v >= 1.795 ? "1.8" : v.toFixed(2)) + "M";
  let lastN = "";
  /* p follows the scroll with weight (motion.js) */
  const follow = kmFollow(() => {
    const r = scene.getBoundingClientRect();
    return r.bottom < -50 || r.top > innerHeight + 50 ? null : clamp(-r.top / (r.height - stage.offsetHeight));
  }, p => {

    /* 1) growth: curve, fill, marker, number, slow pull-back of the photo */
    const g = kmSmooth(clamp((p - .03) / (kmPace.scene / 2)));
    path.style.strokeDashoffset = (len * (1 - g)).toFixed(1);
    const pt = path.getPointAtLength(len * Math.max(g, .001));
    clipR.setAttribute("width", (pt.x + 20).toFixed(1));
    marker.style.left = (pt.x / 10).toFixed(2) + "%";
    marker.style.top = (pt.y / 6).toFixed(2) + "%";
    marker.style.opacity = g > .02 ? 1 : 0;
    const n = fmt(1.26 + .54 * g);
    if (n !== lastN) { num.textContent = n; lastN = n; }
    img.style.transform = "scale(" + (1.24 - .18 * g).toFixed(4) + ")";

    stage.classList.toggle("is-in", scene.getBoundingClientRect().top < innerHeight * .5);
    stage.classList.toggle("is-grown", g > .985);

    /* 2) shrink into a card, CTA bar rises */
    const s = kmSmooth(clamp((p - .6) / .3));
    card.style.clipPath = s > 0 ? "inset(" + (s * 2.6).toFixed(2) + "% " + (s * 2.6).toFixed(2) + "% " + (s * 4.5).toFixed(2) + "% " + (s * 2.6).toFixed(2) + "% round " + (s * 32).toFixed(1) + "px)" : "";
    const b = kmSmooth(clamp((p - .6) / .3));
    bar.style.opacity = b.toFixed(3);
    bar.style.transform = b >= 1 ? "none" : "translate3d(0," + ((1 - b) * 140).toFixed(1) + "%,0)";
    bar.style.pointerEvents = b > .5 ? "" : "none";
    stage.classList.toggle("is-bar", b > .15);
  });
  addEventListener("scroll", follow.kick, { passive: true });
  kmResize(follow.snap);
  follow.snap();
})();
