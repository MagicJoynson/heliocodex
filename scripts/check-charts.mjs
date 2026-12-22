// Chart lettering check (HR-019): on a phone, no word in a drawing may be cut off by the drawing's edge, and no two words may run into each other.
// It also reports any drawing whose smallest lettering comes out under 13 px.
//
// Which drawings: every page in DIST (default "dist") that holds an inline chart (<svg class="chart">) or shows an SVG file as a picture (<img src="….svg">).
// How: each page is opened at 320, 360 and 390 px wide in a real browser, so the page's own sizing script (ChartFit.astro) has run.
//   Inline charts are measured where they stand. A drawing shown as a picture cannot be restyled by the page, so its file is placed at the width the picture has and measured the same way.
// Needs a server on BASE (default http://localhost:4321, e.g. `npx astro preview` or any static server on dist) and Playwright (NODE_PATH=$(npm root -g)).
// Exits 1 when any drawing fails. Usage: node scripts/check-charts.mjs [--only=giants-and-supergiants] [--widths=320,360,390]
import { createRequire } from 'node:module';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:4321';
const DIST = process.env.DIST || 'dist';
const arg = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3);
const only = arg('only')?.split(',');
const WIDTHS = (arg('widths') || '320,360,390').split(',').map(Number);
const FLOOR = 13; // px on screen

// 1. the pages that have a drawing
const pages = [];
(function walk(dir) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) { if (!['_astro', 'img', 'data', 'fonts'].includes(f)) walk(p); continue; }
    if (!f.endsWith('.html')) continue;
    const html = readFileSync(p, 'utf8');
    if (!/<svg[^>]*class="[^"]*\bchart\b/.test(html) && !/<img[^>]*src="\/img\/[^"]*\.svg"/.test(html)) continue;
    let url = '/' + relative(DIST, p).replace(/\\/g, '/').replace(/\.html$/, '').replace(/\/index$/, '');
    if (url === '/index') url = '/';
    if (only && !only.some((o) => url.includes(o))) continue;
    pages.push(url);
  }
})(DIST);

const browser = await chromium.launch();
const failures = [];
let charts = 0;
for (const W of WIDTHS) {
  const ctx = await browser.newContext({ viewport: { width: W, height: 800 }, isMobile: true, hasTouch: true });
  for (const url of pages) {
    const page = await ctx.newPage();
    try {
      const res = await page.goto(BASE + url, { waitUntil: 'load' });
      if (!res || res.status() >= 400) { failures.push({ W, url, kind: 'page not found', chart: '', text: String(res?.status()) }); continue; }
      await page.waitForTimeout(500);
      // open every fold so each drawing has a size, then let the page's sizing script run
      await page.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true; }));
      await page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } });
      await page.waitForTimeout(500);
      const found = await page.evaluate(async ({ floor }) => {
        const problems = [];
        let n = 0;
        const check = (svg, label) => {
          const frame = svg.getBoundingClientRect();
          const vb = svg.viewBox.baseVal;
          const scale = vb && vb.width ? frame.width / vb.width : 1;
          const els = [...svg.querySelectorAll('text')].filter((t) => {
            if (!t.textContent.trim()) return false;
            const r = t.getBoundingClientRect(), cs = getComputedStyle(t);
            return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden';
          });
          const out = els.map((t) => {
            const r = t.getBoundingClientRect();
            return { t: t.textContent.trim().replace(/\s+/g, ' ').slice(0, 40), l: r.left, r: r.right, top: r.top, bot: r.bottom, fs: parseFloat(getComputedStyle(t).fontSize) * scale };
          });
          n++;
          for (const b of out) {
            const cut = Math.max(frame.left - b.l, b.r - frame.right, frame.top - b.top, b.bot - frame.bottom);
            if (cut > 1) problems.push({ kind: 'cut off', chart: label, text: b.t, by: +cut.toFixed(1) });
            if (b.fs < floor - 0.1) problems.push({ kind: 'under 13 px', chart: label, text: b.t, px: +b.fs.toFixed(1) });
          }
          for (let i = 0; i < out.length; i++) for (let j = i + 1; j < out.length; j++) {
            const a = out[i], c = out[j];
            const ah = a.bot - a.top, ch = c.bot - c.top;
            const w = Math.min(a.r, c.r) - Math.max(a.l, c.l);
            const h = Math.min(a.bot - ah * 0.2, c.bot - ch * 0.2) - Math.max(a.top + ah * 0.2, c.top + ch * 0.2);
            if (w > 2 && h > 1) problems.push({ kind: 'run together', chart: label, text: `${a.t} / ${c.t}` });
          }
        };
        for (const svg of document.querySelectorAll('svg.chart')) {
          if (svg.getBoundingClientRect().width < 1) continue;
          check(svg, svg.getAttribute('data-src') || svg.getAttribute('aria-label') || 'inline chart');
        }
        // a drawing shown as a picture: the page cannot restyle it, so measure its file at the width the picture has
        for (const img of document.querySelectorAll('img')) {
          const src = img.getAttribute('src') || '';
          if (!/\.svg(\?|$)/.test(src) || !src.startsWith('/img/')) continue;
          const w = img.getBoundingClientRect().width;
          if (w < 1) continue;
          const text = await (await fetch(src)).text();
          const holder = document.createElement('div');
          holder.style.cssText = `position:absolute;left:0;top:0;width:${w}px;visibility:hidden`;
          holder.innerHTML = text;
          document.body.appendChild(holder);
          const svg = holder.querySelector('svg');
          if (svg) { svg.setAttribute('width', w); svg.style.cssText = 'display:block;width:100%;height:auto'; check(svg, src); }
          holder.remove();
        }
        return { problems, n };
      }, { floor: FLOOR });
      charts += found.n;
      for (const p of found.problems) failures.push({ W, url, ...p });
    } catch (e) {
      failures.push({ W, url, kind: 'error', chart: '', text: String(e.message).split('\n')[0] });
    } finally { await page.close(); }
  }
  await ctx.close();
}
await browser.close();

const key = (f) => `${f.url} | ${f.chart} | ${f.kind} | ${f.text}`;
const merged = new Map();
for (const f of failures) { const k = key(f); (merged.get(k) || merged.set(k, { ...f, widths: [] }).get(k)).widths.push(f.W); }
console.log(`Chart lettering: ${pages.length} pages, ${charts} drawings measured at ${WIDTHS.join(', ')} px.`);
if (!merged.size) { console.log('Every drawing passes: nothing cut off, nothing run together, nothing under 13 px.'); process.exit(0); }
const byChart = new Map();
for (const f of merged.values()) { const k = `${f.url}  ${f.chart}`; (byChart.get(k) || byChart.set(k, []).get(k)).push(f); }
for (const [k, list] of byChart) {
  console.log(`\nFAIL ${k}`);
  for (const f of list.slice(0, 6)) console.log(`  ${f.kind} at ${f.widths.join('/')}: ${f.text}${f.by ? ` (by ${f.by}px)` : ''}${f.px ? ` (${f.px}px)` : ''}`);
  if (list.length > 6) console.log(`  … and ${list.length - 6} more`);
}
console.log(`\n${byChart.size} drawing(s) fail.`);
process.exit(1);
