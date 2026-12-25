// One small list of the picture for every page that can be saved: dist/pictures.json. It is the same for every reader,
// so the Saved and read page can show pictures without asking for the saved pages themselves. Runs after
// responsive-images, to take the smallest copy of each picture.
// Value: a picture's address; "rgb(…)" for a star, shown as a light of its own colour; "" where a page has none.
import { readdirSync, statSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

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

const out = {};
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
    continue;
  }
  // otherwise the first photograph, leaving out the pictures that lead on to other pages
  const body = main.replace(/<section class="lesson-end[\s\S]*?<\/section>/g, '').replace(/<(nav|aside)\b[\s\S]*?<\/\1>/g, '').replace(/<section class="[^"]*\bnext\b[\s\S]*?<\/section>/g, '');
  const first = (body.match(/<img\b[^>]*>/g) ?? []).find(photo);
  const colour = /class="swatches[\s\S]*?<i style="[^"]*?(rgb\([\d,]+\))/.exec(main)?.[1];
  // a star whose colour we do not know is shown as a white light
  const lesson = /^\/learn\/([a-z0-9-]+)/.exec(url)?.[1];
  out[url] = first ? smallest(first) : lesson ? sceneShot(lesson) : colour ?? (url.startsWith('/stars/') ? 'rgb(255,244,221)' : '');
}
writeFileSync(join(dist, 'pictures.json'), JSON.stringify(out));
console.log(`page-pictures: ${Object.keys(out).length} pages, ${(JSON.stringify(out).length / 1024).toFixed(0)} KB`);
