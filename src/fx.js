"use strict";
/* Kivi Media V4 — transition layer. Pairs with fx.css. Plain JS, no libraries. */
(function () {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const easeOut = t => 1 - Math.pow(1 - t, 3);

  /* ---------- decode (scramble) labels ---------- */
  const GLY = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=/<>";
  const esc = c => c === "&" ? "&amp;" : c === "<" ? "&lt;" : c === ">" ? "&gt;" : c;
  function prepDecode(el) {
    if (el._fx) return;
    const text = el.textContent.trim();
    el._fx = { text, out: null };
    el.textContent = "";
    const sr = document.createElement("span"); sr.className = "fx-sr"; sr.textContent = text;
    const out = document.createElement("span"); out.className = "fx-dec"; out.setAttribute("aria-hidden", "true"); out.innerHTML = "&nbsp;";
    el.append(sr, out); el._fx.out = out;
  }
  function runDecode(el) {
    const s = el._fx; if (!s || s.done) return; s.done = true;
    const t = s.text, n = t.length, W = 7, dur = Math.min(1100, Math.max(520, n * 24)), t0 = performance.now();
    (function frame(now) {
      const p = clamp((now - t0) / dur), head = p * (n + W);
      let html = "";
      for (let i = 0; i < n; i++) {
        const c = t[i];
        if (i < head - W) html += esc(c);
        else if (i < head) html += c === " " ? " " : '<span class="g">' + GLY[(Math.random() * GLY.length) | 0] + "</span>";
        else break;
      }
      s.out.innerHTML = html || "&nbsp;";
      if (p < 1) requestAnimationFrame(frame); else s.out.textContent = t;
    })(t0);
  }

  /* ---------- word splitter (keeps <em>, <br> and real text for screen readers) ---------- */
  function splitWords(el) {
    let i = 0;
    (function walk(node) {
      [...node.childNodes].forEach(ch => {
        if (ch.nodeType === 3) {
          const parts = ch.textContent.split(/(\s+)/), f = document.createDocumentFragment();
          parts.forEach(w => {
            if (!w) return;
            if (/^\s+$/.test(w)) { f.append(document.createTextNode(w)); return; }
            const m = document.createElement("span"), inner = document.createElement("span");
            m.className = "fx-w"; inner.className = "fx-wi"; inner.style.setProperty("--wi", i++); inner.textContent = w;
            m.append(inner); f.append(m);
          });
          ch.replaceWith(f);
        } else if (ch.nodeType === 1 && ch.tagName !== "BR") walk(ch);
      });
    })(el);
    el.classList.add("fx-split");
    const host = el.closest(".reveal"); if (host) host.classList.add("fx-has-split");
  }

  if (reduced) { root.classList.remove("fx-pre"); return; }

  /* ---------- headings, quote, labels ---------- */
  document.querySelectorAll("main .reveal h2, .testimonial blockquote").forEach(splitWords);
  const labels = [...document.querySelectorAll(".overline:not(.cx-over):not(.rs-over)")];
  labels.forEach(prepDecode);
  const heroLabel = document.querySelector(".hero .overline");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { setTimeout(() => runDecode(e.target), 120); io.unobserve(e.target); }
    }), { threshold: .6 });
    labels.forEach(l => { if (l !== heroLabel) io.observe(l); });
  } else labels.forEach(runDecode);

  /* ---------- stagger siblings that reveal together ---------- */
  const groups = new Map();
  document.querySelectorAll(".reveal").forEach(el => {
    const p = el.parentElement, list = groups.get(p) || [];
    list.push(el); groups.set(p, list);
  });
  groups.forEach(list => {
    if (list.length < 2) return;
    list.forEach((el, k) => {
      el.style.transitionDelay = (k * 90) + "ms";
      el.addEventListener("transitionend", () => { el.style.transitionDelay = ""; }, { once: true });
    });
  });

  /* ---------- hero start (after the preloader, or right away) ---------- */
  function startHero() {
    root.classList.remove("fx-pre");
    if (heroLabel) setTimeout(() => runDecode(heroLabel), 650);
  }

  /* ---------- preloader: once per session ---------- */
  const pre = document.querySelector(".fx-loader");
  clearTimeout(window.__fxFallback);
  if (pre && root.classList.contains("fx-pre")) {
    const nEl = pre.querySelector(".fx-pn"), bar = pre.querySelector(".fx-bar"), skip = pre.querySelector(".fx-skip");
    const t0 = performance.now(), R = { img: 0, page: 0 };
    let shown = 0, done = false;
    const hero = new Image(); hero.onload = hero.onerror = () => { R.img = 1; }; hero.src = (document.querySelector('link[rel="preload"][as="image"]') || {}).href || "hm-atmosphere.webp";
    if (document.readyState === "complete") R.page = 1; else addEventListener("load", () => { R.page = 1; }, { once: true });
    setTimeout(() => { R.img = R.page = 1; }, 6000);
    (function frame(now) {
      if (done) return;
      const real = (R.img * .6 + R.page * .4) * 100;
      const pace = 100 * (1 - Math.pow(2, -10 * Math.min(1, (now - t0) / 1500)));
      shown += (Math.min(real, pace) - shown) * .14;
      if (real >= 100 && pace > 99.3 && shown > 99.3) shown = 100;
      nEl.textContent = ("00" + Math.round(shown)).slice(-3);
      bar.style.setProperty("--p", (shown / 100).toFixed(4));
      if (shown >= 100) { done = true; setTimeout(leave, 160); return; }
      requestAnimationFrame(frame);
    })(t0);
    skip.addEventListener("click", () => { if (done) return; done = true; nEl.textContent = "100"; bar.style.setProperty("--p", 1); leave(); });
    function leave() {
      try { sessionStorage.setItem("kmV4Pre", "1"); } catch (e) {}
      pre.classList.add("is-out");                                   // type + counter exit through their masks
      setTimeout(() => {
        pre.classList.add("is-lifting");                             // shutters retract upward, staggered
        root.classList.remove("fx-pre");
        setTimeout(startHero, 240);                                  // hero starts while the curtain opens
        setTimeout(() => { pre.remove(); }, 1700);
      }, 520);
    }
  } else {
    if (pre) pre.remove();
    startHero();
  }

  /* ---------- scroll: section panels, final wipe, hero exit ---------- */
  const sections = [...document.querySelectorAll("main > section")];
  const bgOf = el => getComputedStyle(el).backgroundColor;
  const lum = c => { const m = c.match(/\d+(\.\d+)?/g) || [0, 0, 0]; return (+m[0] * .299 + +m[1] * .587 + +m[2] * .114) / 255; };
  const panels = [];
  sections.forEach((s, i) => {
    if (!i) return;
    const prev = sections[i - 1], a = bgOf(prev), b = bgOf(s);
    if (Math.abs(lum(a) - lum(b)) < .3) return;                     // only where dark ↔ light changes
    s.classList.add("fx-panel");
    panels.push({ el: s, prev, prevBg: a, wipe: s.id === "contact", last: "" });
  });
  addEventListener("km-brand", () => panels.forEach(p => { p.prevBg = bgOf(p.prev); }));   // color study switch (brand.js)
  /* scroll-lit text: characters (grouped in words, so lines still wrap) light up with scroll */
  const lits = [...document.querySelectorAll("[data-lit]")].map(el => {
    const text = el.textContent.trim(), chars = [];
    el.textContent = "";
    const sr = document.createElement("span"); sr.className = "fx-sr"; sr.textContent = text;
    const vis = document.createElement("span"); vis.setAttribute("aria-hidden", "true");
    text.split(/(\s+)/).forEach(w => {
      if (!w) return;
      if (/^\s+$/.test(w)) { vis.append(" "); return; }
      const ws = document.createElement("span"); ws.className = "fx-lit-w";
      [...w].forEach(c => { const s = document.createElement("span"); s.className = "fx-lit-c"; s.textContent = c; ws.append(s); chars.push({ s, o: -1 }); });
      vis.append(ws);
    });
    el.append(sr, vis);
    return { el, chars };
  });
  const heroEl = document.querySelector(".hero"), heroContent = document.querySelector(".hero-content"), heroFoot = document.querySelector(".hero-foot");
  let queued = false;
  function sync() {
    queued = false;
    const vh = innerHeight, small = innerWidth <= 760;
    let bodyBg = "";
    panels.forEach(p => {
      const top = p.el.getBoundingClientRect().top;
      let clip = "none";
      if (top < vh && top > -vh) {
        const t = clamp((vh - top) / (vh * (p.wipe ? .85 : .95)));
        if (t < 1) {
          if (p.wipe) { const e = easeIO(t), rad = (1 - e) * (small ? 32 : 72); clip = "inset(" + ((1 - e) * 100).toFixed(2) + "% 0 0 0 round " + rad.toFixed(1) + "px " + rad.toFixed(1) + "px 0 0)"; }
          else {
            const e = 1 - (1 - t) * (1 - t), side = (1 - e) * (small ? 4 : 7), rad = (1 - e) * (small ? 32 : 72);
            clip = "inset(0 " + side.toFixed(2) + "% 0 " + side.toFixed(2) + "% round " + rad.toFixed(1) + "px " + rad.toFixed(1) + "px 0 0)";
          }
          bodyBg = p.prevBg;
        }
      } else if (top >= vh) clip = p.wipe ? "inset(100% 0 0 0)" : "inset(0 7% 0 7% round 72px 72px 0 0)";
      if (clip !== p.last) { p.el.style.clipPath = clip === "none" ? "" : clip; p.last = clip; }
    });
    document.body.style.backgroundColor = bodyBg;
    // scroll-lit text: progress runs from "top at 80% of screen" to "bottom at 20%"
    lits.forEach(L => {
      const r = L.el.getBoundingClientRect();
      if (r.bottom < -vh * .2 || r.top > vh) return;
      const p = clamp((vh * .8 - r.top) / (r.height + vh * .6)), n = L.chars.length, W = 8, head = p * (n + W);
      L.chars.forEach((c, i) => {
        const o = Math.round((.2 + .8 * clamp((head - i) / W)) * 100) / 100;
        if (o !== c.o) { c.s.style.opacity = o; c.o = o; }
      });
    });
    if (heroEl && !small) {
      const y = scrollY, h = heroEl.offsetHeight;
      if (y < h) {
        const k = clamp(y / (h * .85));
        heroContent.style.transform = "translate3d(0," + (-y * .22).toFixed(1) + "px,0)";
        heroContent.style.opacity = (1 - easeOut(k) * .9).toFixed(3);
        if (heroFoot) heroFoot.style.opacity = (1 - clamp(y / 220)).toFixed(3);
      }
    }
  }
  const req = () => { if (!queued) { queued = true; requestAnimationFrame(sync); } };
  addEventListener("scroll", req, { passive: true });
  addEventListener("resize", req, { passive: true });
  sync();

  /* ---------- product filters morph between categories ---------- */
  const grid = document.getElementById("product-panel");
  const name = c => { c.style.viewTransitionName = "fx-" + c.dataset.product; };
  if (grid && document.startViewTransition) {
    grid.querySelectorAll(".product-card").forEach(name);
    new MutationObserver(() => grid.querySelectorAll(".product-card").forEach(name)).observe(grid, { childList: true });
    document.querySelectorAll(".filter").forEach(b => b.addEventListener("click", e => {
      if (b._fxPass) { b._fxPass = false; return; }
      e.stopImmediatePropagation();
      grid.classList.add("fx-vt");
      const vt = document.startViewTransition(() => { b._fxPass = true; b.click(); });
      vt.finished.finally(() => grid.classList.remove("fx-vt"));
    }, { capture: true }));
  }
})();
