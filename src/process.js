/* How we work: pinned stage, one horizontal run (headline, six huge process cards, closing CTA).
   Each slide lands and holds; the move between slides is eased, skewed by speed and tilted in 3D,
   and the landing card plays an impact (number slams in, title wipes, ring flash). */
(() => {
  const scene = document.querySelector('.pr-scene');
  if (!scene || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const sec = scene.closest('.process');
  const track = scene.querySelector('.pr-track');
  const cards = [...track.children], n = cards.length;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  let step = 0, vh = innerHeight;
  function measure() {
    const vw = document.documentElement.clientWidth, small = vw <= 760;
    vh = innerHeight;
    const cw = small ? vw * .8 : Math.min(1040, vw * .66);
    const gap = small ? 14 : Math.max(24, vw * .03);
    track.style.setProperty('--cw', cw + 'px');
    track.style.setProperty('--gap', gap + 'px');
    track.style.setProperty('--padx', (vw - cw) / 2 + 'px');
    step = cw + gap;
    // scroll per card (+ a little hold at each end)
    scene.style.height = Math.round((n - 1) * vh * (small ? .7 : .8) + vh * 1.35) + 'px';
  }

  /* scroll → position in card units, with a dwell on each card so it lands and holds */
  function target() {
    const r = scene.getBoundingClientRect(), span = r.height - vh;
    const q = clamp((-r.top / span - .05) / .9) * (n - 1);
    const i = Math.floor(q), f = q - i;
    const g = f < .2 ? 0 : f > .8 ? 1 : easeIO((f - .2) / .6);
    return { pos: Math.min(n - 1, i + g), top: r.top, bottom: r.bottom };
  }

  let cur = 0, active = -1, running = false;
  function hit(k) {
    if (active >= 0) cards[active].classList.remove('is-hit');
    active = k;
    if (k < 0) return;
    cards[k].classList.add('is-hit');
  }
  function frame() {
    const t = target();
    cur += (t.pos - cur) * .15;
    if (Math.abs(t.pos - cur) < .0008) cur = t.pos;
    const v = t.pos - cur;
    track.style.transform = `translate3d(${(-cur * step).toFixed(1)}px,0,0) skewX(${clamp(v * -16, -9, 9).toFixed(2)}deg)`;
    cards.forEach((c, k) => {
      const rel = k - cur, a = Math.min(Math.abs(rel), 1.6);
      c.style.transform = `perspective(1400px) rotateY(${clamp(rel * -18, -30, 30).toFixed(2)}deg) scale(${(1 - a * .1).toFixed(4)})`;
      c.style.setProperty('--dim', (Math.min(a, 1) * .4).toFixed(3));
    });
    // a card "lands" once it is nearly centred and the stage is on screen
    const near = Math.round(cur);
    if (t.top > vh * .45) { if (active !== -1) hit(-1); }
    else if (Math.abs(near - cur) < .1 && near !== active) hit(near);
    if (cur !== t.pos) requestAnimationFrame(frame); else running = false;
  }
  function kick() {
    if (running) return;
    const r = scene.getBoundingClientRect();
    if (r.bottom < -50 || r.top > vh + 50) return;
    running = true; requestAnimationFrame(frame);
  }

  sec.classList.add('pr-on');
  measure();
  kick();
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', () => { measure(); running = false; kick(); });
})();
