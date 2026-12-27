import * as THREE from 'three/webgpu';
import { galaxyLabel } from '../search-names';
import { canHide, onDisc, type Disc } from './hidden';
import { instancedBufferAttribute, instanceIndex, uv, vec4, vec3, float, exp, exp2, log2, dot, sub, uniform, max, min, clamp, sqrt, smoothstep, length, mix, varying, texture, positionGeometry, positionLocal, atan, acos, fract, vec2, int, attribute, normalize } from 'three/tsl';
import { add, cross, len, norm, scale, type V3, dot as vdot } from './vec';

/**
 * Everything beyond the Solar System, drawn in the space layer: the stars at their real distances,
 * a model of the Milky Way, the galaxies of the Local Group, the galaxies of the Sloan Digital Sky
 * Survey, and the oldest light. Positions are in parsecs from the Sun, in the engine's frame.
 *
 * Every object is drawn as a direction from the camera at the space layer's fixed distance (so
 * nothing is ever clipped), with its brightness worked out from its real distance in the shader.
 * Moving the camera a few light years therefore shifts the near stars against the far ones.
 *
 * What is measured and what is a model:
 * - stars: HYG v4.4 (Hipparcos, Yale, Gliese), distances from parallax. Measured.
 * - the Milky Way's shape: a model built from measured averages (see makeSpiral). Not a map.
 * - Local Group galaxies: positions and brightness measured (McConnachie 2012); Andromeda, Triangulum
 *   and the two Magellanic Clouds are drawn as models of their shape at their real place and tilt.
 * - SDSS DR18 galaxies: positions on the sky measured, but only where the survey looked (a large part of the northern sky
 *   and a strip along the equator); distances from redshift (d = cz / 70 km/s/Mpc). The rest of the sky is empty here because it was not mapped.
 * - the oldest light: the WMAP nine-year map, on a sphere 14.1 Gpc (46 billion light years) away.
 */

import { pleiadesOff, PLEIADES_PC, PLEIADES_REACH, PLEIADES_DIR } from '../../sky/pleiades';

export const PC = 3.0856775814913673e16; // metres

// typed handles on per-point data and on values passed from the vertex stage to the pixel stage
type N4 = ReturnType<typeof vec4>;
type N3 = ReturnType<typeof vec3>;
type N1 = ReturnType<typeof float>;
const attr4 = (a: Float32Array) => instancedBufferAttribute(new THREE.InstancedBufferAttribute(a, 4)) as unknown as N4;
const attr3 = (a: Float32Array) => instancedBufferAttribute(new THREE.InstancedBufferAttribute(a, 3)) as unknown as N3;
const attr1 = (a: Float32Array) => instancedBufferAttribute(new THREE.InstancedBufferAttribute(a, 1)) as unknown as N1;
const vary = (n: unknown) => varying(n as never) as unknown as N1;
const u1 = (v: number) => uniform(v) as unknown as N1 & { value: number };
const LY = 9.4607304725808e15;
export const pcFromLy = (ly: number) => (ly * LY) / PC;

// the galactic frame in the engine's frame (from astropy, J2000/ICRS)
export const GAL_X: V3 = [-0.0548757, -0.0964767, 0.9938214]; // towards the centre, l = 0, b = 0
export const GAL_Y: V3 = [0.4941094, 0.8622859, 0.1109908]; // l = 90, the way the Sun is going
export const GAL_Z: V3 = [-0.8676661, 0.4971472, 0.0003515]; // north galactic pole
/** the Sun's distance from the Galactic Centre, pc (GRAVITY Collaboration 2019) */
export const R0 = 8178;
export const GAL_CENTRE: V3 = scale(GAL_X, R0);
const galToEngine = (l: number, b: number): V3 => {
  const L = (l * Math.PI) / 180, B = (b * Math.PI) / 180;
  return norm(add(add(scale(GAL_X, Math.cos(B) * Math.cos(L)), scale(GAL_Y, Math.cos(B) * Math.sin(L))), scale(GAL_Z, Math.sin(B))));
};
/** the supergalactic north pole (l 47.37°, b 6.32°): looking down it, the nearby cosmic web lies flat */
export const SUPERGAL_POLE = galToEngine(47.37, 6.32);

const EPS = (23.4392911 * Math.PI) / 180;
/** equatorial (RA, Dec in degrees) to a unit vector in the engine's frame */
export function radecToEngine(ra: number, dec: number): V3 {
  const a = (ra * Math.PI) / 180, d = (dec * Math.PI) / 180;
  const x = Math.cos(d) * Math.cos(a), y = Math.cos(d) * Math.sin(a), z = Math.sin(d);
  return [x, -y * Math.sin(EPS) + z * Math.cos(EPS), -(y * Math.cos(EPS) + z * Math.sin(EPS))];
}

/**
 * Galaxy clusters to name in the cosmic web. Positions from NED; distances from redshift, as the SDSS galaxies.
 * `seen`: the survey caught enough of its galaxies for the cluster itself to show. The rest are measured places with few or
 * none of their own galaxies here, so their names are quieter.
 */
const CLUSTERS: { name: string; ra: number; dec: number; cz: number; seen?: boolean }[] = [
  { name: 'Virgo Cluster', ra: 187.7, dec: 12.39, cz: 1100 },
  { name: 'Fornax Cluster', ra: 54.62, dec: -35.45, cz: 1379 },
  { name: 'Centaurus Cluster', ra: 192.2, dec: -41.31, cz: 3418 },
  { name: 'Hydra Cluster', ra: 159.17, dec: -27.53, cz: 3777 },
  { name: 'Norma Cluster, in the Great Attractor', ra: 243.59, dec: -60.91, cz: 4871 },
  { name: 'Perseus Cluster', ra: 49.95, dec: 41.51, cz: 5366 },
  { name: 'Coma Cluster', ra: 194.95, dec: 27.98, cz: 6925, seen: true },
  { name: 'Shapley Supercluster', ra: 201.98, dec: -31.5, cz: 14500 },
];

/** the radius of the sphere the oldest light comes from, pc (46 billion light years, comoving) */
export const CMB_PC = pcFromLy(46e9);

// ---- a small seeded random source, so the models look the same on every visit
function rng(seed: number) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const gauss = () => Math.sqrt(-2 * Math.log(next() || 1e-12)) * Math.cos(2 * Math.PI * next());
  return { next, gauss };
}

interface Cloud { pos: number[]; col: number[] } // pos: x, y, z, size (pc); col: r, g, b, luminosity (or opacity for dust)

interface SpiralOpts {
  seed: number;
  n: number; // particles of light, in all
  scaleLen: number; // exponential disc scale length, pc
  rMax: number;
  height: number; // disc scale height, pc
  arms: { theta0: number; r0: number; rMax: number; weight: number; span?: [number, number] }[];
  pitchDeg: number;
  bar?: { angleDeg: number; half: number; width: number; thick: number };
  bulge: number; // bulge radius (gaussian), pc
  bulgeShare: number;
  armWidth: number;
  /** our own galaxy, seen closest: fine dust lanes, many glowing gas clouds, and a middle held back so it keeps its shape */
  fine?: boolean;
}

/**
 * A disc galaxy as a cloud of soft points: an old, warm disc thickened where the arms run; young
 * blue clusters and pink glowing gas strung along the arms; a bar and bulge at the centre; dust on
 * the arms' inner edges. Built in its own frame (the disc in x-y), centred on the galaxy's middle.
 */
function makeSpiral(o: SpiralOpts): { light: Cloud; dust: Cloud } {
  if (o.fine) return makeOurs(o);
  const R = rng(o.seed);
  const k = Math.tan((o.pitchDeg * Math.PI) / 180);
  const sinP = Math.sin((o.pitchDeg * Math.PI) / 180);
  const light: Cloud = { pos: [], col: [] }, dust: Cloud = { pos: [], col: [] };
  const push = (c: Cloud, x: number, y: number, z: number, s: number, r: number, g: number, b: number, l: number) => { c.pos.push(x, y, z, s); c.col.push(r, g, b, l); };
  const armAt = (a: SpiralOpts['arms'][number], r: number) => a.theta0 + Math.log(r / a.r0) / k;
  const wrap = (x: number) => x - 2 * Math.PI * Math.round(x / (2 * Math.PI));
  const armDensity = (r: number, th: number) => {
    let best = 0;
    for (const a of o.arms) {
      if (r < a.r0 * 0.9 || r > a.rMax) continue;
      const along = armAt(a, r);
      if (a.span && Math.abs(wrap(th - (a.span[0] + a.span[1]) / 2)) > (a.span[1] - a.span[0]) / 2) continue;
      const dperp = r * Math.abs(wrap(th - along)) * sinP;
      best = Math.max(best, a.weight * Math.exp(-(dperp * dperp) / (2 * o.armWidth * o.armWidth)));
    }
    return best;
  };
  const laplace = (h: number) => (R.next() < 0.5 ? -1 : 1) * -h * Math.log(R.next() || 1e-12);

  const nDisc = Math.round(o.n * (0.5 - o.bulgeShare / 2));
  const nArm = Math.round(o.n * 0.32);
  const nBulge = Math.round(o.n * o.bulgeShare);
  const nGas = Math.round(o.n * 0.03);
  const nDust = Math.round(o.n * 0.08);

  // the old disc, denser along the arms
  for (let made = 0, tries = 0; made < nDisc && tries < nDisc * 20; tries++) {
    const r = -o.scaleLen * Math.log((R.next() || 1e-9) * (R.next() || 1e-9));
    if (r > o.rMax || r < o.bulge * 0.6) continue;
    const th = R.next() * 2 * Math.PI;
    if (R.next() > 0.4 + 0.6 * armDensity(r, th)) continue;
    const z = laplace(o.height * (1 + 0.6 * (r / o.rMax) ** 2));
    const warm = 0.9 + 0.1 * R.next();
    push(light, r * Math.cos(th), r * Math.sin(th), z, o.scaleLen * 0.2, 1.0 * warm, 0.84 * warm, 0.66 * warm, 0.42);
    made++;
  }
  // young clusters along the arms, in clumps, with glowing gas at the heart of some
  const perClump = 24;
  const armTotal = o.arms.reduce((s, a) => s + a.weight, 0);
  for (let made = 0; made < nArm;) {
    let pick = R.next() * armTotal, a = o.arms[0];
    for (const x of o.arms) { if ((pick -= x.weight) <= 0) { a = x; break; } }
    // more clumps where the disc is brighter; a spur is spread evenly along its span
    let r: number, th: number;
    if (a.span) { th = a.span[0] + R.next() * (a.span[1] - a.span[0]); r = a.r0 * Math.exp(k * (th - a.theta0)); }
    else { r = a.r0 + (-o.scaleLen * 1.2 * Math.log(R.next() || 1e-9)) % (a.rMax - a.r0); th = armAt(a, r); }
    const rr = r;
    const off = R.gauss() * o.armWidth * 0.7;
    const cx = (rr + off) * Math.cos(th), cy = (rr + off) * Math.sin(th), cz = R.gauss() * o.height * 0.25;
    const blue = 0.85 + 0.15 * R.next();
    for (let i = 0; i < perClump && made < nArm; i++, made++) {
      push(light, cx + R.gauss() * o.armWidth * 0.3, cy + R.gauss() * o.armWidth * 0.3, cz + R.gauss() * o.height * 0.15, o.scaleLen * 0.055, 0.62 * blue, 0.74 * blue, 1.0, 1.25);
    }
    if (R.next() < 0.35 && light.pos.length / 4 < o.n) for (let i = 0; i < 4; i++) push(light, cx + R.gauss() * o.armWidth * 0.12, cy + R.gauss() * o.armWidth * 0.12, cz, o.scaleLen * 0.03, 1.0, 0.42, 0.52, 1.6);
    // dust lies just inside the arm
    if (dust.pos.length / 4 < nDust) for (let i = 0; i < 6; i++) {
      const rin = rr + off - o.armWidth * 0.55 + R.gauss() * o.armWidth * 0.25;
      const thd = th + R.gauss() * 0.02;
      push(dust, rin * Math.cos(thd), rin * Math.sin(thd), R.gauss() * o.height * 0.12, o.scaleLen * 0.1, 0.06, 0.045, 0.035, 0.28);
    }
  }
  // gas spread thinly along the arms too
  for (let made = 0; made < nGas; made++) {
    const a = o.arms[Math.floor(R.next() * o.arms.length)];
    const r = a.r0 + R.next() * (a.rMax - a.r0);
    const th = armAt(a, r) + (R.gauss() * o.armWidth) / r;
    push(light, r * Math.cos(th), r * Math.sin(th), R.gauss() * o.height * 0.1, o.scaleLen * 0.035, 1.0, 0.45, 0.55, 1.4);
  }
  // the bar and the bulge: old, warm, bright
  for (let made = 0; made < nBulge; made++) {
    let x: number, y: number, z: number;
    if (o.bar && R.next() < 0.6) {
      const ang = (o.bar.angleDeg * Math.PI) / 180;
      const u = R.gauss() * o.bar.half * 0.5, v = R.gauss() * o.bar.width, w = R.gauss() * o.bar.thick;
      x = u * Math.cos(ang) - v * Math.sin(ang); y = u * Math.sin(ang) + v * Math.cos(ang); z = w;
    } else {
      const s = o.bulge * Math.abs(R.gauss()) ** 0.7;
      const ct = 2 * R.next() - 1, ph = R.next() * 2 * Math.PI, st = Math.sqrt(1 - ct * ct);
      x = s * st * Math.cos(ph); y = s * st * Math.sin(ph); z = s * ct * 0.75;
    }
    const t = 0.92 + 0.08 * R.next();
    push(light, x, y, z, o.bulge * 0.45, 1.0 * t, 0.8 * t, 0.55 * t, 0.55);
  }
  return { light, dust };
}

/**
 * Our own galaxy, which is seen closest: a smooth faint disc that thins away, arms that are wide and ragged with a sharp
 * inner edge, spurs and gaps, dark lanes along those edges and along the middle, a rounded bulge, and glowing clouds in
 * knots. Its overall shape follows the measured averages; every detail of it is a drawing, not a map.
 */
