/**
 * "At the telescope": where a thing is, how bright, how large it looks and when it is best seen, from figures the site
 * already holds. A figure that is not held is left out. Used at build time by star and deep-sky pages, and in the
 * reader's browser by planet pages, whose figures change from day to day. Nothing is fetched or stored.
 */
import { sheet, type Cell, type CellKey } from './record';
import { sunFromEarth, type Vec } from './sky/place';

const RAD = Math.PI / 180, DAY = 86400000, TILT = 23.4392911 * RAD;
const two = (n: number) => String(n).padStart(2, '0');

/** A direction along the ecliptic of 2000 to right ascension and declination for that year, in degrees. */
export function equator(v: Vec): [number, number] {
  const x = v[0], y = v[1] * Math.cos(TILT) - v[2] * Math.sin(TILT), z = v[1] * Math.sin(TILT) + v[2] * Math.cos(TILT);
  return [(Math.atan2(y, x) / RAD + 360) % 360, Math.atan2(z, Math.hypot(x, y)) / RAD];
}

export function where(ra: number, dec: number): { value: string; unit: string } {
  const m = Math.round(ra * 4) % 1440, d = Math.round(Math.abs(dec) * 60);
  return { value: `${Math.floor(m / 60)}h ${two(m % 60)}m`, unit: `${dec < 0 ? '−' : '+'}${Math.floor(d / 60)}° ${two(d % 60)}′` };
}

/** The part of a month a day falls in, as near as a figure that hardly moves from year to year can be given. */
const part = (d: Date) => `${d.getUTCDate() <= 10 ? 'early' : d.getUTCDate() <= 20 ? 'mid' : 'late'} ${d.toLocaleDateString('en-GB', { month: 'long', timeZone: 'UTC' })}`;

/** When something fixed among the stars is highest at midnight (opposite the Sun), and when about nine in the evening. */
export function season(ra: number): { night: string; evening: string } {
  let best = 0, gap = 999;
  for (let i = 0; i < 366; i++) {
    const at = new Date(Date.UTC(2027, 0, 1) + i * DAY), sun = equator(sunFromEarth((at.getTime() / DAY - 10957.5) / 36525))[0];
    const off = Math.abs(((ra - sun - 180 + 540) % 360) - 180);
    if (off < gap) { gap = off; best = at.getTime(); }
  }
  // three hours earlier in the evening is an eighth of the sky, which the Sun takes about 46 days to cross
  return { night: part(new Date(best)), evening: part(new Date(best + 46 * DAY)) };
}

export interface Figure { label: string; value: string; unit?: string; note?: string }
const SLOTS: CellKey[] = ['distance', 'size', 'temperature', 'mass'];
/** The block's figures, at most four, in the sheet every record already uses. */
export const figures = (list: Figure[]): string => sheet(list.map((f, i): Cell => ({ key: SLOTS[i], ...f })));

/** The pages that carry the block so far. */
export const AT_TELESCOPE = new Set(['albireo', 'hercules-cluster', 'orion-nebula', 'mars']);

/** The season a thing fixed among the stars is best looked for, as a figure. */
export const bestFigure = (ra: number): Figure => { const s = season(ra); return { label: 'Highest at midnight', value: s.night.replace(/^./, (c) => c.toUpperCase()), note: `Evenings: ${s.evening}.` }; };
export const whereFigure = (ra: number, dec: number, from: string): Figure => ({ label: 'Position', ...where(ra, dec), note: `For the year 2000${from}.` });

/** How wide the two nebulae and clusters look, from figures their own pages give. */
export const SKY_SIZE: Record<string, Figure> = {
  'hercules-cluster': { label: 'Size in the sky', value: 'About 20', unit: 'arcminutes', note: 'From ESA/Hubble’s width and the distance. The Moon is about 30.' },
  'orion-nebula': { label: 'Size in the sky', value: 'Full Moon', unit: 'sized', note: 'NASA, of its Hubble picture.' },
};

/** The same figures in words, for search's answer to a name and a figure. A test holds them to what the pages print. */
export const ASKED_FIGURES = {
  albireo: { name: 'Albireo', href: '/stars/albireo', size: '0.0048 arcseconds across, measured. That is too small to show a disc', brightness: 'Magnitude 3.0', position: '19h 31m, +27° 58′' },
  'hercules-cluster': { name: 'Hercules Cluster', href: '/deep-sky/hercules-cluster', size: 'About 20 arcminutes across. The Moon is about 30', brightness: 'Magnitude 5.8', position: '16h 42m, +36° 28′' },
  'orion-nebula': { name: 'Orion Nebula', href: '/deep-sky/orion-nebula', size: 'As wide as the full Moon', brightness: 'Magnitude 4.0', position: '5h 35m, −5° 23′' },
};
export type Figured = keyof typeof ASKED_FIGURES;
export type FigureAsked = 'size' | 'brightness' | 'position';

/** One sourced line for a famous double star. */
export const DOUBLES: Record<string, { words: string; by: string; url: string }> = {
  albireo: { words: 'The famous gold and blue pair: a small telescope splits Albireo into a golden star and a fainter blue one. The two are most likely not bound to each other, only seen in nearly the same direction.', by: 'NASA, Astronomy Picture of the Day, 24 February 2022', url: 'https://science.nasa.gov/image-article/apod-2022-february-24-beautiful-albireo-ab' },
};
