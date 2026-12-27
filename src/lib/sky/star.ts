import { figcap } from '../figcap';
import { PLEIADES_PC, PLEIADES_LY } from './pleiades';
import { shortSheet, head, type Cell } from '../record';
import { barHtml } from '../object-bar';
import { SUN_WIDTH_KM, SUN_RADIUS_KM } from '../sun';
import SIZES from '../../data/star-sizes.json';
import { DOUBLES, figures, equator } from '../telescope';
import { COMMON_NAMES } from '../../data/common-names';
import { starFigures } from '../telescope-pages';
import DISTANCES from '../../data/star-distances.json';
import TEMPERATURES from '../../data/star-temperatures.json';
import { STAR_STORIES } from '../../data/star-stories';
import { temperature } from './temperature';
import { tint } from './tint';
import { STAR_VARIABLES, rangeSight } from '../../data/star-variables';
import { STAR_PHOTOS } from '../../data/star-photos';
import { STAR_OPENINGS } from '../../data/open-photos';
// angular sizes (milliarcseconds) for named stars, by HD number: 'm' measured, from the JMMC Measured Diameters
// Catalogue (the paper given); 'e' estimated from the star's colours in the JMMC Stellar Diameters Catalogue v2
const SIZE = SIZES as unknown as Record<string, [number, 'm' | 'e', string]>;
/** Plain facts about one star, worked out from the few numbers the catalogue holds. */
export const LY_PER_PC = 3.26156;

export interface Star {
  index: number; proper: string; catalogue: string; hip: number | null; hd: number | null; con: string;
  spect: string | null; distPc: number; appMag: number; absMag: number; bv: number; lumSun: number;
}

/** Right ascension and declination, degrees, from a star's direction (z to the ecliptic pole): what the sky map is asked to turn to. */
export function atOf([x, y, z]: [number, number, number]): string {
  const e = 23.4393 * Math.PI / 180, ey = y * Math.cos(e) - z * Math.sin(e), ez = y * Math.sin(e) + z * Math.cos(e);
  return `${((Math.atan2(ey, x) * 180 / Math.PI + 360) % 360).toFixed(1)},${(Math.asin(ez / Math.hypot(x, ey, ez)) * 180 / Math.PI).toFixed(1)}`;
}
export const slugOf = (name: string) => name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// in a file of its own, so that a page's script can take the colour without the whole of this file's data
export { temperature, tint };

const CLASSES: Record<string, string> = {
  O: 'a blue star, among the hottest there are', B: 'a blue-white star, far hotter than the Sun', A: 'a white star, hotter than the Sun',
  F: 'a yellow-white star, a little hotter than the Sun', G: 'a yellow star, much like the Sun in temperature', K: 'an orange star, cooler than the Sun', M: 'a red star, among the coolest',
};
/** What the letters of a spectral type say, in words. Empty when the type is missing or unusual. */
export function kind(given: string | null): { colour: string; stage: string } {
  const spect = (given ?? '').trim().replace(/^sd/, '');
  if (/^D/.test(spect.trim())) return { colour: 'a white dwarf', stage: 'It is the dead core of a star that was once like the Sun: about the size of the Earth, no longer making energy, and slowly cooling.' };
  const colour = CLASSES[spect.trim()[0]?.toUpperCase() ?? ''] ?? '';
  const m = /(Ia|Ib|III|II|IV|V)(?![IV])/.exec(spect.replace(/^[OBAFGKM][0-9.]*/, '')) ?? /(Ia|Ib|III|II|IV|V)/.exec(spect);
  // a carbon star's luminosity class does not tell its mass, so say only what its type says
  const stage = /^C/.test(spect.trim()) ? 'It is a carbon star: its spectrum is marked by carbon.' : !m ? '' : m[1] === 'Ia' || m[1] === 'Ib' ? 'It is a supergiant: a very heavy star, swollen to an enormous size and near the end of its life.'
    : m[1] === 'II' ? 'It is a bright giant: a star that has left the steady part of its life and swollen up.'
    : m[1] === 'III' ? 'It is a giant: a star that has used up the hydrogen in its core and swollen up.'
    : m[1] === 'IV' ? 'It is a subgiant: a star just beginning to leave the long, steady part of its life.'
    : 'It is in the long, steady part of its life, making helium from hydrogen in its core, as the Sun is.';
  return { colour, stage };
}

/**
 * Surface temperature by spectral type, in kelvin, for the hotter classes: the mean values for stars in
 * the steady part of their lives from Pecaut and Mamajek (2013, ApJS 208, 9), in the table Eric Mamajek
 * keeps up to date. Giants and supergiants of these classes are within about a tenth of the same figures.
 */
