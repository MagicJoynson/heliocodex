// Smaller pictures for smaller screens. Runs after the build (`npm run build` does it).
// For every photograph an HTML page shows with <img>, it writes WebP copies 480 and 960 pixels wide next to the
// original in dist/, and gives the <img> a srcset (the copies, then the original) so a phone fetches a small one.
// The original JPEG or PNG stays as the src, for any browser that cannot use WebP. Nothing is added to the repository.
// Where the original is the best choice, a WebP copy at its own width stands in for it if that is at least 15% smaller.
// A page that knows how big a picture is drawn says so with its own `sizes`, which is kept.
import { readdirSync, statSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const STEPS = [320, 480, 640, 960, 1280]; // 1280 is only made from originals wider than 1320; 320 and 640 are what a phone needs for thumbnails and half-width pictures
const MIN = 520; // pictures narrower than this get no smaller copies, only the WebP one
function* pages(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* pages(p);
    else if (name.endsWith('.html')) yield p;
  }
}

const made = new Map(); // src -> { widths: [[url, w]], natural }
async function variants(src) {
  if (made.has(src)) return made.get(src);
  let out = null;
  const file = join(dist, src);
  if (existsSync(file)) {
    const img = sharp(file), meta = await img.metadata();
    if (meta.width) {
      const base = src.replace(/\.(jpe?g|png|webp)$/i, '');
      const widths = [];
      const steps = meta.width >= MIN ? STEPS.filter((s) => s < meta.width - 40) : [];
      await Promise.all(steps.map(async (w) => {
        const copy = (quality) => sharp(file).resize({ width: w }).webp({ quality, effort: 2 }).toBuffer();
        let out = await copy(78);
        // an opening photograph of thousands of stars packs badly, and in a small tile nobody sees the difference
        if (src.startsWith('/img/open/') && out.length > w * 150) out = await copy(62);
        writeFileSync(join(dist, `${base}-${w}w.webp`), out);
      }));
      for (const w of steps) widths.push([`${base}-${w}w.webp`, w]);
      // the original itself is the largest choice, so a wide screen gets exactly what it got before
      widths.push([src, meta.width]);
      out = { widths, natural: meta.width };
    }
  }
  made.set(src, out);
  return out;
}

// a WebP copy at the original width, if it really is smaller
const fulls = new Map();
async function full(src) {
  // a lesson photograph already has its lighter copy, and a drawing on the same page fetches that very file
  if (/^\/img\/learn\/.*\.jpe?g$/.test(src)) return src.replace(/\.jpe?g$/, '-s.webp');
  if (!fulls.has(src)) {
    const file = join(dist, src), url = `${src.replace(/\.(jpe?g|png|webp)$/i, '')}-full.webp`;
    const copy = await sharp(file).webp({ quality: 82 }).toBuffer();
    const smaller = copy.length < statSync(file).size * 0.85; // written only if it is used
    if (smaller) writeFileSync(join(dist, url), copy);
    fulls.set(src, smaller ? url : src);
  }
  return fulls.get(src);
}

// A photograph that fills the window (`data-steps="1280 1920"` on its <img> or <source>) names the widths it needs, and the original comes last.
const stepped = new Map();
async function steps(src, wanted) {
  if (!stepped.has(src)) {
    const file = join(dist, src), { width } = await sharp(file).metadata(), base = src.replace(/\.(jpe?g|png|webp)$/i, '');
    const want = wanted.filter((w) => w < width); // never a copy larger than the original
    // a field of thousands of stars packs badly, so its quality comes down until the copy weighs at most 200 bytes for each pixel of width
    await Promise.all(want.map(async (w) => {
      let out;
      for (const quality of [76, 66, 56, 46]) { out = await sharp(file).resize({ width: w }).webp({ quality, effort: 4 }).toBuffer(); if (out.length < w * 200) break; }
      writeFileSync(join(dist, `${base}-${w}w.webp`), out);
    }));
    stepped.set(src, [...want.map((w) => `${base}-${w}w.webp ${w}w`), `${src} ${width}w`].join(', '));
  }
  return stepped.get(src);
}

