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
  /** a few words for the second line of a phone, where the distance would be */
  line: string;
  /** what else to own up to in the longer note */
  aside?: string;
  /** said instead when the view is of the south */
  whySouth?: string;
  /** what you stand on or beside, and what you look at */
  from: string;
  at: string;
  /** degrees the shorter side of the screen takes in: small is a long lens */
  lens: number; /** the subject is shown this much brighter, as a camera set for it would */ lift?: number; /** the date is before today's city lights */ noLamps?: boolean; /** stand over the side of this moon that faces back along its path, which for Iapetus is the bright one */ trailing?: boolean;
  /** a fixed moment, or the hours one orbit takes, so a time near now with the subject well lit can be picked */
  time?: string;
  orbitHours?: number;
  stand:
    | { kind: 'ground' /* standing on the moon itself, where the head turns and the eye stays put: ground-view.ts */ }
    | { kind: 'horizon'; height: number /* km */; above: number /* degrees from the horizon to the subject's middle */; low: number /* degrees the middle of the picture lies under the subject */; aside?: number; round?: number }
    | { kind: 'rings'; radii: number; lift: number; round: number }
    | { kind: 'pair'; radii: number; off: number /* times the distance between them */ }
    | { kind: 'spot'; height: number /* km straight above Jupiter's Great Red Spot */ }
    | { kind: 'shadow'; moon?: string /* whose shadow, if not the Moon's */; earthward?: boolean /* stand toward the Earth, as a telescope looks, not straight over it */; radii: number /* from the planet's middle */; run: number /* minutes before the view's time that the shadow starts running in */; out: number /* and minutes after it that it can be run on for */ }
    | { kind: 'transit' /* from beside the Earth, straight at the Sun */ }
    | { kind: 'shade'; km: number /* out along the planet's shadow, looking back past it at the Sun and the Earth */ }
    | { kind: 'craft' /* where a spacecraft was, looking at the subject */ }
    // over a lit town at midnight, looking to the magnetic pole; `south` is used when northern nights are too light
    | { kind: 'lights'; height: number /* km */; north: [number, number]; south: [number, number] }
    | { kind: 'sunrise'; radii: number; behind: number /* degrees off the line from the Sun */; dip: number /* degrees the look lies below it */ };
}

