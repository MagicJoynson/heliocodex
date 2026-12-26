// Draws public/img/stills/<world>.webp, the picture each planet page shows until its globe is ready
// (public/globe-still.js), from the built site's own globe at its opening pose.
//   npm run build && npx astro preview   then   node scripts/globe-stills.mjs http://localhost:4321
// Run it after changing how a globe looks or where it starts. It needs Playwright, as the other browser checks do.
import { chromium } from 'playwright';
import sharp from 'sharp';
import { mkdirSync, writeFileSync } from 'node:fs';

const base = process.argv[2] ?? 'http://localhost:4321';
const only = process.argv.slice(3);
const worlds = ['sun', 'mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
mkdirSync('public/img/stills', { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const world of worlds) {
  if (only.length && !only.includes(world)) continue;
  // the phone's still and the wide screen's: the globe is turned down behind the words on the wide one only
  for (const [suffix, W, H, k, out_px] of [['', 1440, 900, 1.5, 720], ['-phone', 390, 844, 2, 560]]) {
  const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: k, reducedMotion: 'reduce', bypassCSP: true });
  const page = await context.newPage();
  await page.route(/cloudflareinsights|img\/stills/, (r) => r.abort());
  await page.addInitScript(() => addEventListener('hc-globe', () => { window.__globe = true; }));
  await page.goto(`${base}/${world}`);
  await page.waitForFunction(() => window.__globe, null, { timeout: 180000 });
  await page.waitForTimeout(8000);
  // the globe alone: the words keep their places, which set where the globe stands, but are not seen
  await page.addStyleTag({ content: 'body > *:not(#journey), body > *:not(#journey) * { visibility: hidden !important }' });
  await page.waitForTimeout(1500);
  const box = await page.evaluate(() => {
    const img = new Image();
    return new Promise((done) => {
      // where public/globe-still.js would put the still: run its sums on the page as it stands
      const Real = window.Image;
      window.Image = function () { return img; };
      fetch('/globe-still.js').then((r) => r.text()).then((code) => { new Function(code)(); window.Image = Real; setTimeout(() => done({ x: parseFloat(img.style.left), y: parseFloat(img.style.top), s: parseFloat(img.style.width) }), 100); });
    });
  });
  // the square may run off the window: take what is inside and pad the rest with the black of the sky
  if (!(box.s > 0)) throw new Error(`${world}: the still has no place (${JSON.stringify(box)}); is public/globe-still.js on the page?`);
  const x0 = Math.max(0, box.x), y0 = Math.max(0, box.y), x1 = Math.min(W, box.x + box.s), y1 = Math.min(H, box.y + box.s);
  const shot = await page.screenshot({ clip: { x: x0, y: y0, width: x1 - x0, height: y1 - y0 }, timeout: 120000 });
  const side = Math.round(box.s * k), part = await sharp(shot).toBuffer(), meta = await sharp(part).metadata();
  const whole = await sharp({ create: { width: side, height: side, channels: 3, background: '#000' } })
    .composite([{ input: part, left: Math.min(Math.round((x0 - box.x) * k), side - meta.width), top: Math.min(Math.round((y0 - box.y) * k), side - meta.height) }]).png().toBuffer();
  const out = await sharp(whole).resize(out_px, out_px).webp({ quality: 80 }).toBuffer();
  writeFileSync(`public/img/stills/${world}${suffix}.webp`, out);
  console.log(world + suffix, `${Math.round(out.length / 1024)} KB`, `square ${Math.round(box.s)} css px`);
  await context.close();
  }
}
await browser.close();