// The lessons' moving drawings fetch their photographs by script (src/lib/learn/kit.ts): every JPEG there gets two lighter
// copies, one with its own pixels and one at most 960 wide.
const lessons = join(dist, 'img', 'learn');
let lighter = 0;
await Promise.all((existsSync(lessons) ? readdirSync(lessons) : []).filter((n) => /\.jpe?g$/.test(n)).map(async (n) => {
  const file = join(lessons, n), base = file.replace(/\.jpe?g$/, '');
  // close views of the Sun and of planets: their fine grain and soft shading are the real surface, so they keep more
  const close = /^(venus-transit|venus-mariner|mercury-transit|solar-flare|sun-sunspots|sun-filament|neptune-voyager|pluto-haze|jupiter-north-cyclones)/.test(n);
  // a star cluster packs badly: its quality comes down a step at a time until the copy is clearly lighter than the original
  const light = async (make, under) => { let out; for (const quality of close ? [90, 82, 74] : [74, 66, 58, 50]) { out = await make().webp({ quality, effort: 4, smartSubsample: true }).toBuffer(); if (out.length < under) break; } return out; };
  const size = statSync(file).size;
  writeFileSync(`${base}-s.webp`, await light(() => sharp(file), size * 0.8));
  if (!existsSync(`${base}-960w.webp`)) writeFileSync(`${base}-960w.webp`, await light(() => sharp(file).resize({ width: 960, withoutEnlargement: true }), size * 0.7));
  lighter++;
}));
console.log(`lesson drawings: lighter copies of ${lighter} photographs`);

let pagesChanged = 0, imgs = 0;
const IMG = /<img\b[^>]*>/g;
for (const page of pages(dist)) {
  const raw = readFileSync(page, 'utf8');
  let html = raw;
  for (const [tag] of raw.matchAll(/<(?:img|source)\b[^>]*\bdata-steps="[^>]*>/g)) {
    const want = tag.match(/data-steps="([^"]+)"/)[1].split(' ').map(Number), src = tag.match(/\bsrc(?:set)?="([^"]+)"/)[1];
    const set = await steps(src, want);
    html = html.replace(tag, /\bsrcset="/.test(tag) ? tag.replace(/\bsrcset="[^"]*"/, `srcset="${set}"`).replace('<source', '<source sizes="100vw"') : tag.replace('<img', `<img srcset="${set}"`));
  }
  const found = [...html.matchAll(IMG)].map((m) => m[0]).filter((t) => !/\bsrcset=/.test(t) && /\bsrc="(\/img\/[^"?#]+\.(?:jpe?g|png|webp))"/i.test(t));
  if (!found.length && html === raw) continue;
  let next = html;
  for (const tag of new Set(found)) {
    const src = tag.match(/\bsrc="([^"]+)"/)[1];
    const v = await variants(src);
    if (!v) continue;
    const attrW = Number(tag.match(/\bwidth="(\d+)"/)?.[1] ?? v.natural);
    // the width it is drawn at on a wide screen is at most its width attribute; on a phone, at most the screen
    const sizes = attrW < 480 ? `${attrW}px` : `(max-width: 760px) 100vw, ${Math.min(attrW, v.natural)}px`;
    // the 320 copy is only for thumbnails: offered to anything bigger, a desktop screen takes it and looks softer. A picture
    // drawn most of the width of a phone skips the 640 one too: its `sizes` understates it, and 640 falls short at 2x.
    const drawn = /\ssizes="(\d+)px"/.exec(tag)?.[1] ?? /^(\d+)px$/.exec(sizes)?.[1];
    const widths = [...v.widths.slice(0, -1).filter(([, w]) => (w > 320 || (drawn && Number(drawn) <= 106)) && (w !== 640 || !/(?:[7-9]\d|100)vw/.test(tag))), [await full(src), v.natural]];
    if (widths.length === 1 && widths[0][0] === src) continue;
    const set = widths.map(([u, w]) => `${u} ${w}w`).join(', ');
    const own = /\ssizes="/.test(tag);
    next = next.split(tag).join(tag.replace(/<img\b/, `<img srcset="${set}"${own ? '' : ` sizes="${sizes}"`}`));
    imgs++;
  }
  if (next !== raw) { writeFileSync(page, next); pagesChanged++; }
}
console.log(`responsive images: ${made.size} pictures checked, ${[...made.values()].filter(Boolean).length} given smaller copies, ${imgs} tags on ${pagesChanged} pages`);