export const VIEWS: View[] = [
  { id: 'northern-lights', name: 'Northern lights', line: 'At midnight', from: 'earth', at: 'earth', lens: 58, why: 'Northern lights ring the magnetic pole. Drawn, not tonight’s', whySouth: 'Southern lights ring the magnetic pole. Drawn, not tonight’s', stand: { kind: 'lights', height: 1300, north: [37, 14], south: [-28, 141] } },
  { id: 'earthrise', line: 'Apollo 8, 24 December 1968', name: 'Earthrise', from: 'moon', at: 'earth', lens: 13, lift: 1.8, noLamps: true, time: '1968-12-24T16:38:00Z', why: 'The Earth on the day Apollo 8’s crew photographed it rising over the Moon', stand: { kind: 'horizon', height: 1700, above: 4, low: 1.2, aside: 1.6 } },
  { id: 'earth-sunrise', line: 'Sunrise, from space', name: 'Earth sunrise', from: 'earth', at: 'earth', lens: 55, why: 'The Sun coming up past the edge of the Earth, seen from about 10,000 km above it', stand: { kind: 'sunrise', radii: 2.6, behind: 23.6, dip: 9 } },
  { id: 'eclipse-2027', line: 'Eclipse, 2 August 2027', name: 'The Moon’s shadow', from: 'earth', at: 'earth', lens: 44, noLamps: true, time: '2027-08-02T10:07:00Z', why: 'On 2 August 2027 the Moon’s shadow crosses southern Egypt, where the Sun is wholly hidden for over six minutes', aside: 'The shadow is drawn a little darker than life, and the clouds are not that day’s', stand: { kind: 'shadow', radii: 3.1, run: 90, out: 110 } },
  { id: 'venus-transit', name: 'Transit of Venus', line: 'Transit of Venus, 2012', from: 'earth', at: 'sun', lens: 0.74, time: '2012-06-06T01:29:00Z', why: '6 June 2012: Venus crossing the Sun, as small as it looked. Never look at the Sun without eye protection', aside: 'Venus is about a thirtieth as wide as the Sun here. It will not cross again until 2117. The Sun is drawn plain, without the spots it had that day', stand: { kind: 'transit' } },
  { id: 'earth-smiled', name: 'The day the Earth smiled', line: 'Earth from Saturn, 2013', from: 'saturn', at: 'earth', lens: 17, time: '2013-07-19T21:27:00Z', why: '19 July 2013: Cassini looked back past Saturn at the Earth, and people were asked to wave. This place is ours, not Cassini’s', aside: 'The light on Saturn and its rings is our drawing, after Cassini’s picture. The Earth and Mars are drawn brighter than they would look', stand: { kind: 'shade', km: 1_200_000 } },
  { id: 'pale-blue-dot', name: 'Pale Blue Dot', line: 'Earth from Voyager 1, 1990', from: 'craft:voyager-1', at: 'earth', lens: 2.6, time: '1990-02-14T04:48:00Z', why: '14 February 1990: Voyager 1 looked back from 6 billion km and saw the Earth as less than one dot of its picture', aside: 'We draw the point large enough to see, and leave out the other planets and the streaks of light in the photograph', stand: { kind: 'craft' } },
  { id: 'io-shadow', name: 'Io’s shadow on Jupiter', line: 'Io’s shadow, 19 January 2027', from: 'jupiter', at: 'jupiter', lens: 0.95, time: '2027-01-19T20:19:00Z', why: '19 January 2027, about 20:55 in Britain: Io’s shadow in the middle of Jupiter, low in the east', aside: 'The clock shows 20:19, when the shadow is there; its light takes 36 minutes to reach us. We look from the Earth’s side, far nearer than any telescope. Jupiter’s clouds are our usual picture, not that night’s', stand: { kind: 'shadow', moon: 'io', earthward: true, radii: 150, run: 55, out: 60 } },
  { id: 'great-red-spot', line: 'The Great Red Spot', name: 'Great Red Spot', from: 'jupiter', at: 'jupiter', lens: 55, why: 'A storm wider than the Earth, 21 degrees south of Jupiter’s equator', stand: { kind: 'spot', height: 41_000 } },
  { id: 'saturn-rings', line: 'Under the rings', name: 'Under Saturn’s rings', from: 'saturn', at: 'saturn', lens: 62, why: 'The rings are 270,000 km across, and mostly only about 10 m thick', stand: { kind: 'rings', radii: 2.5, lift: 7, round: 62 } },
  { id: 'jupiter-from-io', line: 'Seen from Io', name: 'Jupiter from Io', from: 'io', at: 'jupiter', lens: 42, orbitHours: 42.5, why: 'From Io, Jupiter is nearly forty full Moons wide', stand: { kind: 'horizon', height: 1800, above: 14, low: 3 } },
  { id: 'saturn-from-iapetus', line: 'Seen from Iapetus', name: 'Saturn from Iapetus', from: 'iapetus', at: 'saturn', lens: 8, orbitHours: 1904, trailing: true, why: 'Its tilted path gives Iapetus a view of the rings the inner moons never get', stand: { kind: 'horizon', height: 3000, above: 2.6, low: 1 } },
  { id: 'neptune-from-triton', line: 'Seen from Triton', name: 'Neptune from Triton', from: 'triton', at: 'neptune', lens: 24, orbitHours: 141, why: 'Triton is the only large moon that goes round its planet backwards', stand: { kind: 'horizon', height: 1400, above: 7, low: 1.5, round: 90 } },
  { id: 'pluto-and-charon', line: 'With Charon', name: 'Pluto and Charon', from: 'pluto', at: 'charon', lens: 32, orbitHours: 153.3, why: 'Charon is half Pluto’s width, and they always show each other the same face', stand: { kind: 'pair', radii: 4.4, off: 22 } },
  { id: 'europa-ground', line: 'Standing on Europa', name: 'Standing on Europa', from: 'europa', at: 'jupiter', lens: 48, time: '2027-02-11T08:00:00Z', why: 'Jupiter from Europa, seen from 17 m up. The ground is drawn, and the stars are brighter than eyes would see them', stand: { kind: 'ground' } },
  { id: 'enceladus-ground', line: 'Standing on Enceladus', name: 'Standing on Enceladus', from: 'enceladus', at: 'saturn', lens: 48, time: '2027-02-12T08:00:00Z', why: 'Near Enceladus’s south pole. Its jets rise here; they are not drawn. The ground is drawn and the stars brightened', stand: { kind: 'ground' } },
];

export interface Where { pos: (id: string) => V3; radius: (id: string) => number; sun: () => V3; ringPole: () => V3; spot: () => V3; /** straight up from a place on the Earth, now */ ground: (lat: number, lon: number) => V3; north: V3; tall: () => boolean }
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

/** where the lights are watched from: the north, unless the Sun stands so far north that its nights there are too light */
export const lightsSpot = (s: Extract<View['stand'], { kind: 'lights' }>, w: Where): [number, number] =>
  dot(norm(sub(w.sun(), w.pos('earth'))), w.ground(90, 0)) > Math.sin(10 * D) ? s.south : s.north;

