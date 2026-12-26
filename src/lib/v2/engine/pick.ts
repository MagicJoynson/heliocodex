// What can be seen is what can be picked: a tap never goes to a world that another one, or Saturn's rings, hides.
// Places are measured from the camera, in the engine's frame, metres.
import { dot, len, scale, type V3 } from './vec';

export type Ball = { id: string; to: V3; radius: number };
/** a flat ring about a ball, from \`inner\` to \`outer\` metres from its centre */
export type Ring = { to: V3; pole: V3; inner: number; outer: number };

/** metres along a direction of unit length to the face of a ball, Infinity where it is missed */
const along = (ray: V3, b: Ball): number => {
  const t = dot(ray, b.to), miss2 = dot(b.to, b.to) - t * t, r2 = b.radius * b.radius;
  if (t <= 0 || miss2 > r2) return Infinity;
  return Math.max(0, t - Math.sqrt(r2 - miss2));
};

const toRing = (ray: V3, ring: Ring): number => {
  const down = dot(ray, ring.pole);
  if (Math.abs(down) < 1e-9) return Infinity;
  const t = dot(ring.to, ring.pole) / down;
  if (t <= 0) return Infinity;
  const at = len([ray[0] * t - ring.to[0], ray[1] * t - ring.to[1], ray[2] * t - ring.to[2]]);
  return at >= ring.inner && at <= ring.outer ? t : Infinity;
};

/** the ball drawn under this direction, the nearest of those in its way, and how far off its face is */
export function frontAt(ray: V3, balls: Ball[]): { id: string; far: number } {
  let id = '', far = Infinity;
  for (const b of balls) { const t = along(ray, b); if (t < far) { far = t; id = b.id; } }
  return { id, far };
}

/**
 * Whether a tap along \`ray\` may go to \`b\`. Not when something nearer is drawn under the finger (that is what was tapped),
 * nor when \`b\` itself is wholly behind another ball, or its middle is behind the ring.
 */
export function canPick(b: Ball, ray: V3, balls: Ball[], ring?: Ring): boolean {
  const d = len(b.to);
  if (d <= 0) return false;
  const front = frontAt(ray, balls);
  if (front.id && front.id !== b.id && front.far < d) return false;
  if (ring) {
    // the rings under the finger hide what lies beyond them
    const under = toRing(ray, ring);
    if (under < d - b.radius && front.id !== b.id) return false;
  }
  const way = scale(b.to, 1 / d), size = Math.asin(Math.min(1, b.radius / d));
  for (const o of balls) {
    if (o.id === b.id) continue;
    const od = len(o.to);
    if (od >= d || od <= o.radius) continue;
    const apart = Math.acos(Math.max(-1, Math.min(1, dot(way, scale(o.to, 1 / od)))));
    if (apart + size <= Math.asin(Math.min(1, o.radius / od))) return false;
  }
  return !(ring && toRing(way, ring) < d - b.radius);
}
