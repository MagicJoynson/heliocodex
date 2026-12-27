// A ride started from Go to, away from its craft, must take you to the craft: the place named is the craft's (and so it
// is drawn). Run after a build, with the site served:  BASE=http://localhost:4321 node scripts/check-ride-list.mjs
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const need = createRequire(import.meta.url);
let pw; try { pw = need('playwright'); } catch { pw = need(`${execSync('npm root -g').toString().trim()}/playwright`); }

const BASE = process.env.BASE ?? 'http://localhost:4321';
const RIDES = [['Ride with Juno', 'Juno'], ['Ride with Voyager 2', 'Voyager 2'], ['Cassini’s last dive', 'Cassini']];
const wrong = [];
const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const [ride, craft] of RIDES) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await context.addInitScript(() => localStorage.setItem('heliocodex-view', JSON.stringify({ coached: true, entered: true })));
  const page = await context.newPage();
  await page.route(/cloudflareinsights/, (r) => r.abort());
  await page.goto(`${BASE}/explore?go=mars`);
  try {
    await page.waitForFunction(() => document.getElementById('place-n')?.textContent === 'Mars', null, { timeout: 90000 });
    await page.locator('#goto-btn').click({ timeout: 60000 });
    await page.locator('#goto-list button', { hasText: ride }).click({ timeout: 60000 });
    await page.waitForFunction((name) => document.getElementById('place-n')?.textContent === name, craft, { timeout: 60000 });
  } catch {
    wrong.push(`${ride}: the place named is “${await page.evaluate(() => document.getElementById('place-n')?.textContent)}”, not ${craft}`);
  }
  await context.close();
}
await browser.close();
if (wrong.length) { console.error(wrong.join('\n')); process.exit(1); }
console.log('Rides from Go to OK.');
