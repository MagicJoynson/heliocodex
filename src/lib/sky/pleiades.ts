/**
 * Which catalogue stars the 3D view counts as the Pleiades, and the one distance it gives them all: 136.2 pc, measured by
 * radio telescopes (Melis et al. 2014). The view, the distance box and the panel all go by this.
 */
export const PLEIADES_PC = 136.2;
export const PLEIADES_LY = 444;
export const PLEIADES_REACH = (1.2 * Math.PI) / 180;

// the cluster's middle (RA 56.75°, Dec 24.12°) in the engine's frame, as deep.ts turns sky positions into directions
const EPS = (23.4392911 * Math.PI) / 180, A = (56.75 * Math.PI) / 180, D = (24.12 * Math.PI) / 180;
const X = Math.cos(D) * Math.cos(A), Y = Math.cos(D) * Math.sin(A), Z = Math.sin(D);
export const PLEIADES_DIR: [number, number, number] = [X, -Y * Math.sin(EPS) + Z * Math.cos(EPS), -(Y * Math.cos(EPS) + Z * Math.sin(EPS))];

/** the angle from the cluster's middle of a star at (x, y, z) parsecs from the Sun, or null if it is no member */
export function pleiadesOff(x: number, y: number, z: number): number | null {
  const d = Math.hypot(x, y, z);
  if (d < 95 || d > 150) return null;
  const c = PLEIADES_DIR, off = Math.acos(Math.min(1, (x * c[0] + y * c[1] + z * c[2]) / d));
  return off > PLEIADES_REACH ? null : off;
}
