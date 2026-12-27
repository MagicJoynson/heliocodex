// The places you can stand: what is measured about each (sizes, where its planet stands) and what is drawn on it.
import * as THREE from 'three/webgpu';

const rad = THREE.MathUtils.degToRad;
export const ease = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const rnd = (i: number, k: number) => { const q = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return q - Math.floor(q); };

/** a double ridge: a line across the ground, `deg` turned from straight ahead, through (x, y); two crests `w` either side of it */
export type Ridge = { s: number; c: number; x: number; y: number; h: number; w: number; long: number; /** where along its own wander it is, and how far it wanders */ p: number; a: number };
const ridge = (deg: number, x: number, y: number, h: number, w: number, long = 1e7, p = 0, a = 1): Ridge => ({ s: Math.sin(rad(deg)), c: Math.cos(rad(deg)), x, y, h, w, long, p, a });
/** a place `far` metres away, `turn` degrees to the left of straight ahead */
const at = (turn: number, far: number): [number, number] => [Math.sin(rad(turn)) * far, Math.cos(rad(turn)) * far];
const EUROPA_RIDGES: Ridge[] = [
  ridge(-10, 18.3, 0, 2.3, 7.5),            // the long one, running off to the left of Jupiter
  ridge(68, 0, 420, 6.5, 17), ridge(-57, 0, 1150, 14, 40),
  // and something to find all the way round
  ridge(148, ...at(62, 150), 4.2, 9, 190), ridge(212, ...at(122, 120), 3.6, 7.5, 150), ridge(262, ...at(182, 175), 6.5, 12, 260),
  ridge(-38, ...at(-122, 140), 4.4, 8, 170), ridge(34, ...at(-64, 230), 5.5, 11, 220),
];
/** brown stains on the plain: a place and how wide */
const EUROPA_STAINS: [number, number, number][] = [[...at(48, 90), 24], [...at(150, 110), 34], [...at(-95, 95), 28], [...at(-160, 170), 46]];
const EUROPA_CRACKS = [[31, -14, 70, 0.22], [12, -38, 0, 0.3], [-71, 0, 235, 0.5], [-22, -90, 200, 0.6], [-8, 120, 0, 0.9],
  [125, ...at(75, 90), 0.35], [58, ...at(135, 100), 0.3], [-80, ...at(190, 120), 0.45], [15, ...at(-135, 85), 0.3]] as [number, number, number, number][];
// Cassini's closest pictures (PIA06250, PIA06252): braided breaks of every width that fork, cross and die out, with rubble over all
const ENCELADUS_RIDGES: Ridge[] = [
  ridge(-17, 17, 40, 3, 8, 260, 0, 1.6),     // the near trough, running off to the left of Saturn
  ridge(-52, 0, 1100, 14, 60, 1400, 40, 5),
  ...Array.from({ length: 24 }, (_, i) => {
    const big = rnd(i, 1) ** 2, side = rnd(i, 2) < 0.5 ? -1 : 1;
    const x = side * (26 + rnd(i, 3) ** 1.4 * 330), y = -200 + rnd(i, 4) * 620;
    return ridge(-17 + (rnd(i, 5) - 0.5) * 46 + (i % 7 === 0 ? 62 : 0), x, y, 0.5 + big * 5, 2.5 + big * 15 + rnd(i, 6) * 3, 35 + rnd(i, 7) ** 1.5 * 300, rnd(i, 8) * 300, 1.5 + rnd(i, 9) * 3.5);
  }),
];
const ENCELADUS_CRACKS = [[-17, 46, 30, 0.35], [-29, 9, 90, 0.2], ...Array.from({ length: 16 }, (_, i) => [-17 + (rnd(i, 11) - 0.5) * 90, (rnd(i, 12) - 0.5) * 260, -60 + rnd(i, 13) * 280, 0.15 + rnd(i, 14) ** 2 * 0.8])] as [number, number, number, number][];
/** smooth noise, -1 to 1, one step every `size` metres */
const noise = (x: number, y: number, size: number) => {
  const u = x / size, v = y / size, i = Math.floor(u), j = Math.floor(v), f = (u - i) ** 2 * (3 - 2 * (u - i)), g = (v - j) ** 2 * (3 - 2 * (v - j));
  const at = (a: number, b: number) => rnd(a + size, b * 1.7);
  return (at(i, j) * (1 - f) * (1 - g) + at(i + 1, j) * f * (1 - g) + at(i, j + 1) * (1 - f) * g + at(i + 1, j + 1) * f * g) * 2 - 1;
};
/** the broken, knobbed ground between the ridges, and the low hills far off */
const lumps = (x: number, y: number) => {
  const r = Math.hypot(x, y);
  return noise(x, y, 6.5) * 0.3 + noise(y, x, 19) * 0.8 + noise(x, -y, 67) * 2.2 * ease(20, 90, r) + noise(-x, y, 230) * 6 * ease(150, 420, r)
    + (noise(x, y, 520) * 36 + noise(y, -x, 190) * 13) * ease(600, 1300, r);
};
/** how thick the rubble lies here */
export const rubbleAt = (x: number, y: number) => noise(x, y, 41) + noise(y, x, 13) * 0.6;

/** one place to stand */
export interface Site {
  id: string; planet: string;
  /** metres: the moon's radius and its planet's */
  R: number; planetR: number;
  /** degrees the planet stands above the horizon */
  up: number;
  /** degrees the shorter side of a phone takes in, and how far up the first view looks on a wide screen (a share of the lens) */
  phoneLens: number; tilt: number;
  /** stood toward the south pole with the planet's rings level across it, rather than where the Sun stands at one height */
  south?: boolean;
  ridges: Ridge[]; stains: [number, number, number][]; cracks: [number, number, number, number][];
  /** broken ice under rubble, rather than smooth plains between double ridges */
  rubble?: boolean;
  lumps: (x: number, y: number) => number;
  names: [string, string][];
}

export const SITES: Record<string, Site> = {
  europa: {
    id: 'europa', planet: 'jupiter', R: 1_560_800, planetR: 69_911_000, up: 11, phoneLens: 28, tilt: 0.19,
    ridges: EUROPA_RIDGES, stains: EUROPA_STAINS, cracks: EUROPA_CRACKS, lumps: () => 0,
    names: [['sun', 'Sun'], ['io', 'Io'], ['ganymede', 'Ganymede'], ['callisto', 'Callisto']],
  },
  enceladus: {
    id: 'enceladus', planet: 'saturn', R: 252_100, planetR: 58_232_000, up: 17, phoneLens: 42, tilt: 0.22, south: true,
    ridges: ENCELADUS_RIDGES, stains: [], cracks: ENCELADUS_CRACKS, rubble: true, lumps,
    names: [['sun', 'Sun'], ['titan', 'Titan'], ['dione', 'Dione'], ['tethys', 'Tethys'], ['rhea', 'Rhea'], ['mimas', 'Mimas']],
  },
};
