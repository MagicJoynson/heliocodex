/** The figures of "At the telescope" for galaxy, nebula, cluster and star pages, shared with search's answers. Build time only. */
import { bestFigure, whereFigure, magnitude, needByMagnitude, skySize, moonBeside, equator, type Figure } from './telescope';
import { needWords } from './sky/tonight';
import PLACES from '../data/deep-sky-places.json';
import WIDE from '../data/deep-sky-sizes.json';
import { needOf } from '../data/what-it-takes';
import { DEEP_SKY } from '../data/deep-sky';
import { fades } from '../data/star-variables';
import STAR_SIZES from '../data/star-sizes.json';


// Where OpenNGC's outline and the page's own width differ by 1.6 times or more, a width stated by NASA or NOIRLab for that
// object is printed with its credit, and where there is none the size is left out.
const size = (value: string, unit: string, note: string): Figure => ({ label: 'Size in the sky', value, unit, note });
const STATED: Record<string, Figure | null> = {
  'andromeda-galaxy': size('6', 'full Moons wide', 'NASA: about 3 degrees. Where a galaxy ends is a matter of definition.'),
  'orion-nebula': size('Over 30', 'arcminutes', 'The whole cloud is wider than Hubble’s picture of it, which is as wide as the full Moon (NASA).'),
  'messier-76': size('About 3', 'arcminutes', 'The whole nebula (British Astronomical Association).'),
  'messier-22': size('Full Moon', 'sized', 'NASA, Hubble’s Messier catalogue.'),
  'messier-23': size('About 30', 'arcminutes', 'NOIRLab. The full Moon is about the same.'),
  'eagle-nebula': null, 'messier-2': null, 'messier-7': null, 'messier-37': null, 'messier-41': null, 'messier-50': null, 'messier-67': null, 'messier-78': null, 'messier-93': null,
};

/** The one credit line under a galaxy, nebula or cluster's block, naming only what came from OpenNGC. */
export function deepCredit(id: string): string {
  const what = deepFigures(id).flatMap((f) => (f.label === 'Position' ? ['Position'] : f.label === 'Brightness' ? ['brightness'] : f.label === 'Size in the sky' && !(id in STATED) ? ['size in the sky'] : []));
  const last = what.pop()!;
  return `${what.length ? `${what.join(', ')} and ${last}` : last}: OpenNGC, CC BY-SA 4.0.`;
}

export function deepFigures(id: string): Figure[] {
  const place = (PLACES as unknown as Record<string, number[]>)[id];
  // Sagittarius A* is in no optical catalogue and no telescope of the reader's shows it
  const d = DEEP_SKY.find((x) => x.id === id);
  if (!place || !d || needOf(d) === 'radio') return [];
  const [ra, dec, mag] = place, wide = (WIDE as unknown as Record<string, number[]>)[id];
  // the Pillars have no brightness of their own: the catalogue's is for the whole of Messier 16
  const bright = mag < 98 && id !== 'pillars-of-creation';
  const need = needWords(needOf(d), id);
  return [
    whereFigure(ra, dec, ''),
    ...(bright ? [{ label: 'Brightness', value: magnitude(mag), unit: 'magnitude', note: need }] : []),
    ...(id in STATED ? (STATED[id] ? [STATED[id]] : []) : wide ? [{ label: 'Size in the sky', ...skySize(wide), note: moonBeside(skySize(wide).unit) }] : []),
    bestFigure(ra),
  ];
}

export function starFigures(star: { dir: [number, number, number]; appMag: number; proper?: unknown; hd?: number | null; slug?: string; beside?: string }): Figure[] {
  const [ra, dec] = equator(star.dir);
  const ang = star.proper && star.hd ? (STAR_SIZES as unknown as Record<string, [number, 'm' | 'e', string]>)[String(star.hd)] : undefined;
  const wide = ang ? ang[0] / 1000 : 0;
  return [
    whereFigure(ra, dec, ''),
    { label: 'Brightness', value: magnitude(star.appMag), unit: 'magnitude', note: star.beside ? `By eye it cannot be told apart from ${star.beside}.` : star.slug && fades(star.slug) ? 'Its brightness changes. At its faintest the eye cannot see it.' : needWords(needByMagnitude(star.appMag), undefined, star.appMag) },
    ...(ang ? [{ label: 'Size in the sky', value: wide >= 0.001 ? wide.toFixed(4) : wide.toPrecision(2), unit: 'arcseconds', note: `${ang[1] === 'm' ? 'Measured' : 'Estimated'}. Too small to show a disc.` }] : []),
    bestFigure(ra),
  ];
}
