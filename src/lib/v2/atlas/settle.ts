// Where the names go on a drawing. Each name is set along its world's own path, at a bearing chosen by hand. The worlds
// move, so when one stands where a name is written the name slides along its path to the nearest clear stretch. The
// build does this for the day it runs, and the page does it again for the moment it is opened.
import { labelArc, orbitPoints, pointAt, type Plate } from './chart';
import type { KeplerOrbit } from './types';

/**
 * A name set along the path at a bearing, or one written beside it at `to` with a short line back to the path. `twins` are
 * worlds whose paths all but touch this one. The path alone cannot say which of them a name is for, so the name keeps to its own world.
 */
export interface Spot { id: string; name: string; at: number; to?: [number, number]; twins?: string[] }
export interface Disc { x: number; y: number; r: number; id: string }

type Pt = [number, number];
/** Paths nowhere further apart than this, in drawing units, look like one line. */
const TOUCH = 8;
/** Which of these worlds share what looks like one path with another of them. */
export function twinsOf(p: Plate, orbits: Record<string, KeplerOrbit>, jd: number): Record<string, string[]> {
  const rings = Object.entries(orbits).map(([id, o]) => ({ id, pts: orbitPoints(p, o, jd, 72) }));
  const near = (a: Pt[], b: Pt[]) => a.every(([x, y]) => b.some(([u, v], k) => { const [s, t] = b[(k + 1) % b.length], ex = s - u, ey = t - v, f = Math.max(0, Math.min(1, ((x - u) * ex + (y - v) * ey) / (ex * ex + ey * ey))); return Math.hypot(u + f * ex - x, v + f * ey - y) < TOUCH; }));
  return Object.fromEntries(rings.map((a) => [a.id, rings.filter((b) => b !== a && near(a.pts, b.pts)).map((b) => b.id)]));
}

const STEPS = [0, 15, -15, 30, -30, 45, -45, 60, -60, 80, -80, 100, -100, 125, -125, 150, -150, 180];
/** Outwards from a world along its own path, first one side and then the other. */
const BESIDE = Array.from({ length: 88 }, (_, k) => (k % 2 ? -1 : 1) * (4 + (k >> 1) * 4));
/** Another world this many letters away from a name is not taken for the one it names. */
const APART = 5;
const points = (d: string) => d.slice(1).split('L').map((q) => q.split(' ').map(Number) as Pt);

/** The same run of points, moved to the underside of the words written along it. */
const below = (pts: Pt[], by: number) => pts.map(([x, y], k): Pt => { const a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x - ((b[1] - a[1]) / l) * by, y + ((b[0] - a[0]) / l) * by]; });
/** Words on the inner side of a small round path crowd together until their letters touch: true where the path bends that tightly round them. */
export function crowds(pts: Pt[], ch: number): boolean {
  let turn = 0, long = 0;
  for (let k = 1; k < pts.length; k++) {
    const [ax, ay] = pts[k - 1], [bx, by] = pts[k];
    long += Math.hypot(bx - ax, by - ay);
    if (k + 1 < pts.length) { const [cx, cy] = pts[k + 1]; turn += Math.atan2((bx - ax) * (cy - by) - (by - ay) * (cx - bx), (bx - ax) * (cx - bx) + (by - ay) * (cy - by)); }
  }
  return turn < 0 && long / -turn < ch * 7;
}

/** Where a name written beside its path starts, and the end of its line, with both swung `turn` degrees round the middle. */
export function leader(p: Plate, o: KeplerOrbit, jd: number, s: Spot, turn: number): { x: number; y: number; tx: number; ty: number; right: boolean } {
  const [x, y] = pointAt(p, o, jd, s.at + turn), a = (turn * Math.PI) / 180, dx = s.to![0] - p.origin[0], dy = s.to![1] - p.origin[1];
  const tx = p.origin[0] + dx * Math.cos(a) - dy * Math.sin(a), ty = p.origin[1] + dx * Math.sin(a) + dy * Math.cos(a);
  return { x, y, tx, ty, right: tx >= x };
}
/** The points its letters stand on. */
export const letters = (l: { tx: number; ty: number; right: boolean }, name: string, ch: number): Pt[] => Array.from({ length: name.length + 1 }, (_, k) => [l.tx + (l.right ? 1 : -1) * (6 + k * ch), l.ty]);

/**
 * The bearing for each name, and for a name on a line how far to swing it so that no world stands on its letters. `ch` is the width of one letter in drawing units, and `grow` how much larger than its
 * given radius a world is shown. `under` holds the names written on the underside of
 * their paths, `off` the ones left out because they could only stand beside the wrong world, and `clear` says whether every name found a stretch with nothing on it.
 */
