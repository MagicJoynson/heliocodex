// Where the names of the planets, the Moon and the Sun go on the sky map. Each stands beside its own body when it can. When
// bodies crowd together it stands further off, tied to its body by a thin line. No name or line touches another name, another
// line, or another body's disc or ring.
export type Box = [number, number, number, number];
export interface Body { x: number; y: number; /** The radius of the disc or ring as drawn. */ disc: number; /** From the centre to where a name beside it starts. */ reach: number; wide: number; /** Try the left side first. */ left?: boolean }
export interface Spot { x: number; y: number; box: Box; line?: [number, number, number, number]; /** How far from ideal: 0 is right beside its body. */ cost: number }

const HALF = 8;
export const meets = (b: Box, t: Box) => b[0] < t[2] && b[2] > t[0] && b[1] < t[3] && b[3] > t[1];
const grown = (b: Box, by: number): Box => [b[0] - by, b[1] - by, b[2] + by, b[3] + by];
const toBox = (b: Box, x: number, y: number) => Math.hypot(Math.max(b[0] - x, 0, x - b[2]), Math.max(b[1] - y, 0, y - b[3]));
const side = (ax: number, ay: number, bx: number, by: number, x: number, y: number) => (bx - ax) * (y - ay) - (by - ay) * (x - ax);
const crosses = ([a, b, c, d]: [number, number, number, number], [e, f, g, h]: [number, number, number, number]) =>
  side(a, b, c, d, e, f) * side(a, b, c, d, g, h) < 0 && side(e, f, g, h, a, b) * side(e, f, g, h, c, d) < 0;
/** Does a straight line touch a box? */
export const cuts = (l: [number, number, number, number], b: Box) =>
  (l[0] > b[0] && l[0] < b[2] && l[1] > b[1] && l[1] < b[3]) || (l[2] > b[0] && l[2] < b[2] && l[3] > b[1] && l[3] < b[3]) || crosses(l, [b[0], b[1], b[2], b[3]]) || crosses(l, [b[0], b[3], b[2], b[1]]);
/** How near a straight line comes to a point. */
export const lineTo = ([a, b, c, d]: [number, number, number, number], x: number, y: number) => {
  const t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2 || 1)));
  return Math.hypot(a + t * (c - a) - x, b + t * (d - b) - y);
};
const apart = (a: Spot, b: Spot) => !meets(a.line || b.line ? grown(a.box, 5) : a.box, b.box) && !(a.line && cuts(a.line, grown(b.box, 2))) && !(b.line && cuts(b.line, grown(a.box, 2))) && !(a.line && b.line && crosses(a.line, b.line));

/**
 * A spot for each body's name, most important first, or null where there is no room at all.
 * `fits` says how well a box sits on the picture: 0 well, 1 only in the fading edge of the sky, null not at all.
 * `onView` is false for a body off the edge, which is named only if its name stands right beside it.
 */
export function placeNames(bodies: Body[], fits: (b: Box) => 0 | 1 | null, onView: (b: Body) => boolean): (Spot | null)[] {
  const spotsOf = (b: Body, i: number, far: boolean): Spot[] => {
    const others = bodies.filter((_, j) => j !== i), out: Spot[] = [];
    const tryAt = (cx: number, cy: number, cost: number, tied: boolean) => {
      const box: Box = [cx - b.wide / 2 - 3, cy - HALF, cx + b.wide / 2 + 3, cy + HALF], spot: Spot = { x: cx - b.wide / 2, y: cy, box, cost };
      const fit = fits(box);
      if (fit === null) return;
      const own = toBox(box, b.x, b.y) - b.disc;
      // clear of every other body, and never nearer to one than to its own unless a line says whose it is
      if (others.some((o) => { const gap = toBox(box, o.x, o.y) - o.disc; return gap < (tied ? 5 : Math.max(2, own)); })) return;
      if (tied) {
        const ex = Math.max(box[0], Math.min(b.x, box[2])), ey = Math.max(box[1] + 2, Math.min(b.y, box[3] - 2)), len = Math.hypot(ex - b.x, ey - b.y) || 1;
        const line: Spot['line'] = [b.x + ((ex - b.x) * b.disc) / len, b.y + ((ey - b.y) * b.disc) / len, ex, ey];
        for (const o of others) {
          if (lineTo(line, o.x, o.y) >= o.disc + 1) continue;
          // a body that is itself behind another may have to start its line there, but only when no direction leads straight out
          if (Math.hypot(o.x - b.x, o.y - b.y) > o.disc) return;
          spot.cost += 60;
        }
        spot.line = line;
      }
      spot.cost += fit * 10;
      out.push(spot);
    };
    const right = [b.x + b.reach + b.wide / 2, b.y], left = [b.x - b.reach - b.wide / 2, b.y];
    [...(b.left ? [left, right] : [right, left]), [b.x, b.y - b.reach - 6], [b.x, b.y + b.reach + 6]].forEach(([x, y], k) => tryAt(x, y, k, false));
    if (far && onView(b)) [14, 26, 40, 56, 74, 94, 116].forEach((gap, g) => {
      for (let k = 0; k < 16; k++) {
        const a = (k * Math.PI) / 8, r = b.reach + gap;
        tryAt(b.x + Math.cos(a) * (r + b.wide / 2), b.y + Math.sin(a) * (r + HALF), 14 + g * 6 + Math.min(k, 16 - k) / 10, true);
      }
    });
    return out.sort((p, q) => p.cost - q.cost);
  };
  // the best way to fit them all, as far as a short search can tell
  const solve = (lists: Spot[][]): Spot[] | null => {
    const put: Spot[] = [];
    let best: Spot[] | null = null, least = Infinity, steps = 0;
    const walk = (i: number, sum: number) => {
      if (i === lists.length) { best = [...put]; least = sum; return; }
      for (const s of lists[i]) {
        if (sum + s.cost >= least || ++steps > 6000) return;
        if (!put.every((o) => apart(o, s))) continue;
        put.push(s); walk(i + 1, sum + s.cost); put.pop();
      }
    };
    walk(0, 0);
    return best;
  };
  const near = bodies.map((b, i) => spotsOf(b, i, false));
  const easy = near.every((l) => l.length) ? solve(near) : null;
  if (easy) return easy;
  const all = bodies.map((b, i) => spotsOf(b, i, true)), room = all.filter((l) => l.length), full = solve(room);
  if (full) { let k = 0; return all.map((l) => (l.length ? full[k++] : null)); }
  // no way to fit them all: the most important keep their names
  const put: Spot[] = [];
  return all.map((l) => { const s = l.find((c) => put.every((o) => apart(o, c))); if (s) put.push(s); return s ?? null; });
}
