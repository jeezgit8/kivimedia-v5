"use strict";
/* Kivi Media V4 — footer: fit the giant headline edge to edge, curtain-reveal parallax, letter rise. */
(function () {
  const foot = document.getElementById("footer"), t = foot && foot.querySelector(".ft-big-t");
  if (!foot || !t) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* split letters (the link carries an aria-label, the visible word is aria-hidden) */
  const word = t.textContent.trim();
  t.textContent = "";
  [...word].forEach((c, i) => {
    if (c === " ") { const s = document.createElement("span"); s.className = "ft-sp"; t.append(s); return; }
    const o = document.createElement("span"), n = document.createElement("span");
    o.className = "ft-l"; n.className = "ft-li"; n.style.setProperty("--i", i); n.textContent = c;
    o.append(n); t.append(o);
  });

  /* fit: scale the font so the word fills the footer's inner width */
  function fit() {
    const avail = t.parentElement.clientWidth;
    t.style.fontSize = "100px";
    const w = t.offsetWidth;
    if (w) t.style.fontSize = (100 * avail / w * .995).toFixed(2) + "px";
  }
  fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  document.fonts && document.fonts.load && document.fonts.load('400 100px "Anton"').then(fit, () => {});
  addEventListener("resize", fit);

  const header = document.getElementById("header"), main = document.querySelector("main");
  if (!reduced) foot.classList.add("ft-on");

  /* curtain reveal: the footer starts tucked under the page and travels slower than it,
     so the page lifts off the footer instead of the footer scrolling in.
     Half speed when the footer fits on screen, gentler when it is taller (phones). */
  let queued = false;
  function sync() {
    queued = false;
    const vh = innerHeight, h = foot.offsetHeight;
    if (!reduced) {
      const top = foot.getBoundingClientRect().top - (parseFloat(foot.dataset.shift) || 0);  // natural top
      const end = Math.max(0, vh - h);                     // natural top at the very end of the page
      const d = Math.min(Math.max(top - end, 0), Math.min(h, vh));
      const shift = top >= vh ? 0 : h > vh
        ? -80 * Math.max(0, 1 - (vh - top) / 400)          // tall footer (phones): short tuck that settles over 400px
        : -d * .5;                                           // fits on screen: half-speed curtain reveal
      foot.dataset.shift = shift;
      foot.style.transform = shift ? "translate3d(0," + shift.toFixed(1) + "px,0)" : "";
      /* letters rise once most of the giant word is uncovered */
      if (!foot.classList.contains("ft-in")) {
        const r = t.getBoundingClientRect();
        if (main.getBoundingClientRect().bottom < r.top + r.height * .45 && r.top < vh) foot.classList.add("ft-in");
      }
    }
    /* the fixed header steps aside once the footer reaches the top of the screen */
    if (header) header.classList.toggle("ft-away", foot.getBoundingClientRect().top < header.offsetHeight);
  }
  const request = () => { if (!queued) { queued = true; requestAnimationFrame(sync); } };
  addEventListener("scroll", request, { passive: true });
  addEventListener("resize", request);
  sync();
})();
