// Type size and mono-label report (HR-013, HR-014 of the 20 Dec review).
//   1. For each template at 1440 and 390 px: the share of visible characters set under 14 px, and under 16 px.
//      Goal: under 5% below 14 px on every template. Credits and legal lines count too, so it is a true measure.
//   2. For five templates: every use of the mono face (IBM Plex Mono), tagged as data (it holds a digit, or a unit or
//      symbol next to one) or not, with its text. Goal: zero non-data uses. The label style has one job, data and units.
// Needs a server on BASE (default http://localhost:4321, e.g. `npx astro preview` or any static server on dist) and
// Playwright (NODE_PATH=$(npm root -g)). Exit 1 only when --strict is passed and a goal is missed.
// Usage: node scripts/check-type.mjs [--strict] [--list] [--only=home,lesson]
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:4321';
const strict = process.argv.includes('--strict'), list = process.argv.includes('--list');
const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7).split(',');
const TEMPLATES = {
  home: '/', learn: '/learn', 'learn-all': '/learn/all', lesson: '/learn/what-a-black-hole-is', 'lesson-how': '/learn/what-a-black-hole-is/how-it-works',
  'world-earth': '/earth', worlds: '/worlds', stars: '/stars', 'star-record': '/stars/sirius', sky: '/sky', 'sky-week': '/sky/week',
  'deep-sky': '/deep-sky', glossary: '/glossary', 'glossary-term': '/glossary/accretion', sources: '/sources', history: '/history',
  'constellation': '/stars/in/orion', 'spacecraft': '/spacecraft', 'start-here': '/learn/packs/start-here',
};
const MONO_PAGES = ['home', 'learn', 'lesson', 'world-earth', 'sky'];
const DATA = /\d|\b(km|kg|AU|ly|pc|K|°|%|Mpc|Gyr|Myr)\b/;

const pageScript = () => {
  const out = { chars: 0, u14: 0, u16: 0, mono: [] };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walker.nextNode());) {
    const t = n.nodeValue.replace(/\s+/g, ' ').trim(); if (!t) continue;
    const el = n.parentElement; if (!el || el.closest('script,style,noscript,svg,canvas,[hidden]')) continue;
    const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
    const px = parseFloat(cs.fontSize); out.chars += t.length;
    if (px < 14) out.u14 += t.length; if (px < 16) out.u16 += t.length;
    if (/plex mono/i.test(cs.fontFamily)) out.mono.push({ text: t.slice(0, 90), px, tag: el.tagName.toLowerCase(), cls: el.className?.toString().slice(0, 40) || '', caps: cs.textTransform === 'uppercase' });
  }
  return out;
};

const browser = await chromium.launch();
let missed = 0;
const rows = [], monoRows = [];
for (const [name, path] of Object.entries(TEMPLATES)) {
  if (only && !only.includes(name)) continue;
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
    await ctx.route(/cloudflareinsights/, (r) => r.abort()); // test runs send nothing to the live visit counter
    const page = await ctx.newPage();
    const res = await page.goto(BASE + path, { waitUntil: 'networkidle' }).catch(() => null);
    if (!res || res.status() >= 400) { rows.push(`${name.padEnd(14)} ${w}  ${path}  HTTP ${res?.status() ?? 'none'}`); await ctx.close(); continue; }
    await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(400);
    const r = await page.evaluate(pageScript);
    const p14 = (100 * r.u14 / Math.max(1, r.chars)), p16 = (100 * r.u16 / Math.max(1, r.chars));
    const bad = p14 >= 5; if (bad) missed++;
    rows.push(`${name.padEnd(14)} ${String(w).padEnd(5)} ${String(r.chars).padStart(6)} chars   <14px ${p14.toFixed(1).padStart(5)}%   <16px ${p16.toFixed(1).padStart(5)}%   ${bad ? 'OVER 5%' : 'ok'}`);
    if (MONO_PAGES.includes(name) && w === 1440) {
      const non = r.mono.filter((m) => !DATA.test(m.text));
      missed += non.length ? 1 : 0;
      monoRows.push(`${name}: ${r.mono.length} mono uses, ${r.mono.length - non.length} data, ${non.length} not data`);
      if (list) for (const m of non.slice(0, 60)) monoRows.push(`    · ${m.px}px ${m.tag}.${m.cls} ${m.caps ? 'CAPS ' : ''}"${m.text}"`);
    }
    await ctx.close();
  }
}
await browser.close();
console.log('Characters set under 14 px and under 16 px (goal: under 5% below 14 px)\n' + rows.join('\n'));
console.log('\nMono face uses on five templates at 1440 (goal: zero not data; --list shows them)\n' + monoRows.join('\n'));
console.log(`\n${missed} goal(s) missed.`);
if (strict && missed) process.exit(1);