/** where to stand and which way to look, this moment */
export function standAt(v: View, w: Where): Stand {
  const from = w.pos(v.from), at = w.pos(v.at), s = v.stand;
  if (s.kind === 'horizon') {
    const R = w.radius(v.from), h = s.height * 1000, line = norm(sub(at, from));
    // "up" is near the pole the worlds turn about, so bands and rings lie as we expect them, leaning towards the Sun so
    // that the ground under us is lit
    // `round` carries us along the edge of the moon, to stand over better mapped or brighter ground
    const up = v.trailing ? square(cross(w.north, line), line, w.north) : turned(square(add(w.north, scale(square(norm(sub(w.sun(), from)), line, w.north), 0.7)), line, w.north), line, s.round ?? 0);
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
  if (s.kind === 'lights') {
    const [lat, lon] = lightsSpot(s, w), out = w.ground(lat, lon), R = w.radius(v.from), h = s.height * 1000;
    const eye = add(from, scale(out, R + h));
    // the magnetic pole of that half of the world (IGRF-14, as aurora.ts)
    const to = square(lat > 0 ? w.ground(80.8, -72.8) : w.ground(-80.8, 107.2), out, w.north);
    const dip = Math.acos(R / (R + h));
    const look = norm(sub(scale(to, Math.cos(dip)), scale(out, Math.sin(dip))));
    return { eye, look, up: square(out, look, w.north) };
  }
  if (s.kind === 'spot') {
    const out = w.spot(), eye = add(from, scale(out, w.radius(v.from) + s.height * 1000));
    return { eye, look: scale(out, -1), up: square(w.north, out, w.north) };
  }
  if (s.kind === 'shadow') {
    // where the line from the Sun through the Moon meets the ground (or passes closest to it)
    const moon = w.pos(s.moon ?? 'moon'), d = norm(sub(moon, w.sun())), R = w.radius(v.from);
    const t = dot(sub(from, moon), d), near = add(moon, scale(d, t)), miss = len(sub(near, from));
    const spot = miss < R ? sub(near, scale(d, Math.sqrt(R * R - miss * miss))) : near;
    const out = norm(sub(s.earthward ? w.pos('earth') : spot, from));
    return { eye: add(from, scale(out, R * s.radii)), look: scale(out, -1), up: square(w.north, out, w.north) };
  }
  if (s.kind === 'transit') {
    const look = norm(sub(w.sun(), from));
    return { eye: add(from, scale(look, w.radius(v.from) * 3)), look, up: square(w.north, look, w.north) };
  }
  if (s.kind === 'shade') {
    const away = norm(sub(from, w.sun())), eye = add(from, scale(away, s.km * 1000));
    // the planet in the middle, leaning a little to the Earth so that both are in the picture
    const a = norm(sub(from, eye)), look = norm(add(a, scale(sub(norm(sub(at, eye)), a), 0.25)));
    return { eye, look, up: square(w.ringPole(), look, w.north) };
  }
  if (s.kind === 'craft') {
    // a little ahead of the craft, so that it is not in its own picture
    const look = norm(sub(at, from));
    return { eye: add(from, scale(look, 2000)), look, up: square(w.north, look, w.north) };
  }
  if (s.kind === 'sunrise') {
    // over the night side, just far enough round that the Sun is coming past the edge
    const sun = norm(sub(w.sun(), from)), north = square(w.north, sun, w.north), t = s.behind * D, d = s.dip * D;
    const eye = add(from, scale(sub(scale(north, Math.sin(t)), scale(sun, Math.cos(t))), w.radius(v.from) * s.radii));
    const look = norm(sub(scale(sun, Math.cos(d)), scale(north, Math.sin(d))));
    return { eye, look, up: square(north, look, w.north) };
  }
  // (standing on the moon itself has its own eye: ground-view.ts)
  if (s.kind === 'ground') return { eye: from, look: norm(sub(at, from)), up: w.north };
  // close behind the nearer one, the other beyond its edge, seen from the Sun's side of the line between them
  const line = norm(sub(at, from)), side = square(norm(sub(w.sun(), from)), line, w.north);
  const t = s.off * D, eye = add(from, scale(sub(scale(side, Math.sin(t)), scale(line, Math.cos(t))), w.radius(v.from) * s.radii));
  const a = norm(sub(from, eye)), b = norm(sub(at, eye));
  const look = norm(add(a, scale(sub(b, a), 0.55)));
  // on a wide screen the two lie across it, a little off level; on an upright one, one above the other
  const apart = square(sub(b, a), look, w.north), flat = square(w.north, apart, side);
  const up = w.tall() ? turned(apart, look, 12) : turned(square(flat, look, side), look, 16);
  return { eye, look, up };
}

/** the angle at the subject between the Sun and where we stand: 0 is full, 180 is new */
export const phaseOf = (v: View, w: Where) => {
  const at = w.pos(v.at), eye = standAt(v, w).eye;
  return Math.acos(Math.max(-1, Math.min(1, dot(norm(sub(w.sun(), at)), norm(sub(eye, at)))))) / D;
};
