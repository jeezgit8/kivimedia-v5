/* Our evolution: pinned card that flips, slice by slice, from 2015–2016 to today.
   Scroll drives everything; nothing runs with reduced motion (static two-card layout stays). */
(() => {
  const sec = document.getElementById('about');
  const scene = sec && sec.querySelector('.ev-scene');
  if (!scene || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const card = scene.querySelector('.ev-card'), stage = scene.querySelector('.ev-stage');
  const wrap = card.querySelector('.ev-slices');
  const faces = [...card.querySelectorAll('.ev-face')];
  const flaps = [...card.querySelectorAll('.ev-flap-in')];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* copy layer: label / year / description, cloned from the two eras (screen readers keep the originals) */
  const copy = document.createElement('div');
  copy.className = 'ev-copy';
  copy.setAttribute('aria-hidden', 'true');
  const stack = sel => { const d = document.createElement('div'); d.className = 'ev-stack'; faces.forEach(f => d.appendChild(f.querySelector(sel).cloneNode(true))); return d; };
  const year = document.createElement('p');
  year.className = 'ev-year';
  copy.append(stack('.ev-label'), year, stack('.ev-desc'));
  card.insertBefore(copy, card.querySelector('.ev-ledger'));

  /* image sizes, for a cover fit shared across the slices */
  const dims = faces.map(f => { const im = f.querySelector('img'); return { w: 1600, h: 1000, src: im.getAttribute('src') }; });
  dims.forEach(d => { const im = new Image(); im.onload = () => { d.w = im.naturalWidth; d.h = im.naturalHeight; fit(); }; im.src = d.src; });

  let N = 0, slices = [];
  function build() {
    const n = innerWidth < 760 ? 6 : 10;
    if (n === N) return;
    N = n; wrap.textContent = ''; slices = [];
    for (let i = 0; i < N; i++) {
      const s = document.createElement('i');
      s.className = 'ev-slice';
      s.style.setProperty('--i', i);
      s.innerHTML = '<b class="ev-sf"></b><b class="ev-sb"></b>';
      wrap.appendChild(s); slices.push(s);
    }
  }
  function fit() {
    build();
    const w = card.clientWidth, h = card.clientHeight;
    if (!w || !h) return;
    dims.forEach((d, k) => {
      const sc = Math.max(w / d.w, h / d.h), bw = d.w * sc, bh = d.h * sc;
      wrap.style.setProperty('--w' + k, bw + 'px');
      wrap.style.setProperty('--h' + k, bh + 'px');
      wrap.style.setProperty('--x' + k, (w - bw) / 2 + 'px');
      wrap.style.setProperty('--y' + k, (h - bh) / 2 + 'px');
    });
    wrap.style.setProperty('--sw', w / N + 'px');
    follow.snap();
  }

  /* timeline (p = 0..1 through the pinned scene)
     .00–.10 hold on 2015–2016 · .10–.76 slices flip left to right, year counts up
     .24–.72 ledger rows flip one by one · .76–1 hold on today
     q follows the scroll with weight (motion.js); it is negative while the card is still arriving */
  const A = .10, B = .76, SPAN = .4;
  const first = new Date().getFullYear() > 2016 ? 2016 : 2015, last = new Date().getFullYear();
  let shown = '';
  const follow = kmFollow(() => {
    const r = scene.getBoundingClientRect();
    return r.bottom < 0 || r.top > innerHeight ? null : Math.min(1, -r.top / (r.height - stage.offsetHeight));
  }, q => {
    const p = clamp(q), vh = stage.offsetHeight;

    // card settles in as it arrives
    const arrive = kmSmooth(clamp(1 + q * (scene.offsetHeight - vh) / vh));
    card.style.scale = q < 0 ? (0.9 + 0.1 * arrive).toFixed(4) : '';

    const step = N > 1 ? (B - A - SPAN) / (N - 1) : 0;
    slices.forEach((s, i) => {
      const t = kmSmooth(clamp((p - A - i * step) / SPAN));
      const lift = Math.sin(t * Math.PI);
      s.style.transform = `translateZ(${(lift * 70).toFixed(1)}px) rotateY(${(t * 180).toFixed(2)}deg)`;
      s.style.setProperty('--d', (lift * .55).toFixed(3));
    });

    const f = clamp((p - A) / (B - A));
    const label = f <= 0 ? '2015–2016' : f >= 1 ? 'Today' : String(Math.round(first + f * (last - first)));
    if (label !== shown) {
      shown = label; year.textContent = label;
      year.classList.remove('is-roll'); void year.offsetWidth; year.classList.add('is-roll');
    }
    sec.classList.toggle('ev-now', f > .5);

    flaps.forEach((el, k) => {
      const t = kmSmooth(clamp((p - (.24 + k * .13)) / .22));
      el.style.setProperty('--f', (t * -180).toFixed(1) + 'deg');
    });
  });

  sec.classList.add('ev-on');
  fit();
  addEventListener('scroll', follow.kick, { passive: true });
  kmResize(fit);
})();