const TYPE_KELVIN: Record<string, [number, number][]> = {
  O: [[3, 44900], [4, 42900], [5, 41400], [5.5, 40500], [6, 39500], [6.5, 38300], [7, 37100], [7.5, 36100], [8, 35100], [8.5, 34300], [9, 33300], [9.5, 31900]],
  B: [[0, 31400], [0.5, 29000], [1, 26000], [1.5, 24500], [2, 20600], [2.5, 18500], [3, 17000], [4, 16400], [5, 15700], [6, 14500], [7, 14000], [8, 12300], [9, 10700], [9.5, 10400]],
  A: [[0, 9700], [1, 9300], [2, 8800], [3, 8600], [4, 8250], [5, 8100], [6, 7910], [7, 7760], [8, 7590], [9, 7400]],
  F: [[0, 7220], [1, 7020], [2, 6820], [3, 6750], [4, 6670], [5, 6550], [6, 6350], [7, 6280], [8, 6180], [9, 6050]],
};
/** The temperature a spectral type of class O, B, A or F stands for, or null when it cannot be read. */
export function typeTemperature(spect: string | null): number | null {
  const m = /^([OBAF])(\d(?:\.\d)?)/.exec((spect ?? '').trim().replace(/^sd/, ''));
  if (!m) return null;
  const rows = TYPE_KELVIN[m[1]], n = Number(m[2]);
  return rows.reduce((best, row) => (Math.abs(row[0] - n) < Math.abs(best[0] - n) ? row : best))[1];
}

const ORDER = 'OBAFGKM';
/** The class of star a colour index belongs to, as a place in O B A F G K M. */
const classOfColour = (bv: number) => { const i = [-0.3, -0.02, 0.3, 0.58, 0.81, 1.4].findIndex((lim) => bv < lim); return i < 0 ? 6 : i; };
/**
 * What kind of star this is, in words, from its spectral type and its measured colour together.
 * The catalogue's type is not always the star's own: for a close pair it can be a blend, a guess
 * (marked with a colon) or the companion's. So the colour words come from the measured colour when
 * the type is marked as doubtful or joint, or when the two cannot both be right: the type is more than
 * one class cooler than the colour (dust between us and a star only ever reddens it), or a nearby
 * star's type is more than two classes hotter than its colour (more than dust could do close by).
 */
export function reading(spect: string | null, bv: number | null, distPc: number): { colour: string; stage: string; type: string; fromColour: boolean; trusted: boolean } {
  const given = (spect ?? '').trim(), plain = kind(spect), type = /comp/i.test(given) ? 'Composite: two stars measured as one' : tidySpect(spect);
  const letter = given.replace(/^sd/, '')[0]?.toUpperCase() ?? '', at = ORDER.indexOf(letter);
  if (bv === null || bv === undefined || Number.isNaN(bv) || /^D/.test(given)) return { ...plain, type, fromColour: false, trusted: at >= 0 && !/:|comp|\+/i.test(given) };
  const seen = classOfColour(bv), doubtful = /:|comp|\+/i.test(given), apart = at < 0 ? 0 : at - seen;
  const wrong = apart > 1 || (apart < -2 && distPc < 200);
  if (!doubtful && !wrong && at >= 0) return { ...plain, type, fromColour: false, trusted: true };
  // an uncertain O or B type (marked only by a colon) on a distant star that looks cooler: dust between us and the
  // star only ever reddens it, so a colour that is cooler than the type is what dust would do; keep the type's class
  if (at >= 0 && at <= 1 && seen > at && distPc >= 200 && /:/.test(given) && !/comp|\+/i.test(given)) return { colour: CLASSES[ORDER[at]], stage: '', type, fromColour: false, trusted: true };
  // a blended or guessed type says nothing sure about the star's stage of life either
  const stage = /:|comp/i.test(given) || wrong ? '' : kind(given.split('+')[0]).stage;
  return { colour: CLASSES[ORDER[seen]], stage, type: wrong && !/comp/i.test(given) ? '' : type, fromColour: at >= 0 && at !== seen, trusted: false };
}

/** The class of a star as one letter (O B A F G K M, or D for a white dwarf), from the same reading the star's page uses. Empty when it cannot be told. */
export function classOf(spect: string | null, bv: number | null, distPc: number): string {
  const c = reading(spect, bv, distPc).colour;
  return c === 'a white dwarf' ? 'D' : Object.keys(CLASSES).find((k) => CLASSES[k] === c) ?? '';
}

/** How many Sun-widths across a star is: the angle it fills in our sky (milliarcseconds) times its distance (parsecs). */
export function sunsAcross(angularMas: number, distPc: number): number {
  return (angularMas / 1000 / 206264.806) * distPc * 3.0857e13 / SUN_WIDTH_KM;
}
const AU_KM = 149597870.7;
/** A star's radius in astronomical units. It is N Suns across, so its radius is N Sun radii (not half of that). */
export const starRadiusAu = (suns: number) => suns * SUN_RADIUS_KM / AU_KM;
/** Where a surface at this distance from the Sun's place would reach, in words. */
export function reach(au: number): string {
  return au > 5.2 ? 'beyond Jupiter' : au > 1.52 ? 'beyond Mars' : au > 1 ? 'beyond the Earth' : au > 0.72 ? 'beyond Venus' : au > 0.39 ? 'beyond Mercury' : `${Math.round((au / 0.387) * 100)} per cent of the way to Mercury`;
}

