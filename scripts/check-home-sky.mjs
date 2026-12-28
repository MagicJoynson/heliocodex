// The sky band on the home page: whatever its headline names (the Moon, a planet, the point meteors stream from) must be drawn
// inside the band, clear of the words, and the Moon and planets must have their names beside them. Looked at on several dates,
// from London and Sydney, from a phone to a wide screen.
// Run after a build, with the site served:  BASE=http://localhost:4321 node scripts/check-home-sky.mjs
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const need = createRequire(import.meta.url);
let pw; try { pw = need('playwright'); } catch { pw = need(`${execSync('npm root -g').toString().trim()}/playwright`); }

const BASE = process.env.BASE ?? 'http://localhost:4321';
const SIZES = [[390, 844], [768, 1024], [820, 1180], [1024, 768], [1100, 800], [1366, 768], [1920, 950], [2560, 1300]];
// early evening in each city: the Moon with planets, a July Moon, the Perseids, the Geminids and a planet at its best
const DATES = ['2026-12-28', '2027-07-09', '2027-08-12', '2026-12-13', '2027-02-18'];
const PLACES = [['London', 51.51, -0.13, 'Europe/London', 'T17:00:00Z'], ['Sydney', -33.87, 151.21, 'Australia/Sydney', 'T08:00:00Z']];
const wrong = [], seen = new Set();
let looked = 0;

const browser = await pw.chromium.launch();
for (const [name, lat, lon, zone, hour] of PLACES) for (const [width, height] of SIZES) {
  const context = await browser.newContext({ viewport: { width, height }, timezoneId: zone, reducedMotion: 'reduce' });
  await context.route(/cloudflareinsights/, (r) => r.abort());
  await context.addInitScript((p) => localStorage.setItem('heliocodex-sky-place', JSON.stringify(p)), { name, lat, lon });
  for (const date of DATES) {
    const page = await context.newPage();
    await page.clock.setFixedTime(new Date(date + hour));
    await page.goto(`${BASE}/`);
    const where = `${name} ${date} ${width}x${height}`;
    await page.locator('[data-tonight]').scrollIntoViewIfNeeded();
    const drawn = await page.waitForSelector('[data-tonight] figure.drawn', { state: 'attached', timeout: 20000 }).then(() => true, () => false);
    if (!drawn) { wrong.push(`${where}: nothing was drawn`); await page.close(); continue; }
    await page.waitForTimeout(400);
    const got = await page.evaluate(() => {
      const root = document.querySelector('[data-tonight]'), canvas = root.querySelector('[data-tn-sky]'), box = canvas.getBoundingClientRect(), range = document.createRange(), words = [];
      for (const e of [...root.querySelector('.tn-words').children, root.querySelector('figcaption')]) {
        if (e.matches('.tn-room')) continue;
        range.selectNodeContents(e);
        for (const r of e.matches('.tn-main, .tn-facts, .tn-links') ? [e.getBoundingClientRect()] : range.getClientRects()) if (r.width) words.push([r.left - box.left, r.top - box.top, r.right - box.left, r.bottom - box.top]);
      }
      return { said: root.querySelector('[data-tn-what]').textContent, parts: JSON.parse(canvas.dataset.sight ?? '[]'), w: box.width, h: box.height, words };
    });
    looked++;
    seen.add(got.said);
    if (!got.parts.length) wrong.push(`${where}: "${got.said}" and nothing to look for`);
    const under = (b) => got.words.some((t) => b[0] < t[2] && b[2] > t[0] && b[1] < t[3] && b[3] > t[1]);
    for (const q of got.parts) {
      const what = `${where}: "${got.said}": ${q.id.replace('dso:radiant', 'the point the meteors come from')}`;
      if (q.hid || !(q.x > 0 && q.x < got.w && q.y > 0 && q.y < got.h)) wrong.push(`${what} is not in the drawing`);
      else if (under([q.x - 2, q.y - 2, q.x + 2, q.y + 2])) wrong.push(`${what} is under the words`);
      else if (q.id !== 'dso:radiant' && !q.named) wrong.push(`${what} has no name`);
      else if (q.named && (q.named[0] < 0 || q.named[2] > got.w || under(q.named))) wrong.push(`${what}: its name is cut off or under the words`);
    }
    await page.close();
  }
  await context.close();
}
await browser.close();
if (wrong.length) { console.error(wrong.join('\n')); console.error(`${wrong.length} faults in ${looked} drawings`); process.exit(1); }
console.log(`Home sky: every sight named is drawn and labelled in ${looked} drawings (${[...seen].join('; ')}).`);
