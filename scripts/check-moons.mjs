// Where a planet page's words say that a moon is in view, one must be: on a computer and on a phone, at every step of the scroll
// while those words are on the screen. The 3D engine says how many moons its picture holds (data-moons, seen from far out)
// and where each stands in the sky further down (data-sky). A moon behind the header, words or a picture does not count.
// On the way down from the moons no words may stand over the globe, or over a moon's name, while either can be seen.
// With no 3D, the words that speak of the picture must be hidden.
// Run after a build, with the site served:  BASE=http://localhost:4321 node scripts/check-moons.mjs
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const need = createRequire(import.meta.url);
let pw; try { pw = need('playwright'); } catch { pw = need(`${execSync('npm root -g').toString().trim()}/playwright`); }

const BASE = process.env.BASE ?? 'http://localhost:4321';
/** page, the words that name what is in view, and which of the two lists to read */
const PAGES = [
  ['/earth', 'Here the Moon is brought', 'far'], ['/mars', 'The moons are drawn', 'far'], ['/jupiter', 'Their orbits are to scale', 'far'],
  ['/jupiter', 'The small moon above is Io', 'sky'], ['/uranus', 'The dots overhead', 'sky'],
];
const wrong = [];
let looked = 0;

const with3d = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const queue = PAGES.flatMap((p) => [[1366, 768], [390, 844]].map((s) => [...p, ...s]));
await Promise.all([0, 1].map(async () => {
  for (let job; (job = queue.shift());) {
    const [path, words, list, width, height] = job;
    const page = await with3d.newPage({ viewport: { width, height } });
    await page.route(/cloudflareinsights/, (r) => r.abort());
    await page.goto(BASE + path, { waitUntil: 'domcontentloaded' });
    await page.locator('#journey').waitFor();
    await page.waitForTimeout(1500);
    const said = page.locator('p', { hasText: words });
    const at = await said.evaluate((p) => { const r = p.getBoundingClientRect(); return [r.top + scrollY, r.bottom + scrollY]; });
    // from the paragraph coming in at the foot of the screen to its last line going under the header
    for (let i = 0; i <= 4; i++) {
      const from = at[1] - height * 0.94, to = at[0] - 120;
      await page.evaluate((y) => scrollTo(0, y), from + ((to - from) * i) / 4);
      let seen = 0;
      for (const end = Date.now() + 6000; !seen && Date.now() < end;) {
        await page.waitForTimeout(400);
        seen = await page.evaluate((list) => {
          const c = document.getElementById('journey');
          if (list === 'far') return Number(c.dataset.moons ?? 0);
          return (c.dataset.sky ?? '').split(' ').filter(Boolean).map((s) => s.split(',').map(Number))
            .filter(([x, y]) => !document.elementsFromPoint(x, y).some((e) => e.closest('header, figure, .copy p, .copy h2'))).length;
        }, list);
      }
      looked += 1;
      if (!seen) wrong.push(`${path} at ${width}: “${words}” is on the screen (step ${i + 1} of 5) and no moon is`);
    }
    await page.close();
  }
}));

// from the words about the moons to the top of the next ones, a sixth of a screen at a time
let steps = 0;
const falls = ['/earth', '/mars', '/jupiter'].flatMap((path) => [[path, 1366, 768], [path, 390, 844]]);
await Promise.all([0, 1].map(async () => {
  for (let job; (job = falls.shift());) {
    const [path, width, height] = job;
    const page = await with3d.newPage({ viewport: { width, height } });
    await page.route(/cloudflareinsights/, (r) => r.abort());
    await page.goto(BASE + path, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    const [from, to] = await page.evaluate(() => {
      const c = [...document.querySelectorAll('.beat:not([id]) .copy')].map((e) => e.getBoundingClientRect().top + scrollY);
      return [c[1] - innerHeight, c[2] - innerHeight * 0.1];
    });
    let balls = 0;
    for (let y = from; y < to; y += height / 6) {
      await page.evaluate((v) => scrollTo(0, v), y);
      // two drawn frames after the scroll, however slow the machine
      await page.evaluate(() => new Promise((done) => setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(done))), 250)));
      const { ball, over } = await page.evaluate(() => {
        const c = document.getElementById('journey'), seen = Number(c.style.opacity || 1), over = [];
        const words = [...document.querySelectorAll('.beat:not([data-p="0"]) :is(.copy h2, .copy p)')].map((e) => e.getBoundingClientRect()).filter((w) => w.bottom > 56 && w.top < innerHeight);
        const hit = (l, t, r, b) => words.some((w) => w.left < r && w.right > l && w.top < b && w.bottom > t);
        const [x, y, r] = (c.dataset.ball || '').split(',').map(Number);
        if (r && seen > 0.1 && hit(x - r * 0.7, y - r * 0.7, x + r * 0.7, y + r * 0.7)) over.push('the globe');
        for (const tag of document.querySelectorAll('body > .print-hide[aria-hidden]')) {
          const b = tag.getBoundingClientRect();
          if (Number(tag.style.opacity) > 0.1 && hit(b.left, b.top, b.right, b.bottom)) over.push(tag.textContent);
        }
        return { ball: Boolean(r) && seen > 0.9, over };
      });
      steps += 1; if (ball) balls += 1;
      if (over.length) wrong.push(`${path} at ${width}: words stand over ${over.join(' and ')} (scrolled to ${Math.round(y)})`);
    }
    if (!balls) wrong.push(`${path} at ${width}: the globe is never seen clear between the moons and the ground`);
    await page.close();
  }
}));
await with3d.close();

const plain = await pw.chromium.launch({ args: ['--disable-3d-apis'] });
const page = await plain.newPage({ viewport: { width: 1366, height: 768 } });
await page.route(/cloudflareinsights/, (r) => r.abort());
for (const [path, words] of PAGES) {
  await page.goto(BASE + path, { waitUntil: 'load' });
  await page.waitForTimeout(500);
  if (await page.locator('p', { hasText: words }).isVisible()) wrong.push(`${path}: “${words}” is shown although there is no 3D picture`);
}
await plain.close();

if (wrong.length) { console.error(`check-moons: ${wrong.length} wrong\n  ${wrong.join('\n  ')}`); process.exit(1); }
console.log(`check-moons: a moon is in view at all ${looked} places where the words say so, no words stand over a globe or a moon's name in ${steps} steps, and the words go when there is no 3D`);
