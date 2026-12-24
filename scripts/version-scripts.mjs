// The scripts in public/ keep their names from release to release. During a release that loses them: a script that is
// new in this release is missing from a server that has not caught up, and a changed one can sit in a browser for four
// hours beside pages that expect the new one. This gives each a copy in /_astro/ named after its contents, and points
// the pages at it. keep-assets then holds old copies for three days, and css-retry reloads a page that could not get one.
// The plain name stays, for pages from earlier releases. css-retry itself must be there before anything can be retried,
// so it keeps its path (every server has had it since it was added) and takes its version after a "?".
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
mkdirSync(join(dist, '_astro'), { recursive: true });

const address = new Map();
for (const file of readdirSync(join(dist)).filter((f) => f.endsWith('.js'))) {
  const body = readFileSync(join(dist, file));
  const hash = createHash('sha256').update(body).digest('base64url').slice(0, 8);
  if (file === 'css-retry.js') { address.set(file, `/${file}?v=${hash}`); continue; }
  const name = `${file.slice(0, -3)}.${hash}.js`;
  writeFileSync(join(dist, '_astro', name), body);
  address.set(file, `/_astro/${name}`);
}

const used = new Set();
for (const page of readdirSync(dist, { recursive: true }).filter((f) => f.endsWith('.html'))) {
  const path = join(dist, page);
  const html = readFileSync(path, 'utf8');
  const next = html.replace(/(<script\b[^>]*?\ssrc=")\/([a-z0-9-]+\.js)(")/g, (all, before, file, after) => {
    if (!address.has(file)) throw new Error(`version-scripts: ${page} asks for /${file}, which is not in public/`);
    used.add(file);
    return before + address.get(file) + after;
  });
  if (next !== html) writeFileSync(path, next);
}
console.log(`version-scripts: ${used.size} scripts now have versioned addresses (${[...used].join(', ')}).`);
