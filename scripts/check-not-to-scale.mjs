// Runs every step of every story scene, and every other canvas on each lesson page, at 390 and 1440 px,
// at four moments of its animation, and flags:
//   - a caption that says "not to scale" but has no NOT TO SCALE mark;
//   - any canvas text (fillText or strokeText) that overlaps, or comes within 2 px of, any other text, the mark included;
//   - any canvas text that runs past the edge of the drawing (below the mark's strip when there is one).
// It samples each step at six moments out to 15.5 s, and checks that the step it means to look at is the active one.
//   - any drawn line that runs through a label, and any small filled dot (radius 12 px or less) that touches one,
//     unless the scene and step is listed in scripts/not-to-scale-known.txt (older crossings, listed so that new ones fail).
// It also prints WARNINGS (which do not fail the run): a label that label() moved more than 10 px from where its scene put it,
// and a known crossing that is listed but no longer happens.
// Needs `npm run build` and `npx astro preview --port 4399` running, and Playwright (NODE_PATH=$(npm root -g)).
// Set ONLY=lesson-id,lesson-id to check a few lessons.
import { readdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const base = process.env.BASE || 'http://localhost:4399';
const only = process.env.ONLY?.split(',');
const ids = readdirSync(new URL('../src/lib/learn/scenes/', import.meta.url)).filter((f) => f.endsWith('.ts')).map((f) => f.slice(0, -3)).filter((id) => !only || only.includes(id));
const CAP = /not (drawn )?to scale|far from scale/i, GAP = 2, SKEWS = [0, 2500, 5000, 8000, 11000, 15500];
const browser = await chromium.launch();
const problems = new Set(), warnings = new Set(); let looked = 0, marked = 0;
const known = new Set(existsSync(new URL('./not-to-scale-known.txt', import.meta.url)) ? readFileSync(new URL('./not-to-scale-known.txt', import.meta.url), 'utf8').split('\n').map((x) => x.trim()).filter((x) => x && !x.startsWith('#')) : []);
const seenKnown = new Set(), found = new Set();

function check(where, t, W, H, top, story) {
  for (const q of t) {
    if (q.text === 'NOT TO SCALE') continue;
    const a = q.raw;
    // on a phone the "What this shows" button covers the bottom right corner of the picture
    if (story && W < 560 && a.x1 > W - 134 && a.y1 > H - 38) problems.add(`${where}: "${q.text}" sits under the What this shows button`);
    if (a.x0 < -0.5 || a.x1 > W + 0.5 || a.y0 < top - 0.5 || a.y1 > H + 0.5) problems.add(`${where}: "${q.text}" crosses the edge`);
  }
  const tag = t.find((q) => q.text === 'NOT TO SCALE'), same = (a, b) => a.text === b.text && Math.abs(a.x0 - b.x0) < 1.5 && Math.abs(a.y0 - b.y0) < 1.5;
  if (tag) { // the outlined box is wider and taller than its text
    const mid = (tag.y0 + tag.y1) / 2; tag.x0 -= 8; tag.x1 += 8; tag.y0 = mid - 13; tag.y1 = mid + 13;
  }
  for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) {
    const a = t[i], b = t[j];
    if (same(a, b)) continue;
    if (a.x1 + GAP > b.x0 && b.x1 + GAP > a.x0 && a.y1 + GAP > b.y0 && b.y1 + GAP > a.y0) problems.add(`${where}: "${a.text}" and "${b.text}" touch or overlap`);
  }
}

function nearDot(d, b) { // does the dot (centre and radius) touch the box b, with a 1 px margin?
  const nx = Math.max(b.x0 - 1, Math.min(d.x, b.x1 + 1)), ny = Math.max(b.y0 - 1, Math.min(d.y, b.y1 + 1));
  return (d.x - nx) ** 2 + (d.y - ny) ** 2 < d.r * d.r;
}

function crosses(l, b) { // does the segment l run through the box b (shrunk by 1 px)?
  const x0 = b.x0 + 1, x1 = b.x1 - 1, y0 = b.y0 + 1, y1 = b.y1 - 1;
  if (x1 <= x0 || y1 <= y0) return false;
  let t0 = 0, t1 = 1; const dx = l[2] - l[0], dy = l[3] - l[1];
  for (const [p, q] of [[-dx, l[0] - x0], [dx, x1 - l[0]], [-dy, l[1] - y0], [dy, y1 - l[1]]]) {
    if (p === 0) { if (q < 0) return false; } else { const r = q / p; if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; } }
  }
  return true;
}

