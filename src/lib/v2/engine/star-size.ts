// What a catalogue star looks like close up, by its place in stars.bin: how big, how hot and how bright. Its size is
// the measured one where we hold one, otherwise worked out from its brightness and colour, which the view says.
import RADII from '../../../data/star-radii.json';
import KELVIN from '../../../data/star-kelvin.json';
import { SUN_RADIUS_KM } from '../../sun';
import { temperature } from '../../sky/temperature';

export type StarLook = {
  radius: number; // metres
  how: 'measured' | 'estimated';
  suns: number; // times as wide as the Sun
  by?: string; // who measured it, where that is one paper
  kelvin: number;
  light: number; // all the light it gives out, in Suns
  mottled: boolean; // cool enough to carry the drawn mottling (and not a white dwarf)
};

/** temperatures measured for particular stars, where the colour sum is well out: see star-temperatures.json */
const MEASURED_K: Record<number, number> = { 105905: 2900, 92458: 3224, 8: 3600, 8374: 3000 };
/** who measured a size that is not in the catalogue behind the others */
const MEASURED_BY: Record<number, string> = { 105905: 'Demory and others, 2009', 92458: 'Boyajian and others, 2012' };
/** for red dwarfs the colour sum runs hot: temperature by absolute magnitude instead (after Pecaut and Mamajek, 2013) */
const DWARF_K: [number, number][] = [[8.5, 3900], [10, 3600], [11.5, 3400], [13, 3200], [15, 2900], [17, 2600]];

/** light the eye does not see, in magnitudes, by surface temperature (Flower 1996, as tabled by Torres 2010) */
const UNSEEN: [number, number][] = [[2500, -4.1], [3000, -2.9], [3500, -1.8], [4000, -1.1], [5000, -0.3], [5772, -0.07], [7500, 0], [10_000, -0.25], [20_000, -2], [30_000, -2.9]];
function along<T extends number[]>(table: T[], at: number): number[] {
  const i = table.findIndex((r) => r[0] >= at);
  if (i === 0) return table[0].slice(1);
  if (i < 0) return table[table.length - 1].slice(1);
  const [a, b] = [table[i - 1], table[i]];
  const k = (at - a[0]) / (b[0] - a[0]);
  return a.slice(1).map((v, j) => v + (b[j + 1] - v) * k);
}

/** the colour of a glowing body at this temperature, as red, green, blue on a screen (M. Charity's table, D65, rounded) */
const GLOW: [number, number, number, number][] = [[2500, 255, 161, 72], [3000, 255, 180, 107], [3500, 255, 196, 137], [4000, 255, 209, 163], [5000, 255, 228, 206], [5800, 255, 241, 234], [6500, 255, 249, 253], [7500, 230, 235, 255], [10_000, 202, 218, 255], [15_000, 181, 205, 255], [25_000, 163, 192, 255]];
export const glowOf = (kelvin: number) => along(GLOW, kelvin).map((v) => v / 255) as [number, number, number];

export function starLook(index: number, absMag: number, bv: number): StarLook {
  const held = (RADII as unknown as Record<string, [number, 'm' | 'e']>)[index];
  const sun = SUN_RADIUS_KM * 1000;
  const typed = (KELVIN as unknown as Record<string, [number, number]>)[index]; // where its colour misleads: [temperature by spectral type, magnitudes lost to dust]
  const kelvin = MEASURED_K[index] ?? typed?.[0] ?? (bv > 1.3 && absMag > 8.5 ? along(DWARF_K, absMag)[0] : temperature(bv));
  const light = 10 ** ((4.74 - (absMag - (typed?.[1] ?? 0) + along(UNSEEN, kelvin)[0])) / 2.5);
  const suns = held ? held[0] : Math.sqrt(light) * (5772 / kelvin) ** 2;
  return { radius: suns * sun, how: held?.[1] === 'm' ? 'measured' : 'estimated', suns, kelvin, light, mottled: kelvin < 6800 && suns > 0.05, by: MEASURED_BY[index] };
}

/** a star given by its figures, for a host that is not in stars.bin */
export function starLookOf(suns: number, kelvin: number): StarLook {
  return { radius: suns * SUN_RADIUS_KM * 1000, how: 'measured', suns, kelvin, light: suns * suns * (kelvin / 5772) ** 4, mottled: kelvin < 6800 && suns > 0.05 };
}

const PARTS: [number, string][] = [[0.9, 'nine tenths'], [0.8, 'four fifths'], [0.75, 'three quarters'], [2 / 3, 'two thirds'], [0.6, 'three fifths'], [0.5, 'half'], [0.4, 'two fifths'], [1 / 3, 'a third'], [0.25, 'a quarter'], [0.2, 'a fifth'], [1 / 6, 'a sixth'], [1 / 7, 'a seventh'], [0.125, 'an eighth'], [1 / 9, 'a ninth'], [0.1, 'a tenth']];

/** a star's width against the Sun's, in words; "about" for a wider one whose size is not well known */
export function widthInWords(suns: number, about: boolean): string {
  if (suns >= 1.05) return `${about ? 'about ' : ''}${Number(suns.toPrecision(2)).toLocaleString('en-GB', { maximumSignificantDigits: 2 })} times as wide as the Sun`;
  if (suns > 0.95) return 'about as wide as the Sun';
  if (suns < 0.095) return `about ${Math.round(1 / suns)} times narrower than the Sun`;
  const [, part] = PARTS.reduce((a, b) => (Math.abs(b[0] - suns) < Math.abs(a[0] - suns) ? b : a));
  return `about ${part} as wide as the Sun`;
}

/**
 * Where things may go round a star on this screen: 'phone' is upright and narrow, 'short' is a phone on its side.
 * `top` is the first clear line under the place line and its note, `foot` the last above the buttons, and `most` the
 * widest a disc or ring may be, as a radius, with room for its words.
 */
export function starRoom(w: number, h: number): { kind: 'phone' | 'short' | 'wide'; top: number; foot: number; most: number } {
  if (h <= 500) return { kind: 'short', top: 56, foot: h - 66, most: Math.max(40, Math.min(h / 2 - 70, w / 2 - 270)) };
  if (h > w) {
    const phone = w <= 600, top = phone ? 60 : 224, foot = h - (phone ? 72 : 206);
    if (phone) return { kind: 'phone', top, foot, most: Math.max(34, Math.min(w / 2 - 52, h / 2 - top - 28, foot - h / 2 - 48)) };
    return { kind: 'wide', top, foot: h - 70, most: Math.min(w / 2 - 52, 0.34 * h, h / 2 - top - 28) };
  }
  return { kind: 'wide', top: w < 1320 || (h < 800 && w < 1500) ? 232 : 140, foot: h - 70, most: Math.max(72, Math.min(h / 2 - 215, 0.34 * h)) };
}
