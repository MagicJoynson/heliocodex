// We do not use OpenStax: its terms bar that use. This fails if its name or address
// comes back anywhere on the site, in the source or in the built pages.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BARRED = /openstax/i;
const TEXT = /\.(astro|md|mdx|ya?ml|json|ts|js|mjs|css|html|svg|txt|xml|webmanifest)$/;

const files = (dir) => !existsSync(dir) ? [] : readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? files(join(dir, e.name)) : TEXT.test(e.name) ? [join(dir, e.name)] : []);

const found = ['src', 'public', 'dist'].flatMap(files).filter((f) => BARRED.test(readFileSync(f, 'utf8')));

if (found.length) {
  console.error(`A barred source is named in ${found.length} file(s):\n${found.join('\n')}`);
  process.exit(1);
}
console.log('No barred source is named in src, public or dist.');
