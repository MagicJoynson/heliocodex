// Every link on the built corrections page must go to a page that exists, and a #section to an id on that page.
// Run after a build: npm run check:corrections.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));

const fileFor = (path) => [`dist${path}`, `dist${path}.html`, `dist${path.replace(/\/$/, '')}/index.html`].find((f) => existsSync(f) && statSync(f).isFile());
const page = readFileSync(fileFor('/corrections'), 'utf8');
const links = [...new Set([...page.matchAll(/<a\s[^>]*href="(\/[^"]*)"/g)].map((m) => m[1]))];
const bad = links.filter((link) => {
  const [path, id] = link.split('?')[0].split('#');
  const file = fileFor(decodeURI(path));
  return !file || (id && !readFileSync(file, 'utf8').includes(`id="${id}"`));
});
for (const b of bad) console.error(`Corrections page links to a page that does not exist: ${b}`);
console.log(`Corrections links: ${links.length} checked, ${bad.length} broken.`);
process.exit(bad.length ? 1 : 0);
