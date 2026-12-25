// Pictures of the charts for the Atlas front page, taken from the chart pages themselves with their lettering off.
// Run after a chart's drawing changes: build, serve dist, then BASE=http://localhost:4399 node scripts/build-atlas-previews.mjs
import { chromium } from 'playwright';
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const BASE = process.env.BASE ?? 'http://localhost:4399';
// [chart page, which of its drawings]
const CHARTS = [['earth', 0], ['jupiter', 0], ['solar-system', 1], ['small-bodies', 0], ['stars', 0], ['galaxies', 0]];

mkdirSync('public/img/atlas', { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: 'reduce', bypassCSP: true });
await page.route(/cloudflareinsights/, (r) => r.abort());
for (const [id, n] of CHARTS) {
  await page.goto(`${BASE}/atlas/${id}`, { waitUntil: 'load' });
  await page.addStyleTag({ content: 'main svg text { display: none !important } main svg .scale, main svg .leads { display: none }' });
  const shot = await page.locator('main svg.plate').nth(n).screenshot();
  const info = await sharp(shot).resize(800, 800).webp({ quality: 80 }).toFile(`public/img/atlas/${id}.webp`);
  console.log(id, Math.round(info.size / 1024), 'KB');
}
await browser.close();
