// A route page shows a lesson's picture again, so it must call it what the lesson calls it and give the same credit,
// licence included. Reads the built pages and fails on any route picture whose words match no lesson's caption for it.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('../dist/learn/', import.meta.url).pathname;
// a picture cut from another is captioned as the one it was cut from
const CUT_FROM = { 'pale-blue-dot-close': 'pale-blue-dot-voyager' };
const plain = (s) => s.replace(/<[^>]+>/g, '').replace(/&#39;|&#x27;/g, "'").replace(/&quot;|&#34;/g, '"').replace(/&amp;|&#38;/g, '&').replace(/\s+/g, ' ').trim();
const figures = (html) => [...html.matchAll(/<figure\b[^>]*>([\s\S]*?)<\/figure>/g)].flatMap(([, inner]) => {
  const src = /<img[^>]*?\ssrc="\/img\/learn\/(?:[^"]*\/)?([\w-]+?)\.(?:jpg|png|webp)"/.exec(inner)?.[1];
  const cap = /<figcaption[^>]*>([\s\S]*?)<\/figcaption>/.exec(inner)?.[1];
  return src && cap ? [{ src, cap }] : [];
});
const record = (cap) => {
  const kind = /<b data-k="(\w+)"[^>]*>([\s\S]*?)<\/b>/.exec(cap);
  const own = /<span class="cap-credit"[^>]*>([\s\S]*?)<\/span>/.exec(cap)?.[1];
  const text = plain(cap);
  const credit = own !== undefined ? plain(own) : text.includes('Credit:') ? text.slice(text.indexOf('Credit:')) : /(By [^.]+University of Technology, \d{4}, released into the public domain\.|Photograph by [^.]+, public domain, by way of Wikimedia Commons\.|Photographer unknown\. Public domain, by way of Wikimedia Commons\.|Drawn from the Sloan Digital Sky Survey, [^.]+public domain\.|Public domain, by way of Wikimedia Commons\.|Smithsonian Libraries and Archives, CC0, cropped\.|By [A-Z][^.]+, released into the public domain\.)$/.exec(text)?.[1];
  return kind && credit ? `${kind[1]} | ${plain(kind[2])} | ${credit.replace(/^Credit:\s*/, '').replace(/\.$/, '').trim()}` : null;
};
const pages = readdirSync(root, { recursive: true }).map(String).filter((f) => f.endsWith('.html'));
const lessons = new Map();
for (const f of pages.filter((f) => !f.startsWith('packs/'))) {
  for (const { src, cap } of figures(readFileSync(join(root, f), 'utf8'))) {
    const r = record(cap);
    if (r) lessons.set(src, (lessons.get(src) ?? new Set()).add(r));
  }
}
let bad = 0, seen = 0;
for (const f of pages.filter((f) => f.startsWith('packs/'))) {
  // the route's own stops, not the picture at its head, which no lesson shows
  const list = [...readFileSync(join(root, f), 'utf8').matchAll(/<ol class="shots"[^>]*>[\s\S]*?<\/ol>/g)].join('');
  for (const { src, cap } of figures(list)) {
    seen++;
    const theirs = lessons.get(CUT_FROM[src] ?? src), ours = record(cap);
    if (!theirs?.has(ours)) { bad++; console.error(`FAIL ${f}: ${src}\n  route:  ${ours}\n  lesson: ${theirs ? [...theirs].join('\n          ') : 'no lesson shows it'}`); }
  }
}
if (!seen) { console.error('FAIL: no route pictures found to check'); process.exit(1); }
console.log(bad ? `Route captions: ${bad} differ from their lesson.` : `Route captions: ${seen} pictures say what their lessons say.`);
process.exit(bad ? 1 : 0);
