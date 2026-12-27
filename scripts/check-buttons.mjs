// Every button that starts or steps a drawing on a planet, moon, Sun or telescope page must do something, with ordinary motion on.
// It presses each one as a reader would and looks at the drawing before and after: a button that only changes its own words fails.
// A drawing that says it is running (its button reads Stop or Pause) must still be changing a second later.
// Run after a build, with the site served:  BASE=http://localhost:4321 node scripts/check-buttons.mjs
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const need = createRequire(import.meta.url);
let pw; try { pw = need('playwright'); } catch { pw = need(`${execSync('npm root -g').toString().trim()}/playwright`); }

const BASE = process.env.BASE ?? 'http://localhost:4321';
const PAGES = ['/sun', '/mercury', '/venus', '/earth', '/mars', '/jupiter', '/worlds/moon', '/saturn', '/worlds/io', '/worlds/titan',
  '/worlds/enceladus', '/worlds/triton', '/worlds/pluto', '/deep-sky/sagittarius-a-star'];
const DRAWINGS = '[data-spot], [data-twice], [data-drop], [data-shadow], [data-dusk], [data-winds], [data-rings], [data-turn], [data-film], [data-change], [data-tides], [data-circles], [data-wobble], [data-fall], [data-look], [data-strip], [data-star-paths]';
const ROWS = '.spot-row, .let-row, .shadow-row, .twice-row, .dusk-row, .turn-row, .tip-row, .drop-guess, .own-bar, .looks-bar, .sp-rate';
const RUNS = /^(stop|pause)$/i;
const wrong = [];
let pressed = 0;

/** What the drawing round a button looks like now, leaving the button's own words and pressed state out. */
const look = (b) => b.evaluate((el, rows) => {
  const box = el.closest('figure, [data-spot], .looks, section') ?? el.closest(rows).parentElement;
  const copy = box.cloneNode(true);
  copy.querySelectorAll('button').forEach((x) => x.remove());
  const live = [...box.querySelectorAll('canvas')].map((c) => c.toDataURL()).join() + [...box.querySelectorAll('input')].map((i) => i.value).join();
  const slid = [...box.querySelectorAll('*')].reduce((n, e) => n + e.scrollLeft, 0);
  return copy.outerHTML + live + slid;
}, ROWS);

/** The first look that differs from `was`, or nothing if six seconds go by without one (a slow machine may draw only a frame or two a second). */
async function changed(b, was) {
  for (const end = Date.now() + 6000; Date.now() < end;) {
    await b.page().waitForTimeout(250);
    const now = await look(b);
    if (now !== was) return now;
  }
}

// only these two draw with the graphics card's own language; the rest are quicker to test without the big 3D picture behind the page
const NEEDS_3D = ['/saturn', '/worlds/moon'];
const plain = await pw.chromium.launch({ args: ['--disable-3d-apis'] });
const with3d = await pw.chromium.launch();
const queue = PAGES.filter((p) => !NEEDS_3D.includes(p));
await Promise.all([[plain, queue], [plain, queue], [with3d, NEEDS_3D.slice()]].map(async ([browser, queue]) => {
  const page = await (await browser.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: 'no-preference' })).newPage();
  await page.route(/cloudflareinsights/, (r) => r.abort());
  for (let path; (path = queue.shift());) {
    await page.goto(BASE + path, { waitUntil: 'load' });
    // drawings are made ready as they come near the screen
    for (const d of await page.locator(DRAWINGS).all()) { if (await d.isVisible()) { await d.scrollIntoViewIfNeeded(); await page.waitForTimeout(250); } }
    await page.locator(ROWS).locator('button').first().waitFor({ timeout: 15000 }).catch(() => {});
    const buttons = await page.locator(ROWS).locator('button').all();
    if (!buttons.length) wrong.push(`${path}: no button found`);
    for (const b of buttons) {
      if (!(await b.isVisible()) || await b.isDisabled()) continue;
      await b.scrollIntoViewIfNeeded();
      const name = (await b.textContent()).trim();
      const already = await b.getAttribute('aria-pressed') === 'true';
      const before = await look(b);
      if (!RUNS.test(name)) await b.click();
      const after = await changed(b, before);
      pressed += 1;
      if (!after && !already) wrong.push(`${path}: "${name}" changes nothing`);
      if (after && RUNS.test((await b.textContent()).trim()) && !(await changed(b, after))) wrong.push(`${path}: "${name}" says it is running, but the drawing stands still`);
    }
  }
}));
await Promise.all([plain.close(), with3d.close()]);
if (wrong.length) { console.error(wrong.join('\n')); process.exit(1); }
console.log(`Buttons: ${pressed} pressed on ${PAGES.length} pages, and every one moved its drawing.`);
