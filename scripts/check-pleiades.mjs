// A Pleiades star is drawn at the cluster's one distance: its direction is measured, its depth within the cluster is drawn.
// Opens one in the 3D view on a phone and on a computer, and fails if any words there give its place as fully measured.
// Also reads the List and the sources page. Needs a running preview of the built site and Playwright, as check-tryit does.
// Run: npm run build, npx astro preview --port 4399, then: node scripts/check-pleiades.mjs [http://localhost:4399]
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

const base = process.argv[2] ?? process.env.BASE ?? 'http://localhost:4399';
const require = createRequire(import.meta.url);
let chromium;
for (const where of [process.env.PLAYWRIGHT_PATH, 'playwright', '/opt/node-tools/node_modules/playwright'].filter(Boolean)) {
  try { ({ chromium } = require(where)); break; } catch { /* try the next one */ }
}
if (!chromium) { console.error('Playwright not found. Set PLAYWRIGHT_PATH to its folder.'); process.exit(2); }

// words that would say the star's place, not only its direction, was measured
const WRONG = [/position[^.]{0,80}Hipparcos/i, /Hipparcos[^.]{0,80}position/i, /measured (its )?(position|place)/i, /(its|their) measured (position|place)/i];
let bad = 0;
const fail = (where, why) => { bad++; console.log(`FAIL ${where}: ${why}`); };
const read = (where, text) => { for (const w of WRONG) { const m = text.match(w); if (m) fail(where, `“${m[0]}”`); } };

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const [width, height, phone] of [[390, 844, true], [1440, 900, false]]) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce', extraHTTPHeaders: { DNT: '1' }, ...(phone ? { hasTouch: true, isMobile: true } : {}) });
  await context.route(/cloudflareinsights/, (r) => r.abort()); // test runs send nothing to the live visit counter
  const page = await context.newPage();
  page.setDefaultTimeout(150_000);
  await page.goto(`${base}/explore?go=star:147`); // Alcyone
  // the star's own line under its name, which arrives with the star, and the panel
  await page.waitForFunction(() => /Hipparcos/.test(document.getElementById('gen')?.textContent ?? ''));
  await page.getByText('Got it').first().click({ timeout: 20_000 }).catch(() => {});
  await page.locator(phone ? '.margin-tab, #margin-tab' : '#margin-tab').first().click();
  await page.waitForFunction(() => /one of the Pleiades/.test(document.getElementById('margin')?.textContent ?? ''));
  const [gen, panel, all] = await page.evaluate(() => {
    const body = document.body.cloneNode(true);
    for (const e of body.querySelectorAll('script, style')) e.remove();
    return [document.getElementById('gen').textContent, document.getElementById('margin').textContent, body.textContent];
  });
  read(`${width} on the screen`, all);
  for (const [name, text] of [['the star’s line', gen], ['the panel', panel]]) if (!/depth[^.]{0,60}drawn/i.test(text)) fail(`${width}, ${name}`, 'does not say the depth is drawn');
  await context.close();
}
await browser.close();
for (const file of ['explore/list.html', 'sources.html']) {
  const text = readFileSync(new URL(`../dist/${file}`, import.meta.url), 'utf8').replace(/<[^>]*>/g, ' ');
  // only the passages about the Pleiades: other stars' places are measured
  for (const passage of text.split(/(?<=\.)\s+/).filter((s) => /Pleiades/.test(s))) read(file, passage);
  if (!/Pleiades[\s\S]{0,400}(depth[^.]{0,60}drawn|cluster’s (one )?distance)/.test(text)) fail(file, 'does not say how the Pleiades’ stars are placed');
}
console.log(bad ? `Pleiades wording: ${bad} faults.` : 'Pleiades wording: the direction is measured and the depth is drawn, on a phone and a computer.');
process.exit(bad ? 1 : 0);
