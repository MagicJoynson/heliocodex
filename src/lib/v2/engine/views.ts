// Views worth seeing: each one is a place to stand, composed like a photograph. Where the worlds are is worked out from
// their orbits; where we stand, how long the lens is and which way up the picture is held are our choice.
import * as THREE from 'three/webgpu';
import type { V3 } from './vec';
import { add, sub, scale, norm, len, dot, cross } from './vec';

export interface View {
  id: string;
  name: string;
  /** one short, true line on why it is worth seeing */
  why: string;
  /** what you stand on or beside, and what you look at */
  from: string;
  at: string;
  /** degrees the shorter side of the screen takes in: small is a long lens */
  lens: number;
  /** a fixed moment, or the hours one orbit takes, so a time near now with the subject well lit can be picked */
  time?: string;
  orbitHours?: number;
  stand:
    | { kind: 'horizon'; height: number /* km */; above: number /* degrees from the horizon to the subject's middle */; low: number /* degrees the middle of the picture lies under the subject */; aside?: number }
    | { kind: 'rings'; radii: number; lift: number; round: number }
    | { kind: 'pair'; far: number /* times the distance between them */ };
}

export const VIEWS: View[] = [
  { id: 'earthrise', name: 'Earthrise', from: 'moon', at: 'earth', lens: 13, time: '1968-12-24T16:38:00Z', why: 'The Earth on the day Apollo 8’s crew photographed it rising over the Moon', stand: { kind: 'horizon', height: 110, above: 2.6, low: 1.2, aside: 1.6 } },
  { id: 'saturn-rings', name: 'Under Saturn’s rings', from: 'saturn', at: 'saturn', lens: 62, why: 'The rings are 270,000 km across, and mostly only about 10 m thick', stand: { kind: 'rings', radii: 2.5, lift: 7, round: 62 } },
  { id: 'jupiter-from-io', name: 'Jupiter from Io', from: 'io', at: 'jupiter', lens: 42, orbitHours: 42.5, why: 'From Io, Jupiter is nearly forty full Moons wide', stand: { kind: 'horizon', height: 40, above: 13, low: 2.5 } },
  { id: 'saturn-from-iapetus', name: 'Saturn from Iapetus', from: 'iapetus', at: 'saturn', lens: 11, orbitHours: 1904, why: 'Its tilted path gives Iapetus a view of the rings the inner moons never get', stand: { kind: 'horizon', height: 60, above: 3, low: 1.4, aside: 1.2 } },
  { id: 'uranus-from-miranda', name: 'Uranus from Miranda', from: 'miranda', at: 'uranus', lens: 48, orbitHours: 33.9, why: 'Uranus is tipped right over on its side, and its moons circle it that way', stand: { kind: 'horizon', height: 15, above: 15, low: 3 } },
  { id: 'neptune-from-triton', name: 'Neptune from Triton', from: 'triton', at: 'neptune', lens: 24, orbitHours: 141, why: 'Triton is the only large moon that goes round its planet backwards', stand: { kind: 'horizon', height: 40, above: 6.5, low: 1.5 } },
  { id: 'pluto-and-charon', name: 'Pluto and Charon', from: 'pluto', at: 'charon', lens: 21, orbitHours: 153.3, why: 'Charon is half Pluto’s width, and they always show each other the same face', stand: { kind: 'pair', far: 3.4 } },
];

export interface Where { pos: (id: string) => V3; radius: (id: string) => number; sun: () => V3; ringPole: () => V3; north: V3; tall: () => boolean }
export interface Stand { eye: V3; look: V3; up: V3 }

const turned = (v: V3, axis: V3, deg: number): V3 => {
  const r = new THREE.Vector3(...v).applyAxisAngle(new THREE.Vector3(...axis), THREE.MathUtils.degToRad(deg));
  return [r.x, r.y, r.z];
};
/** the part of `v` square to the unit line `l`, or of `or` where there is hardly any */
const square = (v: V3, l: V3, or: V3): V3 => {
  const s = sub(v, scale(l, dot(v, l)));
  return len(s) > 0.15 * len(v) ? norm(s) : norm(sub(or, scale(l, dot(or, l))));
};
const D = Math.PI / 180;

/** where to stand and which way to look, this moment */
export function standAt(v: View, w: Where): Stand {
  const from = w.pos(v.from), at = w.pos(v.at), s = v.stand;
  if (s.kind === 'horizon') {
    const R = w.radius(v.from), h = s.height * 1000, line = norm(sub(at, from));
    // "up" is near the pole the worlds turn about, so bands and rings lie as we expect them, leaning towards the Sun so
    // that the ground under us is lit
    const up = square(add(w.north, scale(square(norm(sub(w.sun(), from)), line, w.north), 0.7)), line, w.north);
    const dip = Math.acos(R / (R + h));
    const a = -dip + s.above * D;
    const eye = add(from, scale(add(scale(up, Math.cos(a)), scale(line, Math.sin(a))), R + h));
    const to = norm(sub(at, eye)), over = square(up, to, w.north);
    let look = norm(sub(scale(to, Math.cos(s.low * D)), scale(over, Math.sin(s.low * D))));
    if (s.aside) look = turned(look, over, s.aside);
    return { eye, look, up: over };
  }
  if (s.kind === 'rings') {
    const pole = w.ringPole(), toS = norm(sub(w.sun(), from));
    const lit = dot(pole, toS) >= 0 ? 1 : -1;
    const flat = turned(square(toS, pole, w.north), pole, s.round);
    const eye = add(from, scale(add(scale(flat, Math.cos(s.lift * D)), scale(pole, lit * Math.sin(s.lift * D))), w.radius(v.from) * s.radii));
    // held with the lit face of the rings towards the bottom of the picture turned upward: we are "under" them
    const down = scale(pole, lit);
    let look = norm(sub(from, eye));
    look = turned(look, pole, 9);
    const up = square(turned(scale(down, -1), look, 12), look, w.north);
    look = norm(add(look, scale(up, 0.1))); // the planet sits low, the rings sweep over
    return { eye, look, up: square(up, look, w.north) };
  }
  // the two of them side by side (one above the other on an upright screen), seen mostly from the Sun's side
  const line = norm(sub(at, from)), mid = add(from, scale(sub(at, from), 0.45));
  const side = square(norm(sub(w.sun(), mid)), line, w.north);
  const eye = add(mid, scale(side, len(sub(at, from)) * s.far));
  const look = norm(sub(mid, eye));
  let up = norm(cross(line, look));
  if (dot(up, w.north) < 0) up = scale(up, -1);
  // upright: turned a quarter, a little off true so it does not look ruled
  if (w.tall()) up = turned(line, look, 12);
  return { eye, look, up };
}

/** the angle at the subject between the Sun and where we stand: 0 is full, 180 is new */
export const phaseOf = (v: View, w: Where) => {
  const at = w.pos(v.at), eye = standAt(v, w).eye;
  return Math.acos(Math.max(-1, Math.min(1, dot(norm(sub(w.sun(), at)), norm(sub(eye, at)))))) / D;
};
