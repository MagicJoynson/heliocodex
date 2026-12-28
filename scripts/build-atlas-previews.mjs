// Pictures of the charts for the Atlas front page, taken from the chart pages themselves with their lettering off.
// Run after a chart's drawing changes: build, serve dist, then BASE=http://localhost:4399 node scripts/build-atlas-previews.mjs
import { chromium } from 'playwright';
import sharp from 'sharp';
import { mkdirSync, writeFileSync } from 'node:fs';

const BASE = process.env.BASE ?? 'http://localhost:4399';
// [chart page, which of its drawings]
const CHARTS = [['earth', 0], ['jupiter', 0], ['solar-system', 1], ['small-bodies', 0], ['stars', 0], ['galaxies', 0]];

// the few names shown over each picture on a phone: read from the chart's own lettering, so they sit where the chart puts
// them on the day the picture was taken. A body at the middle of its own chart has no lettering there, so it is given.
const NAMES = {
  earth: ['The Moon', ['Earth', 50, 56]],
  jupiter: ['Io', 'Ganymede', 'Callisto', ['Jupiter', 50, 56]],
  'solar-system': ['Jupiter', 'Saturn', 'Neptune', 'Pluto', 'Eris'],
  'small-bodies': ['Earth', 'Mars', 'Eros', 'Bennu'],
  stars: ['The Sun', 'Sirius', 'Alpha Centauri', 'Altair', 'Procyon'],
  galaxies: ['The Sun', 'The centre'],
};
const placed = {};

mkdirSync('public/img/atlas', { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: 'reduce', bypassCSP: true });
await page.route(/cloudflareinsights/, (r) => r.abort());
for (const [id, n] of CHARTS) {
  await page.goto(`${BASE}/atlas/${id}`, { waitUntil: 'load' });
  const plate = page.locator('main svg.plate').nth(n);
  placed[id] = await plate.evaluate((svg, want) => {
    const box = svg.getBoundingClientRect(), pc = (v) => Math.round(v * 1000) / 10;
    return want.map((w) => {
      if (Array.isArray(w)) return w;
      const t = [...svg.querySelectorAll('text')].find((e) => e.textContent.trim() === w && e.getClientRects().length);
      if (!t) throw new Error(`no "${w}" on this chart`);
      const r = t.getBoundingClientRect();
      const up = pc((r.y + r.height / 2 - box.y) / box.height);
      // a name that begins beside its own dot begins there on the small picture too, so that it never covers the dot
      if (!t.querySelector('textPath') && getComputedStyle(t).textAnchor === 'start') return [w, pc((r.x - box.x) / box.width), up, 'start'];
      return [w, pc((r.x + r.width / 2 - box.x) / box.width), up];
    });
  }, NAMES[id]);
  // lifted a little so that it does not touch the Sun's name under it
  for (const name of placed[id]) if (name[0] === 'Alpha Centauri') name[2] = Math.round((name[2] - 3) * 10) / 10;
  for (const name of placed[id]) if (name[0] === 'The centre') [name[1], name[2]] = [name[1] + 2, 47]; // beside the bright bar, not on it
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
