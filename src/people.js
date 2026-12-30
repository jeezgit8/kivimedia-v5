"use strict";
/* Kivi Media V4 — Meet Ziv: a hand of cards opens behind him with scroll weight (motion.js).
   Quotes: a slow moving row. It stops on hover, off screen and with the Pause button. */
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;   // open hand, wrapped quotes

  const art = document.querySelector(".zv-art"), fan = art && art.querySelector(".zv-fan");
  if (fan) {
    const follow = kmFollow(() => {
      const r = art.getBoundingClientRect(), vh = innerHeight;
      if (r.bottom < -50 || r.top > vh + 50) return null;
      return Math.max(0, Math.min(1, (vh * .85 - r.top) / (vh * kmPace.step * kmPace.move)));
    }, p => fan.style.setProperty("--f", kmSmooth(p).toFixed(4)));
    addEventListener("scroll", follow.kick, { passive: true });
    kmResize(follow.snap);
    follow.snap();
  }

  const sec = document.getElementById("voices"), row = sec && sec.querySelector(".vo-row"), btn = sec && sec.querySelector(".vo-pause");
  if (!row || !("IntersectionObserver" in window)) return;
  const copy = row.firstElementChild.cloneNode(true);
  copy.setAttribute("aria-hidden", "true");
  row.append(copy);
  sec.classList.add("vo-on");
  btn.hidden = false;
  btn.addEventListener("click", () => {
    const off = sec.classList.toggle("is-paused");
    btn.setAttribute("aria-pressed", String(off));
  });
  new IntersectionObserver(e => sec.classList.toggle("is-seen", e[0].isIntersecting)).observe(sec);
})();
