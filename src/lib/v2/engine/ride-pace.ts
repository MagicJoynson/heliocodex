// A ride's camera is composed shot by shot, and between two shots it can swing round far faster than is comfortable to
// watch. Rather than change the pictures, the ride eases through those moments: this says how fast to play each second
// (1 is as written, less is slower) so that the view never turns or rolls faster than the limit.
import { add, cross, dot, norm, scale, sub, type V3 } from './vec';

/** a little inside the 60 degrees a second that the ride check holds the rides to */
const MOST = 52;
const HZ = 30, REACH = Math.round(HZ * 0.6); // the ease in and out of a slow stretch, either side

export function ridePace(seconds: number, camera: (s: number) => { look: V3; up: V3 }): (s: number) => number {
  const need: number[] = [], N = Math.ceil(seconds * HZ);
  let was: { look: V3; up: V3 } | null = null;
  const angle = (a: V3, b: V3) => (Math.acos(Math.min(1, dot(a, b))) * 180) / Math.PI;
  for (let i = 0; i <= N; i++) {
    const c = camera(Math.min(seconds, i / HZ)), look = norm(c.look), up = norm(sub(c.up, scale(look, dot(c.up, look))));
    need.push(was ? Math.max(1, (Math.max(angle(look, was.look), angle(up, was.up)) * HZ) / MOST) : 1);
    was = { look, up };
  }
  // the worst within reach, then the average within reach: smooth, and never less than any one moment asked for
  const worst = need.map((_, i) => Math.max(...need.slice(Math.max(0, i - REACH), i + REACH + 1)));
  const smooth = worst.map((_, i) => { let sum = 0; for (let k = -REACH; k <= REACH; k++) sum += worst[Math.min(N, Math.max(0, i + k))]; return sum / (2 * REACH + 1); });
  return (s) => { const at = Math.min(N, Math.max(0, s * HZ)), i = Math.floor(at), j = Math.min(N, i + 1); return 1 / (smooth[i] + (smooth[j] - smooth[i]) * (at - i)); };
}

/** On a wide screen the top left holds the place, Back and the caption. Where the craft would pass behind them, the view
    is tipped up so that it goes below, eased down to the limit and never bumped. `there` is the way from the eye to the
    craft, `half` the tangent of half the lens's height; the answer is where to look. */
export function belowWords(look: V3, up: V3, there: V3, half: number): V3 {
  const level = norm(sub(up, scale(look, dot(up, look)))), right = norm(cross(look, level));
  const deep = dot(there, look), x = dot(there, right) / deep / half, y = dot(there, level) / deep / half;
  // (x and y are in halves of the picture's height from its middle; right of the middle the craft may stand higher)
  const k = Math.min(1, Math.max(0, x / 0.5)), most = 0.66 * k * k * (3 - 2 * k), soft = 0.08; // (on the left the note stands lowest, under the "Back to" button)
  if (deep <= 0 || y <= most - soft) return look;
  const by = Math.atan(y * half) - Math.atan((most - soft * Math.exp(-(y - most + soft) / soft)) * half);
  return add(scale(look, Math.cos(by)), scale(level, Math.sin(by)));
}
