/**
 * The two sums behind the lesson calculators, worked from the constants JPL gives for the planets and the Sun.
 * Everything here is plain arithmetic: no storage, nothing fetched. The calculators in
 * src/components/learn/Calculator.astro show these results; the lesson text works the same sums by hand.
 */
export const G = 6.6743e-20; // km³ kg⁻¹ s⁻²
export const C = 299_792.458; // km/s
/** GM, km³/s², NASA/JPL astrodynamic parameters */
export const GM = { earth: 398_600.4418, moon: 4_902.800066, mars: 42_828.375, jupiter: 126_686_534, sun: 132_712_440_018 } as const;
/** What "1 × Earth" means here: the Earth's own surface gravity from the same sum (9.82 m/s², the figure in the lesson's table) */
export const EARTH_G = (GM.earth / (6371.0 * 6371.0)) * 1000;

export interface Gravity { g: number; times: number; escape: number; light: boolean }
/** Surface gravity and escape speed for a body of `earths` Earth masses and radius `km`. */
export function surfaceGravity(earths: number, km: number): Gravity | null {
  if (!(earths > 0) || !(km > 0) || !isFinite(earths) || !isFinite(km)) return null;
  const gm = earths * GM.earth; // km³/s²
  const g = (gm / (km * km)) * 1000; // m/s²
  const escape = Math.sqrt((2 * gm) / km); // km/s
  return { g, times: g / EARTH_G, escape, light: escape >= C };
}

export interface Horizon { radiusKm: number; widthKm: number; densityKgM3: number }
/** The Schwarzschild radius, 2GM/c², for a mass in Suns, and the average density inside it. */
export function horizon(suns: number): Horizon | null {
  if (!(suns > 0) || !isFinite(suns)) return null;
  const gm = suns * GM.sun; // km³/s²
  const radiusKm = (2 * gm) / (C * C);
  const kg = gm / G;
  const m = radiusKm * 1000;
  return { radiusKm, widthKm: 2 * radiusKm, densityKgM3: kg / ((4 / 3) * Math.PI * m ** 3) };
}

/** A figure with a sensible number of digits, no scientific notation until it is needed. */
export function show(n: number, digits = 3): string {
  if (!isFinite(n)) return '—';
  if (n === 0) return '0';
  const a = Math.abs(n);
  if (a < 1e-3) { const [m, e] = n.toExponential(digits - 1).split('e'); return `${m.includes('.') ? m.replace(/\.?0+$/, '') : m} × 10${sup(Number(e))}`; }
  if (a >= 999_500) { const [m, e] = n.toExponential(digits - 1).split('e'); return `${m.includes('.') ? m.replace(/\.?0+$/, '') : m} × 10${sup(Number(e))}`; }
  const d = Math.max(0, digits - 1 - Math.floor(Math.log10(a)));
  const r = a >= 1000 ? Math.round(n / 10 ** (Math.floor(Math.log10(a)) - digits + 1)) * 10 ** (Math.floor(Math.log10(a)) - digits + 1) : n;
  return r.toLocaleString('en-GB', { maximumFractionDigits: d, minimumFractionDigits: 0 });
}
const SUP: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
const sup = (e: number) => String(e).split('').map((c) => SUP[c] ?? c).join('');

/** A length in kilometres, said in the unit that suits it. */
export function lengthText(km: number): string {
  if (km >= 1) return `${show(km)} km`;
  const m = km * 1000;
  if (m >= 1) return `${show(m)} m`;
  return `${show(m * 1000)} mm`;
}

export interface Orbit { r: number; circular: number; escape: number; periodS: number }
/** A circular orbit at `heightKm` above a world with gravity parameter `gm` (km³/s²) and radius `radiusKm`. */
export function orbit(gm: number, radiusKm: number, heightKm: number): Orbit | null {
  if (!(gm > 0) || !(radiusKm > 0) || !(heightKm >= 0) || !isFinite(heightKm)) return null;
  const r = radiusKm + heightKm;
  return { r, circular: Math.sqrt(gm / r), escape: Math.sqrt((2 * gm) / r), periodS: 2 * Math.PI * Math.sqrt((r * r * r) / gm) };
}

export const AU_KM = 149_597_870.7;
export const LY_KM = C * 365.25 * 86_400; // the light-year: light in one Julian year
/** How long light takes to go `km`, in seconds. */
export function lightSeconds(km: number): number | null { return km >= 0 && isFinite(km) ? km / C : null; }

/** A time said in the unit that suits it. */
export function timeText(s: number): string {
  if (s < 1e-6) return `${show(s)} seconds`;
  if (s < 1e-3) return `${show(s * 1e6)} millionths of a second`;
  if (s < 0.9995) return `${show(s * 1000)} thousandths of a second`;
  const unit = (n: number, one: string, many: string) => `${show(n)} ${show(n) === '1' ? one : many}`;
  if (s < 1.5) return unit(s, 'second', 'seconds');
  if (s < 120) return `${show(s)} seconds`;
  if (s < 3597) return `${show(s / 60)} minutes`;
  if (s < 7200) return unit(s / 3600, 'hour', 'hours');
  if (s < 172_800) return `${show(s / 3600)} hours`;
  if (s < 86_400 * 730) return `${show(s / 86_400)} days`;
  return `${show(s / (86_400 * 365.25))} years`;
}