function makeOurs(o: SpiralOpts): { light: Cloud; dust: Cloud } {
  const R = rng(o.seed);
  const light: Cloud = { pos: [], col: [] }, dust: Cloud = { pos: [], col: [] };
  const push = (c: Cloud, x: number, y: number, z: number, s: number, r: number, g: number, b: number, l: number) => { c.pos.push(x, y, z, s); c.col.push(r, g, b, l); };
  const at = (c: Cloud, r: number, th: number, z: number, s: number, rgb: readonly [number, number, number], l: number) => push(c, r * Math.cos(th), r * Math.sin(th), z, s, rgb[0], rgb[1], rgb[2], l);
  const k = Math.tan((o.pitchDeg * Math.PI) / 180);
  type Arm = SpiralOpts['arms'][number];
  const armAt = (a: Arm, r: number) => a.theta0 + Math.log(r / a.r0) / k;
  const arms = o.arms, total = arms.reduce((s, a) => s + a.weight, 0);
  const pickArm = () => { let p = R.next() * total; for (const a of arms) if ((p -= a.weight) <= 0) return a; return arms[0]; };
  // a place along an arm, thicker where the disc is brighter; the short Local arm is spread evenly over its span
  const along = (a: Arm) => {
    if (a.span) { const th = a.span[0] + R.next() * (a.span[1] - a.span[0]); return a.r0 * Math.exp(k * (th - a.theta0)); }
    return a.r0 + (-o.scaleLen * 1.5 * Math.log(R.next() || 1e-9)) % (a.rMax - a.r0);
  };
  const wide = (r: number) => o.armWidth * (0.85 + 1.5 * Math.min(1, r / o.rMax));
  const fade = (r: number) => { const t = Math.min(1, Math.max(0, (r - 9500) / (o.rMax - 8000))); return 1 - t * t * (3 - 2 * t); };
  // the arm's own wander and its gaps, the same for stars and dust so that they keep together
  const wander = (i: number, r: number) => 210 * Math.sin(r / 830 + i * 2.1) + 120 * Math.sin(r / 330 + i * 5.3);
  const gap = (i: number, r: number) => Math.min(1, Math.max(0.12, 0.75 + 0.55 * Math.sin(r / 610 + i * 3.7) + 0.35 * Math.sin(r / 250 + i)));
  const warm = [1.0, 0.82, 0.62] as const, grey = [0.78, 0.82, 0.92] as const, blue = [0.62, 0.75, 1.0] as const;
  const DARK = [0.0045, 0.0028, 0.002] as const; // the thin layer seen edge on
  const BROWN = [0.03, 0.016, 0.008] as const; // the lanes seen face on: brown, not black

  // the smooth old disc: many small faint points, thinning away to nothing with no edge to see
  for (let made = 0; made < o.n * 0.4;) {
    const r = -o.scaleLen * 1.1 * Math.log((R.next() || 1e-9) * (R.next() || 1e-9));
    if (r > o.rMax * 1.05 || r < 600 || R.next() > fade(r)) continue;
    const t = Math.min(1, r / 11000);
    const z = (R.next() < 0.5 ? -1 : 1) * -130 * Math.log(R.next() || 1e-12);
    at(light, r, R.next() * 2 * Math.PI, z, 330 - 170 * t, [warm[0] + (grey[0] - warm[0]) * t, warm[1] + (grey[1] - warm[1]) * t, warm[2] + (grey[2] - warm[2]) * t], 0.55 * (0.55 + 0.45 * fade(r)) * (r < 4600 ? 0.3 : 1));
    made++;
  }
  // the arms: bright and sharp on the inner side, ragged outward
  for (let made = 0; made < o.n * 0.3;) {
    const a = pickArm(), i = arms.indexOf(a), r = along(a);
    if (R.next() > gap(i, r) * fade(r)) continue;
    const W = wide(r), g = R.gauss(), off = g < 0 ? g * W * 0.3 : g * W;
    const rr = r + off + wander(i, r);
    const inner = Math.exp(-((off / (W * 0.55)) ** 2));
    at(light, rr, armAt(a, r), R.gauss() * o.height * 0.22, 90 + 90 * R.next(), R.next() < 0.3 + 0.5 * inner ? blue : grey, (0.45 + 1.0 * inner) * fade(r) ** 0.5);
    made++;
  }
  // clumps of young stars, strewn across each arm and not along a line
  for (let made = 0; made < o.n * 0.09;) {
    const a = pickArm(), i = arms.indexOf(a), r = along(a);
    if (R.next() > gap(i, r) * fade(r)) continue;
    const rr = r + Math.abs(R.gauss()) * wide(r) * 0.8 - wide(r) * 0.2 + wander(i, r), th = armAt(a, r) + R.gauss() * 0.02;
    const spread = 60 + 170 * R.next() ** 2, n = 4 + Math.floor(R.next() * 22);
    for (let j = 0; j < n; j++, made++) push(light, rr * Math.cos(th) + R.gauss() * spread, rr * Math.sin(th) + R.gauss() * spread, R.gauss() * 60, 60 + 50 * R.next(), 0.66, 0.78, 1.0, 1.5);
  }
  // spurs: short branches that leave the outer side of an arm at a steeper angle
  const ks = Math.tan((o.pitchDeg * 3 * Math.PI) / 180);
  for (let made = 0; made < o.n * 0.07;) {
    const a = pickArm(), i = arms.indexOf(a), r0 = along(a);
    if (r0 > o.rMax * 0.85) continue;
    const th0 = armAt(a, r0), long = 900 + 2000 * R.next();
    for (let d = 0; d < long; d += 26, made++) {
      const th = th0 + d / r0, t = d / long;
      at(light, r0 * Math.exp(ks * (th - th0)) + wide(r0) * 0.3 + wander(i, r0) + R.gauss() * (90 + 190 * t), th, R.gauss() * 60, 100 + 80 * R.next(), grey, 0.9 * (1 - t) * fade(r0));
    }
  }
  // the bulge, which is the thick middle of the bar and so a little longer along it than across, and the long thin bar
  if (o.bar) {
    const ang = (o.bar.angleDeg * Math.PI) / 180, c = Math.cos(ang), sn = Math.sin(ang);
    for (let made = 0; made < o.n * 0.17; made++) {
      const t = 0.92 + 0.08 * R.next(), col = [1.0 * t, 0.71 * t, 0.4 * t] as const;
      const inBar = R.next() < 0.66;
      // the bar runs out evenly to its ends, a little soft there
      const u = inBar ? (R.next() * 2 - 1) * o.bar.half * 0.9 + R.gauss() * 300 : R.gauss() * 1100;
      const v = inBar ? R.gauss() * o.bar.width * 0.6 : R.gauss() * 720;
      const w = inBar ? R.gauss() * o.bar.thick * 0.7 : R.gauss() * 780;
      push(light, u * c - v * sn, u * sn + v * c, w, inBar ? 300 : 340, col[0], col[1], col[2], inBar ? 0.27 : 0.1);
    }
  }
  // dust: broken, wandering threads along the inner edge of every arm, with feathers running out across it
  for (let made = 0; made < o.n * 0.11;) {
    const a = pickArm(), i = arms.indexOf(a), r0 = along(a);
    if (r0 > o.rMax * 0.82) continue;
    const feather = R.next() < 0.22, th0 = armAt(a, r0), W = wide(r0);
    const long = feather ? 500 + 800 * R.next() : 900 + 2200 * R.next();
    const off = feather ? -W * 0.35 : -W * (0.2 + 0.5 * R.next() ** 2), wobble = R.next() * 6.3, thick = 0.7 + 0.8 * R.next();
    for (let d = 0; d < long; d += 38, made++) {
      const th = th0 + d / r0, r = r0 * Math.exp((feather ? ks : k) * (th - th0));
      at(dust, r + off + wander(i, r) + 70 * Math.sin(d / 290 + wobble) + R.gauss() * 45, th, R.gauss() * 40, (75 + 80 * R.next()) * thick * (0.35 + 0.65 * Math.sin((Math.PI * (d + 20)) / (long + 40))) * (1 + 0.35 * Math.sin(d / 170 + wobble * 2)), BROWN, 0.7 * Math.sin((Math.PI * (d + 20)) / (long + 40)));
    }
  }
  // and a thin uneven layer of it all along the middle of the disc: seen edge on, the dark lane
  for (let made = 0; made < o.n * 0.045;) {
    const r = 1800 + R.next() ** 0.8 * 10500, th = R.next() * 2 * Math.PI;
    const clump = Math.sin(th * 9 + r / 700) + Math.sin(th * 23 - r / 430);
    if (clump < 0) continue;
    at(dust, r, th, R.gauss() * 45, 100 + 170 * R.next(), DARK, 0.14 + 0.16 * R.next());
    made++;
  }
  // a lane along the leading side of each half of the bar: curved a little, uneven, and fading out at both ends
  if (o.bar) {
    const ang = (o.bar.angleDeg * Math.PI) / 180;
    for (let i = 0; i < (o.n * 800) / 110_000; i++) {
      const side = i % 2 ? 1 : -1, t = R.next(), env = Math.sin(Math.PI * (0.04 + 0.92 * t)), u = side * (350 + t * (o.bar.half - 500));
      const v = -side * (o.bar.width * (0.2 + 0.55 * t * t) + 60 * Math.sin(u / 430)) + R.gauss() * (35 + 90 * Math.abs(Math.sin(u / 610 + side)));
      push(dust, u * Math.cos(ang) - v * Math.sin(ang), u * Math.sin(ang) + v * Math.cos(ang), R.gauss() * 40, (60 + 110 * R.next()) * (0.45 + 0.55 * env), 0.16, 0.095, 0.05, 0.16 * env);
    }
  }
  // glowing clouds: few enough to be places, each a knot of pink gas with the young stars that light it
  for (let i = 0; i < (o.n * 190) / 110_000; i++) {
    const a = pickArm(), j = arms.indexOf(a), r = along(a);
    if (r > o.rMax * 0.85) continue;
    const rr = r + R.gauss() * wide(r) * 0.3 + wander(j, r), th = armAt(a, r), x = rr * Math.cos(th), y = rr * Math.sin(th);
    const size = 190 + 260 * R.next() ** 3;
    for (let n = 1 + Math.floor(R.next() * 5); n > 0; n--) {
      const cx = x + R.gauss() * 190, cy = y + R.gauss() * 190, z = R.gauss() * 40;
      push(light, cx, cy, z, size * (0.7 + 0.5 * R.next()), 1.0, 0.18, 0.42, 5.5);
      push(light, cx, cy, z, size * 0.35, 1.0, 0.55, 0.68, 15);
      for (let m = 0; m < 3; m++) push(light, cx + R.gauss() * size, cy + R.gauss() * size, z, 60, 0.6, 0.75, 1.0, 3);
    }
  }
  return { light, dust };
}

/** An irregular galaxy (the Magellanic Clouds): a lumpy cloud with an off-centre bar. */
function makeIrregular(seed: number, n: number, radius: number, bar: number): Cloud {
  const R = rng(seed);
  const c: Cloud = { pos: [], col: [] };
  const lumps = Array.from({ length: 14 }, () => [R.gauss() * radius * 0.5, R.gauss() * radius * 0.5, R.gauss() * radius * 0.15, 0.3 + R.next()]);
  for (let i = 0; i < n; i++) {
    const r = R.next();
    let x, y, z, col: [number, number, number, number];
    if (r < 0.3) { // the bar
      x = R.gauss() * bar + radius * 0.15; y = R.gauss() * bar * 0.3; z = R.gauss() * bar * 0.2;
      col = [1.0, 0.85, 0.68, 1.3];
    } else if (r < 0.65) { // star-forming lumps
      const L = lumps[Math.floor(R.next() * lumps.length)];
      x = L[0] + R.gauss() * radius * 0.12; y = L[1] + R.gauss() * radius * 0.12; z = L[2] + R.gauss() * radius * 0.05;
      col = R.next() < 0.1 ? [1.0, 0.45, 0.55, 1.5] : [0.66, 0.76, 1.0, 1.1];
    } else {
      x = R.gauss() * radius * 0.6; y = R.gauss() * radius * 0.6; z = R.gauss() * radius * 0.2;
      col = [0.95, 0.85, 0.75, 0.8];
    }
    c.pos.push(x, y, z, radius * 0.1); c.col.push(...col);
  }
  return c;
}

/** place a cloud built in its own frame: the disc's x and y axes and its middle, in the engine frame (pc) */
function place(c: Cloud, ex: V3, ey: V3, centre: V3, scaleBy = 1) {
  const ez = norm(cross(ex, ey));
  const out = new Float32Array(c.pos.length);
  for (let i = 0; i < c.pos.length; i += 4) {
    const x = c.pos[i] * scaleBy, y = c.pos[i + 1] * scaleBy, z = c.pos[i + 2] * scaleBy;
    out[i] = centre[0] + ex[0] * x + ey[0] * y + ez[0] * z;
    out[i + 1] = centre[1] + ex[1] * x + ey[1] * y + ez[1] * z;
    out[i + 2] = centre[2] + ex[2] * x + ey[2] * y + ez[2] * z;
    out[i + 3] = c.pos[i + 3] * scaleBy;
  }
  return out;
}

/** an equatorial vector to the engine's frame */
function eqVec(x: number, y: number, z: number): V3 {
  return [x, -y * Math.sin(EPS) + z * Math.cos(EPS), -(y * Math.cos(EPS) + z * Math.sin(EPS))];
}

/** a disc's axes from where it is on the sky, its position angle (east of north) and its tilt (0 = face on) */
function discAxes(ra: number, dec: number, paDeg: number, inclDeg: number): [V3, V3] {
  const a = (ra * Math.PI) / 180, d = (dec * Math.PI) / 180;
  const s = radecToEngine(ra, dec);
  const north = eqVec(-Math.sin(d) * Math.cos(a), -Math.sin(d) * Math.sin(a), Math.cos(d));
  const east = eqVec(-Math.sin(a), Math.cos(a), 0);
  const pa = (paDeg * Math.PI) / 180, inc = (inclDeg * Math.PI) / 180;
  const major = norm(add(scale(north, Math.cos(pa)), scale(east, Math.sin(pa))));
  const minor = norm(add(scale(north, -Math.sin(pa)), scale(east, Math.cos(pa))));
  // the minor axis, foreshortened on the sky, tips away from us by the tilt
  return [major, norm(add(scale(minor, Math.cos(inc)), scale(s, Math.sin(inc))))];
}

export interface DeepView {
  /** the galaxy flown to, by name: it keeps its ring and name however close you are */
  here?: string;
  /** no constellation figures or their names: a pull straight out is not a look at the night sky */
  pulling?: boolean;
  /** 0 to 1: on a trip the figures and the marks of planet hosts stand aside, so that only real things go by */
  hush?: number;
  /** strips of the screen something else has written on (the pull back's ring names): no name is put across one */
  keep?: { left: number; right: number; top: number; bottom: number }[];
  /** the camera, metres from the Sun */
  cam: V3;
  quaternion: THREE.Quaternion;
  fovDeg: number;
  heightPx: number;
  widthPx: number;
  /** star field brightness, as the sky's (dims in daylight) */
  starGain: number;
  /** stars and worlds drawn as discs: the way to each and half the angle it fills, so that no name is written across a
   * face. A world also says which it is and how far off, so that its own name and anything in front of it still show */
  discs?: { dir: V3; ang: number; id?: string; d?: number }[];
  /** beside another star: the model of the comet cloud round home is left out, so the Sun reads as the ordinary star it is from there */
  quiet?: boolean;
  /** leave the Kuiper belt's model out: beside a spacecraft it crowds the Sun */
  bare?: boolean;
  /** catalogue stars the page names itself */
  skip?: number[];
  /** 0 to 1: how far the model of our galaxy has stood aside */
  noBand?: number;
  /** other names to show, such as the planets: direction from the camera (any length) and how strongly */
  extra?: { /** a moon is named only where it is: no arrow at the edge for one out of view */ moon?: boolean; /** too small to see: a faint ring round its place */ mark?: boolean; /** the world you are at: named before anything else */ here?: boolean; text: string; dir: V3; alpha: number; hot?: boolean; /** where a click on the name goes */ go?: string; /** how far the name keeps from the middle of what it names, pixels */ pad?: number; /** set the name this far from its point, joined by a line */ off?: [number, number]; /** centre the name below its point */ under?: boolean; /** other points the name may be joined to, where the first has no room */ or?: { dir: V3; off: [number, number] }[] }[];
  /** whether something lies between the eye and whatever is this way, far off */
  behind?: (dir: V3) => boolean;
  /** the names of a planet system's own things stand on dark plates, where what lies behind them is bright */
  plate?: boolean;
  /** on a trip: where to (as `go` above). Only that name and ones well clear are shown, and it keeps the side it was given */
  trip?: string;
  /** the direction of the place the trip is for */
  tripAt?: V3;
  /** whether the star at this place (parsecs from the Sun) has known planets: its name is then gold */
  planets?: (p: V3) => boolean;
}

