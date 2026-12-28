// Pictures of the charts for the Atlas front page, taken from the chart pages themselves with their lettering off.
// Run after a chart's drawing changes: build, serve dist, then BASE=http://localhost:4399 node scripts/build-atlas-previews.mjs
import { chromium } from 'playwright';
import sharp from 'sharp';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';

const BASE = process.env.BASE ?? 'http://localhost:4399';
// [chart page, which of its drawings]
const CHARTS = [['earth', 0], ['jupiter', 0], ['solar-system', 1], ['small-bodies', 0], ['stars', 0], ['galaxies', 0]];

// The few names written over each picture: for a wide screen, for a narrower one, and for a phone. They go where the charts
// themselves would put them (settle.ts): beside the world as this very picture shows it. `size` is in the drawing's own units,
// so that names and picture grow and shrink together. A world at the middle of its own chart has no dot, so it is given as `mid`.
const NAMES = {
  earth: { names: ['The Moon', 'Earth'], mid: 'Earth', size: [40, 50, 52] },
  jupiter: { names: ['Io', 'Europa', 'Ganymede', 'Callisto'], size: [28, 34, 50] },
  'solar-system': { names: ['Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'Eris'], size: [22, 26, 42] },
  'small-bodies': { names: ['Earth', 'Mars', 'Eros', 'Bennu'], size: [36, 46, 44] },
  stars: { names: ['The Sun', 'Sirius', 'Alpha Centauri', 'Altair', '61 Cygni'], size: [27, 34, 40] },
  galaxies: { names: ['The Sun', 'The centre'], mid: 'The centre', size: [23, 30, 40] },
};
execFileSync('npx', ['rolldown', 'src/lib/v2/atlas/settle.ts', '--file', 'node_modules/.cache/settle.mjs', '--platform', 'node', '--log-level', 'warn']);
const { settle } = await import(`${process.cwd()}/node_modules/.cache/settle.mjs`);
const placed = {};

mkdirSync('public/img/atlas', { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: 'reduce', bypassCSP: true });
await page.route(/cloudflareinsights/, (r) => r.abort());
for (const [id, n] of CHARTS) {
  await page.goto(`${BASE}/atlas/${id}`, { waitUntil: 'load' });
  const plate = page.locator('main svg.plate').nth(n);
  const { names, mid, size } = NAMES[id];
  const { discs, lines } = await plate.evaluate((svg, { names, mid }) => {
    const num = (e, a) => Number(e.getAttribute(a) ?? 0), at = (e) => (e.getAttribute('transform') ?? '').match(/-?[\d.]+/g)?.map(Number) ?? [0, 0];
    const nameOf = (body) => (svg.querySelector(`.name[data-body="${body}"]`) ?? document.querySelector(`details[data-body="${body}"] summary b`))?.textContent.trim();
    const discs = [...svg.querySelectorAll('[data-dot]:not(.spot)')].map((g) => ({ x: at(g)[0], y: at(g)[1], r: num(g.querySelector('circle'), 'r'), id: nameOf(g.dataset.dot) ?? g.dataset.dot }));
    const middle = svg.querySelector('.planet, .bar-shape');
    if (middle) discs.push({ x: num(middle, 'cx'), y: num(middle, 'cy'), r: num(middle, 'r'), id: mid ?? '' });
    for (const c of svg.querySelectorAll('circle.star')) discs.push({ x: num(c, 'cx'), y: num(c, 'cy'), r: num(c, 'r'), id: '' });
    const here = svg.querySelector('.here');
    if (here) discs.push({ x: at(here)[0], y: at(here)[1], r: num(here.querySelector('circle'), 'r'), id: 'The Sun' });
    // a star's name is tied to its own ring, which is drawn over its dot
    for (const want of names) if (!discs.some((d) => d.id === want)) {
      const body = [...svg.querySelectorAll('.name[data-body]')].find((t) => t.textContent.trim() === want)?.dataset.body, spot = svg.querySelector(`.spot[data-dot="${body}"]`);
      if (!spot) throw new Error(`no "${want}" on this chart`);
      const x = num(spot, 'cx'), y = num(spot, 'cy'), star = discs.find((d) => Math.hypot(d.x - x, d.y - y) < 3);
      if (star) Object.assign(star, { id: want, r: num(spot, 'r') - 9 }); else discs.push({ x, y, r: num(spot, 'r') - 9, id: want });
    }
    const lines = [...svg.querySelectorAll('defs path[id^="o-"], .arm')].map((path) => { const long = path.getTotalLength(); return Array.from({ length: 241 }, (_, k) => { const q = path.getPointAtLength((long * k) / 240); return [q.x, q.y]; }); });
    // the second star of a pair stands on the first
    const named = discs.filter((d) => names.includes(d.id));
    return { discs: discs.filter((d) => named.includes(d) || !named.some((n) => Math.hypot(n.x - d.x, n.y - d.y) < 8)), lines };
  }, { names, mid });
  const named = discs.filter((d) => names.includes(d.id)), short = (v) => Math.round(v * 10) / 10;
  placed[id] = size.map((s) => {
    const at = settle(names.map((name) => ({ id: name, name, marked: id === 'stars' && name === 'The Sun' ? 'home' : undefined })), discs, { size: s, edge: 455, lines });
    for (const name of names) if (!at[name]) console.log(`  ${id}: no clear space for "${name}" at ${s}`);
    return { size: s, names: names.filter((n) => at[n]).map((n) => [n, short(at[n].x), short(at[n].y)]), discs: Object.fromEntries(named.map((d) => [d.id, [d.x, d.y, d.r].map(short)])), others: discs.filter((d) => !named.includes(d)).map((d) => [d.x, d.y, d.r].map(short))  };
  });
  // the small dots that only show where the planets are would be lost at this size
  await page.addStyleTag({ content: `main svg text { display: none !important } main .dot.elsewhere circle { r: ${id === 'small-bodies' ? 6 : 3.4}px; }` });
  await page.addStyleTag({ content: 'main svg text { display: none !important } main svg :is(.bar, .sunward, .inset-mark, .leader) { display: none }' });
  const shot = await plate.screenshot();
  const info = await sharp(shot).resize(800, 800).linear(1.2, -2.2).webp({ quality: 80 }).toFile(`public/img/atlas/${id}.webp`);
  console.log(id, Math.round(info.size / 1024), 'KB');
}
// the wide picture behind the page's name: the inner Solar System as its own chart draws it, names and all, cut to the shape of the space
await page.goto(`${BASE}/atlas/solar-system`, { waitUntil: 'load' });
const inner = page.locator('main svg.plate').first();
await inner.evaluate((svg) => { svg.style.width = svg.style.height = '1000px'; svg.style.maxWidth = 'none'; });
await page.addStyleTag({ content: 'main svg :is(.bar, .sunward) { display: none }' });
await page.waitForTimeout(500);
const { width, height } = await sharp(await inner.screenshot()).metadata();
const front = await sharp(await inner.screenshot()).extract({ left: Math.round(width * .04), top: Math.round(height * .21), width: Math.round(width * .92), height: Math.round(height * .575) }).resize(1600).webp({ quality: 82 }).toFile('public/img/home/atlas-front.webp');
console.log('front', Math.round(front.size / 1024), 'KB');
writeFileSync('src/data/atlas-preview-names.json', `${JSON.stringify(placed)}\n`);
await browser.close();
