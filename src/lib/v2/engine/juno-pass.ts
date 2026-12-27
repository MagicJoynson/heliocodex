// Juno's first close pass over Jupiter, 27 August 2016, played fast: from far out, over the north pole, down past the
// cloud tops and away over the south. The places are JPL's; the clock and the camera are worked out from the seconds
// gone, and nothing here touches the page.
import { add, cross, dot, len, norm, scale, sub, type V3 } from './vec';
import pass from '../../../data/juno-pass.json';

const rows = pass.rows as number[][];
const CLOSEST = pass.closest;
/** how long before and after the closest moment the ride runs, seconds of the craft's own time */
const BEFORE = 3 * 3600, AFTER = 2.5 * 3600;

/** where Juno is from the middle of Jupiter, metres, while the table covers the date */
export function junoPassAt(jd: number): V3 | null {
  if (jd < rows[0][0] || jd > rows[rows.length - 1][0]) return null;
  let lo = 0, hi = rows.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (rows[m][0] < jd) lo = m; else hi = m; }
  const a = rows[lo], b = rows[hi], d = b[0] - a[0], h = d * 86400, s = Math.min(1, Math.max(0, (jd - a[0]) / d)), s2 = s * s, s3 = s2 * s;
  const [x, y, z] = [1, 2, 3].map((n) => ((2 * s3 - 3 * s2 + 1) * a[n] + (s3 - 2 * s2 + s) * h * a[n + 3] + (-2 * s3 + 3 * s2) * b[n] + (s3 - s2) * h * b[n + 3]) * 1000);
  return [x, z, -y]; // ecliptic to the engine's axes
}
/** the path for the drawn line, in the engine's axes */
export const junoPath = (): V3[] => rows.map((r) => junoPassAt(r[0])!);

/** how many times faster than life the clock runs, `dt` seconds from the closest moment: slowest there */
const rateAt = (dt: number) => Math.min(900, 50 + Math.abs(dt) / 5);
// the clock's way through the pass, a twentieth of a second at a time
const track: number[] = [-BEFORE];
while (track[track.length - 1] < AFTER) { const t = track[track.length - 1]; track.push(t + rateAt(t + rateAt(t) / 40) / 20); }
export const PASS_SECONDS = (track.length - 1) / 20;
/** seconds of the craft's time from the closest moment, `s` seconds into the ride */
const dtAt = (s: number) => {
  const i = Math.min(track.length - 2, Math.max(0, Math.floor(s * 20)));
  return Math.min(AFTER, track[i] + (track[i + 1] - track[i]) * Math.min(1, Math.max(0, s * 20 - i)));
};
export const passDate = (s: number) => CLOSEST + dtAt(s) / 86400;
/** how many times faster than life, to two figures */
export const passRate = (s: number) => Number(rateAt(dtAt(s)).toPrecision(2));
/** the seconds into the ride at which the clock stands `dt` seconds from the closest moment */
const secondAt = (dt: number) => { const i = track.findIndex((t) => t >= dt); return (i < 0 ? track.length - 1 : i) / 20; };
/** the pictures for anyone who asks for less motion: far out, over the north, closest, over the south, going away */
export const PASS_STILLS = [-BEFORE, -30 * 60, -2 * 60, 40 * 60, AFTER].map(secondAt);

const ease = (k: number) => { const c = Math.min(1, Math.max(0, k)); return c * c * (3 - 2 * c); };
const mix = (a: V3, b: V3, k: number): V3 => add(scale(a, 1 - k), scale(b, k));
const turn = (v: V3, axis: V3, a: number): V3 => add(add(scale(v, Math.cos(a)), scale(cross(axis, v), Math.sin(a))), scale(axis, dot(axis, v) * (1 - Math.cos(a))));

/** how the reader has moved the view: round the craft, up or down, and further off or nearer */
export interface Looking { yaw: number; pitch: number; zoom: number }

/** which way the camera faces and which way is up in the picture, with the way from it to the craft */
interface Frame { look: V3; up: V3; toCraft: V3 }
/** partway from one frame to another by the shortest turn, `k` from 0 to 1; the craft slides from its place in one
    picture to its place in the other, so it can never leave the picture on the way */
function between(a: Frame, b: Frame, k: number): Frame {
  const axes = (f: Frame): V3[] => { const up = norm(sub(f.up, scale(f.look, dot(f.up, f.look)))); return [cross(f.look, up), up, f.look]; };
  const A = axes(a), B = axes(b);
  const axis = A.reduce<V3>((sum, v, i) => add(sum, cross(v, B[i])), [0, 0, 0]), cos = (A.reduce((sum, v, i) => sum + dot(v, B[i]), 0) - 1) / 2;
  const by = Math.acos(Math.min(1, Math.max(-1, cos))) * k, C = len(axis) > 1e-9 ? A.map((v) => turn(v, norm(axis), by)) : A;
  const seen = norm(mix(A.map((v) => dot(v, a.toCraft)) as V3, B.map((v) => dot(v, b.toCraft)) as V3, k));
  return { look: C[2], up: C[1], toCraft: norm(C.reduce<V3>((sum, v, i) => add(sum, scale(v, seen[i])), [0, 0, 0])) };
}

