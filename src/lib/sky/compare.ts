// Read at build time only: the Sun and every named star the comparison tool can draw (a width on record, and a temperature).
import TEMPS from '../../data/star-temperatures.json';
import SIZES from '../../data/star-sizes.json';
import { pageStars } from './starlist';
import { SUN_WIDTH_KM } from '../sun';
import { LY_PER_PC, tint, reading, surfaceTemperature, tidySpect, starHref } from './star';

const SIZE = SIZES as unknown as Record<string, [number, 'm' | 'e', string]>;
export interface Entry { id: string; name: string; href: string; r: number; how: 'm' | 'e' | 'sun'; k: number; kOver: boolean; kHow: string; rUnc?: number; lum: number; ly: number; type: string; rgb: string; con: string }

// the Sun first: its own figures, from the NASA fact sheet (effective temperature 5,772 K)
const sun: Entry = { id: 'sun', name: 'The Sun', href: '/sun', r: 1, how: 'sun', k: 5772, kOver: false, kHow: 'NASA fact sheet', lum: 1, ly: 0, type: 'G2 V', rgb: tint(0.65).join(','), con: '' };
const list: Entry[] = [];
for (const s of pageStars()) {
  if (s.companionOf || !s.proper || !s.hd) continue;
  const ang = SIZE[String(s.hd)];
  if (!ang) continue;
  const r = (ang[0] / 1000 / 206264.806) * s.distPc * 3.0857e13 / SUN_WIDTH_KM;
  addStar(s, r, ang[1]);
}
function addStar(s: ReturnType<typeof pageStars>[number], r: number, how: 'm' | 'e', rUnc?: number) {
  if (!(r > 0)) return;
  const t = surfaceTemperature(s);
  const measured = (TEMPS as unknown as Record<string, { kelvin: number }>)[s.slug]?.kelvin;
  const k = measured ? measured : t.byType ? t.typeK : t.hasColour ? (s.bv < -0.05 ? Math.floor(t.kelvin / 1000) * 1000 : t.kelvin) : 0;
  if (!k) return;
  const spect = reading(s.spect, s.bv, s.distPc);
  list.push({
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
export const compareEntries: Entry[] = [sun, ...list];
