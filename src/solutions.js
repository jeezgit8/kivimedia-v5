/* Our solutions: the slanted picture window in the headline zooms to full screen with scroll.
   The window is a full-stage layer that is scaled down and clipped into the slot's parallelogram,
   then eased out to the whole stage (scale → 1, slant → 0). Nothing runs with reduced motion. */
(() => {
  const scene = document.querySelector('.so-scene');
  if (!scene || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const sec = scene.closest('.solutions');
  const stage = scene.querySelector('.so-stage');
  const slot = scene.querySelector('.so-slot');
  const media = scene.querySelector('.so-media');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const SLANT = Math.tan(12 * Math.PI / 180) / 2;   // matches skewX(-12deg) on the static slot

  let W = 1, H = 1, S = { x: 0, y: 0, w: 1, h: 1 };
  function measure() {
    const st = stage.getBoundingClientRect(), r = slot.getBoundingClientRect();
    W = st.width; H = st.height;
    S = { x: r.left - st.left, y: r.top - st.top, w: r.width, h: r.height };
  }

  /* timeline (p = 0..1 through the pinned scene)
     .00–.08 hold · .08–.60 window grows to full screen · .55–.70 image darkens · .66+ lede and CTA rise */
  function update() {
    const r = scene.getBoundingClientRect(), vh = innerHeight;
    if (r.bottom < 0 || r.top > vh) return;
    const p = clamp(-r.top / (r.height - vh));
    const t = easeIO(clamp((p - .08) / .52));

    const x = lerp(S.x, 0, t), y = lerp(S.y, 0, t), w = lerp(S.w, W, t), h = lerp(S.h, H, t);
    const k = h * SLANT * (1 - t);
    const sc = Math.max(w / W, h / H);
    const cx = x + w / 2, cy = y + h / 2;
    media.style.transform = `translate3d(${(cx - W * sc / 2).toFixed(2)}px,${(cy - H * sc / 2).toFixed(2)}px,0) scale(${sc.toFixed(5)})`;
    const hw = w / 2 / sc, hh = h / 2 / sc, lk = k / sc, mx = W / 2, my = H / 2;
    const pt = (a, b) => `${a.toFixed(2)}px ${b.toFixed(2)}px`;
    media.style.clipPath = t >= 1 ? '' : `polygon(${pt(mx - hw + lk, my - hh)},${pt(mx + hw + lk, my - hh)},${pt(mx + hw - lk, my + hh)},${pt(mx - hw - lk, my + hh)})`;

    stage.style.setProperty('--so-t', t.toFixed(4));
    media.style.setProperty('--so-shade', (clamp((p - .55) / .15)).toFixed(3));
    sec.classList.toggle('is-told', p > .66);
  }

  sec.classList.add('so-on');
  measure(); update();
  if (document.fonts) document.fonts.ready.then(() => { measure(); update(); });
  let raf = 0;
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(); }); }, { passive: true });
  addEventListener('resize', () => { measure(); update(); });
})();
