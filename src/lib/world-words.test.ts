// Run with: npm run test:worlds
// The words on a world's page and the figures in its own table come from two files. This reads the sizes, distances and times out of the
// words and checks each against the record, so that a page never gives two different answers.
import { WORLD_PAGES } from '../data/world-pages';
import { OUTLINES } from '../data/world-shapes';
import { body } from '../data/bodies/index';
import type { Body } from './v2/atlas/types';

const AU = 149_597_870.7;
// where the words give a second figure on purpose, and say so
const SAID: Record<string, string> = {
  dysnomia: 'a newer size beside the older one in the table',
};
const wrong: string[] = [];
let read = 0;
const num = (t: string) => Number(t.replace(/,/g, ''));
// as good as the table: within a small share of it, or the table's figure rounded the way the words are (13 for 13.3, 170 for 166)
const step = (v: number) => { const t = String(v); return t.includes('.') ? 10 ** -(t.length - t.indexOf('.') - 1) : 10 ** /0*$/.exec(t)![0].length; };
const near = (a: number, b: number, by: number, unit = 0) => Math.abs(a - b) <= Math.max(by * Math.abs(b), Math.min(unit / 2, .05 * Math.abs(b)));

for (const [id, page] of Object.entries(WORLD_PAGES)) {
  const b = body(id) as Body | undefined;
  if (!b?.orbit) continue;
  const o = b.orbit as { aKm: number; e: number; periodDays?: number }, round = b.parent === 'sun';
  const a = o.aKm / AU, days = o.periodDays ?? 365.25 * a ** 1.5, wide = b.meanRadiusKm ? b.meanRadiusKm * 2 : 0;
  const name = b.name.replace(/^Comet /, '');
  const bad = (what: string, got: number, want: number, s: string) => wrong.push(`${id}: the words give ${what} ${got}, the table ${Number(want.toPrecision(4))}: "${s}"`);
  const texts = [page.lead, ...page.chapters.flatMap((c) => c.paras)];
  for (const s of texts.flatMap((t) => t.split(/(?<=[.?!]) (?=[A-Z])/))) {
    // its own width: the sentence is about the world itself, not a crater on it or a moon of it
    const w = /([\d,.]+) (km|m) across/.exec(s);
    const own = s === page.lead || new RegExp(`^(It|${name}|The solid part|The [Mm]oon) is (only |about |possibly |nearly round, about )*[\\d]`).test(s);
    if (w && own && !/km long/.test(s) && wide && !OUTLINES[id] && !SAID[id]) { read++; const km = num(w[1]) / (w[2] === 'm' ? 1000 : 1); if (!near(km, wide, .012, step(num(w[1])) / (w[2] === 'm' ? 1000 : 1))) bad('a width of (km)', km, wide, s); }
    // once round, and how far out
    if (/\b(goes round|go round|circles|orbits?|takes)\b/.test(s) && !/(spin|turns?|shorten|two teams|observations|comets? going)\b/.test(s)) {
      const t = /(?:in|every|taking|takes|about|nearly) (?:about |nearly |once )*([\d,.]+) (hours|days|years)/.exec(s);
      if (t && !/stay in orbit|Hubble|Cassini|Galileo spacecraft|the moon’s orbit/.test(s)) { read++; const one = { hours: 1 / 24, days: 1, years: 365.25 }[t[2]]!; if (!near(num(t[1]), days / one, .003, step(num(t[1])))) bad(`a time of (${t[2]})`, num(t[1]), days / one, s); }
      const far = !round && /\bat (?:about |roughly )?([\d,.]+)( million)? km/.exec(s);
      if (far && !/Voyager|Cassini|spacecraft/.test(s)) { read++; const km = num(far[1]) * (far[2] ? 1e6 : 1); if (!near(km, o.aKm, .001, step(num(far[1])) * (far[2] ? 1e6 : 1))) bad('a distance of (km)', km, o.aKm, s); }
    }
    // distances from the Sun: each must be its nearest, its average or its farthest
    if (round && !/on \d+ [A-Z][a-z]+ \d{4}/.test(s)) for (const m of s.matchAll(/([\d,.]+) (au\b|times (?:the Earth’s distance|as far|further))/g)) {
      read++; const v = num(m[1]);
      if (![a * (1 - o.e), a, a * (1 + o.e)].some((x) => near(v, x, .01, step(v)))) bad('a distance from the Sun of (au)', v, a, s);
    }
  }
}
if (read < 100) wrong.push(`only ${read} figures were found to check: has the wording changed?`);
for (const w of wrong) console.log('FAIL ' + w);
if (wrong.length) process.exit(1);
console.log(`ok   ${read} sizes, times and distances in the words match the tables`);
