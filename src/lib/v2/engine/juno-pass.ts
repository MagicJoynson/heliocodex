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
export const PASS_STILLS = [-BEFORE, -55 * 60, -2 * 60, 40 * 60, AFTER].map(secondAt);

const ease = (k: number) => { const c = Math.min(1, Math.max(0, k)); return c * c * (3 - 2 * c); };
const mix = (a: V3, b: V3, k: number): V3 => add(scale(a, 1 - k), scale(b, k));
const turn = (v: V3, axis: V3, a: number): V3 => add(add(scale(v, Math.cos(a)), scale(cross(axis, v), Math.sin(a))), scale(axis, dot(axis, v) * (1 - Math.cos(a))));

/** how the reader has moved the view: round the craft, up or down, and further off or nearer */
export interface Looking { yaw: number; pitch: number; zoom: number }

/** Where to stand and what to look at, all from Jupiter's middle. */
export function passShot(/** the clock's own date: it keeps whole milliseconds, in which the craft goes 58 m */ jd: number, toSun: V3, radius: number, tall: boolean, mine: Looking) {
  const craft = junoPassAt(jd)!, step = 2 / 86400, dt = (jd - CLOSEST) * 86400;
  const way = sub(junoPassAt(Math.min(rows[rows.length - 1][0], jd + step))!, junoPassAt(Math.max(rows[0][0], jd - step))!);
  const up = norm(craft), level = norm(sub(way, scale(up, dot(way, up)))), side = norm(cross(level, up));
  // to the Sun's side of the path, so that the clouds looked down on are the lit ones where there are any
  const lit = dot(side, toSun) >= 0 ? side : scale(side, -1);
  // close to: a little behind and above, the planet lying under the craft
  const behind = norm(add(add(scale(level, -0.72), scale(up, 0.6)), scale(lit, 0.34)));
  // far off: the whole of Jupiter with its path round it, half lit
  // (further off while Juno is further out, so that both are in the picture from the start)
  const reach = Math.max(1, len(craft) / radius / 3);
  const wide = scale(norm(add(add(scale(toSun, 0.75), scale(lit, 0.6)), [0, 0.2, 0])), radius * (tall ? 9 : 6) * reach);
  const off = sub(wide, craft), far = len(off);
  // down over the hour and more before, and held close for longer after: the pull back comes near the end
  const k = ease(dt < 0 ? (100 * 60 + dt) / (78 * 60) : (105 * 60 - dt) / (60 * 60));
  const near = 62 * (tall ? 1.5 : 1);
  const d = Math.exp(Math.log(far) * (1 - k) + Math.log(near) * k) * mine.zoom;
  // on the way down and back up, from over the craft, so that Jupiter stays in the picture behind it
  const across2 = norm(sub(toSun, scale(up, dot(toSun, up)))), tilt = 0.6 * Math.asin(Math.min(1, radius / len(craft)));
  // (that is: through the craft at the part of the disc the Sun is on)
  const over = norm(sub(scale(up, Math.cos(tilt)), scale(across2, Math.sin(tilt)))), low0 = ease((k - 0.6) * 2.5);
  // (going away it turns back to the side sooner, so that the south pole is never looked straight down on)
  let from = norm(mix(norm(mix(norm(off), over, ease(k * (dt > 0 ? 1.6 : 2.2)))), behind, low0));
  // what is in the middle: the planet far off, and close to, a point between the craft and the horizon ahead
  // far off, a third of the way from Jupiter's middle to Juno
  const toPlanet = norm(sub(scale(craft, -0.67), scale(from, d)));
  const toCraft = scale(from, -1), dip = Math.acos(Math.min(1, radius / len(craft)));
  const horizon = norm(add(scale(level, Math.cos(dip)), scale(up, -Math.sin(dip) - 0.1)));
  let look = norm(mix(toPlanet, norm(mix(toCraft, horizon, 0.3 * low0)), ease(k * 1.8)));
  // Juno is never let out of the picture: the aim strays from it by no more than part of the frame
  const off2 = Math.acos(Math.min(1, dot(look, toCraft))), most = (tall ? 0.2 : 0.36) - 0.06 * k;
  if (off2 > most) look = norm(mix(toCraft, look, most / off2));
  const top = norm(mix([0, 1, 0], norm(add(scale(level, 1 - low0), scale(up, low0))), ease((k - 0.1) * 2)));
  // on a tall screen, swinging down and back up, the aim drops toward Jupiter and leaves Juno high in the picture
  if (tall) {
    const gap = Math.acos(Math.min(1, Math.max(-1, dot(look, toPlanet)))), by = Math.min(gap, 0.35 * ease(k * 4) * Math.max(1 - low0, ease((dt - 15 * 60) / (20 * 60))));
    if (gap > 0.01) look = norm(mix(look, toPlanet, by / gap));
  }
  // and Jupiter is never let out of it either, going away: the aim strays from its middle by no more than this and its own size
  {
    const at = add(craft, scale(from, d)), mid = norm(scale(at, -1)), gap = Math.acos(Math.min(1, Math.max(-1, dot(look, mid))));
    const room = (tall ? 0.42 : 0.4) + 0.7 * Math.asin(Math.min(1, radius / len(at)));
    if (gap > room) look = norm(mix(mid, look, room / gap));
  }
  // far off on a wide screen, everything stands to the right, clear of the words
  look = turn(look, norm(sub(top, scale(look, dot(top, look)))), tall ? 0 : 0.17 * (1 - ease(k * 3)));
  // the reader's own turning, about the craft: what is in the picture stays in its place and the world goes round
  const flat = norm(sub(top, scale(look, dot(top, look)))), across = norm(cross(look, flat));
  const twist = (v: V3) => turn(turn(v, across, mine.pitch), flat, mine.yaw);
  from = twist(from); look = twist(look);
  const lean = twist(flat);
  let eye = add(craft, scale(from, d));
  // never down among the clouds
  const low = radius * 1.012;
  if (len(eye) < low) eye = scale(norm(eye), low);
  return { eye, look, up: lean, mark: 1 - ease((k - 0.55) * 4), path: 1 - ease((k - 0.35) * 2.5), near: ease(k * 3) };
}
