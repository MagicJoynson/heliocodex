// Voyager 2 past Neptune and Triton, 25 August 1989, played fast: in from the lit side, over the north pole in the
// dark, out past Triton and looking back. The places are JPL's; the clock and the camera are worked out from the
// seconds gone, and nothing here touches the page.
import { add, cross, dot, len, norm, scale, sub, type V3 } from './vec';
import { belowWords } from './ride-pace';
import pass from '../../../data/voyager-neptune.json';

/** where something is in a table of places from Neptune's middle, metres, while the table covers the date */
function from(rows: number[][], jd: number): V3 | null {
  if (jd < rows[0][0] || jd > rows[rows.length - 1][0]) return null;
  let lo = 0, hi = rows.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (rows[m][0] < jd) lo = m; else hi = m; }
  const a = rows[lo], b = rows[hi], d = b[0] - a[0], h = d * 86400, s = Math.min(1, Math.max(0, (jd - a[0]) / d)), s2 = s * s, s3 = s2 * s;
  const [x, y, z] = [1, 2, 3].map((n) => ((2 * s3 - 3 * s2 + 1) * a[n] + (s3 - 2 * s2 + s) * h * a[n + 3] + (-2 * s3 + 3 * s2) * b[n] + (s3 - s2) * h * b[n + 3]) * 1000);
  return [x, z, -y]; // ecliptic to the engine's axes
}
export const voyagerAt = (jd: number) => from(pass.voyager, jd);
export const tritonAt = (jd: number) => from(pass.moon, jd);
export const voyagerPath = (): V3[] => pass.voyager.map((r) => voyagerAt(r[0])!);

// Triton is looked at before the craft reaches it, while its day side still faces the camera: closest to it, at 09:10,
// the craft was round on the night side
const CLOSEST = pass.closest, TRITON = 250 * 60;
const BEFORE = 5 * 3600, AFTER = 380 * 60;
/** how many times faster than life: slowest at the two close moments */
// (and faster again over the two stretches where neither world is much to look at: turning to Triton, and turning back)
const hurry = (dt: number, from: number, to: number) => (dt > from && dt < to ? 1 + 1.4 * Math.sin((Math.PI * (dt - from)) / (to - from)) : 1);
const rateAt = (dt: number) => Math.min(1500, 90 + Math.min(Math.abs(dt), Math.abs(dt - TRITON)) / 3.5) * hurry(dt, 25 * 60, 150 * 60) * hurry(dt, TRITON + 8 * 60, TRITON + 80 * 60);
const track: number[] = [-BEFORE];
while (track[track.length - 1] < AFTER) { const t = track[track.length - 1]; track.push(t + rateAt(t + rateAt(t) / 40) / 20); }
export const SECONDS = (track.length - 1) / 20;
const dtAt = (s: number) => {
  const i = Math.min(track.length - 2, Math.max(0, Math.floor(s * 20)));
  return Math.min(AFTER, track[i] + (track[i + 1] - track[i]) * Math.min(1, Math.max(0, s * 20 - i)));
};
/** what the picture is mostly of, `s` seconds in, and what has to be said about it: in full, and on a phone */
export const moment = (s: number) => {
  const dt = dtAt(s), i = dt < -35 * 60 ? 0 : dt < 100 * 60 ? 1 : dt < TRITON + 17 * 60 ? 2 : 3;
  return {
    words: ['Clouds and dark spot drawn; its longitude is not real.', 'Clouds and the thin haze are simulated.',
      'Triton through a long lens; its dark north is not mapped.', 'Long lens. The rings are drawn wider and brighter than they are.'][i],
    short: ['clouds drawn', 'haze simulated', 'long lens, north unmapped', 'long lens, rings brightened'][i],
  };
};
/** how far the rings show: only looking back, with the Sun beyond them */
export const ringsAt = (s: number) => ease((dtAt(s) - TRITON - 20 * 60) / (45 * 60));
/** the drawn dark spot shows on the way in; it has turned into the night before the craft looks back */
export const spotAt = (s: number) => 1 - ease((dtAt(s) - 40 * 60) / (60 * 60));
/** how far a long lens is in use, 0 to 1: the soft far lights of the sky are put away for it, or they swell to smudges */
export const longAt = (s: number) => ease((dtAt(s) - 25 * 60) / (45 * 60));
/** the moment the approach is looked at, a Julian date: the drawn dark spot is put where it faces the camera then */
export const APPROACH = CLOSEST - (100 * 60) / 86400;
export const date = (s: number) => CLOSEST + dtAt(s) / 86400;
export const rate = (s: number) => Number(rateAt(dtAt(s)).toPrecision(2));
const secondAt = (dt: number) => { const i = track.findIndex((t) => t >= dt); return (i < 0 ? track.length - 1 : i) / 20; };
/** approach, closest to Neptune, Triton, looking back */
export const STILLS = [-100 * 60, -3 * 60, TRITON, AFTER].map(secondAt);