export const nf = (n: number, digits = 0) => n.toLocaleString('en-GB', { maximumFractionDigits: digits, minimumFractionDigits: digits });
/** A figure rounded to two significant digits, so it does not claim more than is known. */
export function round2(n: number): string {
  if (n === 0) return '0';
  const p = Math.pow(10, Math.floor(Math.log10(Math.abs(n))) - 1), r = Math.round(n / p) * p;
  return nf(r, r < 10 ? (r < 1 ? 2 : 1) : 0);
}

/** A distance in light years: two decimals under 10, so the nearest stars agree everywhere, otherwise two significant digits.
 *  The Pleiades' one measured distance is given in full, so that it reads the same here as in the lessons and the 3D view. */
export const fmtLy = (n: number) => (Math.abs(n - PLEIADES_PC * LY_PER_PC) < 0.5 ? String(PLEIADES_LY) : n < 10 ? n.toFixed(2) : round2(n));

/** The first words on stars whose type says nothing of their stage of life but which have something better to say. Every fact is further down the star's own page. */
const FIRST_WORDS: Record<string, string> = {
  'castor-b': 'By eye it cannot be told apart from Castor, a brighter star right beside it. A telescope with a lens or mirror 3 inches (about 75 mm) across should show the two.',
  sirius: 'It is the brightest star in the night sky, partly because it is so close: 8.6 light years away.',
  capella: 'It is the brightest star in Auriga. It looks like one star, but is really four, in two pairs.',
};

/** How far to trust a distance measured by Hipparcos, which grows worse with distance. */
export function distanceNote(pc: number): string {
  if (pc < 60) return '';
  if (pc < 150) return 'At this distance the figure could be out by a tenth or so.';
  return 'Distances this great are hard to measure, and this one could be out by a fifth or more.';
}

/** A spectral type as the catalogue gives it, without the trailing dots, plus signs and colons that only mark its doubts. */
export const tidySpect = (spect: string | null) => (spect ?? '').replace(/[.+:\s]+$/, '').replace(/\s+/g, ' ');

