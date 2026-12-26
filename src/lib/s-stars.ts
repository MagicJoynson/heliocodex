/**
 * Four stars that circle Sagittarius A*, from the best-fit orbits in Table B.1 of GRAVITY Collaboration 2022,
 * Astronomy & Astrophysics 657, L12 (arXiv 2112.07478). Used by StarPaths.astro, which draws them; public/star-paths.js then moves the stars.
 */
export interface Orbit { name: string; a: number; e: number; i: number; node: number; peri: number; at: number }
/** `a` in arcseconds, angles in degrees, `at` the year of closest approach */
export const S_STARS: Orbit[] = [
  { name: 'S2', a: 0.12495, e: 0.88441, i: 134.70, node: 228.19, peri: 66.25, at: 2018.3789 },
  { name: 'S38', a: 0.14254, e: 0.8145, i: 166.65, node: 109.45, peri: 27.17, at: 2022.7044 },
  { name: 'S55', a: 0.10440, e: 0.7267, i: 158.52, node: 314.94, peri: 322.78, at: 2021.6940 },
  { name: 'S29', a: 0.3975, e: 0.9693, i: 144.37, node: 7.00, peri: 205.79, at: 2021.4104 },
];
/** the same table: the mass in Suns and the distance in parsecs */
export const MASS = 4.297e6, FAR = 8277;
const RAD = Math.PI / 180;
/** once round, in years, from Kepler's third law: arcseconds times parsecs is the Earth's distance from the Sun */
export const period = (o: Orbit) => Math.sqrt((o.a * FAR) ** 3 / MASS);
/** the orbit's two axes as they look on the sky, in arcseconds: the long one's east and north, then the short one's */
export function axes(o: Orbit): [number, number, number, number] {
  const [cw, sw, cn, sn, ci] = [Math.cos(o.peri * RAD), Math.sin(o.peri * RAD), Math.cos(o.node * RAD), Math.sin(o.node * RAD), Math.cos(o.i * RAD)];
  const b = o.a * Math.sqrt(1 - o.e * o.e);
  return [o.a * (cw * sn + sw * cn * ci), o.a * (cw * cn - sw * sn * ci), b * (-sw * sn + cw * cn * ci), b * (-sw * cn - cw * sn * ci)];
}
/** where a point of the orbit stands on the sky, in arcseconds east and north of the black hole, by its eccentric anomaly */
export function onSky(o: Orbit, E: number): [east: number, north: number] {
  const [le, ln, se, sn] = axes(o), x = Math.cos(E) - o.e, y = Math.sin(E);
  return [x * le + y * se, x * ln + y * sn];
}
/** Kepler's equation, solved for the eccentric anomaly in a given year */
export function anomaly(o: Orbit, year: number): number {
  const M = (((year - o.at) / period(o)) % 1) * 2 * Math.PI;
  let E = M + o.e * Math.sin(M);
  for (let n = 0; n < 40; n++) { const d = (E - o.e * Math.sin(E) - M) / (1 - o.e * Math.cos(E)); E -= Math.max(-1, Math.min(1, d)); if (Math.abs(d) < 1e-9) break; }
  return E;
}
