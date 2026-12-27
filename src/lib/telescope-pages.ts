/** The figures of "At the telescope" for galaxy, nebula, cluster and star pages, shared with search's answers. Build time only. */
import { bestFigure, whereFigure, magnitude, needByMagnitude, skySize, moonBeside, equator, type Figure } from './telescope';
import { needWords, type Need } from './sky/tonight';
import PLACES from '../data/deep-sky-places.json';
import WIDE from '../data/deep-sky-sizes.json';
import CONTENTS from '../data/constellation-contents.json';
import STAR_SIZES from '../data/star-sizes.json';

const NEED = Object.fromEntries(Object.values(CONTENTS as Record<string, { id: string; need: Need }[]>).flat().map((x) => [x.id, x.need]));

export function deepFigures(id: string): Figure[] {
  const place = (PLACES as unknown as Record<string, number[]>)[id];
  // Sagittarius A* is in no optical catalogue and no telescope of the reader's shows it
  if (!place || NEED[id] === 'radio') return [];
  const [ra, dec, mag] = place, wide = (WIDE as unknown as Record<string, number[]>)[id];
  // the Pillars have no brightness of their own: the catalogue's is for the whole of Messier 16
  const bright = mag < 98 && id !== 'pillars-of-creation';
  const need = needWords(NEED[id] ?? 'telescope', id);
  return [
    whereFigure(ra, dec, '. OpenNGC, CC BY-SA 4.0'),
    ...(bright ? [{ label: 'Brightness', value: magnitude(mag), unit: 'magnitude', note: need }] : []),
    ...(wide ? [{ label: 'Size in the sky', ...skySize(wide), note: `OpenNGC, CC BY-SA 4.0. ${moonBeside(skySize(wide).unit)}` }] : []),
    bestFigure(ra),
  ];
}

export function starFigures(star: { dir: [number, number, number]; appMag: number; proper?: unknown; hd?: number | null }): Figure[] {
  const [ra, dec] = equator(star.dir);
  const ang = star.proper && star.hd ? (STAR_SIZES as unknown as Record<string, [number, 'm' | 'e', string]>)[String(star.hd)] : undefined;
  const wide = ang ? ang[0] / 1000 : 0;
  return [
    whereFigure(ra, dec, ''),
    { label: 'Brightness', value: magnitude(star.appMag), unit: 'magnitude', note: needWords(needByMagnitude(star.appMag)) },
    ...(ang ? [{ label: 'Size in the sky', value: wide >= 0.001 ? wide.toFixed(4) : wide.toPrecision(2), unit: 'arcseconds', note: `${ang[1] === 'm' ? 'Measured' : 'Estimated'}. Too small to show a disc.` }] : []),
    bestFigure(ra),
  ];
}