// SIZES=320x640,390x844 overrides the viewports; CANVAS_H=140 forces every lesson picture to that height, as when a phone caps the figure;
// CANVAS_H=cap forces the height the phone layout gives it: 30% of the screen less a pixel: 169, 191, 221 and 252 px at 568, 640, 740 and 844 high, which are the heights of the phone layout.
const SIZES = process.env.SIZES ? process.env.SIZES.split(',').map((x) => x.split('x').map(Number)) : [[390, 844], [1440, 900]];
for (const [w, h] of SIZES) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await ctx.route(/cloudflareinsights/, (r) => r.abort()); // test runs send nothing to the live visit counter
  if (process.env.CANVAS_H) await ctx.addInitScript((H) => { addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = `[data-stage] canvas, .story-stage canvas { height: ${H}px !important; }`; document.head.append(st); }); }, process.env.CANVAS_H === 'cap' ? Math.round(0.3 * h) - 1 : process.env.CANVAS_H);
  await ctx.addInitScript(() => {
    window.__moves = new Map(); window.__labelMoves = { push(o) { if (Math.abs(o.dx) > 10 || Math.abs(o.dy) > 10) { const ix = [...document.querySelectorAll('canvas')].indexOf(o.canvas); window.__moves.set(ix + '|' + o.text, `${Math.round(o.dx)},${Math.round(o.dy)}`); } } };
    window.__skew = 0; const now = performance.now.bind(performance); performance.now = () => now() + window.__skew;
    const P = CanvasRenderingContext2D.prototype, fill = P.fillText, stroke = P.strokeText, clear = P.clearRect;
    P.clearRect = function (...a) { if (a[2] >= this.canvas.width * 0.9) { this.canvas.__t = []; this.canvas.__l = []; this.canvas.__d = []; this.canvas.__pl = []; this.canvas.__clip = null; this.__st = []; } return clear.apply(this, a); };
    const mt = P.moveTo, lt = P.lineTo, bp = P.beginPath, st = P.stroke;
    const arc = P.arc, fillP = P.fill, fr = P.fillRect;
    P.fillRect = function (x, y, w, h) { if (h > 6 && h < 30 && w < 400) { const m = this.getTransform(); (this.canvas.__pl ||= []).push({ x0: m.e + x * m.a, x1: m.e + (x + w) * m.a, y0: m.f + y * m.d, y1: m.f + (y + h) * m.d }); } return fr.call(this, x, y, w, h); };
    P.beginPath = function () { this.__seg = []; this.__arcs = []; this.__cur = null; return bp.call(this); };
    P.arc = function (x, y, r, ...a) { const m = this.getTransform(); (this.__arcs ||= []).push({ x: m.e + x * m.a, y: m.f + y * m.d, r: r * m.a }); return arc.call(this, x, y, r, ...a); };
    P.fill = function (...a) { (this.canvas.__d ||= []).push(...(this.__arcs || [])); this.__arcs = []; return fillP.apply(this, a); };
    P.moveTo = function (x, y) { const m = this.getTransform(); this.__cur = [m.e + x * m.a, m.f + y * m.d]; return mt.call(this, x, y); };
    P.lineTo = function (x, y) { const m = this.getTransform(), n = [m.e + x * m.a, m.f + y * m.d]; if (this.__cur) (this.__seg ||= []).push([...this.__cur, ...n]); this.__cur = n; return lt.call(this, x, y); };
    P.stroke = function (...a) { (this.canvas.__l ||= []).push(...(this.__seg || [])); return st.apply(this, a); };
    const rect = P.rect, clip = P.clip, restore = P.restore, save = P.save;
    P.rect = function (x, y, w, h) { const m = this.getTransform(); this.__r = { x0: m.e + x * m.a, x1: m.e + (x + w) * m.a, y0: m.f + y * m.d, y1: m.f + (y + h) * m.d }; return rect.call(this, x, y, w, h); };
    P.clip = function (...a) { this.canvas.__clip = this.__r; return clip.apply(this, a); };
    P.save = function () { (this.__st ||= []).push(this.canvas.__clip); return save.call(this); };
    P.restore = function () { this.canvas.__clip = (this.__st || []).pop() ?? null; return restore.call(this); };
    const note = (self, text, x, y) => {
      const m = self.getTransform(), tw = self.measureText(text), a = self.textAlign;
      const left = a === 'right' || a === 'end' ? x - tw.width : a === 'center' ? x - tw.width / 2 : x;
      const raw = { x0: m.e + left * m.a, x1: m.e + (left + tw.width) * m.a, y0: m.f + (y - tw.actualBoundingBoxAscent) * m.d, y1: m.f + (y + tw.actualBoundingBoxDescent) * m.d };
      const b = { text, raw, ...raw }, c = self.canvas.__clip;
      // text cut off by a clip never shows, so it cannot overlap anything
      if (c) { b.x0 = Math.max(b.x0, c.x0); b.x1 = Math.min(b.x1, c.x1); b.y0 = Math.max(b.y0, c.y0); b.y1 = Math.min(b.y1, c.y1); }
      // a halo is the same words drawn again as an outline: count them once
      const prev = (self.canvas.__t || []).at(-1);
      if (prev && prev.text === text && Math.abs(prev.raw.x0 - raw.x0) < 0.5 && Math.abs(prev.raw.y0 - raw.y0) < 0.5) return;
      if (!c || (b.x1 > b.x0 && b.y1 > b.y0)) (self.canvas.__t ||= []).push(b);
    };
    P.fillText = function (text, x, y, ...r) { note(this, text, x, y); return fill.call(this, text, x, y, ...r); };
    P.strokeText = function (text, x, y, ...r) { note(this, text, x, y); return stroke.call(this, text, x, y, ...r); };
  });
  const p = await ctx.newPage();
  // sample the canvas at the given index (of all canvases on the page) at several moments
  const sample = async (id, label, index, story) => {
    for (const skew of SKEWS) {
      await p.evaluate((s) => { window.__skew = s; }, skew); await p.waitForTimeout(skew ? 160 : 450);
      const r = await p.evaluate(([ix, st]) => {
        const cv = document.querySelectorAll('canvas')[ix]; if (!cv) return null;
        const box = cv.getBoundingClientRect();
        const cap = (st ? cv.closest('.story-stage')?.querySelector('[data-caption]') : cv.closest('figure, .stage-fig, section')?.querySelector('[data-caption], figcaption'))?.textContent || '';
        const moves = [...window.__moves].filter(([k]) => k.startsWith(ix + '|')).map(([k, v]) => `${k.split('|')[1]} (${v})`); window.__moves.clear();
        return { cap, t: (cv.__t || []).map((q) => ({ ...q })), l: cv.__l || [], d: cv.__d || [], pl: cv.__pl || [], moves, W: box.width, H: box.height };
      }, [index, story]);
      if (!r || !r.t.length && !CAP.test(r.cap)) continue;
      looked++;
      const isMarked = CAP.test(r.cap), where = `${id} ${label} @${w}`;
      if (isMarked) { if (!r.t.some((q) => q.text === 'NOT TO SCALE')) { problems.add(`${where}: caption says not to scale but there is no mark`); continue; } marked++; }
      check(where, r.t, r.W, r.H, isMarked ? 30 : 0, story);
      for (const m of r.moves) warnings.add(`${where}: label ${m} was moved more than 10 px from where the scene put it`);
      for (const q of r.t) {
        if (q.text === 'NOT TO SCALE') continue;
        if (r.pl.some((b) => b.x0 <= q.x0 + 0.5 && b.x1 >= q.x1 - 0.5 && b.y0 <= q.y0 + 0.5 && b.y1 >= q.y1 - 0.5)) continue; // a label on its own dark patch is not struck through
        const hit = (msg) => { const key = `${id} ${label} @${w}: ${msg}`; found.add(key); if (known.has(key)) seenKnown.add(key); else problems.add(key); };
        if (r.l.some((l) => crosses(l, q))) { if (process.env.DEBUG) console.error('DEBUG line', where, q.text, JSON.stringify(r.l.find((l) => crosses(l, q)).map(Math.round)), JSON.stringify([q.x0, q.y0, q.x1, q.y1].map(Math.round))); hit(`a line crosses "${q.text}"`); }
        if (r.d.some((d) => d.r <= 12 && nearDot(d, q))) { if (process.env.DEBUG) console.error('DEBUG dot', where, q.text, JSON.stringify(Object.values(r.d.find((d) => d.r <= 12 && nearDot(d, q))).map(Math.round)), JSON.stringify([q.x0, q.y0, q.x1, q.y1].map(Math.round))); hit(`a dot touches "${q.text}"`); }
      }
    }
    await p.evaluate(() => { window.__skew = 0; });
  };
  for (const id of ids) {
    const before = looked;
    await p.goto(`${base}/learn/${id}`, { waitUntil: 'networkidle' }).catch(() => {});
    const n = await p.locator('.story-steps > *').count();
    // every run of steps has its own stage and canvas: a step is sampled against the canvas of its own run, and a run with no picture has none
    const storyIdx = await p.evaluate(() => [...document.querySelectorAll('[data-step]')].map((s) => { const c = s.closest('[data-run]')?.querySelector('.story-stage canvas'); return c ? [...document.querySelectorAll('canvas')].indexOf(c) : -1; }));
    const storyCanvases = new Set(await p.evaluate(() => [...document.querySelectorAll('.story-stage canvas')].map((c) => [...document.querySelectorAll('canvas')].indexOf(c))));
    for (let i = 0; i < n; i++) {
      // scroll so that step i sits where the page looks for the active step, and confirm it is the active one
      let on = false;
      for (let tries = 0; tries < 6 && !on; tries++) {
        await p.evaluate((k) => {
          const steps = [...document.querySelectorAll('[data-step]')], stageEl = steps[k].closest('[data-run]')?.querySelector('.story-stage'), under = stageEl ? stageEl.getBoundingClientRect().bottom : 0;
          const mid = innerWidth <= 860 ? (Math.min(Math.max(under, 0), innerHeight * 0.7) + innerHeight) / 2 : innerHeight * 0.5;
          const b = (steps[k].firstElementChild ?? steps[k]).getBoundingClientRect(); scrollBy(0, (b.top + b.bottom) / 2 - mid);
        }, i);
        await p.waitForTimeout(250);
        on = await p.evaluate((k) => document.querySelectorAll('[data-step]')[k]?.hasAttribute('data-on'), i);
      }
      if (!on) { problems.add(`${id} step ${i + 1} @${w}: could not make this the active step`); continue; }
      if (storyIdx[i] >= 0) await sample(id, `step ${i + 1}`, storyIdx[i], true);
    }
    const count = await p.locator('canvas').count();
    for (let k = 0; k < count; k++) {
      if (storyCanvases.has(k)) {
        // a story canvas is sampled with its steps; one that no step reached still gets looked at once
        continue;
      }
      await p.locator('canvas').nth(k).scrollIntoViewIfNeeded().catch(() => {});
      await sample(id, `canvas ${k + 1}`, k, false);
    }
    if (looked === before) problems.add(`${id} @${w}: nothing could be sampled (page did not load or has no canvas)`);
    if (process.env.VERBOSE) console.error(`${id} @${w}: ${looked - before} samples`);
  }
  await ctx.close();
}
await browser.close();
console.log(`${looked} samples, ${marked} with the mark`);
if (process.env.WRITE_KNOWN) writeFileSync(new URL('./not-to-scale-known.txt', import.meta.url), `# Line or dot against label crossings that were already there. A new one fails; remove a line when its scene is fixed.\n${[...found].sort().join('\n')}\n`);
for (const k of known) if (!seenKnown.has(k) && !only) warnings.add(`known crossing no longer happens, remove it from not-to-scale-known.txt: ${k}`);
if (warnings.size) console.log(`WARNINGS (${warnings.size}):\n${[...warnings].sort().join('\n')}\n`);
if (problems.size) { console.log([...problems].sort().join('\n')); process.exit(1); }
console.log('no overlaps, no cut-off text');