export function createDeep(o: { scene: THREE.Scene; far: number; particles: number; labelsAfter: HTMLElement; pxRatio: number; onPick?: (id: string, name: string) => void }) {
  const FAR = o.far;
  const camPc = uniform(new THREE.Vector3());
  const pxPerRad = u1(800);
  const starGain = u1(1);
  const pxr = u1(1 / Math.min(devicePixelRatio, 2));
  const root = new THREE.Group();
  o.scene.add(root);

  // ---- a soft round point
  const fall = (() => {
    const d = sub(uv(), 0.5);
    const r2 = dot(d, d).mul(4);
    return exp(r2.mul(-5)).add(exp(r2.mul(-1.2)).mul(0.25)).mul(max(float(0), float(1).sub(r2)));
  })();
  const softFall = (() => {
    const d = sub(uv(), 0.5);
    const r2 = dot(d, d).mul(4);
    return exp(r2.mul(-3.2)).mul(max(float(0), float(1).sub(r2)));
  })();

  // each set of points is drawn only while its fade is above nothing, which saves a slow device a lot
  const gated: { s: THREE.Sprite; g: { value: number } }[] = [];
  function points(n: number, mat: THREE.PointsNodeMaterial, order: number, gate?: { value: number }) {
    const s = new THREE.Sprite(mat as unknown as THREE.SpriteMaterial);
    if (gate) { gated.push({ s, g: gate }); s.visible = gate.value > 0.002; }
    s.count = n;
    s.frustumCulled = false;
    s.renderOrder = order;
    root.add(s);
    return s;
  }

  const starsGain = u1(1);
  const hidden = u1(-1); // the star drawn close up as a disc, so its point of light is left out

  // ---- stars, brightness from their real distance to the camera
  function starMaterial(posAttr: Float32Array, colAttr: Float32Array, gain: N1, /** the catalogue number of its first star, or -1 for points that are not in it */ from = -1) {
    const mat = new THREE.PointsNodeMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: false });
    const P = attr4(posAttr);
    const C = attr3(colAttr);
    const rel = P.xyz.sub(camPc);
    const d = max(length(rel), float(2e-5));
    mat.positionNode = rel.div(d).mul(FAR);
    // apparent magnitude from absolute: m = M + 5 log10(d / 10 pc)
    const seen = P.w.add(log2(d).mul(5 * 0.30103)).sub(5);
    // Close to the Pleiades even their faint members would be as bright as the brightest star here, and all would look
    // alike. So there they keep the order the catalogue gives them as seen from the Earth, spread a little wider
    const home = P.w.add(log2(max(length(P.xyz), float(1e-3))).mul(5 * 0.30103)).sub(5);
    const C0 = vec3(...PLEIADES_DIR).mul(PLEIADES_PC);
    const member = from >= 0 ? float(1).sub(smoothstep(4.2, 4.6, length(P.xyz.sub(C0)))) : float(0);
    const there = float(1).sub(smoothstep(10, 30, length(camPc.sub(C0))));
    const m = mix(seen, home.sub(2.85).sub(0.6).clamp(-0.6, 3.3), member.mul(there));
    const b = exp2(float(0.5).sub(m).mul(0.4 * 3.321928));
    // the light is shown on a gentler scale than it arrives, as the eye takes it in: every step brighter in the catalogue
    // is still brighter here, but middling stars are easy to see and the few bright ones stand out. The faint ones the eye
    // can just see keep a dim floor that ends near magnitude 8
    // magnitudes 2 to 3.5 are lifted a little more, so that figures made of them (the Plough, the tail of Scorpius) read as
    // shapes. The ramps are slow enough that a brighter star still never gives less light than a fainter one
    const bump = smoothstep(0.8, 2.0, m).mul(float(1).sub(smoothstep(3.3, 4.8, m)));
    const a = vary(max(min(float(1), b.pow(0.7).mul(2.1).mul(bump.mul(0.5).add(1))), float(0.045).mul(float(1).sub(smoothstep(6.0, 8.3, m)))));
    // points of light: a faint star is a fine, sharp dot; a brighter one has a fuller core, and the brightest a soft glow
    const full = float(1).sub(smoothstep(0.5, 4.5, m)), bright = float(1).sub(smoothstep(-0.5, 2.8, m));
    // on a screen with few points to the inch a dot that fine falls unevenly on them and looks like a tick or a corner, so
    // there the faint ones are drawn a little wider and softer
    const few = devicePixelRatio < 1.5;
    // (in the Pleiades the dot grows with that brightness too, so Alcyone is plainly first, then Atlas and Electra)
    const rank = float(6).sub(home).div(3.15).clamp(0, 1);
    const grow = mix(float(1), rank.mul(rank).mul(rank).mul(1.7).add(1), member.mul(there));
    const wide = float(few ? 4.2 : 3.2).add(full.mul(5)).add(bright.mul(bright).mul(17)).mul(grow); // the sprite's width, css pixels
    mat.sizeNode = wide.mul(pxr);
    const f = varying(full), g = varying(bright), w = varying(wide);
    const r = length(sub(uv(), 0.5)).mul(w); // from the middle of the star, css pixels
    const core = exp(r.div(varying(grow)).div(float(few ? 1.35 : 1.05).add(f.mul(1.45)).add(vary(bump).mul(0.3))).pow(2).negate()).mul(mix(float(few ? 0.95 : 1.45), float(1.15), g)); // a fine dot holds little light, so it is given more
    const glow = exp(r.div(w.mul(0.26)).pow(2).negate()).mul(g.mul(0.3));
    const shape = core.add(glow).mul(max(float(0), float(1).sub(r.mul(2).div(w).pow(2))));
    const shown = from >= 0 ? float(instanceIndex).add(from).sub(hidden).abs().min(1) : float(1);
    // (its total light is kept as it was, so a deep red star is not dimmed and the catalogue's order holds)
    const lum = vec3(0.2126, 0.7152, 0.0722), deep = vary(C.mul(C).mul(dot(C, lum).div(max(dot(C.mul(C), lum), float(1e-4))))); // per star, not per pixel
    mat.colorNode = vec4(vec3(deep).mul(a).mul(shape).mul(starGain).mul(gain).mul(vary(shown)), 1);
    return mat;
  }

  // the colour of a star from its B-V index, as the sky's
  function bv(b: number): [number, number, number] {
    const c = Math.max(-0.4, Math.min(2, b));
    const T = 4600 * (1 / (0.92 * c + 1.7) + 1 / (0.92 * c + 0.62));
    const t = T / 100;
    let r = t <= 66 ? 255 : 329.698727446 * Math.pow(t - 60, -0.1332047592);
    let g = t <= 66 ? 99.4708025861 * Math.log(t) - 161.1195681661 : 288.1221695283 * Math.pow(t - 60, -0.0755148492);
    let bl = t >= 66 ? 255 : t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307;
    r = Math.min(255, Math.max(0, r)); g = Math.min(255, Math.max(0, g)); bl = Math.min(255, Math.max(0, bl));
    const mx = Math.max(r, g, bl);
    return [0.36 + 0.64 * r / mx, 0.36 + 0.64 * g / mx, 0.36 + 0.64 * bl / mx];
  }

  // the Sun as a star, for when it is too far away to be a disc
  const sunGain = u1(0);
  points(1, starMaterial(new Float32Array([0, 0, 0, 4.83]), new Float32Array(bv(0.65)), sunGain), -9, sunGain);

  const restGain = u1(0);
  // what is fetched only when someone heads for it can land after they do: it then comes up over about a second instead
  // of popping in, and `coming` lets the note on screen say what is missing meanwhile
  const landed: Record<'stars' | 'web' | 'cmb', number> = { stars: 0, web: 0, cmb: 0 };
  const lost = { web: false, cmb: false };
  const comeUp = (k: keyof typeof landed) => { landed[k] = performance.now(); };
  const upTo = (k: keyof typeof landed) => (landed[k] ? smooth(0, 1000, performance.now() - landed[k]) : 0);
  let stars: THREE.Sprite | null = null;
  let starNames: { i: number; name: string; p: V3; M: number }[] = [];
  // only the best-known stars come with their names; the whole list of names is fetched when another is flown to
  let otherNames: Map<number, string> | null = null, namesAsked: Promise<void> | null = null;
  const allNames = () => (namesAsked ??= fetch('/data/deep/stars-meta.json').then((r) => r.json()).then((j: { stars: [number, string, string, number, number, string][] }) => {
    // (as the search shows them: the proper name, else the Bayer name without its pair's number, else the Henry Draper number)
    otherNames = new Map(j.stars.filter((r) => r[1] || r[2] || r[4]).map((r) => [r[0], r[1] || r[2]?.replace(/-\d+(?= )/, '') || `HD ${r[4]}`]));
  }).catch(() => { namesAsked = null; }));
  let starF: Float32Array | null = null;
  const ready: Promise<unknown>[] = [];
  // nothing beyond the Solar System is fetched until the page asks (when you go in), so the first view
  // has the whole connection to itself: the star file alone is 2 MB, the galaxy survey 0.7 MB
  let open: () => void = () => {};
  const gate = new Promise<void>((res) => { open = res; });
  const later = (url: string) => gate.then(() => fetch(url));
  // beyond that, two things wait until someone heads their way: the fainter stars, and what only shows from millions of
  // light years out (the galaxy survey and the oldest light)
  let openFar: () => void = () => {};
  const farGate = new Promise<void>((res) => { openFar = res; });
  // stars.bin is in order of brightness as seen from here, so its first 40,000 (to magnitude 8) are all that show from
  // among the planets. They are asked for by themselves; a server that sends the whole file instead is used as it is
  const FIRST = 40_000, REC = 20;
  const part = (range: string) => fetch('/data/deep/stars.bin', { headers: { Range: range } }).then(async (r) => {
    if (!r.ok) throw new Error(`stars.bin: ${r.status}`);
    const total = Number(r.headers.get('Content-Range')?.split('/')[1]) || 0;
    return { whole: r.status !== 206, total, buf: await r.arrayBuffer() };
  });
  let starTotal = 0, restAsked: Promise<void> | null = null;
  const first = gate.then(() => part(`bytes=0-${FIRST * REC - 1}`)).then((x) => { starTotal = (x.whole ? x.buf.byteLength : x.total) / REC; return x; });
  const starsBuf = first.then((x) => x.buf);
  const starSprites: THREE.Sprite[] = [];
  let namesAll: [number, string][] = [];
  const nameStars = () => {
    const f = starF!, n = f.length / 5;
    starNames = namesAll.filter(([i]) => i < n).map(([i, name]) => ({ i, name, p: [f[i * 5], f[i * 5 + 1], f[i * 5 + 2]] as V3, M: f[i * 5 + 3] }));
  };
  /** draws the stars from number `from` of `f` on */
  const drawStars = (f: Float32Array, from: number) => {
    const n = f.length / 5 - from;
    const pos = new Float32Array(n * 4), col = new Float32Array(n * 3);
    for (let k = 0; k < n; k++) {
      const i = from + k;
      pos[k * 4] = f[i * 5]; pos[k * 4 + 1] = f[i * 5 + 1]; pos[k * 4 + 2] = f[i * 5 + 2]; pos[k * 4 + 3] = f[i * 5 + 3];
      const c = bv(f[i * 5 + 4]);
      col[k * 3] = c[0]; col[k * 3 + 1] = c[1]; col[k * 3 + 2] = c[2];
    }
    starSprites.push(points(n, starMaterial(pos, col, from ? restGain : starsGain, from), -10));
  };
  /**
   * The Pleiades' stars are set about the cluster's one measured distance (136.2 pc, Melis et al. 2014), each on its own line
   * from the Sun, so their shape from the Earth is exact. How far in front of or behind the middle each one stands is drawn,
   * not measured: the database gives 104 to 131 pc, a string 80 light years deep, while the real cluster is about as deep as
   * it is wide. The bright stars are kept near the middle (within 0.6 pc) so that the shape still reads from close by; the
   * fainter ones fill a ball 2.85 pc in radius, the reach of the stars gathered here. Brightness from the Sun is unchanged
   */
  const gatherPleiades = (f: Float32Array, from: number) => {
    for (let i = from; i < f.length / 5; i++) {
      const o = i * 5, x = f[o], y = f[o + 1], z = f[o + 2], d = Math.hypot(x, y, z);
      const off = pleiadesOff(x, y, z);
      if (off === null) continue;
      const u = (((Math.imul(i + 1, 0x9e3779b1) >>> 8) & 0xffff) / 0xffff) * 2 - 1; // the same on every visit
      const bright = f[o + 3] + 5 * Math.log10(d / 10) < 6;
      const at = PLEIADES_PC + u * (bright ? 0.6 : 2.85 * Math.sqrt(Math.max(0.15, 1 - (off / PLEIADES_REACH) ** 2)));
      const k = at / d;
      f[o] = x * k; f[o + 1] = y * k; f[o + 2] = z * k; f[o + 3] -= 5 * Math.log10(k);
    }
  };
  const drawn = Promise.all([starsBuf, later('/data/deep/stars.json').then((r) => r.json())]).then(([buf, names]: [ArrayBuffer, [number, string][]]) => {
    starF = new Float32Array(buf);
    namesAll = names;
    gatherPleiades(starF, 0);
    drawStars(starF, 0);
    nameStars();
  });
  ready.push(drawn);

  // the naked-eye stars HYG gives no usable distance for. From anywhere among the planets only a star's direction shows,
  // so they are set in theirs, far off and as bright as they look from here, and gone before the traveller is far enough
  // out for a distance to matter. They are not in the catalogue: never named, never flown to
  const unplacedGain = u1(1);
  later('/data/stars-no-distance.json').then((r) => r.json() as Promise<{ stars: [number, number, number, number, number][] }>).then(({ stars }) => {
    const FAR_PC = 2000, pos = new Float32Array(stars.length * 4), col = new Float32Array(stars.length * 3);
    stars.forEach(([x, y, z, mag, b], k) => { pos.set([x * FAR_PC, y * FAR_PC, z * FAR_PC, mag - 5 * Math.log10(FAR_PC / 10)], k * 4); col.set(bv(b), k * 3); });
    points(stars.length, starMaterial(pos, col, unplacedGain), -10, unplacedGain);
  }).catch((e) => console.warn('some of the faint stars did not load', e));
  /** fetches and draws the rest of the catalogue, once */
  const moreStars = (): Promise<void> => (restAsked ??= drawn.then(async () => {
    const have = starF!.length / 5;
    if (have >= starTotal) return;
    const x = await part(`bytes=${have * REC}-`);
    const rest = new Float32Array(x.whole ? x.buf.slice(have * REC) : x.buf);
    const all = new Float32Array(starF!.length + rest.length);
    all.set(starF!); all.set(rest, starF!.length);
    gatherPleiades(all, have);
    starF = all;
    drawStars(all, have);
    comeUp('stars');
    nameStars();
  }).catch((e) => { restAsked = null; console.warn('the fainter stars did not load', e); }));
  /** called with how far from the Sun someone is, or is heading, in parsecs: fetches what shows from there */
  const need = (pc: number) => {
    if (pc > 0.05) void moreStars();
    if (pc > 5e4) openFar();
  };

  // ---- the constellation figures (d3-celestial's lines, BSD 3-Clause), drawn between the stars' real places,
  // so from the Earth they are the familiar figures and from anywhere else they come apart
  const figGain = u1(0);
  let figures: THREE.LineSegments | null = null;
  let figNames: { name: string; stars: V3[] }[] = [];
  ready.push(Promise.all([starsBuf, later('/data/deep/constellations.json').then((r) => r.json())]).then(([buf, cons]: [ArrayBuffer, { id: string; name: string; lines: [number, number][] }[]]) => {
    const f = new Float32Array(buf);
    const at = (i: number): V3 => [f[i * 5], f[i * 5 + 1], f[i * 5 + 2]];
    let n = 0;
    for (const c of cons) n += c.lines.length;
    const pos = new Float32Array(n * 6);
    let k = 0;
    for (const c of cons) {
      const seen = new Set<number>();
      for (const [i, j] of c.lines) {
        const a = at(i), b = at(j);
        pos.set(a, k); pos.set(b, k + 3); k += 6;
        seen.add(i); seen.add(j);
      }
      figNames.push({ name: c.name, stars: [...seen].map(at) });
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.LineBasicNodeMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending });
    const rel = (positionGeometry as unknown as N3).sub(camPc);
    mat.positionNode = rel.div(max(length(rel), float(2e-5))).mul(FAR);
    mat.colorNode = vec4(vec3(0.42, 0.55, 0.72).mul(figGain).mul(starGain), 1);
    figures = new THREE.LineSegments(g, mat);
    figures.frustumCulled = false;
    figures.renderOrder = -11;
    figures.visible = false;
    root.add(figures);
  }));

  // ---- soft clouds of light (galaxy models): surface brightness stays the same with distance once
  // a point is wider than a pixel or two, and falls with the square of the distance once it is not
  const CROWD_PX = 8;
  function cloudMaterial(pos: Float32Array, col: Float32Array, gain: N1, exposure: number, dark = false, clear: [number, number] = [1.5, 6]) {
    const mat = new THREE.PointsNodeMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: dark ? THREE.NormalBlending : THREE.AdditiveBlending, sizeAttenuation: false });
    const P = attr4(pos);
    const C = attr4(col);
    const rel = P.xyz.sub(camPc);
    const d = max(length(rel), float(1e-3));
    mat.positionNode = rel.div(d).mul(FAR);
    const px = P.w.div(d).mul(pxPerRad); // the point's radius on screen
    const s = max(px, float(1.2));
    // fade points the camera is inside or close to, so nothing swells to fill the screen
    const near = smoothstep(P.w.mul(clear[0]), P.w.mul(clear[1]), d);
    // flux would fall as k squared once a point is smaller than a pixel; easing that to k^1.2 keeps a
    // distant galaxy visible as more than a grey speck (a choice for the eye, not physics)
    const k = px.div(s);
    const kk = k.pow(1.2);
    mat.sizeNode = min(s.mul(2), float(320)).mul(pxr);
    if (dark) {
      const op = vary(C.w.mul(k).mul(near).mul(gain));
      mat.colorNode = vec4(C.xyz, op.mul(softFall));
    } else {
      // many wide points overlap when the camera is near a thick part of the model, and added together they would blow the whole screen out to white.
      // The wider a point is on screen, the more it overlaps its neighbours (as the square of its width), so its own light is shared out the same way
      // once it is wider than about CROWD_PX: the picture stops getting brighter as you go in, instead of flashing white
      const crowd = float(1).div(float(1).add(px.div(float(CROWD_PX)).pow(2)));
      const lum = vary(C.w.mul(exposure).mul(kk).mul(near).mul(gain).mul(crowd));
      mat.colorNode = vec4(C.xyz.mul(lum).mul(softFall), 1);
    }
    return mat;
  }

  // ---- the Milky Way: a model, in galactocentric coordinates with the Sun at (-R0, 0, 0)
  const galGain = u1(0);
  const dustGain = u1(0); // the lanes: thinner from close by, where each would be a black stroke
  const nMW = o.particles;
  const exposureFor = (n: number, base: number) => base * (150_000 / n);
  {
    const ARM0 = 3400, END = 4800; // the two great arms start at the ends of the bar
    const mw = makeSpiral({
      seed: 7, n: nMW, scaleLen: 2600, rMax: 16000, height: 300, pitchDeg: 12.5, armWidth: 420,
      // four arms, two from the ends of the bar, and the Sun's own short Local arm. In this frame the
      // Sun is at (R0, 0), the Galaxy turns clockwise seen from the north, and the arms trail.
      arms: [
        { theta0: (330 * Math.PI) / 180, r0: ARM0, rMax: 16000, weight: 0.7 },
        { theta0: (150 * Math.PI) / 180, r0: ARM0, rMax: 16000, weight: 0.7 },
        // Scutum-Centaurus from the near end and Perseus from the far end
        { theta0: (149 * Math.PI) / 180, r0: END, rMax: 15500, weight: 1 },
        { theta0: (329 * Math.PI) / 180, r0: END, rMax: 15500, weight: 1 },
        { theta0: -Math.log(8400 / 6500) / Math.tan((12.5 * Math.PI) / 180), r0: 6500, rMax: 10500, weight: 0.4, span: [(-35 * Math.PI) / 180, (30 * Math.PI) / 180] },
      ],
      // the long bar, about 5 kpc from end to middle, its near end 30° from the line to the centre at positive longitude
      bar: { angleDeg: -30, half: 5000, width: 800, thick: 400 },
      bulge: 900, bulgeShare: 0.16, fine: true,
    });
    // the model's x runs from the centre towards the Sun and its z to the north galactic pole
    // (a half turn of the galactic x and y about z, so it stays right-handed)
    const ex = scale(GAL_X, -1), ey = scale(GAL_Y, -1);
    const light = place(mw.light, ex, ey, GAL_CENTRE);
    const dust = place(mw.dust, ex, ey, GAL_CENTRE);
    points(light.length / 4, cloudMaterial(light, new Float32Array(mw.light.col), galGain, exposureFor(nMW, 0.02), false, [3, 13]), -15, galGain);
    points(dust.length / 4, cloudMaterial(dust, new Float32Array(mw.dust.col), dustGain, 1, true, [12, 60]), -12, galGain); // over the grain of stars too, or they wash the lanes out
    // ---- the model's stars: fine points scattered through the same disc, arms and bulge. No catalogue reaches this far
    // (the measured stars thin out a few thousand light years from the Sun), so without these a trip across the galaxy has
    // nothing near enough to move against the far glow. Each point is a stand-in for the stars of its neighbourhood, not a real
    // star, and the caption says so. The near ones are brighter and slide past as you travel; from outside they are the grain of the disc.
    {
      const R = rng(19);
      const n = light.length / 4;
      const gp = new Float32Array(n * 4), gc = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        const w = light[i * 4 + 3];
        gp[i * 4] = light[i * 4] + R.gauss() * w * 0.9; gp[i * 4 + 1] = light[i * 4 + 1] + R.gauss() * w * 0.9; gp[i * 4 + 2] = light[i * 4 + 2] + R.gauss() * w * 0.9;
        gp[i * 4 + 3] = 0.55 + 0.45 * R.next(); // each a little different in brightness
        gc[i * 3] = 0.6 + 0.4 * mw.light.col[i * 4]; gc[i * 3 + 1] = 0.6 + 0.4 * mw.light.col[i * 4 + 1]; gc[i * 3 + 2] = 0.6 + 0.4 * mw.light.col[i * 4 + 2];
      }
      const mat = new THREE.PointsNodeMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: false });
      const P = attr4(gp), C = attr3(gc);
      const rel = P.xyz.sub(camPc);
      const d = max(length(rel), float(1e-2));
      mat.positionNode = rel.div(d).mul(FAR);
      // within about 1,500 parsecs a point is bright; further off it sinks to a faint grain; one about to brush the camera fades instead of swelling
      const nearness = clamp(float(1500).div(d), 0, 1).pow(1.3);
      const a = vary(nearness.mul(0.26).add(0.026).mul(P.w).mul(smoothstep(3, 30, d)).mul(galGain));
      mat.sizeNode = float(1.3).add(nearness.mul(1.0)).mul(P.w.mul(0.45).add(0.55)).mul(2.2).mul(pxr);
      mat.colorNode = vec4(C.mul(a).mul(fall), 1);
      points(n, mat, -13, galGain);
    }
  }

  // ---- the Local Group
  const lgGain = u1(0);
  let view0 = 1440; // the width of the picture, so a phone is given fewer points
  type LG = { name: string; type: string | null; p: V3; ra: number; dec: number; kpc: number; mv?: number; rh?: number; pa?: number; ell?: number };
  let lg: LG[] = [];
  /** each pictured galaxy: the flat photograph, the points and dust we draw through its thickness, and its round middle */
  const galDiscs: { g: LG; normal: V3; home: V3; flat: N1 & { value: number }; soft: N1 & { value: number }; light: N1 & { value: number }; dust: N1 & { value: number }; glow?: (rel: V3) => void; sharpen?: () => void; half: number; ex: V3; ey: V3; tall: number }[] = [];
  /**
   * A galaxy's own photograph on a flat disc. `half` is half the picture's width in parsecs and `flat` its height to
   * width: the height is stretched out on the disc by the tilt, so that from the Earth it falls back into place. From
   * anywhere else a flat picture is smeared, and edge on it is a sheet of paper. So as the view leaves our own angle the
   * picture is softened, and fine points and dust lanes taken from its own colours, spread through a thickness we have
   * drawn, take over. The round middle is not in the disc at all and is drawn as a glow of its own.
   */
  function disc(name: string, g: LG, half: number, paDeg: number, inclDeg: number, flat: number, bulge: number, large: boolean) {
    const [ex, ey] = discAxes(g.ra, g.dec, paDeg, inclDeg);
    const home = radecToEngine(g.ra, g.dec), normal = norm(cross(ex, ey));
    // as seen from the Earth, with the far side at the top: which way along the long axis is then to the right
    const across = cross(home, ey);
    const right = Math.sign(across[0] * ex[0] + across[1] * ex[1] + across[2] * ex[2]) || 1;
    const tall = (half * flat) / Math.max(Math.cos((inclDeg * Math.PI) / 180), flat * 0.75);
    const at3 = (x: number, y: number, z: number) => [0, 1, 2].map((k) => ex[k] * x * half * right + ey[k] * y * tall + normal[k] * z);
    const geo = new THREE.PlaneGeometry(2, 2, 24, 24);
    const at = geo.attributes.position, rel = new Float32Array(at.count * 3);
    for (let i = 0; i < at.count; i++) rel.set(at3(at.getX(i), at.getY(i), 0), i * 3);
    geo.setAttribute('position', new THREE.BufferAttribute(rel, 3));
    const flatGain = u1(0), softness = u1(0), lightGain = u1(0), dustGain = u1(0), glowGain = u1(0);
    const picture = new THREE.Texture();
    picture.colorSpace = THREE.SRGBColorSpace;
    const shown = texture(picture, uv()).bias(softness);
    const load = (file: string) => new THREE.TextureLoader().loadAsync(`/textures/${file}.webp`);
    const failed = (e: unknown) => console.error(`the picture of ${g.name} did not load`, e);
    void farGate.then(() => load(`galaxy-${name}`)).then((t) => {
      if (!picture.userData.sharp) { picture.image = t.image; picture.needsUpdate = true; }
      thicken(t.image as HTMLImageElement);
    }).catch(failed);
    const toMid = uniform(new THREE.Vector3(...g.p)).sub(camPc);
    const sheet = (geometry: THREE.BufferGeometry, colour: ReturnType<typeof vec4>, gain: { value: number }) => {
      const mat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
      mat.positionNode = positionGeometry.add(toMid).mul(float(FAR).div(max(length(toMid), float(half))));
      mat.colorNode = colour;
      const mesh = new THREE.Mesh(geometry, mat);
      mesh.frustumCulled = false;
      mesh.renderOrder = -13;
      gated.push({ s: mesh as unknown as THREE.Sprite, g: gain });
      mesh.visible = false;
      root.add(mesh);
    };
    // faded out before the picture's own edge, which from a low angle would show as a straight cut
    const rim = float(1).sub(smoothstep(float(0.78), float(0.99), length(uv().sub(0.5).mul(2))));
    // (Triangulum's small bright middle is held to the warm cream of its photograph: dimmed alone it turns a little green)
    const warm = name === 'm33' ? mix(vec3(1.12, 0.96, 0.8), vec3(1, 1, 1), smoothstep(float(0.04), float(0.3), length(uv().sub(0.5).mul(2)))) : vec3(1, 1, 1);
    sheet(geo, vec4(shown.rgb.mul(warm).mul(1.35).mul(flatGain).mul(rim), 1), flatGain);
    // the round middle: a soft warm glow on a card that always faces the camera, a little flattened along the disc's
    // own axis, so it keeps nearly the same shape from every side
    let glow: ((rel: V3) => void) | undefined;
    if (bulge) {
      const card = new THREE.PlaneGeometry(2, 2);
      const corner = card.attributes.position;
      const r2 = dot(uv().sub(0.5).mul(2), uv().sub(0.5).mul(2));
      // wide and soft, so that edge on it swells above and below the disc and never reads as a star
      const shine = exp(r2.mul(-9)).mul(0.5).add(exp(r2.mul(-3.5)).mul(0.24)).mul(max(float(1).sub(r2), float(0)));
      sheet(card, vec4(mix(vec3(1, 0.62, 0.34), vec3(1, 0.9, 0.73), shine).mul(shine).mul(glowGain), 1), glowGain);
      glow = (to) => {
        const d = norm(to), tilt = vdot(d, normal);
        let up: V3 = [normal[0] - d[0] * tilt, normal[1] - d[1] * tilt, normal[2] - d[2] * tilt];
        if (len(up) < 1e-4) up = norm(cross(d, ex));
        up = norm(up);
        const side = norm(cross(d, up));
        const low = bulge * Math.hypot(tilt, 0.6 * Math.sqrt(Math.max(0, 1 - tilt * tilt)));
        for (let i = 0; i < corner.count; i++) {
          const x = (i % 2 ? 1 : -1) * bulge, y = (i < 2 ? 1 : -1) * low;
          corner.setXYZ(i, side[0] * x + up[0] * y, side[1] * x + up[1] * y, side[2] * x + up[2] * y);
        }
        corner.needsUpdate = true;
      };
    }
    /** fine points of light and dark lanes through the disc's thickness, taken from the picture's own pixels */
    function thicken(image: HTMLImageElement) {
      const c = document.createElement('canvas');
      c.width = 512; c.height = Math.round(512 * flat);
      const d = c.getContext('2d', { willReadFrequently: true })!;
      d.drawImage(image, 0, 0, c.width, c.height);
      const px = d.getImageData(0, 0, c.width, c.height).data;
      const lum = (u: number, v: number) => { const o = (Math.min(c.height - 1, Math.max(0, Math.floor(v * c.height))) * c.width + Math.min(c.width - 1, Math.max(0, Math.floor(u * c.width)))) * 4; return (px[o] + px[o + 1] + px[o + 2]) / 765; };
      const R = rng(31 + name.length), pos: number[] = [], col: number[] = [], dark: number[] = [], shade: number[] = [];
      const put = (list: number[], u: number, v: number, z: number, size: number) => {
        const p = at3(u * 2 - 1, 1 - v * 2, z);
        list.push(g.p[0] + p[0], g.p[1] + p[1], g.p[2] + p[2], size);
      };
      const want = view0 < 900 ? 16_000 : 42_000;
      for (let tries = 0; tries < want * 14 && pos.length < 4 * want; tries++) {
        // more where it is brighter than its surroundings, so the arms and star clouds stand out
        const u = R.next(), v = R.next(), here = lum(u, v);
        const lift = Math.min(2.5, (here / Math.max(0.02, (lum(u - 0.02, v) + lum(u + 0.02, v) + lum(u, v - 0.02 / flat) + lum(u, v + 0.02 / flat)) / 4)) ** 5);
        if (R.next() > here * 2.2 * lift) continue;
        const o = (Math.floor(v * c.height) * c.width + Math.floor(u * c.width)) * 4;
        // a knot or two brighter among them, as star clouds are
        const knot = R.next() < 0.03 ? 4 : 1;
        put(pos, u, v, R.gauss() * half * 0.015, half * 0.0055);
        // their colour a little deeper and warmer than the pixel's: added one on another they would wash out to grey
        const r = px[o] / 255, gr = px[o + 1] / 255, bl = px[o + 2] / 255, mid = (r + gr + bl) / 3, deep = (v: number) => Math.max(0, mid + (v - mid) * 1.8);
        col.push(deep(r) * 1.04, deep(gr) * 0.9, deep(bl) * 0.96, 0.085 * knot);
      }
      // dust: where the picture is darker than the ring round it
      for (let tries = 0; tries < 160_000 && dark.length < 4 * 11_000; tries++) {
        const u = R.next(), v = R.next(), here = lum(u, v);
        if (here < 0.07) continue;
        const e = 0.014, f = e / flat;
        const round = (lum(u - e, v) + lum(u + e, v) + lum(u, v - f) + lum(u, v + f)) / 4;
        if (here > round * 0.9) continue;
        put(dark, u, v, R.gauss() * half * 0.0025, half * 0.0065);
        shade.push(0.015, 0.008, 0.006, 0.55);
      }
      const P = new Float32Array(pos);
      points(P.length / 4, cloudMaterial(P, new Float32Array(col), lightGain, 1), -13, lightGain);
      const D = new Float32Array(dark);
      if (D.length) points(D.length / 4, cloudMaterial(D, new Float32Array(shade), dustGain, 1, true), -12.5, dustGain);
    }
    let asked = false;
    galDiscs.push({ g, normal, home, flat: flatGain, soft: softness, light: lightGain, dust: dustGain, glow: glow && ((to: V3) => { glowGain.value = lgGain.value * (name === 'm33' ? 0.3 : 1); glow!(to); }), half, ex, ey, tall, sharpen: large ? () => {
      if (asked) return;
      asked = true;
      void farGate.then(() => load(`galaxy-${name}-large`)).then((t) => { t.colorSpace = THREE.SRGBColorSpace; picture.userData.sharp = true; shown.value = t; }).catch(failed);
    } : undefined });
  }

  // ---- beside those four, a few far galaxies behind: drawn, not a survey, so that the black is not empty. Each a tiny soft
  // oval at its own angle, fixed on the sky all round
  const farGain = u1(0), companions = [uniform(new THREE.Vector3(0, -1, 0)), uniform(new THREE.Vector3(0, -1, 0))];
  {
    const R = rng(907), n = 260, pos = new Float32Array(n * 12), at = new Float32Array(n * 8), col = new Float32Array(n * 12), idx: number[] = [];
    for (let i = 0; i < n; i++) {
      const y = R.next() * 2 - 1, a = R.next() * Math.PI * 2, flat = Math.sqrt(1 - y * y);
      const d = new THREE.Vector3(flat * Math.cos(a), y, flat * Math.sin(a));
      const u = new THREE.Vector3(0, 1, 0).cross(d).normalize().applyAxisAngle(d, R.next() * Math.PI), v = d.clone().cross(u);
      const long = 0.0028 + 0.006 * R.next() ** 3, short = long * (0.3 + 0.6 * R.next());
      const gold = R.next(), bright = 0.1 + 0.3 * R.next() ** 2;
      for (let k = 0; k < 4; k++) {
        const x = k % 2 ? 1 : -1, z = k < 2 ? 1 : -1;
        pos.set([d.x + u.x * x * long + v.x * z * short, d.y + u.y * x * long + v.y * z * short, d.z + u.z * x * long + v.z * z * short], i * 12 + k * 3);
        at.set([x, z], i * 8 + k * 2);
        col.set([bright, bright * (0.97 - 0.12 * gold), bright * (0.95 - 0.35 * gold)], i * 12 + k * 3);
      }
      const o = i * 4;
      idx.push(o, o + 2, o + 1, o + 1, o + 2, o + 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('across', new THREE.BufferAttribute(at, 2));
    geo.setAttribute('tint', new THREE.BufferAttribute(col, 3));
    geo.setIndex(idx);
    const q = attribute<'vec2'>('across', 'vec2'), r2 = dot(q, q);
    const mat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    mat.positionNode = positionGeometry.mul(float(FAR));
    const away = (u: (typeof companions)[number]) => smoothstep(float(0.99), float(0.996), dot(normalize(positionGeometry), u)).oneMinus(); // none within 5° of it
    mat.colorNode = vec4(attribute<'vec3'>('tint', 'vec3').mul(exp(r2.mul(-4.5))).mul(max(float(1).sub(r2), float(0))).mul(farGain).mul(away(companions[0])).mul(away(companions[1])), 1);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    mesh.renderOrder = -14;
    mesh.visible = false;
    gated.push({ s: mesh as unknown as THREE.Sprite, g: farGain });
    root.add(mesh);
  }

  ready.push(later('/data/deep/local-group.json').then((r) => r.json()).then((j: { galaxies: LG[] }) => {
    lg = j.galaxies;
    const by = (n: string) => lg.find((g) => g.name === n);
    const pos: number[] = [], col: number[] = [];
    // Andromeda, Triangulum and the Magellanic Clouds are drawn from photographs of them, laid on a disc at their real
    // place and tilt (scripts/data/build-galaxy-discs.py), so from the Earth they look as they do to a camera.
    // Andromeda: position angle 38°, tilted 77° (Walterbos and Kennicutt 1987); Triangulum: tilt from its ellipticity
    const m31 = by('Andromeda'), m33 = by('Triangulum'), lmc = by('LMC'), smc = by('SMC');
    if (m31) disc('m31', m31, 25_000, 38, 77, 0.36, 7000, true);
    if (m33) disc('m33', m33, 9_500, m33.pa ?? 23, (Math.acos(1 - (m33.ell ?? 0.41)) * 180) / Math.PI, 0.68, 900, true);
    if (lmc) disc('lmc', lmc, 5_000, 170, 30, 0.82, 0, false);
    if (smc) disc('smc', smc, 3_500, 45, 60, 0.75, 0, false);
    // the rest, one soft glow each: as wide as twice their half-light radius, as bright as measured
    for (const g of lg) {
      if (['Andromeda', 'Triangulum', 'LMC', 'SMC'].includes(g.name) || g.mv === undefined) continue;
      // M32 and NGC 205 sit beside Andromeda, where they are looked at from close by: each a little wider, to read as a soft glow
      const size = g.name === 'M32' ? 900 : g.name === 'NGC 205' ? 1600 : Math.max(60, (g.rh ?? 300) * 1.6);
      const L = Math.pow(10, -0.4 * (g.mv + 18));
      const young = /Irr/.test(g.type ?? '');
      pos.push(g.p[0], g.p[1], g.p[2], size);
      col.push(young ? 0.78 : 1, young ? 0.84 : 0.86, young ? 1 : 0.72, L);
    }
    const P = new Float32Array(pos);
    points(P.length / 4, cloudMaterial(P, new Float32Array(col), lgGain, exposureFor(nMW, 0.02)), -13, lgGain);
  }));

  // ---- the Sloan Digital Sky Survey (DR18): forty thousand galaxies in the part of the sky it mapped, each a point of light
  const webGain = u1(0);
  // with each comes how crowded its neighbourhood is, worked out from the same positions (scripts/data/build-sdss-crowd.py)
  const bytes = (u: string) => Promise.all([gate, farGate]).then(() => fetch(u)).then((r) => { if (!r.ok) throw new Error(`${u}: ${r.status}`); return r.arrayBuffer(); });
  // without it the galaxies are still drawn, all alike, a little brighter than average so they show on a phone, and none with a glow
  const crowding = bytes('/data/deep/sdss-crowd.bin').catch((e) => { console.warn('the galaxies are drawn without their crowding', e); return null; });
  void (Promise.all([bytes('/data/deep/sdss.bin'), crowding]).then(([buf, near]) => {
    const f = new Float32Array(buf);
    const n = f.length / 4;
    const known = near?.byteLength === n;
    const crowd = known ? Float32Array.from(new Uint8Array(near!), (v) => v / 32) : new Float32Array(n).fill(2); // 1 is the average for that far from us
    const material = () => new THREE.PointsNodeMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: false });
    {
      const mat = material();
      const P = attr4(f), K = attr1(crowd);
      const rel = P.xyz.sub(camPc);
      const d = max(length(rel), float(1));
      mat.positionNode = rel.div(d).mul(FAR);
      // brighter galaxies a little brighter, and those in clusters and threads brighter than those on their own, but every one
      // visible, so the web shows; dimmer far off
      const L = clamp(exp2(P.w.add(21).mul(-0.4 * 3.321928)).pow(0.3), 0.35, 1.6);
      const near = clamp(float(1.7e8).div(d), 0.22, 1.5);
      // how finely the view is drawn: 1 on a desktop window, about a half on a phone, where the same galaxies share a quarter of the room.
      // There the ones on their own are drawn smaller and dimmer still, or they close up into an even grain and hide the threads
      const fine = clamp(pxPerRad.sub(450).div(400), 0, 1);
      const alone = float(1).sub(smoothstep(0.4, 2, K)).mul(float(1).sub(fine));
      const a = vary(L.mul(near).mul(float(0.16).add(min(K, float(5)).pow(0.85).mul(0.62))).mul(float(1).sub(alone.mul(0.72))).mul(webGain));
      // in the page's own pixels, not the screen's: on a phone, with two or three to the page's one, a point
      // measured in the screen's was half as wide and all but vanished
      mat.sizeNode = float(2.2).add(near.mul(0.7)).mul(float(1).sub(alone.mul(0.45)));
      mat.colorNode = vec4(vec3(1, 0.88, 0.76).mul(a).mul(fall), 1);
      points(n, mat, -12, webGain);
    }
    if (known) {
      // a faint glow round the galaxies in crowded places, about five million parsecs across at its real size, so that
      // where many lie together their glows add up and the clusters and threads stand out. It is a way of drawing them, not something seen
      // (fewer of them on a phone, whose graphics chip feels each one)
      const small = o.particles <= 70_000;
      const close = [...crowd.keys()].filter((i) => crowd[i] > (small ? 2 : 1.4));
      const g = new Float32Array(close.length * 4);
      close.forEach((i, k) => { g[k * 4] = f[i * 4]; g[k * 4 + 1] = f[i * 4 + 1]; g[k * 4 + 2] = f[i * 4 + 2]; g[k * 4 + 3] = crowd[i]; });
      const mat = material();
      const P = attr4(g);
      const rel = P.xyz.sub(camPc);
      const d = max(length(rel), float(1));
      mat.positionNode = rel.div(d).mul(FAR);
      const px = float(5e6).div(d).mul(pxPerRad);
      const s = clamp(px, 6, 18);
      // shares its light out once it is as small as it gets, and fades before the camera is inside it
      const k = min(px.div(s), float(1));
      const a = vary(min(P.w, float(4)).mul(0.021).mul(k.mul(k)).mul(smoothstep(6e6, 2.5e7, d)).mul(webGain));
      mat.sizeNode = s;
      mat.colorNode = vec4(vec3(1, 0.8, 0.62).mul(a).mul(softFall), 1);
      points(close.length, mat, -12, webGain);
    }
    comeUp('web');
  }).catch((e) => { lost.web = true; console.error('the galaxy survey could not be drawn', e); }));

  // ---- home, from so far off that our galaxy and its neighbours are one speck together
  const homeGain = u1(0);
  {
    const mat = new THREE.PointsNodeMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: false });
    const rel = attr4(new Float32Array([0, 0, 0, 1])).xyz.sub(camPc);
    mat.positionNode = rel.div(max(length(rel), float(1))).mul(FAR);
    mat.sizeNode = float(9);
    mat.colorNode = vec4(vec3(0.86, 0.92, 1).mul(homeGain).mul(fall), 1);
    points(1, mat, -11, homeGain);
  }

  // ---- the oldest light: a sphere round the Sun, 46 billion light years out (scaled to fit the layer)
  const cmbGain = u1(0);
  const cmbTex = new THREE.Texture();
  cmbTex.colorSpace = THREE.SRGBColorSpace;
  Promise.all([gate, farGate]).then(() => new THREE.TextureLoader().loadAsync('/textures/cmb_wmap9.webp')).then((t) => { cmbTex.image = t.image; cmbTex.needsUpdate = true; comeUp('cmb'); }).catch((e) => { lost.cmb = true; console.error('the oldest-light map did not load', e); });
  const cmbMat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthTest: false, depthWrite: false, side: THREE.FrontSide });
  // the map is read for each dot of the screen from its direction, not carried across the sphere's triangles from their
  // corners, which pinches it into a star of streaks at each pole. The same mapping as the sphere's own
  {
    const d = positionLocal.normalize(), at = vec2(fract(atan(d.z, d.x.negate()).div(Math.PI * 2)), float(1).sub(acos(clamp(d.y, -1, 1)).div(Math.PI)));
    cmbMat.colorNode = vec4(texture(cmbTex, at).level(int(0)).rgb, 1);
  }
  cmbMat.opacityNode = cmbGain;
  const cmb = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 48), cmbMat);
  cmb.frustumCulled = false;
  cmb.renderOrder = -30;
  cmb.visible = false;
  root.add(cmb);

  // ---- the Kuiper belt and the Oort cloud: models, as nobody has seen more than a few of their bodies
  const kuiperGain = u1(0), oortGain = u1(0);
  {
    const R = rng(11);
    const AUpc = 1 / 206_264.806;
    const dots = (n: number, place: () => V3, gain: N1, colour: [number, number, number], bright: number, size = 2.2) => {
      const pos = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) { const q = place(); pos[i * 4] = q[0]; pos[i * 4 + 1] = q[1]; pos[i * 4 + 2] = q[2]; pos[i * 4 + 3] = 0.5 + R.next(); }
      const mat = new THREE.PointsNodeMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: false });
      const P = attr4(pos);
      const rel = P.xyz.sub(camPc);
      mat.positionNode = rel.div(max(length(rel), float(1e-9))).mul(FAR);
      mat.sizeNode = float(size).mul(pxr);
      mat.colorNode = vec4(vec3(...colour).mul(P.w.mul(bright)).mul(gain).mul(fall), 1);
      points(n, mat, -11, gain as unknown as { value: number });
    };
    // ecliptic-ish: the engine's y is ecliptic north
    const ring = (r: number, incl: number): V3 => {
      const th = R.next() * 2 * Math.PI;
      const z = Math.sin(incl * R.gauss()) * r;
      return [r * Math.cos(th) * AUpc, z * AUpc, r * Math.sin(th) * AUpc];
    };
    // the classical belt, 30 to 50 au, with most bodies near 42 to 47 au and a modest spread of tilts
    // (a thin grey-brown haze, a hint more than an object: the planets and their names are read through it)
    dots(Math.round(o.particles * 0.06), () => ring(R.next() < 0.75 ? 41 + R.next() * 7 : 32 + R.next() * 18, 0.1), kuiperGain, [0.62, 0.52, 0.42], 0.22, 1.6);
    // the Oort cloud: an inner, flattened Hills cloud from 2,000 to 20,000 au, and a round outer cloud to 100,000 au
    const sphere = (r: number, flat: number): V3 => {
      const ct = 2 * R.next() - 1, ph = R.next() * 2 * Math.PI, st = Math.sqrt(1 - ct * ct);
      return [r * st * Math.cos(ph) * AUpc, r * ct * flat * AUpc, r * st * Math.sin(ph) * AUpc];
    };
    // Most of it is the wide, thin outer shell, weighted outwards so that from outside it reads as a hollow round cloud.
    // The inner disc is drawn very faintly: heaped up at the middle it looked like a cluster of stars round the Sun
    dots(Math.round(o.particles * 0.12), () => sphere(74_000 + 18_000 * R.next(), 1), oortGain, [0.5, 0.7, 1.0], 0.8, 2.0);
    dots(Math.round(o.particles * 0.015), () => sphere(3000 * Math.pow(7, R.next()), 0.4), oortGain, [0.55, 0.72, 1.0], 0.12, 1.6);
  }

  // ---- names
  const labels = document.createElement('div');
  labels.className = 'deep-labels';
  labels.setAttribute('aria-hidden', 'true');
  Object.assign(labels.style, { position: 'fixed', inset: '0', pointerEvents: 'none', overflow: 'hidden', zIndex: '0', touchAction: 'none' });
  // just above the 3D view and below everything else on the page
  o.labelsAfter.after(labels);
  // a name that stands for somewhere you can fly to is a button: click or tap it to go there
  labels.addEventListener('click', (e) => { const t = e.target as HTMLElement | null, go = t?.dataset?.go; if (go) o.onPick?.(go, t!.textContent ?? ''); });
  labels.addEventListener('pointerover', (e) => { const t = e.target as HTMLElement; if (t?.dataset?.go) t.style.color = '#f1c98e'; });
  labels.addEventListener('pointerout', (e) => { const t = e.target as HTMLElement; if (t?.dataset?.go) t.style.color = ''; });
  const pool: HTMLSpanElement[] = [];
  const CH = 9.6; // one letter of a name: 14 px Plex Mono (0.6 em) and its spacing (0.08 em)
  const tagStyle = 'touch-action:none;position:absolute;left:0;top:0;white-space:nowrap;font:400 .875rem/1 var(--mono, monospace);letter-spacing:.08em;color:rgba(236,231,220,.72);padding-left:12px;will-change:transform;text-shadow:0 0 3px #000,0 0 6px #000;background:radial-gradient(circle at 4px 50%,transparent 2.4px,rgba(236,231,220,.55) 2.9px,transparent 3.6px) no-repeat;';

  const ringBg = 'radial-gradient(circle at 4px 50%,transparent 2.4px,rgba(236,231,220,.55) 2.9px,transparent 3.6px)';
  const ringBgR = 'radial-gradient(circle at calc(100% - 4px) 50%,transparent 2.4px,rgba(236,231,220,.55) 2.9px,transparent 3.6px)';
  const v = new THREE.Vector3();
  const invQ = new THREE.Quaternion();
  let shown = 0;
  const placed: [number, number, number][] = [];
  const lines: [number, number, number, number][] = [];
  // the places on screen where text of the page's own sits, so a name is never drawn under it
  let avoid: { left: number; right: number; top: number; bottom: number; ring: boolean }[] = [];
  let avoidAt = 0;
  // on a phone held sideways the notch takes a strip off one end of the screen, and no name goes there
  labels.style.paddingLeft = 'env(safe-area-inset-left, 0px)'; labels.style.paddingRight = 'env(safe-area-inset-right, 0px)';
  let notchL = 0, notchR = 0;
  // the page says when a panel comes or goes (the passing hint), so names move off it at once rather than at the next check
  const panelsChanged = () => { avoidAt = 0; };
  addEventListener('hc-panels', panelsChanged);
  /** where a direction from the camera falls on the screen, in CSS pixels; null behind the camera or well off screen */
  function project(dir: V3, view: DeepView): [number, number] | null {
    v.set(dir[0], dir[1], dir[2]).applyQuaternion(invQ);
    if (v.z >= -1e-6) return null;
    const t = Math.tan(THREE.MathUtils.degToRad(view.fovDeg / 2));
    const x = (v.x / -v.z / (t * (view.widthPx / view.heightPx)) + 1) / 2 * view.widthPx;
    const y = (1 - v.y / -v.z / t) / 2 * view.heightPx;
    if (x < -50 || x > view.widthPx + 10 || y < -10 || y > view.heightPx + 10) return null;
    return [x, y];
  }
  /** does the thin line from (x0, y0) to (x1, y1) pass through this name's strip? Checked at a few points along it */
  const crosses = (l: [number, number, number, number], bx: number, y: number, w: number) => {
    for (let i = 1; i < 12; i++) { const t = i / 12, px = l[0] + (l[2] - l[0]) * t, py = l[1] + (l[3] - l[1]) * t; if (px > bx - 2 && px < bx + w + 2 && Math.abs(py - y) < 9) return true; }
    return false;
  };
  /** do two of those lines cross each other? Crossed lines cannot be followed to their worlds */
  const cut = (a: [number, number, number, number], b: [number, number, number, number]) => {
    const side = (l: [number, number, number, number], x: number, y: number) => Math.sign((l[2] - l[0]) * (y - l[1]) - (l[3] - l[1]) * (x - l[0]));
    return side(a, b[0], b[1]) * side(a, b[2], b[3]) < 0 && side(b, a[0], a[1]) * side(b, a[2], a[3]) < 0;
  };
  /** ... or over one of the page's own panels? (The faint ring in the middle is not one: lines may cross it) */
  const overPanel = (l: [number, number, number, number]) => {
    for (let i = 0; i <= 12; i++) { const t = i / 12, px = l[0] + (l[2] - l[0]) * t, py = l[1] + (l[3] - l[1]) * t; if (avoid.some((r) => !r.ring && px > r.left && px < r.right && py > r.top && py < r.bottom)) return true; }
    return false;
  };
  let keep: NonNullable<DeepView['keep']> = [];
  /** is this strip of the screen free of the names already placed, the lines to them, and the page's own panels? */
  const free = (bx: number, y: number, w: number, gap = 17) => {
    for (const r of placed) if (bx < r[0] + r[2] + 4 && bx + w + 4 > r[0] && Math.abs(y - r[1]) < gap) return false;
    // nor across a line already drawn from a world to its name
    for (const l of lines) if (crosses(l, bx, y, w)) return false;
    for (const list of [avoid, keep]) for (const r of list) if (bx < r.right && bx + w > r.left && y + 8 > r.top && y - 8 < r.bottom) return false;
    return true;
  };
  // thin lines from a world to its name, for when the name has had to be set to one side
  const leaders: HTMLElement[] = [];
  let ledN = 0;
  function leader(x0: number, y0: number, x1: number, y1: number, alpha: number) {
    let el = leaders[ledN];
    if (!el) { el = document.createElement('i'); el.style.cssText = 'position:absolute;left:0;top:0;height:1px;background:rgba(236,231,220,.42);transform-origin:0 50%;will-change:transform;pointer-events:none;'; labels.appendChild(el); leaders.push(el); }
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), gap = 5;
    if (L <= gap + 2) return;
    el.style.width = `${(L - gap).toFixed(1)}px`;
    el.style.opacity = String(Math.min(1, alpha));
    el.style.transform = `translate(${(x0 + (dx / L) * gap).toFixed(1)}px, ${(y0 + (dy / L) * gap).toFixed(1)}px) rotate(${Math.atan2(dy, dx).toFixed(4)}rad)`;
    el.style.display = '';
    ledN++;
  }
  /** whether this catalogue star is one of the Pleiades' and you are there among them */
  const atCluster = (i: number) => {
    if (!starF) return false;
    const C = PLEIADES_DIR.map((v) => v * PLEIADES_PC), c = camPc.value;
    return Math.hypot(c.x - C[0], c.y - C[1], c.z - C[2]) < 20 && Math.hypot(starF[i * 5] - C[0], starF[i * 5 + 1] - C[1], starF[i * 5 + 2] - C[2]) < 4.4;
  };
  /** `off` sets the name to one side of its place (pixels), joined to it by a thin line; a negative first value puts it on the left */
  function tag(text: string, dir: V3, alpha: number, view: DeepView, kind = '', go = '', hot = false, off?: [number, number], /** a place on the screen to use instead of where the thing is: for a pointer at the edge to something out of view */ fixed?: [number, number]): boolean {
    // a name is readable or it is not there: half-faded lettering over lines and stars only looks like a fault
    if (alpha < 0.35 || shown >= 28) return false;
    const l = Math.hypot(dir[0], dir[1], dir[2]);
    if (!go.startsWith('sys:') && view.behind?.(dir)) return false;
    // (names of worlds come with their place in metres, so one in front of a disc is kept; all else lies behind)
    const over = (f: Disc) => canHide(f, go, kind === 'body' ? l : undefined);
    if (!fixed && !go.startsWith('sys:') && view.discs?.some((f) => over(f) && onDisc(dir, f, go.startsWith('star:') && view.skip?.includes(Number(go.slice(5))) ? 1.02 : 1.3))) return false;
    const at = fixed ?? project(dir, view);
    if (!at) return false;
    let x = at[0];
    const y = at[1] + (off ? off[1] : 0);
    const set = !!fixed || (!!off && (off[0] !== 0 || off[1] !== 0));
    if (set && off) x += off[0];
    // how wide the name is drawn (a mono face, CH a letter), so two names never touch and none runs off the edge
    const fig = kind === 'constellation';
    const air = view.pulling && !set && !fig ? 7 : 0; // on the pull back a name stands a little clear of its own dot
    const w = text.length * (fig ? 10.7 : CH) + (fig ? 0 : 14) + air;
    const limit = view.widthPx - 56 - notchR; // the Codex tab covers the right edge
    if (fig) x -= w / 2;
    // a name that would run past the right edge sits to the left of its dot instead; one that cannot fit either way is left out
    const flip = !fig && !fixed && (set ? off![0] < 0 : x + w > limit);
    // a world right at the edge sits under the Codex tab's strip, where the view is cut off: its name moves in to end at that strip, and loses its ring
    const nudge = flip && !set && x + 8 > limit ? x + 8 - limit : 0;
    x -= nudge;
    // a planet's own dot can stand in that strip too: its name, set to the left, is drawn in far enough to be kept
    if (flip && set && go.startsWith('sys:')) x -= Math.max(0, x + 8 - limit);
    const bx = flip ? x - w + 8 : x;
    if (bx < notchL + 6 || ((fig || set) && bx + w > limit)) return false;
    if (y < (set ? 70 : 128) || (set && y > view.heightPx - 20)) return false; // nothing is named under the header or the scale strip
    // nor may the lettering run on to a face from beside it: the name is measured against each disc as drawn
    if (!fixed && view.discs?.length && !go.startsWith('sys:') && !(go.startsWith('star:') && view.skip?.includes(Number(go.slice(5))))) {
      const focal = view.heightPx / 2 / Math.tan((view.fovDeg * Math.PI) / 360);
      if (view.discs.some((f) => {
        const c = over(f) ? project(f.dir, view) : null;
        if (!c) return false;
        const R = Math.tan(Math.min(1.4, f.ang)) * focal + 4;
        return Math.hypot(Math.max(bx, Math.min(bx + w, c[0])) - c[0], y - c[1]) < R;
      })) return false;
    }
    // the earlier (more important) one wins, and all keep clear of the panels and captions drawn over the view
    if (!free(bx, y, w, kind === 'cluster' ? 28 : 17)) return false;
    // a line from a world to its name must not run through a name already placed
    const line: [number, number, number, number] | null = set && !fixed ? [at[0], at[1], flip ? x + 2 : x + 6, y] : null;
    if (line && (placed.some((r) => crosses(line, r[0], r[1], r[2])) || lines.some((l) => cut(line, l)) || overPanel(line))) return false;
    placed.push([bx, y, w]);
    if (line) { lines.push(line); if (go !== 'milky-way') leader(line[0], line[1], line[2], line[3], alpha * 0.9); }
    let el = pool[shown];
    if (!el) { el = document.createElement('span'); el.style.cssText = tagStyle; labels.appendChild(el); pool.push(el); }
    if (el.textContent !== text) el.textContent = text;
    // a galaxy's name lies on or beside its own glow, so it is drawn brighter, in a firmer dark edge
    const galaxy = kind === 'galaxy' || kind === 'sun-far';
    el.style.opacity = String(Math.min(1, galaxy ? alpha * 1.6 : 0.6 + 0.4 * alpha));
    el.style.color = galaxy ? '#f6f1e6' : 'rgba(236,231,220,.72)';
    el.style.textShadow = galaxy ? '0 0 2px #000,0 0 4px #000,0 0 8px #000' : '0 0 3px #000,0 0 6px #000';
    el.style.transform = flip ? `translate(${(x + 4).toFixed(1)}px, ${(y - (go ? 12 : 5)).toFixed(1)}px) translateX(-100%)` : `translate(${(x - 4).toFixed(1)}px, ${(y - (go ? 12 : 5)).toFixed(1)}px)`;
    el.dataset.go = go;
    // (the belt's name lies on its own dots, so it has a dark ground to stand on)
    const plate = (!!view.plate && go.startsWith('sys:')) || kind === 'belt';
    el.style.backgroundColor = plate ? 'rgba(9,9,11,.8)' : '';
    el.style.borderRadius = plate ? '999px' : '';
    el.style.pointerEvents = go && alpha > 0.35 ? 'auto' : 'none';
    el.style.cursor = go ? 'pointer' : '';
    el.style.padding = fig ? (go ? '7px 8px' : '0') : flip ? (go ? `7px ${12 + air}px 7px 8px` : `0 ${12 + air}px 0 0`) : (go ? `7px 8px 7px ${12 + air}px` : `0 0 0 ${12 + air}px`);
    el.style.display = '';
    const ink = fig ? 'rgba(160,185,215,.7)' : kind === 'host' ? '#ffd294' : kind === 'cluster' || kind === 'group' ? 'rgba(244,240,231,.96)' : 'rgba(236,231,220,.72)';
    // beside the Pleiades every named member shows as a star, so none wants a ring
    const seen = go.startsWith('star:') && atCluster(Number(go.slice(5)));
    const sig = `${kind}|${flip ? 1 : 0}|${set || nudge ? 1 : 0}|${seen ? 1 : 0}`;
    if (el.dataset.sig !== sig) {
      // a constellation is an area, not a point: no ring, and a cooler, spaced-out name
      el.style.backgroundImage = fig || kind === 'belt' || seen ? 'none' : flip ? ringBgR : ringBg;
      el.style.backgroundSize = set || nudge ? '0 0' : '';
      // names among the survey's galaxies lie over bright threads: fuller ink and a darker edge, so they still read
      const web = kind === 'cluster' || kind === 'group';
      el.style.color = ink;
      el.style.textShadow = web ? '0 0 2px #000,0 0 3px #000,0 0 5px #000,0 0 8px #000,0 0 12px #000,0 0 12px #000' : '0 0 3px #000,0 0 6px #000';
      el.style.letterSpacing = fig ? '.22em' : '.08em';
      el.style.textTransform = fig ? 'uppercase' : 'none';
      el.dataset.sig = sig;
    }
    // the Sun is marked apart from every other name: a filled disc in a ring, and the fullest ink
    if (kind === 'sun') {
      el.style.backgroundImage = `radial-gradient(circle at ${flip ? 'calc(100% - 6px)' : '6px'} 50%,#ffb347 3px,transparent 3.6px,transparent 4.6px,#ffb347 5.2px,transparent 6px)`;
      el.style.color = '#fff';
      if (!flip) el.style.paddingLeft = `${17 + air}px`;
    }
    el.style.fontWeight = kind === 'sun' ? '600' : '400';
    // the one being flown to is amber, the single accent
    if (hot) { el.style.color = '#f1c98e'; el.dataset.hot = '1'; }
    else if (el.dataset.hot) { el.style.color = ink; delete el.dataset.hot; }
    shown++;
    return true;
  }

  /**
   * The names of the Sun and the planets. Each sits beside its own dot when there is room. Where several worlds crowd
   * together (the four inner planets, seen from out past Neptune, are a knot a few pixels wide) the names fan out above and
   * below, each joined to its world by a thin line, so every one of them can be read and clicked. A name keeps the place
   * it had last frame for as long as that place stays free, so the fan does not flicker as the view turns.
   */
  const SLOTS: [number, number][] = [[0, 0], [26, -19], [26, 19], [26, -38], [26, 38], [-26, -19], [-26, 19], [26, -57], [26, 57], [-26, -38], [-26, 38], [-26, -57], [-26, 57], [26, -76], [26, 76]];
  const slotOf = new Map<string, number>();
  let tripSlot = -1, tripTo = '';
  // the mark on something too small to see, where its name has to stand away from it
  const speck = document.createElement('i');
  speck.style.cssText = 'position:absolute;left:0;top:0;width:6px;height:6px;border:2px solid #ffd294;border-radius:50%;box-shadow:0 0 4px #000;will-change:transform;pointer-events:none;display:none;';
  labels.appendChild(speck);
  /** where the bright stars fall on the screen: names keep off them where there is room on another side */
  let glare: [number, number][] = [];
  const marks: HTMLElement[] = [];
  let markN = 0;
  function ringRound(x: number, y: number) {
    let el = marks[markN];
    if (!el) { el = document.createElement('i'); el.style.cssText = 'position:absolute;left:0;top:0;width:14px;height:14px;border:1px solid rgba(236,231,220,.34);border-radius:50%;will-change:transform;pointer-events:none;'; labels.appendChild(el); marks.push(el); }
    el.style.transform = `translate(${(x - 8).toFixed(1)}px, ${(y - 8).toFixed(1)}px)`;
    el.style.display = '';
    markN++;
  }
  function bodyNames(view: DeepView) {
    speck.style.display = 'none';
    markN = 0;
    for (const m of marks) m.style.display = 'none';
    const list = (view.extra ?? []).filter((e) => e.alpha > 0.02).map((e) => ({ e, p: project(e.dir, view) })).filter((x): x is { e: NonNullable<DeepView['extra']>[number]; p: [number, number] } => !!x.p);
    const put = (it: (typeof list)[number], slots: number[], clear = false) => {
      const { e, p } = it;
      if (e.off || e.under) {
        slotOf.set(e.text, 0); // it has its own place; a trip still asks which one it took
        const w = e.text.length * CH + 14;
        const put1 = (dir: V3, off?: [number, number], at?: [number, number]) => tag(e.text, dir, e.alpha, view, 'body', e.go ?? '', !!e.hot, off, at);
        const x = Math.max(10, Math.min(view.widthPx - 66 - w, p[0] - w / 2));
        // its first place, then the next, where a panel or another name is in the way
        const named = e.under ? put1(e.dir, undefined, [x, p[1] + 24]) || put1(e.dir, undefined, [x, p[1] - 24]) : put1(e.dir, e.off) || !!e.or?.some((o) => put1(o.dir, o.off));
        if (named && e.under) { speck.style.display = ''; speck.style.transform = `translate(${(p[0] - 5).toFixed(1)}px, ${(p[1] - 5).toFixed(1)}px)`; }
        return named;
      }
      for (const si of slots) {
        const off: [number, number] = [SLOTS[si][0] + (SLOTS[si][0] < 0 ? -1 : 1) * (e.pad ?? 0), SLOTS[si][1]];
        // a name must not lie across another world's dot
        const w = e.text.length * CH + 14, x0 = off[0] < 0 ? p[0] + off[0] - w + 8 : p[0] + off[0], y0 = p[1] + off[1];
        if (list.some((o) => o !== it && o.p[0] > x0 - 5 && o.p[0] < x0 + w + 5 && Math.abs(o.p[1] - y0) < 11)) continue;
        if (clear && glare.some(([sx, sy]) => Math.hypot(sx - p[0], sy - p[1]) > 4 && sx > x0 - 2 && sx < x0 + w - 2 && Math.abs(sy - y0) < 10)) continue;
        if (tag(e.text, e.dir, e.alpha, view, 'body', e.go ?? '', !!e.hot, off)) { slotOf.set(e.text, si); if (e.mark) ringRound(p[0], p[1]); return true; }
      }
      return false;
    };
    if ((view.trip ?? '') !== tripTo) { tripTo = view.trip ?? ''; tripSlot = -1; }
    if (tripTo) {
      // on a trip the worlds bunch and part all the time, and names that hop about are worse than none
      const to = list.find((it) => it.e.go === tripTo);
      const at = view.tripAt ? project(view.tripAt, view) : null;
      if (to) {
        // once the name has a side it stays on it
        const sides = SLOTS.map((_, i) => i).filter((i) => tripSlot < 0 || (SLOTS[i][0] < 0) === (SLOTS[tripSlot][0] < 0));
        // (but where the trip card has grown over that side, the other is better than no name)
        if (put(to, tripSlot < 0 ? sides : [tripSlot, ...sides]) || put(to, SLOTS.map((_, i) => i))) tripSlot = slotOf.get(to.e.text)!;
      }
      // and no name near where we are going, or once its globe has taken over the view: it would be read as that world's
      if (to || !at) for (const it of list) if (it !== to && (!at || Math.hypot(at[0] - it.p[0], at[1] - it.p[1]) > 90) && list.every((o) => o === it || Math.hypot(o.p[0] - it.p[0], o.p[1] - it.p[1]) > 90)) put(it, [0]);
      return;
    }
    // first the names that fit right beside their worlds, then the ones that have to be set to one side: on a small
    // screen a name set aside could otherwise take the only place another world has
    const place = (it: (typeof list)[number]) => {
      const last = slotOf.get(it.e.text), all = SLOTS.map((_, i) => i);
      const order = last === undefined ? all : [last, ...all.filter((i) => i !== last)];
      if (!put(it, order, true) && !put(it, order)) slotOf.delete(it.e.text);
    };
    // the world you are at first, then the Sun and then the Earth, where everybody starts: never the ones left without a name
    const first = [...new Set([...list.filter((it) => it.e.here), ...['sun', 'earth'].flatMap((id) => list.filter((it) => it.e.go === id))])];
    first.forEach(place);
    const rest = list.filter((it) => !first.includes(it) && ((slotOf.get(it.e.text) ?? 0) !== 0 || !put(it, [0], true)));
    rest.forEach(place);
    // on a narrow screen the outer planets can lie off to one side of the overview. When most of the family is in view, a world
    // that is out of it gets its name at that edge with an arrow, so all eight can be found (and chosen) without turning the view
    if (list.length >= 4) for (const e of view.extra ?? []) {
      if (!e.go || e.moon || e.alpha < 0.35 || list.some((x) => x.e === e)) continue;
      v.set(e.dir[0], e.dir[1], e.dir[2]).applyQuaternion(invQ);
      if (v.z >= -1e-6) continue;
      const t = Math.tan(THREE.MathUtils.degToRad(view.fovDeg / 2));
      const x = (v.x / -v.z / (t * (view.widthPx / view.heightPx)) + 1) / 2 * view.widthPx;
      const y = Math.min(view.heightPx - 150, Math.max(168, (1 - v.y / -v.z / t) / 2 * view.heightPx));
      const right = x > view.widthPx / 2;
      const text = right ? `${e.text} ›` : `‹ ${e.text}`;
      const w = text.length * CH + 14;
      for (const dy of [0, 22, -22, 44, -44, 66, -66, 88, -88, 110, -110, 132, -132, 154, -154].filter((d) => y + d >= 160)) if (tag(text, e.dir, e.alpha * 0.85, view, 'body', e.go, false, undefined, [right ? view.widthPx - 56 - notchR - w - 2 : notchL + 8, y + dy])) break;
    }
  }

  /**
   * The galaxies too small and faint to make out from out here (all but the four drawn as models) each get a small open ring
   * where they are, and a name where there is room for one, the brightest first. Nothing about them is drawn any larger:
   * the ring is a mark on the screen, not the galaxy
   */
  const rings = new Map<string, HTMLElement>();
  const BIG = ['Andromeda', 'Triangulum', 'LMC', 'SMC'];
  function smallGalaxies(view: DeepView, rel: (p: V3) => V3, alpha: number, glow: [number, number] | null) {
    if (alpha <= 0.02 && !view.here) return;
    const most = view.widthPx < 700 ? 5 : 22; // (a phone's screen is kept near empty: rings for all, names for a few)
    let named = 0;
    const rank = (g: (typeof lg)[number]) => (g.name === view.here ? -99 : g.mv!); // the one you came to is placed first
    for (const g of lg.filter((x) => !BIG.includes(x.name) && x.mv !== undefined && (alpha > 0.02 || x.name === view.here)).sort((a, b) => rank(a) - rank(b))) {
      const here = g.name === view.here, a = here ? 1 : alpha;
      const dir = rel(g.p), at = project(dir, view);
      if (!at || !free(at[0] - 4, at[1], 8, 4)) continue;
      let el = rings.get(g.name);
      if (!el) {
        el = document.createElement('i');
        el.style.cssText = 'position:absolute;left:0;top:0;width:7px;height:7px;border:1px solid #cfc9bc;border-radius:50%;box-shadow:0 0 3px #000;pointer-events:none;';
        labels.appendChild(el); rings.set(g.name, el);
      }
      el.style.display = ''; el.style.opacity = String(Math.min(0.75, a));
      el.style.transform = `translate(${(at[0] - 4.5).toFixed(1)}px, ${(at[1] - 4.5).toFixed(1)}px)`;
      if ((here || (named < most && !inGlow(at, glow, view))) && tag(g.name.replace(/ \(.*\)$/, '').replace(/ (dSph|dIrr)$/, ''), dir, a * 0.7, view, 'galaxy', `galaxy:${g.name}`)) named++;
    }
  }

  /** from far off our galaxy's light spreads round it on the screen, and a name laid on it cannot be read */
  const inGlow = (at: [number, number], glow: [number, number] | null, view: DeepView) => !!glow && Math.hypot(at[0] - glow[0], at[1] - glow[1]) < view.heightPx * 0.11;
  const mwCentreLabel = GAL_CENTRE;
  const lgMid = (): V3 | null => { const m = lg.find((g) => g.name === 'Andromeda'); return m ? scale(add(GAL_CENTRE, m.p), 0.5) : null; };

  /** each frame, from the camera (metres from the Sun) */
  function update(view: DeepView) {
    keep = view.keep ?? [];
    const c: V3 = [view.cam[0] / PC, view.cam[1] / PC, view.cam[2] / PC];
    camPc.value.set(c[0], c[1], c[2]);
    pxPerRad.value = view.heightPx / (2 * Math.tan(THREE.MathUtils.degToRad(view.fovDeg / 2)));
    starGain.value = view.starGain;
    const dS = len(c); // pc from the Sun
    const AUpc = 1 / 206_264.806;
    // the Sun becomes a star between 1,000 and 3,000 au
    sunGain.value = smooth(1000 * AUpc, 3000 * AUpc, dS);
      kuiperGain.value = smooth(20 / 206_264.806, 140 / 206_264.806, dS) * Math.min(1, 200 * AUpc / Math.max(dS, 1e-9)) * (1 - smooth(600 / 206_264.806, 1800 / 206_264.806, dS)) * (view.bare ? 0 : 1); // gone before it closes up into a grey ring round the Sun
      // seen from further off than its own width the cloud's dots pile onto a few pixels, so they are dimmed as it shrinks:
      // from another star it must never outshine the Sun at its middle
      oortGain.value = smooth(300 / 206_264.806, 3000 / 206_264.806, dS) * Math.min(1, (1.9 / Math.max(dS, 1e-9)) ** 3) * (1 - smooth(1.9, 6, dS)) * (view.quiet ? 0 : 1);
    // the model of our galaxy, and the Local Group, take over from the painted Milky Way between 900 pc and 3 kpc out. Not
    // sooner: its wide soft points are costly to draw from inside, and worlds such as Kepler-90's are within 900 pc
    const out = smooth(900, 3000, dS);
    // and are put away again where the whole Local Group is no more than a pixel or two: a hundred thousand points were being worked out
    // each frame for one speck. A single point stands for it from there
    const speck = smooth(4e7, 1e8, dS);
    galGain.value = out * (1 - speck);
    lgGain.value = out * (1 - speck);
    homeGain.value = speck * (1 - smooth(3e9, 8e9, dS));
    // the galaxy survey comes in once the Local Group is behind you
    webGain.value = smooth(1.5e6, 6e6, dS) * upTo('web');
    restGain.value = upTo('stars');
    view0 = view.widthPx;
    let beside = false;
    for (const x of galDiscs) {
      const r: V3 = [x.g.p[0] - c[0], x.g.p[1] - c[1], x.g.p[2] - c[2]], d = len(r), to = norm(r);
      beside ||= d < 200_000;
      // how far the view has left our own angle on it, and how nearly edge on it is
      const off = 1 - smooth(0.55, 0.99, vdot(to, x.home)), face = smooth(0.02, 0.55, Math.abs(vdot(to, x.normal)));
      // (lifted on a phone, where the faint outer arms would be lost in daylight on a small screen; Triangulum less, as its
      // middle is bright already and would burn out to white)
      x.flat.value = lgGain.value * face * (1 - 0.3 * off) * (view.widthPx < 600 ? (x.g.name === 'Triangulum' ? 1.3 : 2.5) : x.g.name === 'Triangulum' ? 0.62 : 1);
      x.soft.value = 3.2 * off;
      x.light.value = lgGain.value * (0.16 + 0.9 * off);
      x.dust.value = lgGain.value * off;
      x.glow?.(r);
      if (view.widthPx * (globalThis.devicePixelRatio || 1) >= 900 && d < 250_000) x.sharpen?.();
    }
    farGain.value = beside ? lgGain.value : 0;
    // and none sits close beside one of the two companions that are named, or it would pass for a third
    companions.forEach((u, i) => { const g = lg.find((x) => x.name === ['M32', 'NGC 205'][i]); if (g) u.value.set(...norm([g.p[0] - c[0], g.p[1] - c[1], g.p[2] - c[2]])); });
    unplacedGain.value = 1 - smooth(0.05, 0.5, dS);
    // the oldest light shows only from far outside everything else
    // on the pull back it first glows faintly all round us, and comes up in full once the camera has passed out through it
    const cm = (view.pulling ? 0.22 * smooth(2.5e9, 6e9, dS) + 0.78 * smooth(CMB_PC * 0.95, CMB_PC * 1.8, dS) : smooth(5e9, 1.6e10, dS)) * upTo('cmb');
    cmbGain.value = cm * 0.9;
    cmb.visible = cm > 0.001;
    if (cmb.visible) {
      // scale the sphere and its offset together so the farthest point sits at the layer's distance
      const s = FAR / (dS + CMB_PC);
      cmb.position.set(-c[0] * s, -c[1] * s, -c[2] * s);
      cmb.scale.setScalar(CMB_PC * s);
      cmbMat.side = dS > CMB_PC ? THREE.FrontSide : THREE.BackSide;
    }
    need(dS);
    for (const s of starSprites) s.visible = dS < 2e5;
    // the figures from beyond the planets, fading from the Oort cloud outwards (0.5 parsec) and gone by 5 parsecs, before they turn into a tangle
    figGain.value = smooth(150 * AUpc, 2000 * AUpc, dS) * (0.04 + 0.13 * (1 - smooth(1, 12, dS))) * (1 - smooth(0.5, 5, dS)) * 0.65; // (the stars and the Sun lead; the figures are followed)
    // lines across the Oort cloud's shell compete with it, so they stand down while it is on show
    figGain.value *= 1 - Math.min(1, oortGain.value);
    // the patterns hold only as seen from near the Sun, so none is drawn beside another star
    if (view.discs?.length || view.pulling) figGain.value = 0;
    figGain.value *= 1 - (view.hush ?? 0);
    if (figures) figures.visible = figGain.value > 0.002;
    // from the Local Group stop ours is a few dozen pixels across, and all its light in so little room burnt white
    if (!view.pulling) galGain.value *= 1 - 0.93 * smooth(3e5, 9e5, dS);
    if (view.pulling) {
      // one unbroken pull back (pull-back.ts) shows the same things differently, so that nothing misleads or burns out:
      // the two drawn clouds round the Sun are faint, so neither passes for stars
      kuiperGain.value *= 0.7;
      oortGain.value *= 0.65 * (1 - smooth(0.6, 2.5, dS));
      // the model of the galaxy waits until the camera is well clear of it: from among its clouds it is a grey wall
      const clear = smooth(2800, 7500, dS) * (1 - 0.82 * smooth(1.2e5, 7e5, dS));
      galGain.value *= clear * (1 - 0.55 * smooth(1.2e5, 7e5, dS)); lgGain.value *= clear * (1 + 1.6 * smooth(1.2e5, 7e5, dS)); // the others brought up to match ours
      // and the survey dims as it shrinks, so it does not burn to a white knot over where we are
      const small = smooth(3e8, 4e9, dS);
      webGain.value *= 1 - 0.96 * small;
      homeGain.value *= 1 - 0.75 * small;
    }
    // beside a remnant that lies in the plane, the disc seen edge-on looks like a tail coming out of it
    galGain.value *= 1 - (view.noBand ?? 0);
    dustGain.value = galGain.value * (0.3 + 0.7 * smooth(8000, 3e4, dS));
    for (const x of gated) x.s.visible = x.g.value > 0.002;

    // ---- names
    if (performance.now() - avoidAt > 400) {
      avoidAt = performance.now();
      { const c = getComputedStyle(labels); notchL = parseFloat(c.paddingLeft) || 0; notchR = parseFloat(c.paddingRight) || 0; }
      // (on a phone in the clear view the controls have faded, and the names may have their room)
      avoid = (document.body.classList.contains('clear') ? ['.place-look', '.centre', '#pad', '.star-note', '.aim', '.clear-show'] : ['.gen', '.where', '.readout', '.gear-pill', '.back-chip', '.centre', '.eta', '.scale', '#margin-tab', '.crumbs ol', '#hint', '#pad', '.coach:not([hidden])', '.tour:not([hidden])', '.controls', '.clock', '.minimap.on', '.star-note', '.star-cmp', '.sys-compare', '.place-btn', '.place-panel', '.aim', '.coach']).map((q) => document.querySelector(q)).filter((e): e is Element => !!e)
        // the ring in the middle counts only when it is drawn, and the passing hint for as long as any of it shows, fading in or out
        .filter((e) => !e.classList.contains('centre') || parseFloat(getComputedStyle(e).opacity) > 0.01)
        .filter((e) => e.id !== 'hint' || (e.classList.contains('show') && !e.classList.contains('no-room')) || parseFloat(getComputedStyle(e).opacity) > 0.01)
        // a little room round each panel, so a name never sits hard against one (the faint centre ring keeps its own size)
        // nor does one squeeze into the strip under the date line, at the foot of the view
        .map((e) => { const r = e.getBoundingClientRect(), m = e.classList.contains('centre') ? 0 : e.matches('.crumbs ol, .gen') ? 24 : 6; return { left: r.left - m, right: r.right + m, top: r.top - m, bottom: e.classList.contains('clock') ? innerHeight : r.bottom + m, ring: m === 0, w: r.width, h: r.height }; })
        .filter((r) => r.w > 0 && r.h > 0);
    }
    shown = 0;
    ledN = 0;
    for (const r of rings.values()) r.style.display = 'none';
    placed.length = 0;
    lines.length = 0;
    invQ.copy(view.quaternion).invert();
    const rel = (p: V3): V3 => [p[0] - c[0], p[1] - c[1], p[2] - c[2]];
    // the Sun, once it is a star
    tag('The Sun', rel([0, 0, 0]), sunGain.value * (1 - smooth(6e4, 1.6e5, dS)), view, dS > 2000 ? 'sun-far' : 'sun', 'sun', false, dS > 150 && dS <= 2000 && view.planets ? [44, 34] : undefined); // clear of the glow of the glints round it
    glare = [];
    // (the file is in order of brightness from here, so its first few hundred hold all that could drown a name)
    if (starF && view.extra?.length) for (let i = 0; i < Math.min(600, starF.length / 5) * 5; i += 5) {
      const d = rel([starF[i], starF[i + 1], starF[i + 2]]);
      if (starF[i + 3] + 5 * Math.log10(Math.max(1e-5, len(d)) / 10) < 2.6) { const q = project(d, view); if (q) glare.push(q); }
    }
    bodyNames(view);
    // the Kuiper belt by name, on the part of its ring that stands lowest on the screen, clear of the planets' names
    if (kuiperGain.value > 0.2 && dS > 150 / 206_264.806) { // (from far enough out for the belt to show round its name)
      const spots = Array.from({ length: 16 }, (_, i): V3 => rel([(45 * Math.cos((i * Math.PI) / 8)) / 206_264.806, 0, (45 * Math.sin((i * Math.PI) / 8)) / 206_264.806]))
        .map((d) => ({ d, at: project(d, view) }))
        .filter((s) => s.at && s.at[0] > view.widthPx * 0.15 && s.at[0] < view.widthPx * 0.85 && s.at[1] > view.heightPx * 0.2 && s.at[1] < view.heightPx * 0.85)
        .sort((a, b) => b.at![1] - a.at![1]);
      // (only from outside it, where its ring can be seen as one)
      const out45 = smooth(40 / 206_264.806, 55 / 206_264.806, dS);
      for (const s of spots) if (tag('The Kuiper belt', s.d, Math.min(1, kuiperGain.value * 4) * out45, view, 'belt')) break;
    }
    // the Oort cloud by name, at the top of its outer edge as you see it, once you are far enough out to see it whole
    if (oortGain.value > 0.3 && dS > 0.3) {
      const up: V3 = [0, 1, 0], c0 = rel([0, 0, 0]), n = norm(c0);
      const side = norm([up[0] - n[0] * n[1], up[1] - n[1] * n[1], up[2] - n[2] * n[1]]);
      const r = 92_000 / 206_264.806;
      tag('The Oort cloud', [c0[0] + side[0] * r, c0[1] + side[1] * r, c0[2] + side[2] * r], oortGain.value * smooth(0.3, 0.7, dS), view, 'belt');
    }
    const tripStar = view.trip?.startsWith('star:') ? Number(view.trip.slice(5)) : -1; // named with the worlds, above
    // the Sun's neighbours by name, faint or not, while you are among them
    const neighbours = smooth(0.3, 1.5, dS) * (1 - smooth(60, 150, dS));
    const reach = Math.max(4, dS * 0.9);
    // on a phone inside a planet system the few names are its own planets' and the Sun's: far-off stars only crowd them
    const crowded = !!view.quiet && (view.widthPx <= 600 || view.heightPx <= 500);
    if (neighbours > 0.01 && starNames.length && !crowded) {
      const near = starNames.filter((s) => len(s.p) < reach).sort((a, b) => len(a.p) - len(b.p)).slice(0, 14);
      for (const s of near) if (s.i !== hidden.value && s.i !== tripStar && !view.skip?.includes(s.i)) tag(s.name, rel(s.p), neighbours, view, view.planets?.(s.p) ? 'host' : 'star', `star:${s.i}`);
    }
    // otherwise the brightest named stars, once you are out among them
    const starsOn = smooth(0.02, 0.2, dS) * (1 - smooth(3000, 8000, dS)) * (1 - neighbours);
    if (starsOn > 0.01 && starNames.length && !crowded) {
      const scored: { name: string; d: V3; p: V3; m: number; i: number }[] = [];
      for (const s of starNames) {
        const r = rel(s.p);
        const dd = Math.max(1e-5, len(r));
        const m = s.M + 5 * Math.log10(dd / 10);
        if (m < 2.2 && s.i !== hidden.value) scored.push({ name: s.name, d: r, p: s.p, m, i: s.i });
      }
      scored.sort((a, b) => a.m - b.m);
      for (const s of scored.slice(0, 12)) if (s.i !== hidden.value && s.i !== tripStar && !view.skip?.includes(s.i)) tag(s.name, s.d, starsOn * (1 - smooth(0.5, 2.2, s.m)) + 0.25 * starsOn, view, view.planets?.(s.p) ? 'host' : 'star', `star:${s.i}`);
    }
    // the constellations' names, while the figures still look like themselves
    const figOn = view.discs?.length || view.pulling ? 0 : smooth(150 * AUpc, 2000 * AUpc, dS) * (1 - smooth(1, 4, dS)) * (1 - Math.min(1, oortGain.value)) * (1 - (view.hush ?? 0));
    if (figOn > 0.02 && figNames.length) {
      for (const fg of figNames) {
        let x = 0, y = 0, z = 0;
        for (const p of fg.stars) { const r = norm(rel(p)); x += r[0]; y += r[1]; z += r[2]; }
        tag(fg.name, [x, y, z], figOn * 0.8, view, 'constellation');
      }
    }
    // our galaxy and its neighbours
    {
      // on the pull back its name stands above the disc, not on its bright middle
      const R = view.pulling ? (16_000 / Math.max(1, len(rel(mwCentreLabel)))) * pxPerRad.value : 0;
      const named = smooth(1.2e4, 3e4, dS) * (1 - smooth(4e6, 2e7, dS));
      const mid = project(rel(mwCentreLabel), view);
      // above the disc and over its middle
      const above = (up: number) => tag('The Milky Way', rel(mwCentreLabel), named, view, 'galaxy', 'milky-way', false, undefined, mid ? [mid[0] - ('The Milky Way'.length * CH) / 2 - 8, mid[1] - up] : undefined);
      if (view.pulling) above(Math.min(170, R * 0.7 + 24, (mid?.[1] ?? 90) - 90));
      else {
        // its name stands beside the disc, clear of its light; where there is no room there (a phone), above it
        let top = mid ? mid[1] : 0, right = mid ? mid[0] : 0;
        if (mid) for (let i = 0; i < 24; i++) {
          const a = (i * Math.PI) / 12, p = project(rel(add(GAL_CENTRE, add(scale(GAL_X, 15_000 * Math.cos(a)), scale(GAL_Y, 15_000 * Math.sin(a))))), view);
          if (p) { top = Math.min(top, p[1]); right = Math.max(right, p[0]); }
        }
        const lift = mid ? Math.max(0, Math.min(mid[1] - 90, mid[1] - top + 16)) : 0; // and never off the top
        const beside = !!mid && right + 180 < view.widthPx - 60 && tag('The Milky Way', rel(mwCentreLabel), named, view, 'galaxy', 'milky-way', false, undefined, [right + 24, mid[1]]);
        if (!beside) { if (lift > 20) above(lift); else tag('The Milky Way', rel(mwCentreLabel), named, view, 'galaxy', 'milky-way'); }
      }
    }
    if (lg.length) {
      const glow = dS > 3e5 ? project(rel(mwCentreLabel), view) : null;
      for (const n of ['Andromeda', 'Triangulum', 'LMC', 'SMC']) {
        const g = lg.find((x) => x.name === n);
        if (!g) continue;
        const seen = glow && (n === 'LMC' || n === 'SMC') ? project(rel(g.p), view) : null;
        if (seen && inGlow(seen, glow, view)) continue;
        const name = n === 'LMC' ? 'Large Magellanic Cloud' : n === 'SMC' ? 'Small Magellanic Cloud' : n === 'Andromeda' ? 'Andromeda' : 'Triangulum';
        const small = n === 'LMC' || n === 'SMC';
        const alpha = out * (1 - smooth(small ? 4e5 : 4e6, small ? 1.5e6 : 2e7, dS)) * (small ? smooth(1e4, 2.5e4, dS) : 1);
        // close enough for its disc to fill much of the view, its name stands below the lowest edge of it, wherever that
        // has come to on the screen, and is left out where there is no room under it
        const x = galDiscs.find((y) => y.g === g);
        let under: [number, number] | undefined;
        if (x && x.half / Math.max(1, len(rel(g.p))) > 0.1) {
          const mid = project(rel(g.p), view);
          let low = -Infinity;
          for (let k = 0; k < 24; k++) {
            const u = Math.cos((k / 24) * 2 * Math.PI) * x.half * 0.8, v = Math.sin((k / 24) * 2 * Math.PI) * x.tall * 0.8;
            const at = project(rel([g.p[0] + x.ex[0] * u + x.ey[0] * v, g.p[1] + x.ex[1] * u + x.ey[1] * v, g.p[2] + x.ex[2] * u + x.ey[2] * v]), view);
            if (at) low = Math.max(low, at[1]);
          }
          // edge on the disc is thin and the round middle reaches further down than it does
          const deep = project(rel([g.p[0] + x.ex[0] * x.half * 0.26, g.p[1] + x.ex[1] * x.half * 0.26, g.p[2] + x.ex[2] * x.half * 0.26]), view);
          if (mid && deep) low = Math.max(low, mid[1] + Math.hypot(deep[0] - mid[0], deep[1] - mid[1]));
          if (!mid || low + 24 > view.heightPx - 90) continue;
          under = [mid[0] - 40, low + 24];
        }
        tag(name, rel(g.p), alpha, view, 'galaxy', `galaxy:${n}`, false, undefined, under);
      }
      // a phone shows the one name of the galaxy it is beside: the small ones round it wait until the reader goes further out
      const beside = view.widthPx < 600 && galDiscs.some((x) => len(rel(x.g.p)) < 150_000);
      smallGalaxies(view, rel, (beside ? 0 : out) * smooth(8e4, 2.5e5, dS) * (1 - smooth(2.5e6, 5e6, dS)), glow);
      const mid = lgMid();
      if (mid) tag('The Local Group', rel(mid), smooth(6e6, 1.5e7, dS) * (1 - smooth(4e8, 1.5e9, dS)), view, 'group', 'local-group');
    }
    const webOn = smooth(8e6, 3e7, dS) * (1 - smooth(3e9, 8e9, dS));
    if (webOn > 0.01) for (const k of CLUSTERS) {
      const to = rel(scale(radecToEngine(k.ra, k.dec), (k.cz / 70) * 1e6));
      // beside its own place, or a little above or below on a thin line when another name is too near
      for (const off of [undefined, [18, -22], [18, 22], [-18, -22], [-18, 22]] as ([number, number] | undefined)[]) if (tag(k.name, to, webOn * (k.seen ? 1 : 0.8), view, 'cluster', 'cosmic-web', false, off)) break;
    }
    // named at the sphere's top edge as you see it
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(view.quaternion);
    const toSun = norm(scale(c, -1));
    const limbDir = norm(add(scale([up.x, up.y, up.z], 1), scale(toSun, -(up.x * toSun[0] + up.y * toSun[1] + up.z * toSun[2]))));
    tag('The oldest light, from 46 billion light years away', rel(scale(limbDir, CMB_PC * 1.02)), view.pulling && dS < CMB_PC * 1.5 ? 0 : cm * 0.9, view, 'cmb');
    tag('We are here', rel([0, 0, 0]), smooth(4e9, 1.2e10, dS), view, 'here', '', false, view.pulling ? [24, -28] : undefined);
    for (let i = shown; i < pool.length; i++) if (pool[i].style.display !== 'none') pool[i].style.display = 'none';
    for (let i = ledN; i < leaders.length; i++) if (leaders[i].style.display !== 'none') leaders[i].style.display = 'none';
  }

  if (new URLSearchParams(location.search).has('debug')) (globalThis as unknown as { __deep: unknown }).__deep = { gated, root, gains: { galGain, lgGain, webGain, cmbGain } };

  function dispose() { root.removeFromParent(); labels.remove(); removeEventListener('hc-panels', panelsChanged); }

  const settled = Promise.allSettled(ready).then((r) => { for (const x of r) if (x.status === 'rejected') console.error('part of the sky beyond the Solar System could not be drawn', x.reason); return r; });
  /** Where star n of stars.bin is, in parsecs from the Sun (engine frame), once the catalogue has loaded. */
  const starLater = (n: number) => !!starF && Number.isInteger(n) && n >= starF.length / 5 && n < starTotal;
  const starAt = (n: number): V3 | null => {
    if (!starF || !Number.isInteger(n) || n < 0 || n >= starF.length / 5) return null;
    return [starF[n * 5], starF[n * 5 + 1], starF[n * 5 + 2]];
  };
  /** what the catalogue holds of star n that its look close up depends on */
  const starInfo = (n: number): { absMag: number; bv: number; rgb: [number, number, number] } | null => {
    if (!starAt(n) || !starF) return null;
    const c = bv(starF[n * 5 + 4]);
    // a little fuller in colour than its point of light, so a disc does not look white
    return { absMag: starF[n * 5 + 3], bv: starF[n * 5 + 4], rgb: [c[0] ** 3, c[1] ** 3, c[2] ** 3] };
  };
  /** a Local Group galaxy by name: where it is (parsecs from the Sun) and how far out to stand to see it */
  /** how far out to stand from each, in parsecs, for its disc to fill a good part of the picture */
  const STANDS: Record<string, number> = { Andromeda: 60_000, Triangulum: 26_000, LMC: 15_000, SMC: 12_000, M32: 60_000, 'NGC 205': 60_000 }; // (the two beside Andromeda are not drawn: stand where Andromeda is, not in its disc)
  const galaxyAt = (name: string): { p: V3; stand: number; label: string; face?: V3; long?: V3; from?: V3; note?: string } | null => {
    const g = lg.find((x) => x.name === name);
    const disc = galDiscs.find((x) => x.g === g), n = disc?.normal; // its own face, the side towards us
    if (!g) return null;
    const stand = STANDS[name] ?? Math.min(25_000, len(g.p) / 2), label = galaxyLabel(name);
    return { p: g.p, long: disc?.ex, face: n && (vdot(n, g.p) > 0 ? scale(n, -1) : n), stand, label, ...(BIG.includes(name) ? {} : smallView(g.p, stand, label)) };
  };
  /**
   * A galaxy too faint to draw is seen with the nearer of the two big ones beyond it, a little above its ring, so the
   * place is not an empty sky. Both stand where they truly are, at their true size.
   */
  const smallView = (p: V3, stand: number, label: string): { from?: V3; note: string } => {
    const m31 = lg.find((x) => x.name === 'Andromeda')?.p;
    const andromeda = !!m31 && len(add(m31, scale(p, -1))) < len(add(GAL_CENTRE, scale(p, -1)));
    const to = add(andromeda ? m31! : GAL_CENTRE, scale(p, -1)), far = len(to), ly = len(p) * 3.2616;
    const round = Number(ly.toPrecision(2)).toLocaleString('en-GB');
    const note = `${label[0].toUpperCase()}${label.slice(1)}: too faint to draw here. The ring marks its true position, about ${ly >= 1e6 ? `${Number((ly / 1e6).toPrecision(2))} million` : round} light years from the Sun. The large galaxy nearest it is ${andromeda ? 'Andromeda: a photograph, its thickness and other sides our drawing' : 'our own, the Milky Way: a model'}`;
    // the two beside Andromeda are inside its disc from here: they keep the view from our side
    if (far < stand / 2) return { note };
    const back = norm(scale(to, -1)), right = norm(cross(to, [0, 1, 0])), up = cross(right, norm(to));
    const size = Math.atan((andromeda ? 30_000 : 16_000) / (far + stand));
    const tilt = Math.min(THREE.MathUtils.degToRad(14), size * 0.8 + 0.07) * ((far + stand) / far);
    return { from: norm(add(scale(back, Math.cos(tilt)), scale(up, Math.sin(tilt)))), note };
  };
  /** takes a strip of the screen for something drawn by another layer, if no name or panel is there. After `update` */
  // (a ring with no name is small, and may stand closer to a name than another name may)
  const reserve = (x: number, y: number, w: number) => free(x, y, w, w > 14 ? 17 : 10) && (placed.push([x, y, w]), true);
  return { labels, update, reserve, starInfo, hideStar: (n: number) => { hidden.value = n; }, ready: settled, galaxyAt, dispose, lgCentre: lgMid, starAt, starLater, moreStars, need, /** whether what a far place is made of has yet to land, or never did */ coming: (k: 'web' | 'cmb'): 'coming' | 'lost' | null => (landed[k] ? null : lost[k] ? 'lost' : 'coming'), starName: (i: number) => starNames.find((s) => s.i === i)?.name ?? otherNames?.get(i), allNames, namesHere: () => !!otherNames, starIndex: (name: string) => starNames.find((s) => s.name === name)?.i ?? -1, load: () => open() };
}

function smooth(a: number, b: number, x: number) {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

export type Deep = ReturnType<typeof createDeep>;
