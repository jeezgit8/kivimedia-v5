"use strict";
/* Kivi Media V4 — shared scroll weight (the Jeez design standard). Plain JS, no libraries.
   Scenes are pulled toward the scroll position like something heavy on a soft spring: slow to start,
   gliding on when the scroll stops, landing with no bounce. It works on real time, so it feels the same
   on 60Hz and 120Hz screens. Page scrolling itself stays native.

   kmFollow(read, draw)  read() → the scroll progress to aim for, or null while the scene is off screen
                         draw(p, v) → paint the scene at progress p (v = its speed per second)
   returns { kick, snap }: kick on scroll, snap to redraw at once (load, real resize).
   kmResize(fn)          runs fn on real resizes only, not when a phone's address bar hides or shows. */
/* pinned scenes need height. With reduced motion, or on a phone held sideways, every scene keeps its static layout. */
const kmFlat = matchMedia("(orientation: landscape) and (max-height: 500px) and (pointer: coarse)");
window.kmStatic = kmFlat.matches || matchMedia("(prefers-reduced-motion: reduce)").matches;
kmFlat.addEventListener("change", () => location.reload());     // turning the phone switches layout; the browser keeps the scroll position
/* the shared scroll pace, in screens of scroll. One card or step = step (it moves for `move` of that, then holds);
   one big scene (growth curve, flip, zoom) = scene. Keep every scene on these, so the page has one speed. */
window.kmPace = { step: .8, move: .75, scene: 1.1 };
window.kmTouch = matchMedia("(pointer: coarse)").matches;
window.kmSmooth = t => t * t * (3 - 2 * t);            // gentle ease: the middle runs 1.5× scroll speed, not 3×
window.kmFollow = function (read, draw) {
  const PULL = kmTouch ? 14 : 10;                      // higher = lighter. Touch is lighter: a swipe has its own glide
  let x = 0, v = 0, last = 0, raf = 0, live = false;

  function snap() {
    const to = read();
    if (to === null) { live = false; return; }
    x = to; v = 0; live = true; draw(x, 0);
  }
  function frame(now) {
    raf = 0;
    const to = read();
    if (to === null) { live = false; return; }
    if (!live) { snap(); return; }                     // just came on screen: start in place, don't race to catch up
    const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now;
    const d = x - to, k = (v + PULL * d) * dt, e = Math.exp(-PULL * dt);   // critically damped spring, exact step
    x = to + (d + k) * e;
    v = (v - PULL * k) * e;
    if (Math.abs(x - to) < .0002 && Math.abs(v) < .002) { x = to; v = 0; draw(x, 0); return; }
    draw(x, v);
    raf = requestAnimationFrame(frame);
  }
  function kick() {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  return { kick, snap };
};
window.kmResize = function (fn) {
  let w = innerWidth, h = innerHeight;
  addEventListener("resize", e => {
    const bar = kmTouch && e.isTrusted && innerWidth === w && Math.abs(innerHeight - h) < h * .25;
    if (bar) return;
    w = innerWidth; h = innerHeight; fn();
  });
};
