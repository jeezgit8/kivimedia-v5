"use strict";
/* Kivi Media V4 — Execution at scale (#execution). Pairs with execution.css. Plain JS, no libraries.
   - Dust: the hero's warm/teal points continue here; they drift, rise with scroll, and stretch into
     streaks when you scroll fast ("the world moves fast").
   - Column lines draw down as the section arrives.
   - Headline: "moves fast." letters rush in from the right; the four process words sweep in one by one. */
(function () {
  const sec = document.getElementById("execution");
  if (!sec) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const head = sec.querySelector(".ex-head"), fast = sec.querySelector(".ex-t2");

  /* ---------- dust field ---------- */
  const canvas = sec.querySelector(".ex-dust"), ctx = canvas && canvas.getContext("2d");
  const small = innerWidth < 700, N = small ? 140 : 320, pts = [];
  for (let i = 0; i < N; i++) {
    const warm = Math.random() > .3;
    pts.push({ x: Math.random(), y: Math.random(), z: .25 + Math.random() * .75, c: warm ? "255,150,69" : "46,237,166", ph: Math.random() * 6.28 });
  }
  let w = 0, h = 0, dpr = 1, vel = 0, lastY = scrollY, scrollOff = 0;
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    w = sec.clientWidth; h = canvas.clientHeight || innerHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  }
  function draw(ms) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const t = ms * .00004, streak = Math.min(Math.abs(vel), 90), dir = vel >= 0 ? 1 : -1;
    for (const p of pts) {
      /* depth: nearer points are bigger, brighter and move further with scroll (parallax) */
      const sx = ((p.x + Math.sin(t + p.ph) * .012) % 1) * w;
      let sy = (p.y * h - scrollOff * p.z * .35) % h; if (sy < 0) sy += h;
      const r = .6 + p.z * 1.5, a = (.22 + p.z * .5).toFixed(3);
      if (streak > 3) {
        ctx.strokeStyle = "rgba(" + p.c + "," + a + ")";
        ctx.lineWidth = r * 1.3; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx, sy + dir * streak * p.z * 1.6); ctx.stroke();
      } else {
        ctx.fillStyle = "rgba(" + p.c + "," + a + ")";
        ctx.beginPath(); ctx.arc(sx, sy, r, 0, 6.2832); ctx.fill();
      }
    }
  }
  if (ctx) {
    size();
    addEventListener("resize", size, { passive: true });
    if (reduced) draw(0);
    else {
      let visible = false, last = 0;
      if ("IntersectionObserver" in window) new IntersectionObserver(e => { visible = e[0].isIntersecting; }, { threshold: 0 }).observe(sec);
      else visible = true;
      (function loop(ms) {
        requestAnimationFrame(loop);
        const y = scrollY, dy = y - lastY; lastY = y;
        vel += (dy - vel) * .25;                         // smoothed scroll speed
        scrollOff += dy;
        if (!visible || document.hidden || ms - last < 30) return;
        last = ms; vel *= .92; draw(ms);
      })(0);
    }
  }
  if (reduced) return;                                   // static final state stays

  /* ---------- split "moves fast." into letters ---------- */
  const word = fast.textContent;
  fast.setAttribute("aria-label", word);
  fast.textContent = "";
  [...word].forEach((c, i) => {
    const s = document.createElement("span");
    s.className = "ex-ch"; s.setAttribute("aria-hidden", "true"); s.style.setProperty("--c", i);
    s.textContent = c === " " ? "\u00a0" : c;
    fast.append(s);
  });

  sec.classList.add("ex-on");

  /* reveal triggers */
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    }), { threshold: .35 });
    io.observe(head);
    sec.querySelectorAll(".ex-step").forEach(s => io.observe(s));
  } else { head.classList.add("is-in"); sec.querySelectorAll(".ex-step").forEach(s => s.classList.add("is-in")); }

  /* column lines draw down with scroll */
  let queued = false;
  function sync() {
    queued = false;
    const r = sec.getBoundingClientRect(), vh = innerHeight;
    const p = Math.max(0, Math.min(1, (vh - r.top) / (vh * 1.4)));
    sec.style.setProperty("--ex-cols", (1 - Math.pow(1 - p, 3)).toFixed(3));
  }
  const request = () => { if (!queued) { queued = true; requestAnimationFrame(sync); } };
  addEventListener("scroll", request, { passive: true });
  addEventListener("resize", request);
  sync();
})();