export function settle(p: Plate, orbits: Record<string, KeplerOrbit>, jd: number, spots: Spot[], discs: Disc[], ch: number, grow = 1): { at: Record<string, number>; turn: Record<string, number>; under: Set<string>; off: Set<string>; clear: boolean } {
  const taken: Pt[] = [], at: Record<string, number> = {}, turn: Record<string, number> = {}, under = new Set<string>(), off = new Set<string>();
  let clear = true;
  for (const s of spots) {
    at[s.id] = s.at;
    if (!s.to) continue;
    // a drawing of many small bodies is a tangle anyway, and its names stay where they were put
    let most = -Infinity;
    for (const t of discs.length > 40 ? [0] : [0, 12, -12, 24, -24, 36, -36, 50, -50, 65, -65, 80, -80, 100, -100, 120, -120, 150, -150, 180]) {
      const l = leader(p, orbits[s.id], jd, s, t), pts = letters(l, s.name, ch);
      const gap = Math.min(...discs.map((d) => Math.min(...pts.map(([x, y]) => Math.hypot(d.x - x, d.y - y))) - d.r * grow - ch * 0.75), ...pts.map(([x, y]) => (Math.max(Math.abs(x), Math.abs(y)) > p.half ? -50 : 99)), ...taken.map(([u, v]) => Math.min(...pts.map(([x, y]) => Math.hypot(u - x, v - y))) - ch * 1.9));
      if (gap > most) { most = gap; turn[s.id] = t; }
      if (gap > 0) break;
    }
    const spot = leader(p, orbits[s.id], jd, s, turn[s.id]), { x, y } = spot;
    taken.push(...letters(spot, s.name, ch));
    for (let k = 0; k < 9; k++) taken.push([x + ((spot.tx - x) * k) / 9, y + ((spot.ty - y) * k) / 9]);
  }
  // the names with a twin have the least choice, so they choose first
  for (const s of [...spots].sort((a, b) => Number(!!b.twins) - Number(!!a.twins))) {
    if (s.to) continue;
    const ring = orbitPoints(p, orbits[s.id], jd, 360), need = s.name.length * ch;
    const run = (deg: number) => points(labelArc(p, orbits[s.id], jd, deg, need, ring));
    const room = (path: Pt[], pts: Pt[]) => {
      let gap = 99;
      for (let k = 0; k < pts.length; k++) {
        const x = (path[k][0] + pts[k][0]) / 2, y = (path[k][1] + pts[k][1]) / 2;
        for (const d of discs) gap = Math.min(gap, Math.hypot(d.x - x, d.y - y) - d.r * grow - ch * 0.75);
        for (const [u, v] of taken) gap = Math.min(gap, Math.hypot(u - pts[k][0], v - pts[k][1]) - ch * 1.9);
        if (Math.max(Math.abs(x), Math.abs(y)) > p.half) gap = Math.min(gap, -50);
      }
      return gap;
    };
    const self = discs.find((d) => d.id === s.id), own = s.twins && self, others = own ? discs.filter((d) => s.twins!.includes(d.id)) : [];
    const home = self ? (Math.atan2(self.x - p.origin[0], p.origin[1] - self.y) * 180) / Math.PI : 0, from = own ? home : s.at;
    const reach = (pts: Pt[], d: Disc) => Math.min(...pts.map(([x, y]) => Math.hypot(d.x - x, d.y - y)));
    // how much nearer its own world than each other one a name must be: less where the two are side by side, and nothing where one hides the other
    const lead = others.map((d) => Math.min(ch, Math.hypot(d.x - own!.x, d.y - own!.y) / 3 - 2));
    let best = s.at, most = -Infinity, chosen = run(s.at), low = false;
    // a name on a path of its own stands beside its own world if it can, and further along if not, and never where another world is close enough to be taken for it
    // clearly nearer first, and only just nearer where that cannot be had
    if (self && !own) for (const [much, deg] of [1.4, 1].flatMap((m) => [...BESIDE.map((d) => home + d), ...STEPS.map((d) => s.at + d)].map((d) => [m, d]))) {
      const path = run(deg), tight = crowds(path, ch), pts = tight ? below(path, ch * 2.3) : path, mine = reach(pts, self);
      if (room(path, pts) <= 0 || discs.some((d) => d !== self && reach(pts, d) < Math.min(mine * much, ch * APART + d.r * grow))) continue;
      best = deg; chosen = pts; low = tight; most = 1; break;
    }
    // over the path if there is room anywhere, and under it only for a name that has to stay beside its world or would crowd on the inside of a small path
    for (const side of own ? [0, 1] : [0]) for (const step of own ? BESIDE : STEPS) {
      if (most > 0) break;
      const path = run(from + step), down = side === 1 || (!own && crowds(path, ch)), pts = down ? below(path, ch * 2.3) : path;
      const gap = Math.min(room(path, pts), ...others.map((d, k) => reach(path, d) - reach(path, own!) - lead[k]));
      if (gap > most) { most = gap; best = from + step; chosen = pts; low = down; }
    }
    at[s.id] = best;
    if (most <= 0 && own) { off.add(s.id); continue; }
    if (most <= 0) clear = false;
    if (low) under.add(s.id);
    taken.push(...chosen);
  }
  return { at, turn, under, off, clear };
}

/** The path a name is set along, a little longer than the name. */
export const namePath = (p: Plate, o: KeplerOrbit, jd: number, s: Spot, at: number, small: boolean) => labelArc(p, o, jd, at, s.name.length * (small ? 27 : 20) + 60);
/** How far a name stands off its path, over it or under it. */
export const nameOff = (under: boolean, small: boolean) => (under ? (small ? 31 : 23) : -8);
