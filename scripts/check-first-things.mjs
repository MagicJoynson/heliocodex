// Opens every first look and fails on a script error. Where a lesson has a first activity, presses every control in it
// and fails if there is none to press or if nothing on the page changes.
// Needs a running server for the built site (the suite gives it in BASE) and Playwright, as check-tryit does.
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
const lessons = readdirSync(new URL('../src/content/lessons/', import.meta.url)).sort();
const withActivity = lessons.filter((id) => /<section class="first-thing"/.test(readFileSync(new URL(`${id}.html`, root), 'utf8')));
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', extraHTTPHeaders: { DNT: '1' } });
await context.route(/cloudflareinsights/, (r) => r.abort()); // test runs send nothing to the live visit counter
const faults = [];
async function visit(id) {
  const page = await context.newPage();
  page.on('pageerror', (e) => faults.push(`${id}: script error: ${e.message}`));
  await page.goto(`${base}/learn/${id}`, { waitUntil: 'load' });
  await page.waitForTimeout(150);
  if (withActivity.includes(id)) {
    const part = page.locator('section.first-thing');
    await part.scrollIntoViewIfNeeded();
    await page.waitForTimeout(900);
    // what a reader can see change: the words, and which parts are pressed, open or hidden
    const state = () => part.evaluate((s) => s.innerText + s.innerHTML.replace(/\sstyle="[^"]*"/g, ''));
    const before = await state();
    let pressed = 0, changed = false;
    for (const control of await part.locator('button, input[type=range]').all()) {
      if (!(await control.isVisible()) || !(await control.isEnabled())) continue;
      // a slider is moved somewhere it is not already
      if (await control.evaluate((e) => e.tagName === 'INPUT')) await control.evaluate((e) => { const span = +e.max - +e.min; e.value = String(Math.round(+e.min + span * (+e.value - +e.min > span / 2 ? 0.25 : 0.75))); e.dispatchEvent(new Event('input', { bubbles: true })); });
      else await control.click({ timeout: 3000 }).catch(() => {});
      pressed++;
      await page.waitForTimeout(200);
      if ((await state()) !== before) changed = true;
    }
    if (!pressed) faults.push(`${id}: the first activity has nothing to press`);
    else if (!changed) faults.push(`${id}: pressing the first activity changes nothing`);
  }
  await page.close();
}
const queue = [...lessons];
await Promise.all([1, 2, 3].map(async () => { while (queue.length) await visit(queue.shift()); }));
await browser.close();
// the count guards against the check passing because it no longer finds the activities
if (withActivity.length < 9) faults.push(`only ${withActivity.length} lessons with a first activity were found`);
console.log(`First activities: ${lessons.length} first looks opened, ${withActivity.length} activities pressed, ${faults.length} faults`);
for (const f of faults) console.log(`  ${f}`);
process.exit(faults.length ? 1 : 0);
