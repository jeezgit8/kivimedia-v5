"use strict";
/* Hero — Human × Machine. Hover (or tap) the hands to connect them; a light
   canvas dust field replaces the original Three.js particles. No libraries. */
(function () {
  const hero = document.querySelector(".hero-hm");
  if (!hero) return;
  const scene = document.getElementById("hm-scene"), hint = hero.querySelector(".hm-hint");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- connect / release ---------- */
  if (!reduced) {
    const set = on => hero.classList.toggle("is-on", on);
    if (canHover) {
      scene.addEventListener("pointerenter", () => set(true));
      scene.addEventListener("pointerleave", () => set(false));
    } else {
      if (hint) hint.textContent = "Tap to connect";
      scene.addEventListener("click", () => set(!hero.classList.contains("is-on")));
    }
  } else if (hint) hint.textContent = "Human insight, machine momentum";

  /* ---------- dust: slow 3D drift of warm and teal points (one canvas per host, ~30 fps) ----------
     Used by the hero and by the final CTA (#contact). */
  function dust(host) {
    const canvas = host.querySelector(".hm-dust"), ctx = canvas && canvas.getContext("2d");
    if (!ctx) return;
    const small = innerWidth < 700, N = small ? 115 : 250, pts = [];
    for (let i = 0; i < N; i++) {
      const warm = Math.random() > .25;
      pts.push({ x: (Math.random() - .5) * 49, y: (Math.random() - .5) * 24, z: (Math.random() - .5) * 17, c: warm ? "255,150,69" : "46,237,166" });
    }
    let w = 0, h = 0, dpr = 1;
    function size() {
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      w = host.clientWidth; h = host.clientHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    }
    function draw(ms) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const a = ms * .000018, ca = Math.cos(a), sa = Math.sin(a), tilt = Math.sin(ms * .00007) * .018;
      const f = h / (2 * Math.tan(55 * Math.PI / 360));                 // camera: 55° fov, 23 units away
      for (const p of pts) {
        const x = p.x * ca + p.z * sa, z = -p.x * sa + p.z * ca, y = p.y + x * tilt;
        const d = 23 - z; if (d <= .1) continue;
        const k = f / d, sx = w / 2 + x * k, sy = h / 2 - y * k;
        if (sx < -4 || sx > w + 4 || sy < -4 || sy > h + 4) continue;
        const r = Math.max(.6, .09 * k * .5);
        ctx.fillStyle = "rgba(" + p.c + "," + (.65 * Math.min(1, 20 / d)).toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(sx, sy, r, 0, 6.2832); ctx.fill();
      }
    }
    size();
    addEventListener("resize", size, { passive: true });
    if (reduced) { draw(0); return; }                                  // one still frame
    let visible = true, last = 0;
    if ("IntersectionObserver" in window) new IntersectionObserver(e => { visible = e[0].isIntersecting; }, { threshold: .01 }).observe(host);
    (function loop(ms) {
      requestAnimationFrame(loop);
      if (!visible || document.hidden || ms - last < 32) return;
      last = ms; draw(ms);
    })(0);
  }
  dust(hero);
  const final = document.querySelector(".final");
  if (final) dust(final);
})();
