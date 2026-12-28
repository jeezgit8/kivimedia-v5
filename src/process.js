/* How we work: pinned stage, one horizontal run (headline, six huge process cards, closing CTA).
   Each slide lands and holds; the move between slides is eased, skewed by speed and tilted in 3D,
   and the landing card plays an impact (number slams in, title wipes, ring flash). */
(() => {
  const scene = document.querySelector('.pr-scene');
  if (!scene || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const sec = scene.closest('.process');
  const track = scene.querySelector('.pr-track'), stage = scene.querySelector('.pr-stage');
  const cards = [...track.children], n = cards.length;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  let step = 0, vh = innerHeight;
  function measure() {
    const vw = document.documentElement.clientWidth, small = vw <= 760;
    vh = stage.offsetHeight || innerHeight;            // the pinned stage, which ignores a phone's address bar
    const cw = small ? vw * .8 : Math.min(1040, vw * .66);
    const gap = small ? 14 : Math.max(24, vw * .03);
    track.style.setProperty('--cw', cw + 'px');
    track.style.setProperty('--gap', gap + 'px');
    track.style.setProperty('--padx', (vw - cw) / 2 + 'px');
    step = cw + gap;
    // scroll per card (+ a little hold at each end)
    scene.style.height = Math.round((n - 1) * vh * (small ? .7 : .8) + vh * 1.35) + 'px';
  }

  let active = -1;
  function hit(k) {
    if (active >= 0) cards[active].classList.remove('is-hit');
    active = k;
    if (k < 0) return;
    cards[k].classList.add('is-hit');
  }

  /* q = position in card units. It follows the scroll with weight (motion.js), then each card gets a short
     dwell so it lands and holds. Lean and tilt stay small: they hint at speed, they don't shake the card. */
  const follow = kmFollow(() => {
    const r = scene.getBoundingClientRect();
    if (r.bottom < -50 || r.top > innerHeight + 50) return null;
    return clamp((-r.top / (r.height - vh) - .05) / .9) * (n - 1);
  }, (q, v) => {
    const i = Math.min(n - 2, Math.floor(q)), f = clamp((q - i - .1) / .8);
    const cur = i + kmSmooth(f), speed = v * 7.5 * f * (1 - f);          // speed of the card itself, zero while it holds
    track.style.transform = `translate3d(${(-cur * step).toFixed(1)}px,0,0) skewX(${clamp(speed * -1.2, -3, 3).toFixed(2)}deg)`;
    cards.forEach((c, k) => {
      const rel = k - cur, a = Math.min(Math.abs(rel), 1.6);
      c.style.transform = `perspective(1400px) rotateY(${clamp(rel * -10, -16, 16).toFixed(2)}deg) scale(${(1 - a * .08).toFixed(4)})`;
      c.style.setProperty('--dim', (Math.min(a, 1) * .4).toFixed(3));
    });
    // a card "lands" once it is nearly centred and the stage is on screen
    const near = Math.round(cur);
    if (scene.getBoundingClientRect().top > vh * .45) { if (active !== -1) hit(-1); }
    else if (Math.abs(near - cur) < .1 && near !== active) hit(near);
  });

  sec.classList.add('pr-on');
  const refit = () => { measure(); follow.snap(); };
  refit();
  addEventListener('scroll', follow.kick, { passive: true });
  kmResize(refit);
})();
