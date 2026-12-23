/**
 * The sums behind the three "Try it" pictures in the lessons (src/components/learn/TryIt.astro).
 * Plain arithmetic: nothing is stored or fetched.
 */
import { GM } from './calc';

const RAD = Math.PI / 180;

/** Hours from sunrise to sunset. `tilt` and `lat` in degrees, `season` is where the Earth is on its way
 *  round in degrees: 0 the March equinox, 90 the June solstice, 270 the December one. The Sun's width and the
 *  bending of its light by the air are allowed for (the usual -0.833°), as in the lesson's chart of London. */
export function daylight(tilt: number, lat: number, season: number): number {
  const dec = Math.asin(Math.sin(tilt * RAD) * Math.sin(season * RAD));
  const c = (Math.sin(-0.833 * RAD) - Math.sin(lat * RAD) * Math.sin(dec)) / (Math.cos(lat * RAD) * Math.cos(dec));
  return c >= 1 ? 0 : c <= -1 ? 24 : (2 * Math.acos(c)) / RAD / 15;
}

/** "16 h 38 min", "no daylight" or "all 24 hours". */
export function hoursText(h: number): string {
  if (h <= 0) return 'no daylight';
  if (h >= 24) return 'all 24 hours';
  const m = Math.round(h * 60);
  return `${Math.floor(m / 60)}\u00a0h\u00a0${String(m % 60).padStart(2, '0')}\u00a0min`;
}

/** The cannon of the orbit lesson: 300 km up, firing level. */
export const EARTH_R = 6371, CANNON_UP = 300;
export const R0 = EARTH_R + CANNON_UP;
export const CIRCLE = Math.sqrt(GM.earth / R0);              // 7.73 km/s
export const ESCAPE = CIRCLE * Math.SQRT2;                   // 10.93 km/s

export interface Shot {
  kind: 'lands' | 'air' | 'low' | 'circle' | 'long' | 'away';
  /** lands: how far round the ground it comes down, km */
  round: number;
  /** air, low: lowest height; long: greatest height, km */
  height: number;
  /** once round, seconds (infinite or meaningless when it does not go round) */
  period: number;
  /** the path from the cannon, km from the Earth's centre: x to the right, y up */
  path: [number, number][];
}

/** Follow a ball fired at `v` km/s. The path is a conic with the Earth's centre at one focus. */
export function fire(v: number): Shot {
  const k = (v * v * R0) / GM.earth;                         // 1 is a circle, 2 is escape
  const p = R0 * k;
  const r = (nu: number) => p / (1 + (k - 1) * Math.cos(nu));
  const path: [number, number][] = [];
  const at = (nu: number) => path.push([r(nu) * Math.sin(nu), r(nu) * Math.cos(nu)]);
  const other = k < 2 ? p / (2 - k) : Infinity;              // the far end of an oval, from the centre
  const period = k < 2 ? 2 * Math.PI * Math.sqrt((R0 / (2 - k)) ** 3 / GM.earth) : Infinity;
  if (k < 1 && other <= EARTH_R) {
    const land = Math.acos(Math.max(-1, Math.min(1, (p / EARTH_R - 1) / (k - 1))));
    for (let i = 0; i <= 120; i++) at((land * i) / 120);
    return { kind: 'lands', round: EARTH_R * land, height: 0, period, path };
  }
  if (k >= 2 - 1e-6) {
    // out as far as eight Earth radii, which is past the edge of the picture
    const end = Math.acos(Math.max(-1, Math.min(1, (p / (8 * EARTH_R) - 1) / (k - 1))));
    for (let i = 0; i <= 240; i++) at((end * i) / 240);
    return { kind: 'away', round: 0, height: 0, period, path };
  }
  for (let i = 0; i <= 360; i++) at((Math.PI * 2 * i) / 360);
  const height = other - EARTH_R;
  const kind = Math.abs(v - CIRCLE) < 0.026 ? 'circle' : k > 1 ? 'long' : height < 100 ? 'air' : 'low';
  return { kind, round: 0, height, period, path };
}

/** Surface temperatures marked on the lesson's diagram of six stars, kelvin. */
export const SIX = [['Proxima', 2833], ['Betelgeuse', 3600], ['Arcturus', 4286], ['The Sun', 5772], ['Sirius', 9940], ['Rigel', 12100]] as const;
export const SUN_K = 5772;

/** The light a star the size of the Sun would give out at this temperature, in Suns (Stefan-Boltzmann). */
export const sameSize = (kelvin: number) => (kelvin / SUN_K) ** 4;

/** The colour index that goes with a temperature: Ballesteros's formula run backwards, so that the
 *  colour drawn is the one the site's star charts draw for the same star. */
export function colourIndex(kelvin: number): number {
  const t = (bv: number) => 4600 * (1 / (0.92 * bv + 1.7) + 1 / (0.92 * bv + 0.62));
  let lo = -0.35, hi = 2;
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (t(mid) > kelvin) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}
