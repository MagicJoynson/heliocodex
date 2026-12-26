// One small list of the picture for every page that can be saved: dist/pictures.json. It is the same for every reader,
// so the Saved and read page can show pictures without asking for the saved pages themselves. Runs after
// responsive-images, to take the smallest copy of each picture.
// Value: a picture's address; "rgb(…)" for a star, shown as a light of its own colour; "" where a page has none.
import { readdirSync, statSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
function* pages(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* pages(p);
    else if (name.endsWith('.html')) yield p;
  }
}
const attr = (tag, name) => new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1];
const smallest = (tag) => attr(tag, 'srcset')?.split(/[ ,]/)[0] || attr(tag, 'src');
const photo = (tag) => /^\/img\/(?!video)[^$]+$/.test(attr(tag, 'src') ?? '');

// A lesson whose art is all drawn by script may have no cover: then a photograph from the page, or from its moving scene.
function sceneShot(id) {
  const file = join(dist, '..', 'src/lib/learn/scenes', `${id}.ts`);
  if (!existsSync(file)) return '';
  const src = /\/img\/learn\/(?!charts\/)[\w-]+\.(?:jpe?g|png|webp)/.exec(readFileSync(file, 'utf8'))?.[0];
  if (!src || !existsSync(join(dist, src))) return '';
  return [320, 480].map((w) => src.replace(/\.\w+$/, `-${w}w.webp`)).find((v) => existsSync(join(dist, v))) ?? src;
}

const out = {}, big = {};
for (const file of pages(dist)) {
  const html = readFileSync(file, 'utf8');
  if (!/<button[^>]*\sdata-save[\s>=]/.test(html)) continue;
  const url = '/' + relative(dist, file).replace(/\\/g, '/').replace(/(\/index)?\.html$/, '');
  const main = /<main[\s\S]*<\/main>/.exec(html)?.[0] ?? '';
  const images = (main.match(/<img\b[^>]*>/g) ?? []).filter(photo);
  // a lesson says which picture is its own
  const own = /\sdata-own-cover(?:="([^"]*)")?[\s>]/.exec(main);
  if (own?.[1]) {
    const tag = images.find((t) => attr(t, 'src') === own[1]);
    out[url] = tag ? smallest(tag) : own[1];
    big[url] = own[1];
    continue;
  }
  // otherwise the first photograph, leaving out the pictures that lead on to other pages
  const body = main.replace(/<section class="lesson-end[\s\S]*?<\/section>/g, '').replace(/<(nav|aside)\b[\s\S]*?<\/\1>/g, '').replace(/<section class="[^"]*\bnext\b[\s\S]*?<\/section>/g, '');
  const first = (body.match(/<img\b[^>]*>/g) ?? []).find(photo);
  const colour = /class="swatches[\s\S]*?<i style="[^"]*?(rgb\([\d,]+\))/.exec(main)?.[1];
  // a star whose colour we do not know is shown as a white light
  const lesson = /^\/learn\/([a-z0-9-]+)/.exec(url)?.[1];
  if (first) big[url] = attr(first, 'src');
  out[url] = first ? smallest(first) : lesson ? sceneShot(lesson) : colour ?? (url.startsWith('/stars/') ? 'rgb(255,244,221)' : '');
}
writeFileSync(join(dist, 'pictures.json'), JSON.stringify(out));
// Search shows one of these pictures in a small square (11rem, so 528 pixels on a sharp phone). A wide photograph
// cut down by the browser would have to come whole to fill it, so a square of that size is cut here.
const cards = {}, cut = new Map();
// Two views side by side: a square from the middle would show half of each, so one view is taken (left, top, side).
const ONE_VIEW = {
  '/img/learn/betelgeuse-dimming-vlt.jpg': [85, 70, 370],
  '/img/learn/deimos-mro-2009.jpg': [30, 30, 490],
  '/img/learn/pallas-sphere-eso-2020.jpg': [88, 86, 480],
};
for (const [url, src] of Object.entries(big)) {
  if (!cut.has(src)) {
    const file = join(dist, src), meta = existsSync(file) ? await sharp(file).metadata() : {};
    let card = '';
    if (meta.width > 640 && meta.height) {
      card = src.replace(/\.\w+$/, '-card.webp');
      const one = ONE_VIEW[src], whole = sharp(file);
      if (one) whole.extract({ left: one[0], top: one[1], width: one[2], height: one[2] });
      await whole.resize(528, 528, { fit: 'cover' }).webp({ quality: 72 }).toFile(join(dist, card));
    }
    cut.set(src, card);
  }
  if (cut.get(src)) cards[url] = cut.get(src);
}
writeFileSync(join(dist, 'card-pictures.json'), JSON.stringify(cards));
console.log(`page-pictures: ${Object.keys(out).length} pages, ${(JSON.stringify(out).length / 1024).toFixed(0)} KB`);
