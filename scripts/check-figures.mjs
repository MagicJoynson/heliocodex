// HR-031: every figure in the built site names its kind and carries a credit.
// Every picture address in a page must also have its file: a wrong width in a srcset shows nothing on some screens only.
// Kind: <b data-k="photograph|composite|model|diagram"> in the figcaption. Credit: <span class="cap-credit"> or "Credit:".
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : e.name.endsWith('.html') ? [join(d, e.name)] : []));
const bad = [];
const gone = new Map(); // picture address with no file -> a page that asks for it
const kinds = new Map(); // picture file -> kind -> a page that says so
let total = 0;
for (const file of walk('dist')) {
  const html = readFileSync(file, 'utf8').replace(/<script[\s\S]*?<\/script>/g, '');
  for (const [src] of html.matchAll(/(?<=["'\s(,])\/(?:img|textures)\/[^\s"'(),?#&]+\.(?:webp|jpe?g|png|svg|avif)/g)) {
    if (!gone.has(src) && !existsSync(join('dist', src))) gone.set(src, file.slice(5));
  }
  for (const [, attrs, body] of html.matchAll(/<figure\b([^>]*)>([\s\S]*?)<\/figure>/g)) {
    total++;
    const cap = /<figcaption[^>]*>([\s\S]*?)<\/figcaption>/.exec(body)?.[1] ?? '';
    const kind = /<b data-k="(\w+)"/.exec(cap)?.[1], pics = [...body.matchAll(/<img[^>]*\ssrc="([^"]+)"/g)];
    if (kind && pics.length === 1) kinds.set(pics[0][1], { ...kinds.get(pics[0][1]), [kind]: file.slice(5) });
    const miss = [!/<b data-k="(photograph|composite|model|diagram|measured)"/.test(cap) && 'kind', !/class="cap-credit"[^>]*>\s*[^<\s]|Credit[:,]|Images?:|public domain|CC BY|CC0/i.test(cap) && 'credit'].filter(Boolean);
    if (miss.length) bad.push({ file: file.slice(5), cls: /class="([^"]*)"/.exec(attrs)?.[1] ?? '', miss: miss.join('+'), cap: cap.replace(/<[^>]+>/g, '').trim().slice(0, 90) });
  }
}
if (gone.size) {
  console.error(`${gone.size} picture addresses have no file:`);
  for (const [src, page] of gone) console.error(`  ${src} on ${page}`);
  process.exit(1);
}
if (bad.length) {
  const by = new Map();
  for (const b of bad) { const k = `${b.cls} (${b.miss})`; by.set(k, [...(by.get(k) ?? []), b]); }
  console.error(`${bad.length} of ${total} figures lack a kind or a credit:`);
  for (const [k, v] of [...by].sort((a, b) => b[1].length - a[1].length)) console.error(`  ${v.length}  ${k}  e.g. ${v[0].file}: ${v[0].cap}`);
  process.exit(1);
}
const mixed = [...kinds].filter(([, k]) => Object.keys(k).length > 1);
if (mixed.length) {
  console.error(`${mixed.length} pictures are called one kind on one page and another elsewhere:`);
  for (const [src, k] of mixed) console.error(`  ${src}: ${Object.entries(k).map(([name, page]) => `${name} on ${page}`).join(', ')}`);
  process.exit(1);
}
console.log(`Figures: ${total} checked, every one has a kind and a credit.`);
