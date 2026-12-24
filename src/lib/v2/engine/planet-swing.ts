// HD 80606 b: a stretched orbit, and the planet warming as it swings past its star.
// Read at source (Sikora et al. 2024, arXiv 2407.12456): 111.4 days, eccentricity 0.932, 0.89 AU out to 0.031 AU in,
// and the warmth Webb measured over 21 hours round closest approach. Outside those hours it is a simple model.

export const SWING = { period: 111.436765, e: 0.93183, far: 0.889, near: 0.0314, cold: 300, hot: 1500, /** hours to close most of a gap in warmth (the Spitzer figure the paper quotes) */ lag: 4.5 };
const A = (SWING.far + SWING.near) / 2;

/** where it is `days` after closest approach: x towards that point, z a quarter turn on, both in AU */
export function swingPlace(days: number) {
  const M = (((days / SWING.period) % 1) + 1.5) % 1 * 2 * Math.PI - Math.PI;
  let E = M + 0.93 * Math.sin(M) / (1 - Math.sin(M + 0.93) + Math.sin(M) || 1);
  if (!Number.isFinite(E) || Math.abs(E) > Math.PI) E = Math.sign(M) * Math.PI;
  for (let i = 0; i < 40; i++) E -= (E - SWING.e * Math.sin(E) - M) / (1 - SWING.e * Math.cos(E));
  const x = A * (Math.cos(E) - SWING.e), z = A * Math.sqrt(1 - SWING.e ** 2) * Math.sin(E);
  return { x, z, r: Math.hypot(x, z) };
}

/** what its starlight alone would hold it at: warmth falls with the square root of distance, pinned to the two read values */
const settled = (r: number) => SWING.cold + (SWING.hot - SWING.cold) * (r ** -0.5 - SWING.far ** -0.5) / (SWING.near ** -0.5 - SWING.far ** -0.5);

/** what a simple model gives: its starlight's warmth, lagging a few hours behind */
function modelled(days: number) {
  const step = 0.25 / 24, from = days - 5;
  let T = settled(swingPlace(from).r);
  for (let d = from; d < days; d += step) T += (settled(swingPlace(d).r) - T) * (1 - Math.exp(-(Math.min(step, days - d) * 24) / SWING.lag));
  return T;
}

/** the Webb telescope's readings, [hours from closest approach, K], 1 to 2 November 2022 (Sikora et al., figure 7) */
export const MEASURED_WARMTH: [number, number][] = [[-10.6, 892], [-6.6, 1030], [-2.6, 1216], [1.4, 1313], [5.4, 1176], [7.4, 1077]];
const [FIRST, LAST] = [MEASURED_WARMTH[0], MEASURED_WARMTH[MEASURED_WARMTH.length - 1]];
export const swingMeasured = (days: number) => days * 24 >= FIRST[0] && days * 24 <= LAST[0];

/** its warmth, K, `days` after closest approach: measured where Webb watched, and worked out before and after */
export function swingWarmth(days: number) {
  const h = days * 24;
  if (swingMeasured(days)) {
    const i = Math.max(1, MEASURED_WARMTH.findIndex((m) => m[0] >= h)), [a, b] = [MEASURED_WARMTH[i - 1], MEASURED_WARMTH[i]];
    return a[1] + (b[1] - a[1]) * (h - a[0]) / (b[0] - a[0]);
  }
  // the model's shape, stretched to meet the nearest reading
  const [at, T] = h < FIRST[0] ? FIRST : LAST;
  return SWING.cold + (T - SWING.cold) * (modelled(days) - SWING.cold) / (modelled(at / 24) - SWING.cold);
}
