// Presses every preset button in every "Try it" control and fails if the button does not become the pressed one.
// Needs a running preview of the built site and Playwright, as check-atlas-labels does.
// Run: npm run build, npx astro preview --port 4399, then: node scripts/check-tryit.mjs [http://localhost:4399]
import { createRequire } from 'node:module';
import { readdirSync, readFileSync } from 'node:fs';

const base = process.argv[2] ?? process.env.BASE ?? 'http://localhost:4399';
const require = createRequire(import.meta.url);
let chromium;
for (const where of [process.env.PLAYWRIGHT_PATH, 'playwright', '/opt/node-tools/node_modules/playwright'].filter(Boolean)) {
  try { ({ chromium } = require(where)); break; } catch { /* try the next one */ }
}
if (!chromium) { console.error('Playwright not found. Set PLAYWRIGHT_PATH to its folder.'); process.exit(2); }

const root = new URL('../dist/learn/', import.meta.url);
const pages = readdirSync(root).filter((f) => f.endsWith('.html') && /\sdata-try[\s=>]/.test(readFileSync(new URL(f, root), 'utf8'))).map((f) => f.slice(0, -5));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, extraHTTPHeaders: { DNT: '1' } });
await page.route(/cloudflareinsights/, (r) => r.abort()); // test runs send nothing to the live visit counter
let bad = 0, pressed = 0;
for (const name of pages) {
  await page.goto(`${base}/learn/${name}`);
  await page.locator('[data-try]').first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  // a button with data-stretch turns a setting on and off, so it is not one of a set
  const buttons = page.locator('[data-try] .works-presets button:not([data-stretch])');
  const count = await buttons.count();
  // last first, so that the button pressed on arrival is pressed again after another
  for (let i = count - 1; i >= 0; i--) {
    const button = buttons.nth(i);
    await button.click();
    pressed++;
    if ((await button.getAttribute('aria-pressed')) !== 'true') { bad++; console.log(`${name}: "${await button.innerText()}" does nothing`); }
  }
}
await browser.close();
if (!pressed) { console.log('Try it: no buttons found'); process.exit(1); }
console.log(`Try it: ${pressed} buttons pressed on ${pages.length} pages, ${bad} did nothing`);
process.exit(bad ? 1 : 0);
