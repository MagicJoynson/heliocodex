// Page-weight limits for the pages HR-042 cut down. Run after the build (`npm run build` does it).
// Unlike check-budget.mjs, which warns, this FAILS the build, so the weight cannot creep back.
// It cannot open a browser, so it adds up the files: for home and Deep sky, every picture a phone 390 px wide at
// three pixels to one would choose by the end of the page; for the Earth page, the globe pictures a computer
// fetches before the visitor scrolls. Limits are a little above what they weighed when they were set; home and Deep
// sky are held so that the whole page, with its type and scripts, stays under 2 MB on a phone.
import { readFileSync, statSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { brotliCompressSync } from 'node:zlib';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const KB = 1024, PHONE = 390, DENSITY = 3;
const size = (url) => statSync(join(root, url.split('?')[0])).size;

// the width a `sizes` list comes to on the phone above, in CSS pixels
function slot(sizes) {
  for (const part of sizes.split(',').map((s) => s.trim())) {
    const m = /^(?:\(max-width:\s*(\d+)px\)\s+)?([\d.]+)(px|vw)$/.exec(part);
    if (m && (!m[1] || PHONE <= Number(m[1]))) return m[3] === 'vw' ? (PHONE * Number(m[2])) / 100 : Number(m[2]);
  }
  return PHONE;
}
function pictures(page, first = Infinity, html = readFileSync(join(root, page), 'utf8')) {
  const urls = new Set();
  for (const [tag] of html.replace(/<script\b[\s\S]*?<\/script>/g, '').matchAll(/<img\b[^>]*>/g)) {
    if (urls.size >= first) break;
    const src = /\ssrc="(\/[^"]+)"/.exec(tag)?.[1];
    if (!src) continue;
    const set = /\ssrcset="([^"]+)"/.exec(tag)?.[1];
    if (!set) { urls.add(src); continue; }
    const choices = set.split(',').map((c) => c.trim().split(/\s+/)).map(([u, w]) => [u, parseInt(w, 10)]).sort((a, b) => a[1] - b[1]);
    const need = slot(/\ssizes="([^"]+)"/.exec(tag)?.[1] ?? '100vw') * DENSITY;
    urls.add((choices.find((c) => c[1] >= need) ?? choices.at(-1))[0]);
  }
  return [...urls].reduce((sum, u) => sum + size(u), 0);
}

