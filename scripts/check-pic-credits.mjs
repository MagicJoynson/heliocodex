// The short line under an opening picture on a phone must say no less about rights than the full caption:
// every licence named there is named here too, and a picture from the European observatories is never
// credited without one (their pictures are CC BY 4.0). Run after the build.
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist', 'learn');
const LICENCE = /CC BY(?:-SA)?(?: \d\.\d)?|CC0|public domain/gi;
const text = (html) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const faults = [];
let checked = 0;
for (const name of readdirSync(root).filter((f) => f.endsWith('.html'))) {
  const page = readFileSync(join(root, name), 'utf8');
  const short = /<div class="pic-short"[^>]*>\s*<p[^>]*>([\s\S]*?)<\/p>/.exec(page)?.[1];
  const full = (/<p class="cap" data-caption[^>]*>([\s\S]*?)<\/p>/.exec(page) ?? /class="op-pic[\s\S]*?<figcaption[^>]*>([\s\S]*?)<\/figcaption>/.exec(page))?.[1];
  if (full === undefined) continue;
  if (short === undefined) { faults.push(`${name}: an opening picture with no short line`); continue; }
  checked++;
  const s = text(short), f = text(full);
  for (const l of new Set((f.match(LICENCE) ?? []).map((x) => x.toLowerCase())))
    if (!s.toLowerCase().includes(l)) faults.push(`${name}: the caption says "${l}" and the short line does not`);
  if (/Credit:/.test(f) && !/Credit:/.test(s)) faults.push(`${name}: the short line has lost the credit`);
  if (/Credit:[^.]*\b(ESO|ESA\/Hubble)\b/.test(s) && !(s.match(LICENCE))) faults.push(`${name}: no licence on "${s}"`);
}
if (checked < 60) faults.push(`only ${checked} opening pictures found: the pages have changed and this check has not`);
if (faults.length) { console.error(faults.join('\n')); process.exit(1); }
console.log(`Picture credits: ${checked} short lines checked, none says less than its caption.`);
