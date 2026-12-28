// Read at build time only: the Sun and every named star the comparison tool can draw (a width on record, and a temperature).
import TEMPS from '../../data/star-temperatures.json';
import SIZES from '../../data/star-sizes.json';
import { pageStars } from './starlist';
import { SUN_WIDTH_KM } from '../sun';
import { LY_PER_PC, tint, reading, surfaceTemperature, tidySpect, starHref } from './star';

import type { Entry } from './compare-draw';
export type { Entry };

const SIZE = SIZES as unknown as Record<string, [number, 'm' | 'e', string]>;

// the Sun first: its own figures, from the NASA fact sheet (effective temperature 5,772 K)
const sun: Entry = { id: 'sun', name: 'The Sun', href: '/sun', r: 1, how: 'sun', k: 5772, kOver: false, kHow: 'NASA’s fact sheet', lum: 1, ly: 0, type: 'G2 V', rgb: tint(0.65).join(','), con: '' };
const list: Entry[] = [], unsized: Entry[] = [];
for (const s of pageStars()) {
  if (s.companionOf || !s.proper || s.slug === 'proxima-centauri') continue;
  const ang = SIZE[String(s.hd)];
  // a named star that neither size catalogue lists can still be chosen: the page says that it has no width for it
  if (!ang) { addStar(s, 0, 'none'); continue; }
  const r = (ang[0] / 1000 / 206264.806) * s.distPc * 3.0857e13 / SUN_WIDTH_KM;
  addStar(s, r, ang[1]);
}
function addStar(s: ReturnType<typeof pageStars>[number], r: number, how: Entry['how'], rUnc?: number) {
  const t = surfaceTemperature(s);
  const measured = (TEMPS as unknown as Record<string, { kelvin: number }>)[s.slug]?.kelvin;
  const k = measured ? measured : t.byType ? t.typeK : t.hasColour ? (s.bv < -0.05 ? Math.floor(t.kelvin / 1000) * 1000 : t.kelvin) : 0;
  if (!k || (r <= 0 && how !== 'none')) return;
  const spect = reading(s.spect, s.bv, s.distPc);
  (how === 'none' ? unsized : list).push({
    id: s.slug, name: s.name, href: starHref(s), r: Number(r.toPrecision(3)), how, rUnc, k, kOver: !measured && !t.byType && t.hasColour && s.bv < -0.05,
    kHow: measured ? 'a published measurement' : t.byType ? 'its spectral type' : 'its colour', lum: Number(s.lumSun.toPrecision(3)), ly: Number((s.distPc * LY_PER_PC).toPrecision(4)),
    type: tidySpect(s.spect) || spect.type, rgb: (t.hasColour ? tint(s.bv) : [236, 231, 220]).join(','), con: s.constellation,
  });
}
// Proxima Centauri has no Henry Draper number, so it is not in the size catalogue: its width is the VLTI measurement of
// Ségransan and others (2003, A&A 397, L5, table 2, Gl 551): 0.145 ± 0.011 Suns, from an angular diameter of 1.044 ± 0.08 mas.
const proxima = pageStars().find((s) => s.slug === 'proxima-centauri');
if (proxima) addStar(proxima, 0.145, 'm', 0.011);
list.sort((a, b) => a.name.localeCompare(b.name, 'en-GB'));
/** The Sun and every named star with a width on record. */
export const compareEntries: Entry[] = [sun, ...list];
/** Those, and the named stars that neither size catalogue lists. */
export const compareAll: Entry[] = [sun, ...[...list, ...unsized].sort((a, b) => a.name.localeCompare(b.name, 'en-GB'))];
/** The ones most people have heard of, in the order they are offered. */
export const WELL_KNOWN = ['sun', 'sirius', 'betelgeuse', 'polaris', 'rigel', 'vega', 'antares', 'aldebaran', 'arcturus', 'proxima-centauri', 'pollux', 'deneb', 'mira', 'canopus', 'altair'];
/** Every two of those has a page of its own, so that a link to it can carry its own words and picture. */
export const comparePairs: [Entry, Entry][] = WELL_KNOWN.flatMap((a, i) => WELL_KNOWN.slice(i + 1).map((b): [Entry, Entry] => [compareEntries.find((e) => e.id === a)!, compareEntries.find((e) => e.id === b)!]));