// The 3D view as a phone opens it. No browser here, so it is the page, its styles, every script they can pull in
// (more than a phone runs), and the data and pictures the view asks for before anyone moves; the star file only as
// far as the first 40,000 stars, which is all it asks for. A new file fetched at the start must be added here.
// The limit is 2.5 MB less the 270 KB or so of fonts, icons and headers that a browser also counts.
function explore() {
  const br = (buf) => brotliCompressSync(buf).length, at = (url) => join(root, url);
  const html = readFileSync(at('explore.html'), 'utf8'), seen = new Set();
  let total = br(Buffer.from(html));
  const add = (url) => {
    if (seen.has(url)) return;
    seen.add(url);
    const text = readFileSync(at(url), 'utf8');
    total += br(Buffer.from(text));
    if (url.endsWith('.js')) for (const [, next] of text.matchAll(/(?:from|import)\s*\(?\s*["'`]\.\/([\w.-]+\.js)["'`]/g)) add(`/_astro/${next}`);
  };
  for (const [, url] of html.matchAll(/(?:src|href)="(\/[^"?]+\.(?:js|css))/g)) add(url);
  total += br(readFileSync(at('v2/margin.json')));
  for (const f of ['stars', 'constellations', 'local-group']) total += br(readFileSync(at(`data/deep/${f}.json`)));
  total += Math.min(40_000 * 20, size('/data/deep/stars.bin'));
  for (const f of ['2k_sun', '1k_milky_way_band', '4k_saturn_ring', ...['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'].map((n) => `1k_${n}`)]) total += size(`/textures/${f}.webp`);
  return total;
}

// The first pictures of a page, the ones a phone asks for as it arrives. A picture held back for later (Home's later
// steps sit in a figure with data-wait) is not one of them.
const opening = (page, n) => { const html = readFileSync(join(root, page), 'utf8').replace(/<figure\b[^>]*\bdata-wait[\s\S]*?<\/figure>/g, ''); return pictures(page, n, html.slice(html.search(/<main\b/))); };
const heaviest = () => readdirSync(root, { recursive: true }).filter((f) => f.endsWith('.html')).map((f) => [opening(f.replaceAll('\\', '/'), 3), f]).sort((a, b) => b[0] - a[0])[0];
const largest = (dir, wanted) => Math.max(...readdirSync(join(root, dir), { recursive: true }).filter((f) => wanted.test(f)).map((f) => size(`/${dir}/${f}`)));
const [worst, worstPage] = heaviest();

const checks = [
  ['Home, the first three pictures a phone asks for', opening('index.html', 3), 330],
  ['Solar System front, the eight planets', opening('worlds.html', 9), 200],
  [`The heaviest opening of any page (first three pictures, ${worstPage})`, worst, 900],
  ['The largest square cut for a search result', largest('img', /-card\.webp$/), 130],
  ['The largest still of a globe', largest('img/stills', /\.webp$/), 100],
  ['3D view, what a phone fetches to open it', explore(), 2230],
  ['Home, pictures on a phone', pictures('index.html'), 1700],
  ['Deep sky, pictures on a phone', pictures('deep-sky.html'), 1750],
  ['Earth, globe pictures before scrolling on a computer', ['4k_earth_day', '2k_earth_clouds', '4k_earth_night', '4k_earth_water'].reduce((s, f) => s + size(`/textures/${f}.webp`), 0), 1600],
];
let over = 0;
for (const [what, bytes, limit] of checks) {
  const line = `${what}: ${Math.round(bytes / KB)} KB, limit ${limit} KB`;
  if (bytes > limit * KB) { over++; console.error(`TOO HEAVY. ${line}`); } else console.log(`Page weight. ${line}`);
}
// The maths faces below are left out of the stylesheet (astro.config.mjs). A lesson that starts to use one would
// show in the wrong letters, so the build stops and says so.
const lessons = new URL('../src/content/', import.meta.url);
const missing = readdirSync(lessons, { recursive: true }).filter((f) => f.endsWith('.md') && /\\(mathfrak|frak|mathscr|mathsf|textsf|mathtt|texttt)\b/.test(readFileSync(new URL(f.replaceAll('\\', '/'), lessons), 'utf8')));
if (missing.length) { over++; console.error(`Maths face left out of the build is used in: ${missing.join(', ')}. See astro.config.mjs.`); }
// So are the equation styles for classes no equation used (src/lib/maths-classes.json): any class a built page uses, and the full stylesheet knows, must be on that list.
const known = new Set([...readFileSync(new URL('../node_modules/katex/dist/katex.min.css', import.meta.url), 'utf8').replace(/url\([^)]*\)/g, '').matchAll(/\.([A-Za-z_][\w-]*)/g)].map((m) => m[1]));
const listed = new Set(JSON.parse(readFileSync(new URL('../src/lib/maths-classes.json', import.meta.url), 'utf8')));
const built = new URL('../dist/', import.meta.url), unlisted = new Map();
let withMaths = 0;
for (const f of readdirSync(built, { recursive: true })) {
  if (!f.endsWith('.html')) continue;
  const html = readFileSync(new URL(f.replaceAll('\\', '/'), built), 'utf8');
  if (!html.includes('class="katex')) continue;
  withMaths++;
  for (const [, names] of html.matchAll(/class="([^"]+)"/g)) for (const name of names.split(/\s+/)) if (known.has(name) && !listed.has(name)) unlisted.set(name, f);
}
if (unlisted.size || !withMaths) { over++; console.error(withMaths ? `Equation classes with no styles, add them to src/lib/maths-classes.json: ${[...unlisted].map(([n, f]) => `${n} (${f})`).join(', ')}` : 'No built page has an equation, which cannot be right.'); }
if (over) process.exit(1);
