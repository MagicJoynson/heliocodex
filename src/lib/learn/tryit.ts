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
export const SIX = [['Proxima', 2900], ['Betelgeuse', 3600], ['Arcturus', 4286], ['The Sun', 5772], ['Sirius', 9940], ['Rigel', 12100]] as const;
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

/** The Moon on its way round, for the phases lesson. `angle` is its lead on the Sun in degrees: 0 new, 180 full.
 *  Its orbit is tilted 5.1°; `season` says where the two crossing points are: along the Sun's line (an eclipse
 *  season) or a quarter turn from it (most of the year, or the worst case). 'flat' has no tilt at all.
 *  The Earth's shadow is about 1.4° wide at the Moon's distance and the Moon about 0.52° (the lesson's figures). */
export type MoonCase = 'most' | 'season' | 'flat';
export const MOON_TILT = 5.1, SHADOW_HALF = 0.7, MOON_HALF = 0.26;
export function moon(angle: number, mode: MoonCase) {
  const a = (((angle % 360) + 360) % 360);
  const node = mode === 'season' ? 0 : 90;
  const height = mode === 'flat' ? 0 : MOON_TILT * Math.sin((a - node) * RAD);
  // how far, in degrees on the sky, the Moon is from a point on the Sun's line (the Sun itself, or opposite it)
  const from = (at: number) => Math.acos(Math.min(1, Math.cos(height * RAD) * Math.cos((a - at) * RAD))) / RAD;
  const eclipse: 'sun' | 'moon' | 'moon-part' | null = from(0) < 1 ? 'sun' : from(180) < SHADOW_HALF - MOON_HALF ? 'moon' : from(180) < SHADOW_HALF + MOON_HALF ? 'moon-part' : null;
  const lit = (1 - Math.cos(a * RAD)) / 2;
  const name = a < 3 || a > 357 ? 'new Moon' : a < 87 ? 'waxing crescent' : a <= 93 ? 'first quarter' : a < 177 ? 'waxing gibbous'
    : a <= 183 ? 'full Moon' : a < 267 ? 'waning gibbous' : a <= 273 ? 'last quarter' : 'waning crescent';
  return { angle: a, height, lit, name, day: (a / 360) * 29.53, eclipse };
}

/** Kepler's orbits. `e` is the eccentricity; `m` the share of one round gone by since closest approach (0 to 1).
 *  Returns the place, with the Sun at (0, 0) and half the long width 1, and the speed against that of a circle. */
