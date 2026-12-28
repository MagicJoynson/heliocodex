// Fails if any two pieces of text on an atlas drawing overlap, or if text would be too small to read,
// if a name stands nearer to another world than to its own,
// or if an atlas page jumps as it loads (layout shift over 0.05).
// Needs a running preview of the built site and Playwright (not a project dependency, so it is looked
// up from PLAYWRIGHT_PATH or the usual global places). Run: npm run build, npx astro preview --port 4399,
// then: node scripts/check-atlas-labels.mjs [http://localhost:4399]
// Each letter is treated as a small circle, so text set along a curved orbit is measured where it really is,
// not by the (much larger) box around the whole curve.
import { createRequire } from 'node:module';
import { readdirSync } from 'node:fs';

const base = process.argv[2] ?? 'http://localhost:4399';
const require = createRequire(import.meta.url);
let chromium;
for (const where of [process.env.PLAYWRIGHT_PATH, 'playwright', '/opt/node-tools/node_modules/playwright'].filter(Boolean)) {
  try { ({ chromium } = require(where)); break; } catch { /* try the next one */ }
}
if (!chromium) { console.error('Playwright not found. Set PLAYWRIGHT_PATH to its folder.'); process.exit(2); }

const pages = readdirSync(new URL('../dist/atlas', import.meta.url)).filter((f) => f.endsWith('.html')).map((f) => f.slice(0, -5));
const MIN_PX = 10;
const browser = await chromium.launch();
let bad = 0;
for (const width of [1920, 1440, 390]) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.route(/cloudflareinsights/, (r) => r.abort()); // test runs send nothing to the live visit counter
  await page.addInitScript(() => {
    window.__shift = 0;
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__shift += e.value; }).observe({ type: 'layout-shift', buffered: true });
  });
  for (const name of pages) {
    await page.goto(`${base}/atlas/${name}`);
    await page.waitForTimeout(1200);
    // the drawings' script must have run, or the rest of this check passes on a page it never changed
    const idle = await page.locator('.plate-holder:not([data-framed])').count();
    if (idle) { bad++; console.log(`${width}px  /atlas/${name}  ${idle} drawing(s) the page's script never reached`); }
    const shift = await page.evaluate(() => window.__shift);
    if (shift > 0.05) { bad++; console.log(`${width}px  /atlas/${name}  jumps as it loads  ${shift.toFixed(3)}`); }
    const result = await page.evaluate(() => {
      const problems = [];
      document.querySelectorAll('svg.plate').forEach((svg, fig) => {
        const dots = [];
        for (const t of svg.querySelectorAll('text')) {
          if (!t.getClientRects().length || !t.textContent.trim()) continue;
          const px = parseFloat(getComputedStyle(t).fontSize) * (svg.getBoundingClientRect().width / svg.viewBox.baseVal.width);
          const m = t.getScreenCTM();
          const n = t.getNumberOfChars();
          const r = px * 0.5;
          // the page is allowed to hold wide drawings in a sideways-scrolling frame, so compare in drawing units
          const unit = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
          const owner = t.textContent.trim().slice(0, 24);
          if (px < 10) problems.push({ fig, kind: 'small', text: owner, px: +px.toFixed(1) });
          for (let i = 0; i < n; i++) {
            if (!t.textContent[i] || t.textContent[i] === ' ') continue;
            const a = t.getStartPositionOfChar(i), b = t.getEndPositionOfChar(i);
            const x = ((a.x + b.x) / 2) * m.a + ((a.y + b.y) / 2) * m.c + m.e;
            const y = ((a.x + b.x) / 2) * m.b + ((a.y + b.y) / 2) * m.d + m.f;
            dots.push({ x: x / unit, y: y / unit, r: r / unit, owner, el: t });
          }
        }
        // as drawn: from the letters of each name to the edge of its own world, and to every other one's
        const worlds = [...svg.querySelectorAll('.dot[data-dot] circle')].map((c) => { const q = c.getBoundingClientRect(); return { id: c.closest('[data-dot]').dataset.dot, x: q.x + q.width / 2, y: q.y + q.height / 2, r: q.width / 2 }; });
        const away = (q, w) => Math.hypot(Math.max(q.left - w.x, 0, w.x - q.right), Math.max(q.top - w.y, 0, w.y - q.bottom)) - w.r;
        if (worlds.length) for (const t of svg.querySelectorAll('.names .name')) {
          const all = t.getClientRects()[0], own = worlds.find((w) => w.id === t.dataset.body);
          if (!all) continue;
          // the box of a line of words is taller than its letters
          const px = parseFloat(getComputedStyle(t).fontSize) * (svg.getBoundingClientRect().width / 920), foot = svg.getBoundingClientRect().top + ((Number(t.getAttribute('y')) + 460) / 920) * svg.getBoundingClientRect().height;
          const q = { left: all.left, right: all.right, top: foot - px * 0.67, bottom: foot };
          if (!own) { problems.push({ fig, kind: 'no world', text: t.textContent }); continue; }
          if (away(q, own) > px * 1.4) problems.push({ fig, kind: 'far from its world', text: t.textContent });
          for (const w of worlds) if (w !== own && Math.hypot(w.x - own.x, w.y - own.y) > 4 && away(q, w) < away(q, own)) problems.push({ fig, kind: 'nearer another world', text: `${t.textContent} / ${w.id}` });
        }
        // the stars and the galaxies have no worlds that move: each name says where its own dot is, and every other dot is measured against it
        const others = [...svg.querySelectorAll('circle:is(.star, .galaxy)')].map((c) => ['cx', 'cy', 'r'].map((a) => Number(c.getAttribute(a) ?? 0)));
        for (const t of svg.querySelectorAll('.names .name[data-by]')) {
          if (!t.getClientRects().length) continue;
          const size = parseFloat(getComputedStyle(t).fontSize), wide = t.getComputedTextLength() / 2, x = t.getBBox().x + t.getBBox().width / 2, y = Number(t.getAttribute('y')), own = t.dataset.by.split(' ').map(Number);
          const off = ([cx, cy, r]) => Math.hypot(Math.max(x - wide - cx, 0, cx - x - wide), Math.max(y - size * 0.67 - cy, 0, cy - y)) - r;
          if (off(own) > Math.max(21, size * 0.9)) problems.push({ fig, kind: 'far from its star', text: t.textContent });
          for (const d of others) {
            // a faint star may lie hidden behind the middle of a name
            const hidden = d[2] < 3.6 && Math.abs(d[0] - x) < wide - size / 3 && d[1] > y - size * 0.67 && d[1] < y;
            const apart = Math.hypot(d[0] - own[0], d[1] - own[1]);
            // the small galaxies huddled round the Milky Way and round Andromeda are part of the group that the large one's name stands beside
            const huddled = svg.querySelector('.galaxy') && own[2] >= 11 && d[2] < own[2] && apart < own[2] + 45;
            if (!hidden && !huddled && apart > 4 && off(d) < off(own)) problems.push({ fig, kind: 'nearer another star', text: `${t.textContent} / ${d.join(' ')}, ${off(d).toFixed(1)} to ${off(own).toFixed(1)}` });
          }
        }
        const seen = new Set();
        for (let i = 0; i < dots.length; i++) for (let j = i + 1; j < dots.length; j++) {
          const p = dots[i], q = dots[j];
          if (p.el === q.el) continue;
          if (Math.hypot(p.x - q.x, p.y - q.y) < p.r + q.r) {
            const key = [p.owner, q.owner].sort().join('|');
            if (!seen.has(key)) { seen.add(key); problems.push({ fig, kind: 'overlap', text: `${p.owner} / ${q.owner}` }); }
          }
        }
      });
      return problems;
    });
    for (const p of result) { bad++; console.log(`${width}px  /atlas/${name}  figure ${p.fig}  ${p.kind}  ${p.text}${p.px ? ' (' + p.px + 'px)' : ''}`); }
  }
  await page.close();
}
await browser.close();
console.log(bad ? `${bad} problem(s)` : 'atlas labels: no overlaps, none too small, no page jumps');
process.exit(bad ? 1 : 0);
