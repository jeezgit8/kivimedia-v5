/* One color grade for every photo on the site.
   Reads the untouched photos in handoff/original-photos/ and writes the graded, web-sized copies to src/.
   Run:  node scripts/grade.mjs            (needs Google Chrome; set CHROME=path if it is installed elsewhere)
   To add a photo: put the original in handoff/original-photos/, add its width below if it is not 1000, run this. */
import { spawn } from 'node:child_process';
import { mkdtemp, readFile, readdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const FROM = fileURLToPath(new URL('../handoff/original-photos/', import.meta.url));
const TO = fileURLToPath(new URL('../src/', import.meta.url));
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

/* longest useful width: full-screen scenes 1600, blurred backgrounds 1100, everything else (cards) 1000 */
const WIDTH = {
  'client-jm-conventions': 1600, 'client-jm-hyatt': 1600, 'client-carolina-event': 1600, 'florist': 1600,
  'client-carolina-balloons': 1600, 'client-84west-event': 1600, 'crew': 1600, 'school': 1600, 'today': 1600,
  'p-av': 1400, 'client-hero-jm': 1100, 'client-84west-outdoor': 1100, 'businessman': 1152
};
/* the look: every photo is pulled toward the same black, white, mid-tone, warmth and color strength */
const LOOK = { black: 10, white: 230, mid: 88, warmth: 9, chroma: 30 };
/* cutout portraits get the same grade at reduced strength, so skin stays natural */
const STRENGTH = { businessman: .55, ziv: .6 };

/* runs inside the browser */
async function grade(url, max, look, k) {
  const img = new Image(); img.src = url; await img.decode();
  const s = Math.min(1, max / img.naturalWidth), w = Math.round(img.naturalWidth * s), h = Math.round(img.naturalHeight * s);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, w, h);
  const im = x.getImageData(0, 0, w, h), d = im.data, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lum = (r, g, b) => .2126 * r + .7152 * g + .0722 * b, mix = (a, b, t) => a + (b - a) * t;

  let R = 0, G = 0, B = 0, n = 0;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { R += d[i]; G += d[i + 1]; B += d[i + 2]; n++; }
  R /= n; G /= n; B /= n;
  /* 1) white balance: move the overall warmth most of the way to the shared one */
  const avg = (R + G + B) / 3, fix = .55 * k;
  const gr = clamp(mix(1, (avg + look.warmth / 2) / R, fix), .72, 1.3), gg = clamp(mix(1, avg / G, fix), .8, 1.2), gb = clamp(mix(1, (avg - look.warmth / 2) / B, fix), .72, 1.3);

  const hist = new Uint32Array(256); let ch = 0;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) {
    const r = Math.min(255, d[i] * gr), g = Math.min(255, d[i + 1] * gg), b = Math.min(255, d[i + 2] * gb);
    hist[Math.round(lum(r, g, b))]++; ch += Math.max(r, g, b) - Math.min(r, g, b);
  }
  ch /= n;
  const pct = p => { let t = 0; for (let i = 0; i < 256; i++) { t += hist[i]; if (t >= p * n) return i; } return 255; };
  /* 2) tone: shared black and white points, then the mid-tone, as one smooth curve */
  const lo = pct(.01), hi = Math.max(lo + 60, pct(.99)), mid = clamp((pct(.5) - lo) / (hi - lo), .03, .97);
  const top = mix(hi, look.white, .75 * k), bot = mix(lo, look.black, .8 * k);
  const goal = mix(mid, (look.mid - bot) / (top - bot), .62 * k), gamma = clamp(Math.log(goal) / Math.log(mid), .62, 1.7);
  const curve = new Float32Array(256);
  for (let i = 0; i < 256; i++) { const t = clamp((i - lo) / (hi - lo), 0, 1.12); curve[i] = Math.min(255, bot + Math.pow(t, gamma) * (top - bot)); }
  /* 3) color strength: strong colors are held back more than soft ones */
  const sat = clamp(Math.pow(look.chroma / ch, .6 * k), .5, 1.2);

  for (let i = 0; i < d.length; i += 4) {
    let r = Math.min(255, d[i] * gr), g = Math.min(255, d[i + 1] * gg), b = Math.min(255, d[i + 2] * gb);
    const l = lum(r, g, b), l2 = curve[Math.round(l)], q = Math.min(3, l2 / Math.max(l, 6));
    r *= q; g *= q; b *= q;
    const c0 = (Math.max(r, g, b) - Math.min(r, g, b)) / 255, f = sat * (1 - .34 * k * clamp((c0 - .25) / .6, 0, 1));
    r = l2 + (r - l2) * f; g = l2 + (g - l2) * f; b = l2 + (b - l2) * f;
    /* 4) split tone: a trace of brand teal in the shadows, a trace of warmth in the highlights */
    const sh = Math.pow(1 - l2 / 255, 3) * k, hl = Math.pow(l2 / 255, 2) * k;
    d[i] = r - 3 * sh + 3 * hl; d[i + 1] = g + 2 * sh + 1 * hl; d[i + 2] = b + 5 * sh - 5 * hl;
  }
  x.putImageData(im, 0, 0);
  return { w, h, data: c.toDataURL('image/webp', .8).split(',')[1] };
}

const wait = ms => new Promise(r => setTimeout(r, ms));
const profile = await mkdtemp(join(tmpdir(), 'km-grade-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=9533', '--user-data-dir=' + profile, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
try {
  let page;
  for (let i = 0; i < 50 && !page; i++) { await wait(200); try { page = (await (await fetch('http://127.0.0.1:9533/json')).json()).find(t => t.type === 'page'); } catch {} }
  if (!page) throw new Error('Chrome did not start: ' + CHROME);
  const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise(r => { ws.onopen = r; });
  let id = 0; const open = {};
  ws.onmessage = e => { const m = JSON.parse(e.data); open[m.id]?.(m); };
  const run = expression => new Promise((ok, no) => {
    open[++id] = m => m.result?.exceptionDetails ? no(new Error(m.result.exceptionDetails.exception?.description)) : ok(m.result.result.value);
    ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } }));
  });
  for (const file of (await readdir(FROM)).filter(f => f.endsWith('.webp'))) {
    const name = file.replace('.webp', ''), raw = await readFile(join(FROM, file));
    const out = await run(`(${grade})("data:image/webp;base64,${raw.toString('base64')}",${WIDTH[name] || 1000},${JSON.stringify(LOOK)},${STRENGTH[name] || 1})`);
    const buf = Buffer.from(out.data, 'base64');
    await writeFile(join(TO, file), buf);
    console.log(`${file}  ${out.w}x${out.h}  ${Math.round(raw.length / 1024)} KB -> ${Math.round(buf.length / 1024)} KB`);
  }
  ws.close();
} finally { chrome.kill(); await wait(500); await rm(profile, { recursive: true, force: true, maxRetries: 5 }).catch(() => {}); }
