// Things on /explore that must never share a place: the Back button and the note under the path (during a ride and out of
// one), a ride's button and the small map's label, and the keyboard's "Read about" link and the first-visit hints. The page is set to each state by hand, with no 3D
// picture, so this takes seconds. Run after a build, with the site served:  BASE=http://localhost:4321 node scripts/check-ride-words.mjs
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const need = createRequire(import.meta.url);
let pw; try { pw = need('playwright'); } catch { pw = need(`${execSync('npm root -g').toString().trim()}/playwright`); }

const BASE = process.env.BASE ?? 'http://localhost:4321';
const SIZES = [[1366, 768], [1440, 900], [1920, 945], [2560, 1300], [2560, 1440]];
const NAMES = ['Back to Juno', 'Back to Halley’s Comet', 'Back to a place with a very long name indeed, longer than any we have'];
const NOTE = 'Halley near the Sun. The cloud round it, the blue gas tail and the pale dust tail are our drawing, as is the 15 by 8 km nucleus (size from NASA).';
const wrong = [];
const browser = await pw.chromium.launch({ args: ['--disable-3d-apis'] });
for (const [width, height] of SIZES) {
  const page = await (await browser.newContext({ viewport: { width, height } })).newPage();
  await page.route(/cloudflareinsights/, (r) => r.abort());
  await page.goto(`${BASE}/explore`, { waitUntil: 'load' });
  for (const ride of [false, true]) for (const name of NAMES) {
    const got = await page.evaluate(async ({ ride, name, NOTE }) => {
      const $ = (id) => document.getElementById(id);
      document.body.classList.add('in', 'arrived');
      document.body.classList.toggle('playing', ride);
      $('step-back').disabled = false; $('step-back').removeAttribute('inert'); $('back-name').textContent = name;
      $('gen').hidden = false; $('gen').textContent = NOTE;
      await new Promise((r) => setTimeout(r, 150)); // the button is measured again when its words change
      const a = $('step-back').getBoundingClientRect(), b = $('gen').getBoundingClientRect();
      return { seen: a.width > 0 && b.height > 0, over: a.right > b.left && a.left < b.right && a.bottom > b.top && a.top < b.bottom };
    }, { ride, name, NOTE });
    const where = `${width}x${height}, ${ride ? 'during a ride' : 'no ride'}, "${name}"`;
    if (!got.seen) wrong.push(`${where}: the button or the note is not on the page`);
    else if (got.over) wrong.push(`${where}: Back lies over the note`);
  }
  // a ride's button, under the small map
  const low = await page.evaluate(async () => {
    const m = document.querySelector('.minimap'), s = document.getElementById('sys-sun');
    m.classList.add('on'); s.hidden = false; s.classList.add('under-map'); s.textContent = 'Watch the tails grow';
    const a = s.getBoundingClientRect(), b = m.querySelector('span').getBoundingClientRect();
    s.hidden = true;
    return { seen: a.width > 0 && b.height > 0, gap: a.top - b.bottom };
  });
  if (!low.seen) wrong.push(`${width}x${height}: the ride button or the map's label is not on the page`);
  else if (low.gap < 8) wrong.push(`${width}x${height}: the ride button is ${Math.round(low.gap)} px under the map's label`);
  // the hints, then Tab to the link, as a keyboard reader meets it
  await page.evaluate(() => { document.body.classList.remove('playing'); const c = document.getElementById('coach'), l = document.getElementById('arrived-read'); c.hidden = false; l.hidden = false; l.href = '/mars'; l.textContent = 'Read about Halley’s Comet'; });
  await page.keyboard.press('Shift');
  const got = await page.evaluate(async () => {
    const c = document.getElementById('coach'), l = document.getElementById('arrived-read');
    l.focus();
    await new Promise((r) => setTimeout(r, 900)); // the hints fade and settle
    const a = l.getBoundingClientRect(), b = c.getBoundingClientRect(), ring = 6;
    return { seen: a.left > 0 && b.height > 0, over: a.right + ring > b.left && a.left - ring < b.right && a.bottom + ring > b.top && a.top - ring < b.bottom };
  });
  if (!got.seen) wrong.push(`${width}x${height}: the "Read about" link or the hints are not on the page`);
  else if (got.over) wrong.push(`${width}x${height}: the "Read about" link lies over the first-visit hints`);
  await page.close();
}
await browser.close();
if (wrong.length) { console.error(`check:ride-words\n  ${wrong.join('\n  ')}`); process.exit(1); }
console.log('check:ride-words: the Back button, the note, the ride button, the map label, the Read about link and the hints keep clear of each other');