/** Where to stand and what to look at, all from Jupiter's middle. */
export function passShot(/** the clock's own date: it keeps whole milliseconds, in which the craft goes 58 m */ jd: number, toSun: V3, radius: number, tall: boolean, mine: Looking) {
  const craft = junoPassAt(jd)!, step = 2 / 86400, dt = (jd - CLOSEST) * 86400;
  const way = sub(junoPassAt(Math.min(rows[rows.length - 1][0], jd + step))!, junoPassAt(Math.max(rows[0][0], jd - step))!);
  const up = norm(craft), level = norm(sub(way, scale(up, dot(way, up)))), side = norm(cross(level, up));
  // to the Sun's side of the path, so that the clouds looked down on are the lit ones where there are any
  const lit = dot(side, toSun) >= 0 ? side : scale(side, -1);

  // far off: the whole of Jupiter with its path round it, half lit
  // (further off while Juno is further out, so that both are in the picture from the start)
  const reach = Math.max(1, len(craft) / radius / 3);
  const off = sub(scale(norm(add(add(scale(toSun, 0.75), scale(lit, 0.6)), [0, 0.2, 0])), radius * (tall ? 9 : 6) * reach), craft), far = len(off);
  const wide: Frame = { look: norm(sub(scale(craft, -0.67), off)), up: [0, 1, 0], toCraft: norm(scale(off, -1)) };
  // on a wide screen everything stands to the right, clear of the words
  if (!tall) wide.look = turn(wide.look, norm(sub(wide.up, scale(wide.look, dot(wide.up, wide.look)))), 0.17);

  // close to: a little behind and above, the planet lying under the craft, and in the middle a point between it and the horizon ahead
  const toCraft = scale(norm(add(add(scale(level, -0.72), scale(up, 0.6)), scale(lit, 0.34))), -1), dip = Math.acos(Math.min(1, radius / len(craft)));
  const close: Frame = { look: norm(mix(toCraft, norm(add(scale(level, Math.cos(dip)), scale(up, -Math.sin(dip) - 0.1))), 0.3)), up, toCraft };
  const middle = scale(up, -1), drop = (to: number) => { const gap = Math.acos(Math.min(1, dot(close.look, middle))); if (gap > to) close.look = norm(mix(middle, close.look, to / gap)); };
  // going away, on a tall screen, the aim drops toward Jupiter and leaves Juno high in the picture
  if (tall) drop(Math.acos(Math.min(1, dot(close.look, middle))) - 0.13 * ease((dt - 15 * 60) / (20 * 60)));
  // and Jupiter is never let out of it: the aim strays from its middle by no more than this and its own size
  drop((tall ? 0.42 : 0.4) + 0.7 * Math.asin(Math.min(1, radius / len(craft))));

  // down over the two hours before, held close for longer after, and back out by the end: any quicker and the view whips round
  const k = ease(dt < 0 ? (130 * 60 + dt) / (108 * 60) : (140 * 60 - dt) / (100 * 60));
  const d = Math.exp(Math.log(far) * (1 - k) + Math.log(62 * (tall ? 1.5 : 1)) * k) * mine.zoom;
  let { look, up: top, toCraft: from } = between(wide, close, k);
  // on the way down and back up Jupiter is kept in the picture too: camera and craft are turned together, about the craft
  // (by where Jupiter stands from the craft, which changes slowly, so the turning is slow as well)
  const gap = Math.acos(Math.min(1, Math.max(-1, dot(look, middle)))), most = (tall ? 0.42 : 0.4) + 0.7 * Math.asin(Math.min(1, radius / len(craft)));
  if (gap > most) {
    const axis = norm(cross(look, middle)), by = (gap - most) * ease(k * (tall ? 3 : 9));
    look = turn(look, axis, by); top = turn(top, axis, by); from = turn(from, axis, by);
  }

  // the reader's own turning, about the craft: what is in the picture stays in its place and the world goes round
  const across = norm(cross(look, top)), flat = top;
  const twist = (v: V3) => turn(turn(v, across, mine.pitch), flat, mine.yaw);
  from = twist(from); look = twist(look); top = twist(top);
  let eye = sub(craft, scale(from, d));
  // never down among the clouds
  const low = radius * 1.012;
  if (len(eye) < low) eye = scale(norm(eye), low);
  return { eye, look, up: top, mark: 1 - ease((k - 0.8) * 5), path: 1 - ease((k - 0.35) * 2.5), near: ease(k * 3) };
}