const ORDINALS = ['', '', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
/** "the brightest", "the second brightest", "the 14th brightest". */
export const placing = (rank: number) => (rank === 1 ? 'the brightest' : rank <= 10 ? `the ${ORDINALS[rank]} brightest` : `the ${rank}th brightest`);

/**
 * Stars for which a newer, sourced distance replaces the catalogue's: the one list is src/data/star-distances.json, which the
 * 3D star file build (scripts/data/build-deep.py) reads too. The star list applies it, and scales
 * the star's brightness to match, so every page tells the same story.
 * Betelgeuse: Joyce et al. 2020, ApJ 902, 63: 168 pc, +27 and -15.
 */
export const MODERN = DISTANCES as unknown as Record<string, { proper: string; pc: number; by: string; url: string; note: string }>;

/** Famous far stars whose distance is argued over, with no figure yet good enough to replace the catalogue's. Deneb: Schiller and Przybilla 2008, A&A 479, 849 (802 pc, give or take 66). */
export const DISTANCE_NOTES: Record<string, string> = {
  deneb: 'Deneb is one of the hardest bright stars to place. The satellite figure above is about 1,400 light years, but a 2008 study of its light put it at about 2,600. Nobody yet knows which is nearer the truth.',
};

/** A star with the name it goes by here, where its page is, and where it is in the sky. */
export interface PageStar extends Star {
  /** The best name it has: its own name, else its name by constellation, else a catalogue number. */
  name: string;
  /** The last part of its own address under /stars/, or '' when it shares the catalogue page. */
  slug: string;
  dir: [number, number, number];
  constellation: string;
  /** A Pleiades star is given the cluster's distance; this is what the catalogue gives it alone, in light years. */
  ownLy?: number;
  /** Its place among the stars by brightness in our sky, counting each star system once. */
  rank?: number;
  /** For a star listed only as the second star of a named one: that star's name and page. */
  companionOf?: { name: string; href: string };
  /** A brighter star so close beside it that the eye sees the two as one. */
  beside?: string;
}

/** The best name a star has, and whether that name is only a catalogue number. */
export function nameOf(s: Star, constellation: string): { name: string; numbered: boolean } {
  if (s.proper) return { name: s.proper, numbered: false };
  if (s.catalogue) return { name: s.catalogue, numbered: false };
  if (s.hip) return { name: `HIP ${s.hip}`, numbered: true };
  if (s.hd) return { name: `HD ${s.hd}`, numbered: true };
  return { name: constellation ? `An unnamed star in ${constellation}` : 'An unnamed star', numbered: true };
}
/** Where a star's page is. */
export const starHref = (s: { slug: string; index: number }) => (s.slug ? `/stars/${s.slug}` : `/stars/catalogue?n=${s.index}`);

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const BAYER = /^(Alpha|Beta|Gamma|Delta|Epsilon|Zeta|Eta|Theta|Iota|Kappa|Lambda|Mu|Nu|Xi|Omicron|Pi|Rho|Sigma|Tau|Upsilon|Phi|Chi|Psi|Omega)\b/;

/**
 * A star's surface temperature as its page states it. For hot stars colour is a poor thermometer, and dust on the way
 * reddens it, so where the catalogue's type can be trusted and is O or B, or is hotter than the colour, the type gives
 * the temperature; a colour bluer than the type allows cannot be dust, so there the colour's own figure stands.
 * `byType` is the figure from the type (or null), `kelvin` the one from colour (0 with no colour).
 */
export function surfaceTemperature(star: Star) {
  const hasColour = star.bv !== null && star.bv !== undefined && !Number.isNaN(star.bv);
  const kelvin = hasColour ? Math.round(temperature(star.bv) / 100) * 100 : 0;
  const { trusted, fromColour } = reading(star.spect, star.bv, star.distPc);
  const given = (star.spect ?? '').trim().replace(/^sd/, ''), at = ORDER.indexOf(given[0]?.toUpperCase() ?? '');
  const fromType = trusted && (at <= 1 || !hasColour || classOfColour(star.bv) > at) ? typeTemperature(star.spect) : null;
  const byType = fromType !== null && (!hasColour || kelvin <= fromType) ? fromType : null;
  const typeK = byType ? Number(byType.toPrecision(2)) : 0, reddened = byType !== null && hasColour && kelvin < typeK * 0.8 && classOfColour(star.bv) > at;
  return { hasColour, kelvin, byType, typeK, reddened, fromColour };
}

/**
 * A star's whole page, as the words and marks that go inside its <article>. The pages built ahead
 * of time and the shared page for catalogue stars both use this, so every star is described the same way.
 */
export function starPage(star: PageStar, finder = ''): { html: string; title: string; description: string; rgb: string; byEye: boolean; widthKm: number; widthMeasured: boolean; ly: number; lyText: string; top: { byEye: boolean; kind: string; lead?: string; crumbs: [string, string][]; bar: string } } {
  const ly = star.distPc * LY_PER_PC;
  // the nearest star is given to the hundredth, the figure the lesson and the 3D view use
  const lyText = fmtLy(ly);
  const hasColour = star.bv !== null && star.bv !== undefined && !Number.isNaN(star.bv);
  const { kelvin, byType, typeK, reddened, fromColour } = surfaceTemperature(star), rgb = (hasColour ? tint(star.bv) : [236, 231, 220]).join(',');
  const { colour, stage, type: spect } = reading(star.spect, star.bv, star.distPc), modern = MODERN[star.slug];
  const doubt = star.ownLy !== undefined
    ? `It is one of the Pleiades, so it is given the cluster’s distance, measured by radio telescopes (Melis and others, 2014). The Hipparcos satellite gives this star alone ${fmtLy(star.ownLy)} light years, and it is known to have placed the cluster too near.`
    : modern?.note ?? DISTANCE_NOTES[star.slug] ?? distanceNote(star.distPc);
  const rank = star.rank ?? star.index + 1, byEye = star.appMag <= 6.5, onChart = star.appMag < 4.5, lum = star.lumSun, n = esc(star.name);
  const unnamed = !star.proper && !star.catalogue && !star.hip && !star.hd, called = unnamed ? 'This star' : n, it = unnamed ? 'this star' : n;
  const mate = star.companionOf ? `<a href="${star.companionOf.href}">${esc(star.companionOf.name)}</a>` : '';
  const lumText = lum >= 1.5 ? `${round2(lum)} times as much visible light as the Sun` : lum > 0.67 ? 'about as much visible light as the Sun' : lum >= 0.01 ? `${round2(lum * 100)} per cent of the Sun's visible light` : `one ${round2(1 / lum)}th of the Sun's visible light`;
  const lead = `${colour ? `${called} is ${colour}` : `${called} is a star`}${star.constellation ? `, in the constellation ${esc(star.constellation)}.` : '.'}`;
  const merged = byEye && star.beside ? `By eye it cannot be told apart from ${esc(star.beside)}, a brighter star right beside it.` : '';
  const sight = merged ? merged : !byEye ? (star.appMag <= 9.5 ? 'It is too faint to see by eye. Binoculars will show it from a dark place.' : 'It is too faint to see without a telescope.') : star.appMag <= 1.5 ? 'It is one of the brightest stars in the whole sky, easy to see even from a town.' : star.appMag <= 3.5 ? 'It is easy to see by eye on a clear night.' : star.appMag <= 5 ? 'It can be seen by eye away from bright lights.' : 'It can just be seen by eye from a really dark place.';
  // every page says something about its star first: where the type gives no stage of life, how far it is and whether you can see it
  const changes = STAR_VARIABLES[star.slug], far = `It is about ${lyText} light years away${star.constellation ? `, in ${esc(star.constellation)}` : ''}`;
  const plainly = changes ? `${far}. ${rangeSight(changes).split(' Range from')[0]}` : `${far}. ${sight}`, first = FIRST_WORDS[star.slug];
  const row = (title: string, body: string, small = false) => `<section class="row${small ? ' small' : ''}"><div class="hang"><h2>${title}</h2></div><div class="prose">${body}</div></section>`;
  const story = STAR_STORIES[star.slug];
  const names: [string, string][] = [];
  if (star.proper) names.push(['Its own name', esc(star.proper)]);
  if (star.catalogue) names.push([BAYER.test(star.catalogue) ? 'By constellation (Bayer)' : /^\d/.test(star.catalogue) ? 'By constellation (Flamsteed)' : 'By constellation', esc(star.catalogue)]);
  if (star.hip) names.push(['Hipparcos catalogue', `HIP ${star.hip}`]);
  if (star.hd) names.push(['Henry Draper catalogue', `HD ${star.hd}`]);
  if (spect) names.push(['Spectral type', esc(spect)]);
  const whyNames = unnamed
    ? mate ? `<p>It has no name or number of its own in the data this site uses. It is listed there as a second star of ${mate}, right beside it in the sky and too close to tell apart by eye.</p>` : '<p>It has no name and no catalogue number in the data this site uses. Stars like that are usually the fainter one of a close pair, listed under the brighter star beside it.</p>'
    : !star.proper && !star.catalogue
      ? '<p>Nobody has given this star a name of its own. Like most stars it goes by its number in a catalogue: a long list in which astronomers have measured and numbered the stars one by one.</p>'
      : !star.proper
        ? `<p>It has no name of its own. ${BAYER.test(star.catalogue) ? 'Its name by constellation is a Greek letter and the constellation it is in, a way of naming begun by Johann Bayer in 1603.' : /^\d/.test(star.catalogue) ? 'Its name by constellation is a number and the constellation it is in, from the catalogue of John Flamsteed, the first Astronomer Royal.' : 'It goes by a name made from the constellation it is in.'}</p>`
        : '';
  // a few stars have a published temperature that colour gets wrong (the coolest stars, and Mira, which changes): their own record wins
  const measuredT = (TEMPERATURES as unknown as Record<string, { value: string; unit: string; note: string; by: string; url: string }>)[star.slug];
  const kelvinCell: Cell | null = measuredT
    ? { key: 'temperature', label: 'Temperature', value: measuredT.value, unit: measuredT.unit, note: measuredT.note }
    : byType
    ? { key: 'temperature', label: 'Temperature', value: nf(typeK), unit: 'K, roughly', note: `At the surface, from its spectral type. The Sun’s is 5,772 K.` }
    : hasColour
      ? { key: 'temperature', label: 'Temperature', value: star.bv < -0.05 ? `Over ${nf(Math.floor(kelvin / 1000) * 1000)}` : nf(kelvin), unit: 'K, roughly', note: 'At the surface, from its colour. The Sun’s is 5,772 K.' }
      : null;
  // on the card Celsius comes first, with kelvin after it
  const tempCell: Cell | null = kelvinCell && {
    ...kelvinCell,
    note: kelvinCell.note?.replace('The Sun’s is 5,772 K.', 'The Sun’s is 5,500 °C (5,772 K).'),
    value: `${kelvinCell.value.replace(/[\d,]+/, (k) => nf(Math.round((Number(k.replace(/,/g, '')) - 273.15) / 100) * 100))} °C`,
    unit: kelvinCell.unit!.replace(/^K/, `(${kelvinCell.value.replace(/^[^\d]*/, '')} K)`),
  };
  // its true size: the angle it fills in our sky, measured or estimated, times its distance (Sun = 1,391,400 km across)
  const ang = star.proper && star.hd ? SIZE[String(star.hd)] : undefined;
  const suns = ang ? sunsAcross(ang[0], star.distPc) : 0;
  const sizeWord = (x: number) => x >= 100 ? nf(Math.round(x / 10) * 10) : x >= 10 ? nf(Math.round(x)) : x.toFixed(1);
  const sizeCell: Cell | null = ang ? { key: 'size', label: 'Size', value: sizeWord(suns), unit: (suns >= 0.95 && suns < 1.05 ? 'Sun across' : 'Suns across') + (ang[1] === 'e' ? ', roughly' : ''), note: `${ang[1] === 'm' ? 'From its measured' : 'From its estimated'} size in our sky and its distance.${suns >= 100 ? ` Put in place of the Sun, its surface would reach ${reach(starRadiusAu(suns))}.` : ''}` } : null;
  // beside the Sun, to one scale, when the star's size is known; otherwise the plain glow (drawn on a canvas by starpage.ts)
  const sizeFace = (): string => {
    if (!(suns > 0) || !hasColour) return '';
    // the two stand side by side on one line, the larger on the left, each with its name under it, never inside a disc
    const bigIsStar = suns >= 1, small = bigIsStar ? 1 / suns : suns;
    const names = [n.toUpperCase(), 'THE SUN'], [hwB, hwS] = (bigIsStar ? names : [names[1], names[0]]).map((t) => t.length * 5.9);
    let R = 133, rs = 0, gap = 0, width = 999;
    while (width > 344 && R > 60) { R -= 1; rs = Math.max(R * small, 2.5); gap = Math.max(26, hwB + hwS + 12 - R - rs); width = Math.max(R, hwB) + R + gap + rs + Math.max(rs, hwS); }
    const bx = 200 - width / 2 + Math.max(R, hwB), sx = Math.min(bx + R + gap + rs, 398 - hwS), floor = 170 + R;
    const rStar = bigIsStar ? R : rs, rSun = bigIsStar ? rs : R;
    const at = (isStar: boolean) => (isStar === bigIsStar ? [bx, floor - R] : [sx, floor - rs]);
    const label = (isStar: boolean, text: string) => `<text x="${at(isStar)[0]}" y="${floor + 28}" text-anchor="middle" fill="#a8a296" class="sf-t">${text}</text>`;
    const [px, py] = at(true), [ux, uy] = at(false);
    // below a couple of pixels a true-scale Sun would vanish, so it is drawn at that least size and the caption says so
    const trueR = bigIsStar ? R / suns : R * suns, notTrue = (bigIsStar ? rSun : rStar) > trueR * 1.05;
    const caveat = notTrue ? ` The ${bigIsStar ? 'Sun' : n} is drawn bigger than true here, as a dot: to one scale it would be too small to see.` : '';
    const ratio = suns >= 1.05 ? `about ${sizeWord(suns)} times as wide as the Sun` : suns > 0.95 ? 'about the same width as the Sun' : `about ${Math.round(suns * 100)} per cent as wide as the Sun`;
    // a soft edge, half faded exactly at the true width, and a gentle glow in the same colour
    const draw = (x: number, y: number, r: number, colour: string, id: string) => {
      const out = r + Math.min(30, Math.max(8, r * 0.25));
      const grad = (name: string, stops: [number, number][]) => `<radialGradient id="${name}">${stops.map(([o, a]) => `<stop offset="${o.toFixed(3)}" stop-color="${colour}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
      const edge = r < 6 ? `<circle cx="${x}" cy="${y}" r="${r}" fill="${colour}"/>` : `<circle cx="${x}" cy="${y}" r="${r * 1.035}" fill="url(#${id})"/>`;
      return `<defs>${grad(id, [[0, 1], [0.9, 1], [0.966, 0.55], [1, 0]])}${grad(`${id}-glow`, [[r / out, 0.34], [(r / out + 1) / 2, 0.1], [1, 0]])}</defs><circle class="sf-halo" cx="${x}" cy="${y}" r="${out}" fill="url(#${id}-glow)"/>${edge}`;
    };
    const order = [draw(px, py, rStar, `rgb(${rgb})`, 'sf-star'), draw(ux, uy, rSun, 'rgb(255,236,214)', 'sf-sun')];
    return `<figure class="rec-pic star-face size-face"><svg viewBox="0 0 400 360" role="img" aria-label="${n} drawn beside the Sun${notTrue ? ', with the smaller one drawn bigger than true so that it can be seen' : ' to one scale'}: ${ratio}.">${order.join('')}${label(true, names[0])}${label(false, names[1])}</svg><figcaption>${figcap({ kind: 'model', what: `${n} beside the Sun.${caveat}`, size: `${notTrue ? 'Not quite to scale' : 'Drawn to one scale'}: ${ratio}. ${ang && ang[1] === 'm' ? 'Its width is measured.' : 'Its width is a rough estimate.'}`, credit: 'Drawn by Heliocodex.', colour: 'Colour worked out from its measured colour index.' })}</figcaption></figure>`;
  };
  const photo = STAR_PHOTOS[star.slug];
  const photoFace = photo ? `<figure class="rec-pic star-photo"><img src="${photo.src}" alt="${photo.alt}" width="${photo.width}" height="${photo.height}" style="--w:${photo.width}" /><figcaption><b data-k="${photo.kind}">${photo.what}</b> ${photo.words} Credit: ${photo.credit}.</figcaption></figure>` : '';
  const cells: Cell[] = [
    { key: 'distance', label: 'From the Earth', value: `<span data-ly="${star.distPc < 60 ? ly : ''}">${lyText}</span>`, unit: 'light years', note: `Its light set off <span data-left>about ${lyText} years ago</span>.` },
    ...(sizeCell ? [sizeCell] : []),
    ...(tempCell ? [tempCell] : []),
    { key: 'light', label: 'Light given out', value: lum >= 1.5 ? round2(lum) : lum > 0.67 ? 'About 1' : lum >= 0.095 ? round2(lum) : `1/${round2(1 / lum)}`, unit: lum > 0.67 && lum < 1.5 ? 'Sun' : lum >= 1.5 ? 'Suns' : 'of a Sun', note: `Visible light, compared with the Sun.${!unnamed && rank <= 20 ? ` From the Earth it is ${placing(rank)} star in the night sky.` : ''}` },
    STAR_VARIABLES[star.slug]
      ? { key: 'seen', label: 'Seen from the Earth', value: `${STAR_VARIABLES[star.slug].bright.toFixed(1)} to ${STAR_VARIABLES[star.slug].faint.toFixed(1)}`, unit: 'magnitude', note: rangeSight(STAR_VARIABLES[star.slug]) }
      : { key: 'seen', label: 'Seen from the Earth', value: star.appMag.toFixed(2).replace('-', '−'), unit: 'magnitude', note: sight },
    ...(spect ? [{ key: 'type', label: 'Spectral type', value: esc(spect), note: colour ? `${colour.charAt(0).toUpperCase()}${colour.slice(1)}.` : undefined } as Cell] : []),
  ];
  const crumbs: [string, string][] = [['Tonight’s sky', '/sky'], ['Stars', '/stars'], ...(star.constellation ? [[star.constellation, `/stars/in/${slugOf(star.constellation)}`] as [string, string]] : [])];
  // a famous star opens on a picture across the window (src/components/OpenPhoto.astro), which takes the name, the first words and the bar
  const opens = !!STAR_OPENINGS[star.slug], photoLead = photoFace && !opens;
  const common = COMMON_NAMES[star.slug];
  const top = {
    byEye, crumbs, kind: colour ? `${colour.charAt(0).toUpperCase()}${colour.slice(1)}` : 'A star', lead: `${first ? `${first} ` : ''}${common ? `${common.line} ` : ''}${stage ? `${stage}${merged && ` ${merged}`}` : mate || first || common ? '' : plainly}${mate ? ` It is listed as a companion of ${mate}, right beside it in the sky.` : ''}`.trim() || undefined,
    bar: barHtml({ story: story ? '#story' : null, data: '#data', chart: byEye || star.distPc <= 6.13 ? '/atlas/stars' : null, go: `star:${star.index}`, sky: onChart ? `/sky?star=${star.index}#at=${atOf(star.dir)}` : null, lessonsAt: '#lessons' }, star.name),
  };
  const html = [
    opens ? '' : head({ crumbs, name: star.name, kind: top.kind, lead: top.lead }),
    // the atlas draws every star the eye can see, and every one within 20 light years (6.13 parsecs)
    opens ? '' : top.bar,
    byEye && !opens ? '<p class="rec-now" data-now-top></p>' : '',
    `<section class="rec-top short${opens ? ' on-photo' : ''}" id="data">
      ${(photoLead && photoFace) || sizeFace() || finder || `<figure class="rec-pic star-face"><canvas aria-hidden="true"></canvas><figcaption>${figcap({ kind: 'model', what: hasColour ? 'The star in its own colour, worked out from its measured colour index. It is not a photograph.' : 'This star\'s colour is not in the catalogue, so it is drawn plain white. It is not a photograph.', credit: 'Drawn by Heliocodex.' })}</figcaption></figure>`}
      <div>${shortSheet(cells)}</div>
    </section>`,
    `<section class="row" id="telescope"><div class="hang"><h2>At the telescope</h2></div><div>${DOUBLES[star.slug] ? `<p>${DOUBLES[star.slug].words} <a href="${DOUBLES[star.slug].url}" rel="noopener">${DOUBLES[star.slug].by}</a>.</p>` : ''}${figures(starFigures(star))}<p data-never="${equator(star.dir)[1].toFixed(2)}" style="margin-top:1.2rem" hidden></p></div></section>`,
    '<!--rail-->',
    // where a picture takes the top of the page, the drawing of the star beside the Sun comes here instead
    photoLead && sizeFace() ? row('Beside the Sun', sizeFace()) : '',
    story ? row('Its story', `<span class="at-story" id="story"></span>${story.paras.map((p) => `<p>${esc(p)}</p>`).join('')}${opens ? photoFace : ''}<p class="src">Read more: ${story.sources.map(([l, u]) => `<a href="${u}" rel="noopener">${esc(l)}</a>`).join('; ')}.</p>`) : '',
    row('About these numbers', `<p>${lyText} light years means the light you see from ${it} tonight set off about ${lyText} years ago. Everything we know about it is that much out of date.${doubt ? ` ${doubt}` : ''}</p>
      <p>It gives out ${lumText}. Its brightness in our sky is magnitude ${star.appMag.toFixed(2).replace('-', '−')}: smaller numbers are brighter, and the faintest stars the eye can see are about 6.${merged ? ` That is its own light, measured apart from ${esc(star.beside!)}’s. The eye cannot separate two stars closer than about a sixtieth of a degree, and these two are closer than that (<a href="https://arxiv.org/abs/2101.09170" rel="noopener">Norris and Norris, 2020</a>).${star.slug === 'castor-b' ? ' The size of telescope is from <a href="https://www.skyatnightmagazine.com/advice/castor-pollux-stars-gemini" rel="noopener">BBC Sky at Night Magazine</a>, which suggests a magnification of 100.' : ''}` : ''}</p>
      ${measuredT ? `<p>The temperature is a published measurement, not worked out from colour: see <a href="${measuredT.url}" rel="noopener">${esc(measuredT.by)}</a>.</p>` : byType ? `<p>The temperature is read from its spectral type, ${spect}, with a standard table of how hot stars of each type are. It is a guide and could be out by a tenth or so.${reddened ? ` Its colour alone would suggest only about ${nf(Number(kelvin.toPrecision(2)))} K, because dust between us and the star reddens its light.` : ''}</p>` : hasColour ? `<p>The temperature is worked out from its colour, so it is a guide and not a measurement. ${star.bv < -0.05 ? 'For stars this blue, colour is a poor thermometer, and the true figure can be far higher.' : 'It could be out by a few hundred degrees.'} Hotter stars are bluer and cooler stars are redder, the same way a poker in a fire goes from red to white.</p>` : ''}
      ${hasColour ? `<p class="swatches"><span><i style="background:rgb(${rgb})"></i>${unnamed ? 'This star' : n}${reddened ? ', through the dust' : ''}</span><span><i style="background:rgb(255,236,214)"></i>The Sun</span></p>` : ''}`),
    // Where the map is not at the top of the page it has its own row, with where to look beside it.
    finder && (photoFace || sizeFace()) ? `<section class="row"><div class="hang"><h2>Where it is</h2></div><div class="where">${finder}<div class="where-now">${byEye ? '<h3>In your sky now</h3><p data-now>Working it out…</p>' : `<p>${n} is too faint to see without a telescope or binoculars.</p>`}</div></div></section>` : byEye ? row('In your sky now', '<p data-now>Working it out…</p>') : '',
    row('Its names', `${whyNames}${names.length ? `<dl class="names">${names.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''}${spect ? '' : (star.spect ?? '').trim() ? '<p>The catalogue\'s spectral type for it does not match its measured colour, most likely because it belongs to a companion star, so it is left out here.</p>' : '<p>Its spectral type, the code for what kind of star it is, is not in the catalogue.</p>'}`, true),
    row('Where this comes from', `${common ? `<p>${common.note ?? `The name “${common.name}” is as used by`} <a href="${common.url}" rel="noopener">${common.by}</a>.</p>` : ''}<p>${modern ? 'Brightness in our sky, colour and spectral type' : 'Distance, brightness, colour and spectral type'} are from the <a href="https://codeberg.org/astronexus/hyg" rel="noopener">HYG star database, version 4.4</a>, by David Nash, shared under a <a href="https://creativecommons.org/licenses/by-sa/4.0/" rel="noopener">Creative Commons Attribution-ShareAlike 4.0</a> licence. Our star files were built in November 2026 from HYG version 4.4. ${modern ? `The distance is from <a href="${modern.url}" rel="noopener">${modern.by}</a>, and the light the star gives out is worked out from that distance.` : 'Its distances are those measured by the Hipparcos satellite.'} ${measuredT ? `The temperature is from <a href="${measuredT.url}" rel="noopener">${esc(measuredT.by)}</a>, and the` : byType ? 'The temperature is read from the spectral type with the table of <a href="https://arxiv.org/abs/1307.2657" rel="noopener">Pecaut and Mamajek (2013)</a> as Eric Mamajek updated it (<a href="https://gist.github.com/adrn/1f3c95e352bab056e4593405c93fbdb7" rel="noopener">a mirror of the 2021 version</a>), and the' : hasColour ? 'The temperature is worked out here from the colour with the formula of <a href="https://arxiv.org/abs/1201.1809" rel="noopener">Ballesteros (2012)</a>, and the' : 'The'} words are written for this site.${ang ? ` Its size comes from ${ang[1] === 'm' ? `its angular size as measured in <a href="https://ui.adsabs.harvard.edu/abs/${ang[2]}" rel="noopener">${ang[2].slice(0, 4)}</a>, listed in the <a href="https://vizier.cds.unistra.fr/viz-bin/VizieR?-source=II/345" rel="noopener">JMMC Measured Stellar Diameters Catalogue</a>` : 'its angular size as estimated from its colours in the <a href="https://vizier.cds.unistra.fr/viz-bin/VizieR?-source=II/346" rel="noopener">JMMC Stellar Diameters Catalogue, version 2</a> (Bourgès and others, 2017)'}, combined with the distance above.` : ''}</p>
      <p id="lessons">To read more: <a href="/learn/colour-and-brightness">Colour and brightness</a>, <a href="/learn/how-stars-live-and-die">How stars live and die</a>, <a href="/learn/measuring-distance">Measuring distance</a>.</p>`, true),
  ].join('\n');
  // the page title says what the star is, from its colour and spectral class, and where it sits
  const word = /^It is an? (supergiant|bright giant|giant|subgiant)/.exec(stage)?.[1];
  const short = colour.split(',')[0].replace(/^an? /, '');
  // where the page's colour overrides the catalogued type, the title claims neither (it would contradict the type row or the lead)
  const what = !short || fromColour ? 'star' : (word && / star$/.test(short) ? short.replace(/ star$/, ` ${word}`) : short);
  const where = star.constellation && !star.name.endsWith(star.constellation) ? ` in ${star.constellation}` : '';
  // the site name is added after this, so leave room for it; where it will not fit, say less about where the star is
  const title = `${star.name}: ${what}${where}`.length > 60 ? `${star.name}: ${what}` : `${star.name}: ${what}${where}`;
  return { html, top, title, description: `${lead.replace(/<[^>]+>/g, '').replace(/&#(\d+);/g, (_, c) => String.fromCharCode(Number(c)))} It is ${lyText} light years away.`, rgb, byEye, widthKm: suns * SUN_WIDTH_KM, widthMeasured: ang?.[1] === 'm', ly, lyText };
}
