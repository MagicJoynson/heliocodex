// The large drawing that a world's page opens on when there is no photograph to show: its own path, to scale, seen at a slant.
// Everything is worked out when the site is built, from the orbit in src/data/bodies.
import type { Body, KeplerOrbit } from './v2/atlas/types';
import { body, childrenOf } from '../data/bodies/index';
import { AU_KM } from './worlds';

type V = [number, number, number];
type Box = [number, number, number, number];
const RAD = Math.PI / 180;
const PLANET_AU: [string, number][] = [['Mercury', 0.387], ['Venus', 0.723], ['the Earth', 1], ['Mars', 1.524], ['Jupiter', 5.203], ['Saturn', 9.537], ['Uranus', 19.19], ['Neptune', 30.07]];
const EARTH_KM = 6371;

const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** The place on the orbit at an eccentric anomaly, in km from what it goes round, in the frame of its elements. */
function at(o: KeplerOrbit, E: number): V {
  const x = o.aKm * (Math.cos(E) - o.e), y = o.aKm * Math.sqrt(1 - o.e * o.e) * Math.sin(E);
  const w = o.periDeg * RAD, n = o.nodeDeg * RAD, i = o.iDeg * RAD;
  const u = x * Math.cos(w) - y * Math.sin(w), v = x * Math.sin(w) + y * Math.cos(w);
  return [u * Math.cos(n) - v * Math.cos(i) * Math.sin(n), u * Math.sin(n) + v * Math.cos(i) * Math.cos(n), v * Math.sin(i)];
}
function eccentric(o: KeplerOrbit): number {
  const M = (o.mDeg % 360) * RAD; let E = o.e > .8 ? Math.PI * Math.sign(Math.sin(M) || 1) : M;
  for (let n = 0; n < 40; n++) E -= (E - o.e * Math.sin(E) - M) / (1 - o.e * Math.cos(E));
  return E;
}

export interface PathDrawing {
  w: number; h: number;
  /** the parts of the path above and below the level of the rings */
  over: string; under: string;
  stems: string;
  rings: { d: string; name: string }[];
  labels: { x: number; y: number; text: string; own?: boolean; anchor: 'start' | 'middle' | 'end' }[];
  centre: { x: number; y: number; r: number; sun: boolean };
  me: { x: number; y: number; r: number };
  earth?: { x: number; y: number; r: number };
  named: string[];
  /** the part of the height that the drawing uses, for a phone */
  y0: number; y1: number;
}

/** On a wide window the name stands over the lower left: of the two ways round to look from, take the one whose path keeps clear of it. */
export function drawPath(b: Body, w: number, h: number, slant: number, font: number, clear = false): PathDrawing {
  const d = draw(b, w, h, slant, font, 1);
  if (!clear) return d;
  const over = (q: PathDrawing) => [...`${q.over}${q.under}`.matchAll(/L([\d.-]+) ([\d.-]+)/g)].filter((m) => +m[1] < w * .16 && +m[2] > h * .7).length;
  const n = over(d); if (!n) return d;
  const other = draw(b, w, h, slant, font, -1);
  return over(other) < n ? other : d;
}