export function kepler(e: number, m: number) {
  const M = (((m % 1) + 1) % 1) * 2 * Math.PI;
  let E = e > 0.8 ? Math.PI : M;
  for (let i = 0; i < 40; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const x = Math.cos(E) - e, y = Math.sqrt(1 - e * e) * Math.sin(E);
  return { E, x, y, speed: Math.sqrt(2 / Math.hypot(x, y) - 1) };
}
/** How many times faster at the near end than at the far end. */
export const nearFar = (e: number) => (1 + e) / (1 - e);
/** The share of each round spent on the half of the orbit away from the Sun. */
export const farHalf = (e: number) => 0.5 + e / Math.PI;

/** The share of the Sun's light a planet blocks as it crosses, its width given in Earths: the two areas compared,
 *  with the Sun's darker edge left out. 6,371 km and 695,700 km are the Earth's and the Sun's radii. */
export const EARTH_IN_SUN = 6371 / 695700;
export const dip = (earths: number) => (earths * EARTH_IN_SUN) ** 2;

/** How much of the dip is under way, 0 to 1, with a planet of radius r at (x, y) by a star of radius 1: the part of the
 *  planet's disc that lies over the star's. */
export function covered(x: number, y: number, r: number): number {
  const d = Math.hypot(x, y);
  if (d >= 1 + r) return 0;
  if (d <= 1 - r) return 1;
  const a = Math.acos((d * d + r * r - 1) / (2 * d * r)), b = Math.acos((d * d + 1 - r * r) / (2 * d));
  return (r * r * a + b - 0.5 * Math.sqrt((-d + r + 1) * (d + r - 1) * (d - r + 1) * (d + r + 1))) / (Math.PI * r * r);
}

/** The habitable zone of Kopparapu and others (2013, ApJ 765, 131, Table 3): the light, against what the Earth gets,
 *  at the inner edge (moist greenhouse) and the outer edge (maximum greenhouse) for a star of surface temperature
 *  `teff` in kelvin, and the distances, in Earth distances, for a star giving `light` Suns. */
export function zone(teff: number, light: number) {
  const t = teff - 5780;
  const at = (s: number, a: number, b: number, c: number, d: number) => s + a * t + b * t ** 2 + c * t ** 3 + d * t ** 4;
  const hot = at(1.014, 8.1774e-5, 1.7063e-9, -4.3241e-12, -6.6462e-16);
  const cold = at(0.3438, 5.8942e-5, 1.6558e-9, -3.0045e-12, -5.2983e-16);
  return { hot, cold, inner: Math.sqrt(light / hot), outer: Math.sqrt(light / cold) };
}

/** A wavelength, in nanometres, from something moving at `v` kilometres a second: away is positive (the Doppler
 *  effect for light, for a thing moving through space along the line of sight). */
export function doppler(nm: number, v: number): number {
  const b = v / 299792.458;
  return nm * Math.sqrt((1 + b) / (1 - b));
}
/** Hydrogen's four lines in visible light, in nanometres, as measured in air. */
export const HYDROGEN = [410.17, 434.05, 486.13, 656.28];

// ---- a lens whose mass sits at one point. Distances on the sky are counted in the radius of the ring it would make.
/** The galaxy behind: an oval patch of light with a brighter knot, so that its copies can be told apart. */
export const LENS_SOURCE = { a: 0.17, b: 0.1, turn: -0.5, knot: { x: 0.09, y: -0.07, r: 0.045, light: 0.9 } };
/** The light seen towards (x, y) when the galaxy behind is at (beta, 0). The point seen there really lies at
 *  θ − θ/|θ|², and a lens does not change how bright a surface looks, only how much of the sky it covers. */
export function lensed(x: number, y: number, beta: number): number {
  const r2 = x * x + y * y || 1e-9;
  const u = x - x / r2 - beta, v = y - y / r2;
  const { a, b, turn, knot } = LENS_SOURCE, c = Math.cos(turn), s = Math.sin(turn);
  const p = (u * c + v * s) / a, q = (-u * s + v * c) / b;
  return Math.exp(-(p * p + q * q)) + knot.light * Math.exp(-((u - knot.x) ** 2 + (v - knot.y) ** 2) / knot.r ** 2);
}
/** How many times as much light arrives as with no lens: the magnification of a point, (u² + 2) / u√(u² + 4),
 *  averaged over the patch of light (evenly spaced samples of its two Gaussian parts). */
export function lensLight(beta: number): number {
  const { a, b, turn, knot } = LENS_SOURCE, c = Math.cos(turn), s = Math.sin(turn);
  const one = (u: number, v: number) => { const r = Math.max(1e-4, Math.hypot(u, v)); return (r * r + 2) / (r * Math.sqrt(r * r + 4)); };
  // a Gaussian patch is a set of rings of equal light: ring i holds the light between (i, i+1)/N of the whole
  const patch = (cx: number, cy: number, sa: number, sb: number) => {
    let sum = 0; const N = 40, M = 64;
    for (let i = 0; i < N; i++) {
      // rings are crowded towards the middle, where the magnification climbs steeply
      const t0 = (i + 0.5) / N, r = Math.sqrt(-Math.log(1 - t0 * t0)), share = 2 * t0;
      for (let j = 0; j < M; j++) { const t = (2 * Math.PI * (j + 0.5)) / M, p = r * sa * Math.cos(t), q = r * sb * Math.sin(t); sum += share * one(cx + p * c - q * s, cy + p * s + q * c); }
    }
    return sum / (N * M);
  };
  const main = a * b, small = knot.light * knot.r * knot.r;
  return (main * patch(beta, 0, a, b) + small * patch(beta + knot.x, knot.y, knot.r, knot.r)) / (main + small);
}

// ---- tides
export const MOON_KM = 384_400;
/** The Sun's tide-raising pull, against the Moon's today. */
export const SUN_TIDE = 0.46;
/** The Moon's tide-raising pull at `d` times today's distance, against today's: it falls as the cube. */
export const tidePull = (d: number): number => 1 / d ** 3;

// ---- the Solar System and the nearest star shrunk until the Sun is an everyday thing
/** Distances from the Sun, and the Earth's width, in Sun widths. */
export const IN_SUNS = { earth: 149_600_000 / 1_392_000, neptune: 4_495_000_000 / 1_392_000, star: (4.2465 * 9.4607e12) / 1_392_000, earthWidth: 12_756 / 1_392_000 };
/** A distance in metres, to three figures. */
export const farText = (m: number): string => {
  const n = (x: number) => Number(x.toPrecision(3)).toLocaleString('en-GB');
  return m < 1000 ? `${n(m)}\u00a0m` : `${n(m / 1000)}\u00a0km`;
};
/** How many times the distance to Neptune the nearest star is. */
export const NEPTUNES_TO_STAR = Math.round(IN_SUNS.star / IN_SUNS.neptune);
/** Straight-line distances from London, in kilometres, shortest first. */
export const FROM_LONDON: [string, number][] = [['Paris', 344], ['Edinburgh', 534], ['Berlin', 930], ['Rome', 1430], ['Athens', 2390], ['Cairo', 3510], ['Chicago', 6350], ['Tokyo', 9560], ['Sydney', 17000]];
/** Something to compare a distance of `km` with, for any distance the model can give. */
export function likeOnEarth(km: number): string {
  if (km > 20_040) return 'further than any two places on Earth are apart';
  const [city, d] = [...FROM_LONDON].reverse().find(([, d]) => km >= d * 0.92) ?? FROM_LONDON[0];
  return `${km < d * 0.92 ? 'not quite as far as' : km <= d * 1.08 ? 'about as far as' : 'further than'} London to ${city}`;
}

// ---- falling in: how hard the feet are pulled compared with the head, for a person 2 m long pointing at the hole
const G_SI = 6.674_30e-11, C_SI = 299_792_458, SUN_KG = 1.988_4e30, WEIGHT = 9.806_65;
/** The radius of the edge of a black hole of `suns` solar masses, in kilometres. */
export const edgeKm = (suns: number): number => (2 * G_SI * suns * SUN_KG) / C_SI ** 2 / 1000;
/** The difference in pull, in times the person's own weight, at `radii` edge radii from the centre: 2GM·L/r³. */
export const stretchAt = (suns: number, radii = 1): number => (2 * G_SI * suns * SUN_KG * 2) / (edgeKm(suns) * 1000 * radii) ** 3 / WEIGHT;
/** Where the difference reaches `limit`, in edge radii. */
export const breaksAt = (suns: number, limit = 100): number => Math.cbrt(stretchAt(suns) / limit);

// A white dwarf's width from its mass: Nauenberg's relation (1972) for cold carbon and oxygen.
const EARTH_SURFACE = 9.81;
export const EARTH_KM = 12742;
/** Width in km for a mass in Suns, below the limit the formula uses (1.44). */
export const dwarfKm = (suns: number): number => { const r = suns / 1.44; return 2 * 0.01125 * 696000 * Math.sqrt(r ** (-2 / 3) - r ** (2 / 3)); };
/** Gravity at its surface, in Earth gravities. */
export const dwarfG = (suns: number): number => (G_SI * suns * SUN_KG) / (dwarfKm(suns) * 500) ** 2 / EARTH_SURFACE;
/** Picture units per km in the white dwarf drawing. */
export const PER_KM = 0.0061;
/** Tonnes in a 5 ml teaspoon, at the star's average density. */
export const teaspoonTonnes = (suns: number): number => (suns * SUN_KG * 5e-6) / ((4 / 3) * Math.PI * (dwarfKm(suns) * 500) ** 3) / 1000;
// A loose moon of ice at Saturn: the limit and the lap, as in the rings lesson.
export const SATURN_KM = 60268;
export const ROCHE_ICE = 2.22;
/** Hours for one lap of Saturn at a distance in Saturn radii from its centre. */
export const saturnLap = (radii: number): number => (2 * Math.PI * Math.sqrt((radii * SATURN_KM * 1000) ** 3 / 3.7931e16)) / 3600;
/** A trip at a steady share of the speed of light. `nines` is -log10(1 - that share), so 2 is 99% and 6 is 99.9999%. */
export const shipTrip = (nines: number, ly: number): { beta: number; home: number; aboard: number; slow: number } => {
  const beta = 1 - 10 ** -nines, slow = 1 / Math.sqrt(1 - beta * beta), home = ly / beta;
  return { beta, home, aboard: home / slow, slow };
};
/**
 * Exhaust speeds in km/s for a stage that starts on the pad and for one lit high up, and tanks and engines as a share of
 * a full stage. Kerosene: F-1 and Merlin engines, Saturn V first stage and Falcon 9 tanks. Hydrogen: J-2, Saturn V upper stages.
 */
export const FUELS = { k: { pad: 2.9, up: 3.4, dry: 0.05 }, h: { pad: 4.1, up: 4.2, dry: 0.1 } };
export type Burn = 'k' | 'h' | 'm';
export interface Rocket { cargo: number; fuel: number; each: { share: number; dry: number }[]; reached: number }
/**
 * The rocket equation, with the speed shared equally between the stages. `m` is kerosene below and hydrogen above, as in
 * the Saturn V. Shares are of the launch mass; `cargo` is 0 when such a rocket cannot get there even with nothing on top.
 */
export const rocket = (speed: number, burn: Burn, stages: number): Rocket => {
  const parts = Array.from({ length: stages }, (_, i) => {
    const f = FUELS[burn === 'm' ? (i ? 'h' : 'k') : burn], ve = i ? f.up : f.pad;
    return { dry: f.dry, kept: (Math.exp(-speed / (stages * ve)) - f.dry) / (1 - f.dry) };
  });
  // the most it can gain with nothing on top, when that is not enough
  const most = parts.reduce((n, q, i) => n + (i ? FUELS[burn === 'm' ? 'h' : burn].up : FUELS[burn === 'm' ? 'k' : burn].pad) * Math.log(1 / q.dry), 0);
  if (parts.some((q) => q.kept <= 0)) return { reached: Math.min(most, speed - 0.01), cargo: 0, fuel: parts.reduce((n, q) => n + (1 - q.dry) / stages, 0), each: parts.map((q) => ({ share: 1 / stages, dry: q.dry })) };
  let left = 1;
  const each = parts.map((q) => { const share = left * (1 - q.kept); left *= q.kept; return { share, dry: q.dry }; });
  return { reached: speed, cargo: left, fuel: each.reduce((n, q) => n + q.share * (1 - q.dry), 0), each };
};
/**
 * A star's core squeezed, `t` from 0 (3,000 km wide, once in 15 minutes) to 1 (20 km). It keeps its spin, so half as
 * wide turns four times as fast. Both starting figures are ours, within the lesson's "thousands of kilometres" and
 * "minutes or hours": a worked example, not a measurement.
 */
export const coreKm = (t: number): number => 3000 * (20 / 3000) ** t;
export const coreSpin = (km: number): number => (3000 / km) ** 2 / 900;
/** The fastest pulsar known, turns a second (Hessels and others, 2006). */
export const FASTEST_HZ = 716;
/** Years a star lives, by its mass in Suns: straight lines, on ten-times scales, between the lesson's four figures. */
const LIVES = [[0.1, 3e12], [1, 1e10], [10, 3e7], [25, 3e6]];
export const lifeYears = (m: number): number => {
  const i = Math.max(1, LIVES.findIndex(([x]) => m <= x));
  const [[a, ta], [b, tb]] = [LIVES[i - 1], LIVES[i]];
  return ta * (tb / ta) ** (Math.log(m / a) / Math.log(b / a));
};
/** How far off a £1 coin (23.43 mm) must be to look this many seconds of arc wide, km. */
export const coinKm = (arcsec: number): number => 23.43e-6 / ((arcsec / 3600) * RAD);
/**
 * The 2015 merger, two black holes of 36 and 29 Suns: the waves rose from 35 to 250 a second in about 0.2 s. `left` is
 * seconds to go. The rise follows the law for two bodies spiralling in (rate goes as the time left to the power -3/8).
 */
export const CHIRP_SECONDS = 0.2;
export const chirpHz = (left: number): number => (left > 0 ? Math.min(250, 35 * (CHIRP_SECONDS / left) ** 0.375) : 250);
/** How far apart the pair are when the waves come `hz` times a second (they circle half as often), km, by Kepler's law. */
export const chirpApartKm = (hz: number): number => Math.cbrt((1.327e20 * 65) / (Math.PI * hz) ** 2) / 1000;
/**
 * A simple model of the Milky Way's turning, for "Weigh a galaxy": a bulge of 9 and a disc of 55 thousand million
 * Suns for the stars and gas, and a round halo of unseen matter fitted to the lesson's measured speeds (Eilers and
 * others, 2019). `unseen` is 0 for no halo and 1 for the fitted one. Distances in kiloparsecs.
 */
const G_KPC = 4.30091e-6; // kpc (km/s)² per Sun
export const seenSuns = (r: number): number => 0.9e10 * (r / (r + 0.5)) ** 2 + 5.5e10 * (1 - (1 + r / 2.6) * Math.exp(-r / 2.6));
export const unseenSuns = (r: number, unseen = 1): number => (unseen * (178 * r / Math.hypot(r, 4.5)) ** 2 * r) / G_KPC;
export const galaxyKmS = (r: number, unseen: number): number => Math.sqrt((G_KPC * (seenSuns(r) + unseenSuns(r, unseen))) / Math.max(0.05, r));
/** The measured speeds: kiloparsecs from the centre, km a second. */
export const MILKY_WAY = [[5.27, 226.8], [8.19, 228.9], [15.22, 217.1], [20.27, 199.8], [24.82, 198.4]] as const;
/** The finest detail a mirror this wide can separate in green light, seconds of arc (Rayleigh's rule). */
export const finestArcsec = (metres: number): number => (((1.22 * 550e-9) / metres) / RAD) * 3600;
/** The heaviest star still on its long middle life in a cluster this old: `lifeYears` run backwards. */
export const oldestMass = (years: number): number => {
  let lo = 0.1, hi = 25;
  for (let i = 0; i < 40; i++) { const mid = Math.sqrt(lo * hi); if (lifeYears(mid) > years) lo = mid; else hi = mid; }
  return lo;
};

/** The height of a star above the horizon, and its bearing from north through east, in degrees. */
export function starStands(decDeg: number, hourAngleDeg: number, latDeg: number): { alt: number; az: number } {
  const d = decDeg * RAD, h = hourAngleDeg * RAD, l = latDeg * RAD;
  const up = Math.sin(l) * Math.sin(d) + Math.cos(l) * Math.cos(d) * Math.cos(h);
  const az = Math.atan2(-Math.cos(d) * Math.sin(h), Math.cos(l) * Math.sin(d) - Math.sin(l) * Math.cos(d) * Math.cos(h));
  return { alt: Math.asin(Math.max(-1, Math.min(1, up))) / RAD, az: (az / RAD + 360) % 360 };
}
/** Whether a star at this declination never sets, never rises, or does both, seen from this latitude. */
export const starKind = (decDeg: number, latDeg: number): 'always' | 'never' | 'both' => {
  const s = latDeg < 0 ? -1 : 1, d = s * decDeg, l = s * latDeg;
  return d > 90 - l ? 'always' : d < l - 90 ? 'never' : 'both';
};

/**
 * The Sun and the Earth seen turning with the Earth: the Sun at -MU and the Earth at 1 - MU, the distance between them
 * one, and a year 2π. A probe's state is [x, y, vx, vy].
 */
export const MU = 3.003e-6;
export const AU_KM = 149_597_871;
function pull([x, y, vx, vy]: number[]): number[] {
  const a = x + MU, b = x - 1 + MU, r = Math.hypot(a, y) ** 3, s = Math.hypot(b, y) ** 3;
  return [vx, vy, 2 * vy + x - ((1 - MU) * a) / r - (MU * b) / s, -2 * vx + y - ((1 - MU) * y) / r - (MU * y) / s];
}
export function fly(state: number[], time: number, steps: number): number[] {
  const h = time / steps;
  const add = (a: number[], b: number[], k: number) => a.map((v, i) => v + k * b[i]);
  for (let n = 0; n < steps; n++) {
    const k1 = pull(state), k2 = pull(add(state, k1, h / 2)), k3 = pull(add(state, k2, h / 2)), k4 = pull(add(state, k3, h));
    state = state.map((v, i) => v + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
  }
  return state;
}
/** Where L1 or L2 lies along the line from the Sun through the Earth: found by halving. */
export function linePoint(which: 1 | 2): number {
  let lo = which === 1 ? 0.98 : 1 - MU + 0.002, hi = which === 1 ? 1 - MU - 0.002 : 1.02;
  for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (pull([mid, 0, 0, 0])[2] > 0) hi = mid; else lo = mid; }
  return lo;
}

/** The orbits of Io, Europa and Ganymede, in days (JPL), and the angle each starts at, so that they keep Laplace's rule. */
export const MOON_DAYS = [1.769, 3.551, 7.155] as const;
export const MOON_STARTS = [0, 0, 90] as const;

/**
 * The energy of a rock arriving, in millions of tonnes of TNT, for rock of 3,000 kg to the cubic metre at 20 km a
 * second. Real rocks and speeds differ, several times over.
 */
export const impactMt = (metres: number): number => (0.5 * 3000 * (Math.PI / 6) * metres ** 3 * 20_000 ** 2) / 4.184e15;
/** A smooth line through a table whose two columns both run over many powers of ten, carried on past its ends. */
function between(table: readonly (readonly [number, number])[], x: number): number {
  let i = 0;
  while (i < table.length - 2 && x > table[i + 1][0]) i++;
  const [a, b] = [table[i], table[i + 1]];
  return a[1] * (x / a[0]) ** (Math.log(b[1] / a[1]) / Math.log(b[0] / a[0]));
}
/** How often one this size arrives, in years: the lesson's table (NASA), with a smooth line between its rows. */
export const impactEveryYears = (metres: number): number => between([[10, 10], [40, 1000], [50, 1000], [140, 20_000], [1000, 700_000], [10_000, 1e8]], metres);
/** The crater, in km, from the lesson's table: 0 below about 80 metres, where a stony rock bursts in the air. */
export const craterKm = (metres: number): number => (metres < 80 ? 0 : between([[140, 1.5], [1000, 10], [10_000, 100]], metres));
