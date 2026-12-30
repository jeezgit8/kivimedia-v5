import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const src = fileURLToPath(new URL('../src/', import.meta.url));
const html = await readFile(join(src, 'index.html'), 'utf8');
const css = await readFile(join(src, 'styles.css'), 'utf8');
const js = await readFile(join(src, 'app.js'), 'utf8');
const ids = new Set([...html.matchAll(/\bid=["']([^"']+)["']/g)].map(m => m[1]));
const anchors = [...html.matchAll(/href=["']#([^"']+)["']/g)].map(m => m[1]);
for (const id of anchors) assert.ok(ids.has(id), 'Missing anchor: #' + id);
const { readdir } = await import('node:fs/promises');
const all = await readdir(src), cssFiles = all.filter(f => f.endsWith('.css'));
const allCss = (await Promise.all(cssFiles.map(f => readFile(join(src, f), 'utf8')))).join('\n');
const files = new Set([
  ...[...html.matchAll(/(?:src|href)=["']([^"']+\.(?:css|js|webp|png|jpe?g|svg|html))["']/gi)].map(m => m[1]),
  ...[...allCss.matchAll(/url\(['"]?([^\s'")]+)['"]?\)/g)].map(m => m[1]),
  ...[...html.matchAll(/url\(['"]?([^\s'")]+)['"]?\)/g)].map(m => m[1])
].filter(p => !/^https?:|^data:|^#/.test(p)));   // url(#id) is an in-page SVG reference, not a file
for (const file of files) await access(join(src, file));
// nothing unused ships: every image and font in src/ must be linked from a page or a stylesheet
for (const f of all.filter(f => /\.(webp|png|jpe?g|svg|woff2)$/.test(f))) assert.ok(files.has(f), 'Unused asset in src/: ' + f);
// one motion system: curves and speeds come from the tokens in styles.css
assert.equal((allCss.match(/cubic-bezier/g) || []).length, 1, 'Use var(--ease) instead of a new cubic-bezier');
for (const [rule, v] of allCss.matchAll(/(?<![-\w])(?:transition|animation):([^;}]+)/g))
  assert.ok(/none|infinite/.test(v) || v.includes('var(--t-'), 'Use --t-ui, --t-out or --t-move: ' + rule);
assert.ok(js.includes('IntersectionObserver'), 'Missing scroll reveal observer');
assert.ok(css.includes('prefers-reduced-motion'), 'Missing reduced motion CSS');
// House rules: (1) no text smaller than 18px anywhere; (2) CTA buttons stay steady on hover.
for (const f of cssFiles) {
  const text = await readFile(join(src, f), 'utf8');
  for (const [, v] of text.matchAll(/font-size:([^;}]+)/g)) {
    const first = v.trim().match(/^(?:clamp\()?([\d.]+)px/);
    assert.ok(!first || +first[1] >= 18, `Font smaller than 18px in ${f}: font-size:${v}`);
  }
  assert.ok(!/#c3ff35|195, ?255, ?53/i.test(text), `Retired lime color found in ${f}`);
  for (const [rule] of text.matchAll(/[^{}]*(?:\.button|\.nav-cta|\.hm-cta|\.hb-cta|\[data-magnet\])[^{}]*:hover[^{}]*\{[^}]*\}/g))
    assert.ok(!/transform|translate|scale|rotate/.test(rule.split('{')[1]), `CTA moves on hover in ${f}: ${rule.trim()}`);
}
// other pages: their local links and assets must exist too
for (const f of (await readdir(src)).filter(f => f.endsWith('.html') && f !== 'index.html'))
  for (const [, link] of (await readFile(join(src, f), 'utf8')).matchAll(/(?:src|href)=["'](?!https?:|mailto:|#)([^"'#?]+)/g)) await access(join(src, link));
for (const f of (await readdir(src)).filter(f => f.endsWith('.html')))
  assert.ok(!(await readFile(join(src, f), 'utf8')).includes('data-magnet'), `Magnetic CTA found in ${f}`);
for (const f of ['motion.js', 'app.js', 'fx.js', 'hero.js', 'sequence.js', 'footer.js', 'results.js', 'proof.js', 'execution.js', 'evolution.js', 'process.js', 'people.js', 'solutions.js', 'brand.js']) execFileSync(process.execPath, ['--check', join(src, f)], { stdio: 'inherit' });
console.log('Passed: internal links, local assets, JavaScript syntax, and animation accessibility checks.');
