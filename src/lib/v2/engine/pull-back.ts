/**
 * "How big is it all": one pull back from the Earth to the oldest light, without a cut. The camera's distance from
 * what it looks at grows by the same factor every second, and the thing looked at passes from the Earth to the Sun,
 * to the middle of the galaxy, to the galaxies round it, so that each comes to the middle as it is needed.
 */
import * as THREE from 'three/webgpu';
import { add, scale, sub, type V3 } from './vec';

/** distances from what is looked at, as powers of ten of a metre */
export const FROM = 7.45, TO = 27.02;
export const SECONDS = 70;

/** `at` is where the step buttons stop; `from` is where the words change, which is when the thing comes into the picture */
export interface Stop { from: number; at: number; name: string; line: string; kind: 'Measured' | 'Drawn'; /** what a colour means, for a phone, which has no room for the line */ key?: string }
export const STOPS: Stop[] = [
  { from: FROM, at: FROM, name: 'The Earth', line: '12,742 km across', kind: 'Measured' },
  { from: 8.3, at: 8.95, name: 'The Moon', line: 'About thirty Earths away', kind: 'Measured' },
  { from: 10.2, at: 11.45, name: 'The Sun', line: 'Its light takes eight minutes to reach us', kind: 'Measured' },
  { from: 12.2, at: 13.0, name: 'The planets', line: 'Neptune’s path is 9 billion km across', kind: 'Measured' },
  { from: 13.5, at: 14.0, name: 'The Kuiper belt', line: 'Icy bodies past Neptune. The dots show where they lie, not each one', kind: 'Drawn' },
  { from: 14.6, at: 15.6, name: 'The Oort cloud', line: 'Comets thought to surround the Sun. Nobody has seen the cloud', kind: 'Drawn' },
  { from: 16.55, at: 17.2, name: 'The nearest stars', line: 'The closest is 4.2 light years off. Gold stars have known planets', kind: 'Measured', key: 'gold: has planets' },
  { from: 17.9, at: 18.6, name: 'Our night sky', line: 'Points are catalogue stars. Gold ones have known planets', kind: 'Measured', key: 'gold: has planets' },
  { from: 20.05, at: 21.15, name: 'The Milky Way', line: 'No one has seen it from outside. Its shape is worked out from within', kind: 'Drawn' },
  { from: 21.9, at: 22.52, name: 'The nearby galaxies', line: 'Their shapes are drawn, their places measured', kind: 'Drawn' },
  { from: 23.3, at: 24.68, name: 'Galaxies', line: 'Each point is a galaxy the Sloan survey measured. Black sky was not surveyed', kind: 'Measured' },
  { from: 26.05, at: TO, name: 'The oldest light', line: 'Mapped by the WMAP spacecraft. Drawn on a sphere 46 billion light years out', kind: 'Measured' },
];
export const logAt = (s: number) => FROM + (TO - FROM) * Math.min(1, Math.max(0, s));
export const sAt = (log: number) => (log - FROM) / (TO - FROM);
/** the stop whose words belong to the picture */
export const stopAt = (s: number) => { const at = logAt(s) + 1e-6; let i = 0; while (i + 1 < STOPS.length && STOPS[i + 1].from <= at) i++; return i; };

/** how fast it goes there, against its average: slow while something new arrives, quick across the empty stretches */
const ARRIVALS = [8.9, 11.3, 13.0, 14.0, 15.6, 17.2, 18.6, 21.1, 22.5, 24.6, 26.4, 26.95];
const speed = (s: number) => { const log = logAt(s); return 2.3 - 1.85 * Math.max(...ARRIVALS.map((a) => Math.exp(-(((log - a) / 0.4) ** 2)))); };
const PACE = (() => { let t = 0; for (let i = 0; i < 400; i++) t += 1 / speed((i + 0.5) / 400) / 400; return t; })();
/** `dt` seconds of play on from `s`, so that the whole way takes SECONDS */
export const onward = (s: number, dt: number) => { let left = dt; while (left > 0 && s < 1) { const d = Math.min(left, 0.05); s += (speed(s) * PACE * d) / SECONDS; left -= d; } return Math.min(1, s); };

