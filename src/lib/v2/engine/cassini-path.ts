// Where Cassini was in its last months, from JPL's table (nothing here touches the page, so the ride check can read it)
import type { V3 } from './vec';
import cassini from '../../../data/cassini-orbit.json';

/**
 * JPL's path, carried on by us for the last three minutes, when the craft was entering Saturn's air: the same pull of
 * the planet from where the table ends, every ten seconds, until the signal was lost at 10:32 UTC.
 */
export const cassiniPath = (() => {
  const rows = [...(cassini.rows as number[][])], GM = 3.7931e7 * 86400 ** 2, h = 10 / 86400, end = 2458011.5 + 632.5 / 1440;
  let [jd, x, y, z, vx, vy, vz] = rows[rows.length - 1];
  while (jd < end) {
    const g = -GM / Math.hypot(x, y, z) ** 3;
    vx += g * x * h; vy += g * y * h; vz += g * z * h; x += vx * h; y += vy * h; z += vz * h; jd += h;
    rows.push([jd, x, y, z, vx, vy, vz]);
  }
  return rows;
})();
/** where Cassini is from the middle of Saturn: a smooth curve through the two rows of the path either side of the date */
export function cassiniAt(jd: number): V3 {
  const rows = cassiniPath;
  let lo = 0, hi = rows.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (rows[m][0] < jd) lo = m; else hi = m; }
  const a = rows[lo], b = rows[hi], h = b[0] - a[0], s = Math.min(1, Math.max(0, (jd - a[0]) / h)), s2 = s * s, s3 = s2 * s;
  const [x, y, z] = [1, 2, 3].map((n) => ((2 * s3 - 3 * s2 + 1) * a[n] + (s3 - 2 * s2 + s) * h * a[n + 3] + (-2 * s3 + 3 * s2) * b[n] + (s3 - s2) * h * b[n + 3]) * 1000);
  return [x, z, -y]; // ecliptic to the engine's axes
}
