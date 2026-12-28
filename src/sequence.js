"use strict";
/* Kivi Media V4 — "The new reality" sequence (#change). Pairs with sequence.css. Plain JS, no libraries.
   1) Pinned intro: overline rises, then each headline line arrives word by word, then the lede and link.
   2) Pinned 1-2-3 stage: Marketing → Sales → Operations, imagery wipes up from the bottom as you scroll. */
(function () {
  const sec = document.getElementById("change");
  if (!sec || matchMedia("(prefers-reduced-motion: reduce)").matches) return;   // static layout stays

  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const easeOut = t => 1 - Math.pow(1 - t, 3);

  /* split each headline line into masked words (text stays real text for screen readers) */
  const lines = [...sec.querySelectorAll(".cx-line")].map(line => {
    const words = [];
    (function walk(node) {
      [...node.childNodes].forEach(ch => {
        if (ch.nodeType === 3) {
          const f = document.createDocumentFragment();
          ch.textContent.split(/(\s+)/).forEach(w => {
            if (!w) return;
            if (/^\s+$/.test(w)) { f.append(document.createTextNode(w)); return; }
            const m = document.createElement("span"), inner = document.createElement("span");
            m.className = "cx-w"; inner.className = "cx-wi"; inner.textContent = w;
            m.append(inner); f.append(m); words.push(inner);
          });
          ch.replaceWith(f);
        } else if (ch.nodeType === 1) walk(ch);
      });
    })(line);
    return words;
  });

  const intro = sec.querySelector(".cx-intro"), over = sec.querySelector(".cx-over");
  const tails = [...sec.querySelectorAll(".cx-tail")];
  const wrap = sec.querySelector(".cx-steps");
  const steps = [...sec.querySelectorAll(".cx-step")];
  const media = steps.map(s => s.querySelector(".cx-media"));
  const imgs = steps.map(s => s.querySelector(".cx-media img"));
  const pills = [...sec.querySelectorAll(".cx-rail button")];
  const dashes = [...sec.querySelectorAll(".cx-dashes i")];
  const N = steps.length;
  imgs.forEach(img => { img.loading = "eager"; });   // pinned stage needs them ready before it arrives
  sec.classList.add("cx-on");

  function rise(el, t, dist) {
    const e = easeOut(t);
    el.style.opacity = e.toFixed(3);
    el.style.transform = e >= 1 ? "none" : "translate3d(0," + ((1 - e) * dist).toFixed(1) + "px,0)";
  }

  let active = -1;
  function setActive(i) {
    if (i === active) return;
    active = i;
    steps.forEach((s, k) => s.classList.toggle("is-active", k === i));
    pills.forEach((b, k) => k === i ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current"));
    dashes.forEach((d, k) => d.classList.toggle("on", k === i));
  }

  /* intro: timeline runs from "section top at 55% of viewport" to "pin about to release" */
  const pin = intro.querySelector(".cx-pin");
  const introFollow = kmFollow(() => {
    const vh = pin.offsetHeight, r = intro.getBoundingClientRect();
    return r.bottom > -100 && r.top < innerHeight + 100 ? clamp((vh * .55 - r.top) / (vh * .55 + r.height - vh)) : null;
  }, q => {
    rise(over, clamp(q / .12), 40);
    const spans = [[.12, .44], [.46, .8]];
    lines.forEach((ws, li) => {
      const [a, b] = spans[li] || spans[spans.length - 1], slot = (b - a) / ws.length;
      ws.forEach((w, k) => {
        const e = easeOut(clamp((q - a - k * slot) / (slot * 1.8)));
        w.style.transform = e >= 1 ? "none" : "translate3d(0," + ((1 - e) * 110).toFixed(1) + "%,0)";
      });
    });
    tails.forEach((el, k) => rise(el, clamp((q - .8 - k * .05) / .1), 30));
  });

  /* steps: progress p over the pinned distance; s = 0 … N. Follows the scroll with weight (motion.js),
     and the copy switches from the same smoothed value, so text and photo move together */
  const stage = wrap.querySelector(".cx-stage");
  const HALF = .34;                                    // a wipe runs from HALF before to HALF after its boundary
  const EARLY = .08;                                   // the next title arrives as the wipe covers the old one
  const follow = kmFollow(() => {
    const r = wrap.getBoundingClientRect();
    if (r.top >= innerHeight || r.bottom <= 0) return null;
    return clamp(-r.top / (r.height - stage.offsetHeight));
  }, p => {
    const s = p * N;
    for (let i = 0; i < N; i++) {
      const w = i === 0 ? 1 : kmSmooth(clamp((s - (i - HALF)) / (HALF * 2)));
      /* the next step pushes this one up a little as it wipes in */
      const out = i < N - 1 ? kmSmooth(clamp((s - (i + 1 - HALF)) / (HALF * 2))) : 0;
      if (i > 0) media[i].style.clipPath = w >= 1 ? "none" : "inset(" + ((1 - w) * 100).toFixed(2) + "% 0 0 0)";
      media[i].style.transform = out > 0 ? "translate3d(0," + (-out * 9).toFixed(2) + "%,0)" : "";
      /* slow drift inside the frame + settle from a slight zoom as it arrives */
      const local = clamp((s - i + HALF) / (1 + HALF));
      imgs[i].style.transform = "translate3d(0," + ((.5 - local) * 4).toFixed(2) + "%,0) scale(" + (1.06 + (1 - w) * .12).toFixed(4) + ")";
    }
    /* step 1 is active as soon as the stage is mostly on screen */
    setActive(wrap.getBoundingClientRect().top > innerHeight * .45 ? -1 : Math.min(N - 1, Math.floor(s + EARLY)));
    if (active >= 0) pills[active].style.setProperty("--cx-p", clamp(s - active).toFixed(3));
  });
  function steer() {
    if (active !== -1 && wrap.getBoundingClientRect().top >= innerHeight) setActive(-1);
    introFollow.kick(); follow.kick();
  }
  const settle = () => { introFollow.snap(); follow.snap(); };
  addEventListener("scroll", steer, { passive: true });
  kmResize(settle);
  settle();

  /* rail buttons jump to their step */
  pills.forEach((b, i) => b.addEventListener("click", () => {
    const r = wrap.getBoundingClientRect(), span = r.height - stage.offsetHeight;
    scrollTo({ top: scrollY + r.top + span * ((i + .5) / N), behavior: "smooth" });
  }));
})();
