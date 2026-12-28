// The Moon's shadow at each eclipse of the Sun in src/data/eclipses.json, as NASA Goddard publishes it (Besselian elements,
// eclipse.gsfc.nasa.gov/SEbeselm). From these the part of the Sun covered can be worked out for any place to about a
// hundredth, which the site's own shorter series for the Moon cannot do. Run by hand when eclipses.json gains years:
//   node scripts/build-eclipse-shadows.mjs
// The pages are free to use with a credit: eclipse.gsfc.nasa.gov/SEpubs/copyright.html
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const { eclipses } = JSON.parse(readFileSync('src/data/eclipses.json', 'utf8')), out = {};
for (const e of eclipses.filter((x) => x.kind.endsWith('Solar'))) {
  const d = new Date(e.at), name = `SE${d.getUTCFullYear()}${MONTH[d.getUTCMonth()]}${String(d.getUTCDate()).padStart(2, '0')}${e.kind[0]}`;
  const text = execFileSync('curl', ['-sf', '-m', '60', `https://eclipse.gsfc.nasa.gov/SEbeselm/SEbeselm2001/${name}beselm.html`], { encoding: 'latin1' }).replace(/<[^>]*>/g, '');
  const rows = [0, 1, 2, 3].map((n) => text.match(new RegExp(`^\\s+${n}((?:\\s+-?\\d+\\.\\d+)+)\\s*$`, 'm'))[1].trim().split(/\s+/).map(Number));
  if (rows.map((r) => r.length).join() !== '6,6,5,2') throw new Error(`${name}: the table has changed`);
  const num = (re) => Number(text.match(re)[1]);
  out[e.at.slice(0, 10)] = {
    t0: num(/t0 =\s*([\d.]+) TDT/), deltaT: num(/Delta;T =\s*([\d.]+) s/), f1: num(/402;1 = ([\d.]+)/), f2: num(/402;2 = ([\d.]+)/),
    ...Object.fromEntries(['x', 'y', 'd', 'l1', 'l2', 'mu'].map((k, i) => [k, rows.map((r) => r[i]).filter((v) => v !== undefined)])),
  };
}
writeFileSync('src/data/eclipse-shadows.json', `${JSON.stringify({ source: 'Eclipse predictions courtesy of Fred Espenak, NASA/Goddard Space Flight Center', url: 'https://eclipse.gsfc.nasa.gov/SEcat5/beselm.html', eclipses: out }, null, 1)}\n`);
console.log(Object.keys(out).join(' '));
