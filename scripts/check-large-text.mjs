// The main pages with the browser's own text size doubled, which is how many people make a page readable.
// Fails when a page scrolls sideways, when words run off its right edge, or when two pieces of text lie on top of each other. Text inside drawings
// (svg, canvas) is not looked at: it is placed by its own checks.
// Needs a server on BASE and Playwright (NODE_PATH=$(npm root -g)). Usage: node scripts/check-large-text.mjs
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:4321';
const PAGES = ['/', '/search?q=mars', '/mars', '/spacecraft/cassini-huygens', '/jupiter', '/saturn', '/neptune', '/worlds/halley', '/worlds/titan', '/deep-sky/andromeda-galaxy', '/telescopes/hubble', '/exoplanets/au-mic-b', '/learn/how-stars-live-and-die', '/learn/measuring-distance', '/sky', '/saved', '/atlas', '/stars/compare', '/stars/sirius', '/deep-sky/orion-nebula', '/deep-sky/messier', '/universe', '/exoplanets/pds-70-b', '/accessibility'];
const SIZES = [[1366, 768], [1920, 1080], [800, 1000], [390, 844]];

const look = () => {
  const boxes = [], off = [];
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());) {
    const el = n.parentElement;
    if (!n.nodeValue.trim() || !el || el.closest('script,style,noscript,svg,canvas,option,.vh,.sr-only,.skip-to,.skip')) continue;
    // closed panels still have boxes: ask the browser whether anything is drawn
    if (!el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
    let shown = true, clip = { l: -1e6, t: -1e6, r: 1e6, b: 1e6 };
    for (let e = el; e; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (s.visibility === 'hidden' || s.display === 'none' || +s.opacity === 0 || (s.clipPath !== 'none' && e.getBoundingClientRect().width < 2) || (s.position === 'absolute' && s.clip !== 'auto')) { shown = false; break; }
      if (e !== document.body && e !== document.documentElement && (s.overflowX !== 'visible' || s.overflowY !== 'visible')) {
        const r = e.getBoundingClientRect();
        clip = { l: Math.max(clip.l, r.left), t: Math.max(clip.t, r.top), r: Math.min(clip.r, r.right), b: Math.min(clip.b, r.bottom) };
      }
    }
    if (!shown) continue;
    const range = document.createRange(); range.selectNodeContents(n);
    // a row that is made to be swept sideways may go on past the edge; nothing else may
    const swept = el.closest('[aria-hidden="true"]') || (() => { for (let e = el; e; e = e.parentElement) if (/auto|scroll/.test(getComputedStyle(e).overflowX) && e !== document.body && e !== document.documentElement) return true; return false; })();
    if (!swept && off.length < 4 && range.getBoundingClientRect().right > innerWidth + 2) off.push(n.nodeValue.trim().slice(0, 28));
    for (const q of range.getClientRects()) {
      // the middle of each line: tall faces reach past their line boxes without their letters touching
      const l = Math.max(q.left, clip.l), r = Math.min(q.right, clip.r), t = Math.max(q.top + q.height * 0.22, clip.t), b = Math.min(q.bottom - q.height * 0.22, clip.b);
      if (r - l > 3 && b - t > 3) boxes.push({ l, r, t, b, el, text: n.nodeValue.trim().slice(0, 28) });
    }
  }
  boxes.sort((a, b) => a.t - b.t);
  const hits = [];
  for (let i = 0; i < boxes.length && hits.length < 6; i++) {
    for (let j = i + 1; j < boxes.length && boxes[j].t < boxes[i].b - 2; j++) {
      const a = boxes[i], c = boxes[j];
      if (a.el === c.el || Math.min(a.r, c.r) - Math.max(a.l, c.l) < 4 || Math.min(a.b, c.b) - Math.max(a.t, c.t) < 3) continue;
      hits.push(`"${a.text}" over "${c.text}"`); break;
    }
  }
  return { wide: document.documentElement.scrollWidth - document.documentElement.clientWidth, hits, off };
};

const browser = await chromium.launch();
const bad = [];
for (const [width, height] of SIZES) {
  const context = await browser.newContext({ viewport: { width, height }, timezoneId: 'Europe/London', locale: 'en-GB' });
  await context.route(/cloudflareinsights/, (r) => r.abort());
  for (const path of PAGES) {
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send('Page.enable');
    await cdp.send('Page.setFontSizes', { fontSizes: { standard: 32, fixed: 26 } });
    const res = await page.goto(BASE + path, { waitUntil: 'load' });
    if (!res.ok()) bad.push(`${path}: ${res.status()}`);
    await page.waitForTimeout(700);
    const { wide, hits, off } = await page.evaluate(look);
    if (wide > 1) bad.push(`${path} at ${width}: scrolls sideways by ${wide} px`);
    for (const h of hits) bad.push(`${path} at ${width}: ${h}`);
    for (const o of off) bad.push(`${path} at ${width}: "${o}" runs off the edge`);
    await page.close();
  }
  await context.close();
}
await browser.close();
if (bad.length) { console.error(`Text at double size:\n  ${bad.join('\n  ')}`); process.exit(1); }
console.log(`Text at double size: no overlaps, nothing off the edge and no sideways scrolling on ${PAGES.length} pages at ${SIZES.map((s) => s[0]).join(', ')}.`);
