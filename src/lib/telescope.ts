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

/** Right ascension to a tenth of a minute and declination to a minute. Each half is kept whole when the line wraps. */
export function where(ra: number, dec: number): string {
  const m = Math.round(ra * 40) % 14400, d = Math.round(Math.abs(dec) * 60);
  return `${Math.floor(m / 600)}h\u00a0${two(Math.floor(m / 10) % 60)}.${m % 10}m, ${dec < 0 ? '−' : '+'}${Math.floor(d / 60)}°\u00a0${two(d % 60)}′`;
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
// a sheet keeps a value on one line, which a position or a date is too long for on a narrow phone
export const figures = (list: Figure[]): string => sheet(list.map((f, i): Cell => ({ key: SLOTS[i], ...f }))).replaceAll('<b>', '<b style="white-space:normal">');

/** The season a thing fixed among the stars is best looked for, as a figure. */
export const bestFigure = (ra: number): Figure => { const s = season(ra); return { label: 'Highest at midnight', value: s.night.replace(/^./, (c) => c.toUpperCase()), note: `Evenings: ${s.evening}.` }; };
export const whereFigure = (ra: number, dec: number, from: string): Figure => ({ label: 'Position', value: where(ra, dec), note: `For the year 2000${from}.` });
export const magnitude = (m: number): string => m.toFixed(1).replace(/^-(?=0\.0$)/, '').replace('-', '−');

/** What it takes to see a star or a planet, by its magnitude, under a dark sky. The rule is stated on the Sources page. */
export const needByMagnitude = (mag: number): 'eye' | 'binoculars' | 'telescope' => (mag <= 6.5 ? 'eye' : mag <= 9.5 ? 'binoculars' : 'telescope');

const arc = (x: number) => (x >= 10 ? String(Math.round(x)) : x.toFixed(1).replace(/\.0$/, ''));
/** How wide a galaxy, nebula or cluster looks, from OpenNGC's figures in arcminutes (the longer first). */
export function skySize([long, short]: number[]): { value: string; unit: string } {
  const degrees = long >= 120, of = (x: number) => arc(degrees ? x / 60 : x);
  return { value: short && of(short) !== of(long) ? `${of(long)} by ${of(short)}` : of(long), unit: degrees ? 'degrees' : 'arcminutes' };
}
export const moonBeside = (unit: string): string => (unit === 'degrees' ? 'The Moon is about half a degree across.' : 'The Moon is about 30 arcminutes across.');

/** One sourced line for a famous double star. */
export const DOUBLES: Record<string, { words: string; by: string; url: string }> = {
  albireo: { words: 'The famous gold and blue pair: a small telescope splits Albireo into a golden star and a fainter blue one. The two are most likely not bound to each other, only seen in nearly the same direction.', by: 'NASA, Astronomy Picture of the Day, 24 February 2022', url: 'https://science.nasa.gov/image-article/apod-2022-february-24-beautiful-albireo-ab' },
  almach: { words: 'A favourite colour pair: a small telescope shows Almach as a golden star with a blue one beside it.', by: 'EarthSky', url: 'https://earthsky.org/brightest-stars/almach-andromedas-colorful-double-star/' },
  mizar: { words: 'By eye, a fainter star, Alcor, sits close beside Mizar. A small telescope also splits Mizar itself into two.', by: 'BBC Sky at Night Magazine', url: 'https://www.skyatnightmagazine.com/space-science/mizar-alcor-plough-double-star' },
  castor: { words: 'A fairly small telescope shows Castor as two stars. There are six in all, in three close pairs.', by: 'EarthSky', url: 'https://earthsky.org/brightest-stars/best-castor-brightest-second-magnitude-star/' },
};