function draw(b: Body, w: number, h: number, slant: number, font: number, turn: 1 | -1): PathDrawing {
  const o = b.orbit as KeplerOrbit, sun = b.parent === 'sun', parent = body(b.parent!)!;
  const farAway = !sun && parent.parent === 'sun' && parent.kind === 'dwarf';
  // the level the drawing is laid on: that of the planets, or for a moon of a dwarf planet the moon's own path, since nothing else there marks a level
  const p0 = at(o, 0), p1 = at(o, Math.PI / 2 + .3);
  let up: V = [0, 0, 1];
  if (farAway) { const c = cross(p0, p1), l = Math.hypot(...c); up = [c[0] / l, c[1] / l, c[2] / l]; }
  // the far end of the path points to the right, or to the left when turned
  let ax: V = [-p0[0] * turn, -p0[1] * turn, -p0[2] * turn]; const d = dot(ax, up); ax = [ax[0] - d * up[0], ax[1] - d * up[1], ax[2] - d * up[2]];
  const l = Math.hypot(...ax); ax = [ax[0] / l, ax[1] / l, ax[2] / l];
  const back = cross(up, ax), s = Math.sin(slant * RAD), c = Math.cos(slant * RAD);
  const flat = (p: V): [number, number, number] => { const z = dot(p, up); return [dot(p, ax), -(dot(p, back) * s + z * c), z]; };
  const N = 360, pts = Array.from({ length: N + 1 }, (_, n) => flat(at(o, (n / N) * 2 * Math.PI)));
  const far = o.aKm * (1 + o.e), near = o.aKm * (1 - o.e);

  // what else is drawn to the same scale
  const around: { name: string; pts: [number, number][] }[] = [];
  const circle = (r: number) => Array.from({ length: 121 }, (_, n) => { const t = (n / 120) * 2 * Math.PI; return [r * Math.cos(t), -r * Math.sin(t) * s] as [number, number]; });
  if (sun) PLANET_AU.filter(([, au]) => au * AU_KM <= far * 1.06).forEach(([name, au]) => around.push({ name, pts: circle(au * AU_KM) }));
  else if (farAway) childrenOf(parent.id).filter((m) => m.id !== b.id).forEach((m) => around.push({ name: m.name, pts: Array.from({ length: 121 }, (_, n) => { const p = flat(at(m.orbit as KeplerOrbit, (n / 120) * 2 * Math.PI)); return [p[0], p[1]] as [number, number]; }) }));
  else childrenOf(parent.id).filter((m) => m.id !== b.id && (m.orbit as KeplerOrbit).aKm < far && (m.meanRadiusKm ?? 0) > (parent.id === 'jupiter' ? 1000 : 0)).forEach((m) => around.push({ name: m.name, pts: circle((m.orbit as KeplerOrbit).aKm) }));

  // fit the path into the frame, with room for the Earth beside a small moon's path
  const withEarth = farAway && EARTH_KM / far > .12;
  let x0 = Math.min(...pts.map((p) => p[0]), sun ? 0 : -(parent.meanRadiusKm ?? 0)), x1 = Math.max(...pts.map((p) => p[0]));
  let y0 = Math.min(...pts.map((p) => p[1])), y1 = Math.max(...pts.map((p) => p[1]));
  if (farAway) for (const g of around) for (const q of g.pts) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
  const gap = (x1 - x0) * .09, pathRight = x1;
  if (withEarth) { x1 += gap + 2 * EARTH_KM; y0 = Math.min(y0, -EARTH_KM); y1 = Math.max(y1, EARTH_KM); }
  const padX = font * 1.6, padY = font * 2.6;
  const k = Math.min((w - 2 * padX) / (x1 - x0), (h - 2 * padY) / (y1 - y0));
  const ox = w / 2 - ((x0 + x1) / 2) * k, oy = h / 2 - ((y0 + y1) / 2) * k;
  const X = (v: number) => +(ox + v * k).toFixed(1), Y = (v: number) => +(oy + v * k).toFixed(1);
  const line = (q: number[][]) => q.map((p, n) => `${n ? 'L' : 'M'}${X(p[0])} ${Y(p[1])}`).join('');

  let over = '', under = '', last = '';
  const level = far * 1e-6;
  for (let n = 0; n < N; n++) {
    const side = pts[n][2] + pts[n + 1][2] >= -level ? 'o' : 'u';
    const seg = `${side === last ? '' : `M${X(pts[n][0])} ${Y(pts[n][1])}`}L${X(pts[n + 1][0])} ${Y(pts[n + 1][1])}`;
    if (side === 'o') over += seg; else under += seg;
    last = side;
  }
  // thin upright lines from the path to the level of the planets, where the path leaves it far enough to see
  let stems = '';
  if (!farAway && Math.max(...pts.map((p) => Math.abs(p[2]))) * k * c > 10) for (let n = 0; n < N; n += 6) if (Math.abs(pts[n][2]) * k * c > 3) stems += `M${X(pts[n][0])} ${Y(pts[n][1])}L${X(pts[n][0])} ${Y(pts[n][1] + pts[n][2] * c)}`;

  const pr = parent.meanRadiusKm ?? 0;
  const centre = { x: X(0), y: Y(0), r: sun ? font * .34 : Math.max(2.5, pr * k), sun };
  const m = flat(at(o, eccentric(o)));
  const me = { x: X(m[0]), y: Y(m[1]), r: Math.max(font * .3, farAway && b.meanRadiusKm ? b.meanRadiusKm * k : 0) };
  const earth = withEarth ? { x: X(pathRight + gap + EARTH_KM), y: Y(0), r: +(EARTH_KM * k).toFixed(1) } : undefined;

  // names: the world and what it goes round first, then as many of the rings as there is room for
  const labels: PathDrawing['labels'] = [], taken: Box[] = [];
  const path = pts.filter((_, n) => n % 2 === 0).map((p) => [X(p[0]), Y(p[1])]);
  const put = (text: string, spots: [number, number, 'start' | 'middle' | 'end'][], own = false, must = false) => {
    const tw = text.length * font * .52, free = (q: Box) => q[0] > 2 && q[2] < w - 2 && q[1] > 2 && q[3] < h - 2 && !taken.some((t) => q[0] < t[2] && t[0] < q[2] && q[1] < t[3] && t[1] < q[3]);
    const clear = (q: Box) => free(q) && !path.some(([x, y]) => x > q[0] - 2 && x < q[2] + 2 && y > q[1] && y < q[3]);
    const box = ([x, y, a]: [number, number, string]): Box => { const l0 = a === 'start' ? x : a === 'end' ? x - tw : x - tw / 2; return [l0, y - font * .8, l0 + tw, y + font * .25]; };
    const spot = spots.find((q) => clear(box(q))) ?? (must ? spots.find((q) => free(box(q))) ?? spots[0] : undefined);
    if (!spot) return false;
    labels.push({ x: +spot[0].toFixed(1), y: +spot[1].toFixed(1), text, own, anchor: spot[2] }); taken.push(box(spot)); return true;
  };
  const halo = sun ? centre.r * 2.4 : centre.r; // the Sun's glow is kept clear too
  taken.push([me.x - me.r, me.y - me.r, me.x + me.r, me.y + me.r], [centre.x - halo, centre.y - halo, centre.x + halo, centre.y + halo]);
  if (earth) taken.push([earth.x - earth.r, earth.y - earth.r, earth.x + earth.r, earth.y + earth.r]);
  const beside = (p: { x: number; y: number; r: number }): [number, number, 'start' | 'middle' | 'end'][] => {
    const g = p.r + font * .5, out: [number, number, 'start' | 'middle' | 'end'][] = [];
    for (const f of [1, 1.4, 1.8, 2.4, 3, 4.5]) out.push([p.x + g * f, p.y - g * f * .5, 'start'], [p.x, p.y - g * f, 'middle'], [p.x - g * f, p.y - g * f * .5, 'end'], [p.x, p.y + g * f + font * .7, 'middle'], [p.x + g * f, p.y + g * f * .5 + font * .5, 'start'], [p.x - g * f, p.y + g * f * .5 + font * .5, 'end']);
    return out;
  };
  // a world drawn close to the Sun has its name on the side away from it, so that the two names never meet
  const apart = Math.hypot(me.x - centre.x, me.y - centre.y), tight = sun && apart < font * 9, pull = apart < font * 1.5 ? 0 : 1.4;
  const away = ([x, y, a]: [number, number, string]) => { const mid = (a === 'start' ? x + font * 2 : a === 'end' ? x - font * 2 : x); return Math.hypot(mid - centre.x, y - centre.y) - pull * Math.hypot(x - me.x, y - me.y) * (a === 'middle' ? 1.6 : 1); };
  if (tight) for (const g of around) { const rx = Math.max(...g.pts.map((p) => p[0])) * k, ry = rx * s; if (rx < apart) taken.push([centre.x - rx * .45, centre.y - ry * .8, centre.x + rx * .45, centre.y + ry * .8], [centre.x - rx, centre.y - ry * .15, centre.x + rx, centre.y + ry * .15]); }
  put(b.name, tight ? beside(me).sort((p, q) => away(q) - away(p)) : beside(me), true, true);
  const rings = around.filter((g) => (Math.max(...g.pts.map((p) => p[0])) - Math.min(...g.pts.map((p) => p[0]))) * k > 5).map((g) => ({ name: g.name, d: line(g.pts), pts: g.pts }));
  const big = rings.length ? Math.max(...rings[rings.length - 1].pts.map((p) => p[0])) * k : 99;
  if (sun) put('The Sun', beside({ ...centre, r: halo }), false, true);
  else if (big > font * 1.6) put(parent.name.replace(/^the /, 'The '), beside(centre));
  const named: string[] = [];
  for (const g of [...rings].reverse()) {
    if (Math.max(...g.pts.map((p) => p[1])) * k < font * 1.5) continue; // too small to carry a name: the caption has it
    const spots: [number, number, 'start' | 'middle' | 'end'][] = [];
    for (const n of [90, 84, 96, 78, 102, 72, 108, 66, 114, 30, 24, 36, 18, 42, 12, 48, 60, 0]) { const p = g.pts[n], x = X(p[0]), y = Y(p[1]), front = p[1] > 0; spots.push([x, y + (front ? font * 1.05 : -font * .4), 'middle']); }
    if (put(g.name.replace(/^the /, 'The '), spots)) named.push(g.name);
  }
  if (earth) put('The Earth', [[earth.x, earth.y + earth.r + font * 1.2, 'middle'], [Math.min(w - 4, earth.x + earth.r), earth.y + earth.r + font * 1.2, 'end'], [w - 4, h - 4, 'end']]);
  const ys = [...pts.map((p) => Y(p[1])), ...labels.flatMap((q) => [q.y - font, q.y + font * .4]), ...(earth ? [earth.y - earth.r, earth.y + earth.r] : []), ...(farAway ? around.flatMap((g) => g.pts.map((p) => Y(p[1]))) : []), ...[...stems.matchAll(/L[\d.-]+ ([\d.-]+)/g)].map((q) => +q[1])];
  return { y0: Math.max(0, Math.min(...ys) - font), y1: Math.min(h, Math.max(...ys) + font * .6), w, h, over, under, stems, rings: rings.map(({ d: q, name }) => ({ d: q, name })), labels, centre, me, earth, named: rings.map((g) => g.name) };
}
