// Every built page with an object bar must load the bar's own styles; without them it is a list of blue links.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = 'dist';
const sheets = new Map();
const styled = (href) => {
  if (!sheets.has(href)) sheets.set(href, /\.obj-bar a[{[:\s,]/.test(readFileSync(join(root, href), 'utf8')));
  return sheets.get(href);
};
let pages = 0;
const bare = [];
for (const file of readdirSync(root, { recursive: true })) {
  if (!file.endsWith('.html')) continue;
  const html = readFileSync(join(root, file), 'utf8');
  if (!html.includes('class="obj-bar"')) continue;
  pages++;
  const linked = [...html.matchAll(/<link rel="stylesheet" href="([^"?]+)/g)].map((m) => m[1]);
  const inline = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].some((m) => /\.obj-bar a[{[:\s,]/.test(m[1]));
  if (!inline && !linked.some(styled)) bare.push(file);
}
if (!pages || bare.length) {
  console.error(pages ? `Object bar with no styles on ${bare.length} pages, such as ${bare.slice(0, 5).join(', ')}` : 'No page has an object bar');
  process.exit(1);
}
console.log(`Object bar styled on all ${pages} pages that have it.`);
