// The build names the two faces by --serif and --mono (astro.config.mjs). A page whose styles use either name must also
// hold it, or its words fall back to the browser's own face.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const sheets = new Map();
const sheet = (href) => sheets.get(href) ?? sheets.set(href, readFileSync(join(root, href.split('?')[0]), 'utf8')).get(href);
const bad = [];
let seen = 0;
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (p.endsWith('.html')) {
      const html = readFileSync(p, 'utf8'); seen++;
      const css = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('')
        + [...html.matchAll(/href="(\/_astro\/[^"]+\.css[^"]*)"/g)].map((m) => sheet(m[1])).join('');
      for (const v of ['--serif', '--mono']) if (css.includes(`var(${v})`) && !new RegExp(`${v}\\s*:`).test(css)) bad.push(`${p.slice(root.length + 1)} uses ${v} and never sets it`);
    }
  }
})(root);
if (bad.length) { console.error(`Type faces: ${bad.length} faults\n  ${bad.slice(0, 20).join('\n  ')}`); process.exit(1); }
console.log(`Type faces: ${seen} pages hold the names their styles use.`);
