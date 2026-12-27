// Fails if a picture on a lesson page is drawn out of its true shape (squashed or stretched). A picture cropped on purpose
// with object-fit is allowed. Needs a running preview of the built site and Playwright (not a project dependency, so it is
// looked up from PLAYWRIGHT_PATH or the usual global places). Run: npm run build, npx astro preview --port 4399,
// then: node scripts/check-picture-shapes.mjs [http://localhost:4399]
// Not seen here, on purpose: the one strip of the Sun's spectrum on Reading starlight (.ft-sunrow) is a background
// picture, made many times taller so that it can be read. A strip's height carries nothing, only where its lines sit,
// so there is no true shape to keep.
import { createRequire } from 'node:module';
import { readdirSync } from 'node:fs';

const base = process.argv[2] ?? 'http://localhost:4399';
const require = createRequire(import.meta.url);
let chromium;
for (const where of [process.env.PLAYWRIGHT_PATH, 'playwright', '/opt/node-tools/node_modules/playwright'].filter(Boolean)) {
  try { ({ chromium } = require(where)); break; } catch { /* try the next one */ }
}
if (!chromium) { console.error('Playwright not found. Set PLAYWRIGHT_PATH to its folder.'); process.exit(2); }

const dir = new URL('../dist/learn/', import.meta.url);
const pages = readdirSync(dir, { recursive: true }).filter((f) => f.endsWith('.html')).map((f) => `/learn/${f.slice(0, -5).replaceAll('\\', '/').replace(/(^|\/)index$/, '')}`).sort();
const browser = await chromium.launch();
let bad = 0, seen = 0;
for (const width of [390, 1920]) {
  const page = await browser.newPage({ viewport: { width, height: 1000 } });
  // a test run must never be counted as a visit
  await page.route(/cloudflareinsights/, (route) => route.abort());
  for (const path of pages) {
    await page.goto(base + path, { waitUntil: 'domcontentloaded' });
    const found = await page.evaluate(async () => {
      const imgs = [...document.querySelectorAll('main img')];
      await Promise.all(imgs.map((i) => { i.loading = 'eager'; return i.decode().catch(() => {}); }));
      const out = { seen: 0, wrong: [] };
      for (const i of imgs) {
        const box = i.getBoundingClientRect(), css = getComputedStyle(i);
        const w = box.width - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight) - parseFloat(css.borderLeftWidth) - parseFloat(css.borderRightWidth);
        const h = box.height - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom) - parseFloat(css.borderTopWidth) - parseFloat(css.borderBottomWidth);
        // drawings in SVG keep their own shape inside any box; tiny or hidden pictures cannot be judged
        if (css.objectFit !== 'fill' || w < 24 || h < 24 || !i.naturalWidth || /\.svg($|\?)/.test(i.currentSrc)) continue;
        out.seen++;
        const off = (w / h) / (i.naturalWidth / i.naturalHeight);
        if (Math.abs(off - 1) > 0.02) out.wrong.push(`${i.currentSrc.split('/').pop()} drawn ${Math.round(w)} x ${Math.round(h)}, the file is ${i.naturalWidth} x ${i.naturalHeight}`);
      }
      return out;
    });
    seen += found.seen;
    for (const line of found.wrong) { bad++; console.log(`${width} ${path}: ${line}`); }
  }
  await page.close();
}
await browser.close();
console.log(`Picture shapes: ${pages.length} pages at two widths, ${seen} pictures, ${bad} out of shape.`);
process.exit(bad || !seen ? 1 : 0);