/** what has been left behind: a ring is kept round each, shrinking to a dot */
export interface Ring { round: 'earth' | 'sun' | 'galaxy' | 'group'; metres: number; name: string }
export const RINGS: Ring[] = [
  { round: 'earth', metres: 3.844e8, name: 'the Moon’s path' },
  { round: 'sun', metres: 4.5e12, name: 'all the planets' },
  { round: 'sun', metres: 1.5e16, name: 'the Oort cloud' },
  { round: 'sun', metres: 3.1e19, name: 'the stars we have measured well' },
  { round: 'galaxy', metres: 7.5e20, name: 'the Milky Way' },
  { round: 'group', metres: 4.6e22, name: 'our nearby galaxies' },
];

export interface Way {
  centres: { earth: () => V3; sun: () => V3; galaxy: () => V3; group: () => V3; web: () => V3 };
  /** at each distance, the way out from what is looked at, and which way is up in the picture */
  views: { at: number; dir: () => V3; up: () => V3 }[];
}

const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const quat = (dir: V3, up: V3) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(new THREE.Vector3(...dir), new THREE.Vector3(), new THREE.Vector3(...up)));

/** where to stand a share `s` of the way out */
export function frameAt(way: Way, s: number, /** the picture's width over its height */ aspect = 1.6): { eye: V3; look: V3; up: V3; metres: number } {
  const log = logAt(s), metres = 10 ** log, { earth, sun, galaxy, group, web } = way.centres;
  const towards = (from: V3, to: V3, a: number, b: number) => add(from, scale(sub(to, from), smooth(a, b, log)));
  let centre = towards(earth(), sun(), 10.3, 12);
  centre = towards(centre, galaxy(), 19.9, 21.3);
  // half way to Andromeda, so that the two great galaxies face each other
  // ... but never so far that our own leaves a narrow picture before the other has come into it
  {
    const to = group(), off = Math.hypot(...sub(to, galaxy()));
    const room = 0.38 * 2 * metres * Math.tan((lens(aspect) * Math.PI) / 360) * aspect;
    centre = add(centre, scale(sub(to, centre), Math.min(smooth(21.6, 22.35, log), room / Math.max(1, off))));
  }
  centre = towards(centre, web(), 23.9, 25.4);
  centre = towards(centre, sun(), 25.9, TO);
  const v = way.views;
  let i = 0;
  while (i + 2 < v.length && v[i + 1].at <= log) i++;
  const q = quat(v[i].dir(), v[i].up()).slerp(quat(v[i + 1].dir(), v[i + 1].up()), smooth(v[i].at, v[i + 1].at, log));
  const out = new THREE.Vector3(0, 0, 1).applyQuaternion(q).toArray() as V3, up = new THREE.Vector3(0, 1, 0).applyQuaternion(q).toArray() as V3;
  return { eye: add(centre, scale(out, metres)), look: scale(out, -1), up, metres };
}

/** the picture's width at the distance of what is looked at, in words; `aspect` is width over height */
const lens = (aspect: number) => Math.min(78, Math.max(55, 55 / Math.min(1, aspect * 1.3)));
export function wideWords(metres: number, aspect: number): string {
  const fov = lens(aspect), w = 2 * metres * Math.tan((fov * Math.PI) / 360) * aspect;
  const two = (v: number) => Number(v.toPrecision(2)).toLocaleString('en-GB');
  const many = (v: number) => (v >= 1e9 ? `${two(v / 1e9)} billion` : v >= 1e6 ? `${two(v / 1e6)} million` : two(v));
  const km = w / 1000, au = w / 149_597_870_700, ly = w / 9.4607e15;
  return ly >= 0.1 ? `${many(ly)} light years across` : au >= 20 ? `${many(au)} Sun to Earth distances across` : `${many(km)} km across`;
}