const ease = (k: number) => { const c = Math.min(1, Math.max(0, k)); return c * c * (3 - 2 * c); };
const mix = (a: V3, b: V3, k: number): V3 => add(scale(a, 1 - k), scale(b, k));
const turn = (v: V3, axis: V3, a: number): V3 => add(add(scale(v, Math.cos(a)), scale(cross(axis, v), Math.sin(a))), scale(axis, dot(axis, v) * (1 - Math.cos(a))));

/** Where to stand and what to look at, all from Neptune's middle. */
export function shot(jd: number, toSun: V3, radius: number, tall: boolean, /** the ordinary lens for this shape of picture, degrees */ base: number, mine: { yaw: number; pitch: number; zoom: number }) {
  const craft = voyagerAt(jd)!, moon = tritonAt(jd)!, dt = (jd - CLOSEST) * 86400;
  const up = norm(craft);
  // (a long lens: the craft stands the same way off the middle of the picture)
  const M = 60, half = (deg: number) => Math.tan((deg * Math.PI) / 360);
  // a long lens for the two far-off worlds; the camera stands back by as much, so that the craft keeps its size and place
  const toMoon = ease((dt - 20 * M) / (80 * M)), toBack = ease((dt - TRITON - 10 * M) / (45 * M));
  const triton = tall ? 9 : 5.8; // (degrees)
  const lens = (Math.atan(Math.exp(Math.log(half(base)) * (1 - toMoon) + (Math.log(half(triton)) * (1 - toBack) + Math.log(half(18)) * toBack) * toMoon)) * 360) / Math.PI;
  const long = half(base) / half(lens);
  // a view with the craft in front of a world: the camera beyond the craft from it, a little to one side and above
  const past = (world: V3, side = tall ? 0.16 : 0.32, rise = tall ? -0.2 : -0.1) => {
    const away = norm(sub(craft, world)), right = norm(cross([0, 1, 0], away));
    const higher = norm(cross(away, right)); // up the screen: the craft ends far south, where north alone would not do
    const eye = norm(add(add(away, scale(right, side / long)), scale(higher, rise / long)));
    return { from: eye, look: scale(away, -1), top: [0, 1, 0] as V3 };
  };
  // close over the pole, which was in darkness: behind and above, looking toward the dawn along the horizon
  const over = () => {
    const dawn = norm(sub(toSun, scale(up, dot(toSun, up)))), dip = Math.acos(Math.min(1, radius / len(craft)));
    const eye = norm(add(add(scale(dawn, -0.72), scale(up, 0.6)), scale(cross(dawn, up), tall ? 0.03 : 0.3)));
    const horizon = norm(add(scale(dawn, Math.cos(dip)), scale(up, -Math.sin(dip) - 0.06)));
    return { from: eye, look: norm(mix(scale(eye, -1), horizon, 0.3)), top: up };
  };
  const blend = (a: ReturnType<typeof past>, b: ReturnType<typeof past>, k: number) =>
    ({ from: norm(mix(a.from, b.from, k)), look: norm(mix(a.look, b.look, k)), top: norm(mix(a.top, b.top, k)) });
  const atTriton = () => past(moon, tall ? 0.08 : 0.47, tall ? -0.42 : -0.17), back = () => past([0, 0, 0], tall ? 0.03 : 0.28, tall ? -0.46 : -0.09);
  let v = past([0, 0, 0]);
  if (dt > -45 * M) v = blend(v, over(), ease((dt + 45 * M) / (35 * M)));
  if (dt > 8 * M) v = blend(over(), atTriton(), ease((dt - 8 * M) / (72 * M)));
  if (dt > TRITON + 10 * M) v = blend(atTriton(), back(), toBack);
  // through the two turns the craft is held inside the middle of the picture, clear of its edges and the bar above
  {
    const level = norm(sub(v.top, scale(v.look, dot(v.top, v.look)))), right = norm(cross(v.look, level));
    const there = scale(v.from, -1), deep = dot(there, v.look);
    const out = deep <= 0 ? 9 : Math.max(Math.abs(dot(there, right)) / (tall ? 0.46 : 1.6), Math.abs(dot(there, level))) / deep / half(lens) / 0.66;
    if (out > 1) v = { ...v, look: norm(mix(there, v.look, 1 / out)) };
  }
  if (!tall) v = { ...v, look: belowWords(v.look, v.top, scale(v.from, -1), half(lens)) };
  const flat = norm(sub(v.top, scale(v.look, dot(v.top, v.look)))), across = norm(cross(v.look, flat));
  const twist = (x: V3) => turn(turn(x, across, mine.pitch), flat, mine.yaw);
  const stand = twist(v.from), look = twist(v.look);
  let eye = add(craft, scale(stand, (tall ? 62 : 40) * long * mine.zoom));
  if (len(eye) < radius * 1.012) eye = scale(norm(eye), radius * 1.012);
  return { eye, look, up: twist(flat), lens };
}
