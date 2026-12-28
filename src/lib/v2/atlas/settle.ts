// Where the names go on a drawing: each one level, right beside its own world, nearer to it than to any other, on
// clear ground if there is any, with no line running through its letters. The worlds move, so this is worked out for the day the site is built and
// again for the moment a page is opened. A world with no clear space beside it goes without its name, which is in the
// list next to the drawing, and never has it written somewhere else.
import { dotAt, orbitPoints, pointAt, type Plate } from './chart';
import type { SheetData } from './sheet';
import type { KeplerOrbit } from './types';

/** `at` is the side its name was last written on, in degrees, so that a name stays put while that side is clear. */
export interface Spot { id: string; name: string; at?: number; /** It is named before the rest. `home` is the reader's own place, drawn as nothing else is, so that its name can't be taken for a speck's; `seen` is a world shown as a picture among many small rings. */ marked?: 'home' | 'seen' }
export interface Disc { x: number; y: number; r: number; id: string }
export type Pt = [number, number];
/** Left, top, right and bottom. */
export type Box = [number, number, number, number];
/** The middle of a name: `x` halfway along it and `y` its baseline. */
export interface Place { x: number; y: number; box: Box; at: number }
export interface Room {
  /** How large the names are written, in drawing units. */
  size: number;
  /** How far from the middle a name may reach. */
  edge: number;
  /** Lines no name may lie on. */
  lines: Pt[][];
  /** Small companions huddle round a large world here (galaxies), and its name may stand just outside them all. */
  huddled?: boolean; crowd?: boolean;
  /** Other words on the drawing. */
  words?: Box[];
}

/** How close a name stands to its world, how much further off every other world must be (less for a speck, or one much smaller than its own), and the most lines a name may stand on. */
const GAPS = [6, 10, 14, 20], CLEARLY = 2.4, SPECK = 1.3, CUTS = 6;
/** Worlds this close together on the drawing look like one. */
export const SAME = 4;
/** Beside it first, then over and under it, then the corners. */
export const SIDES = [90, 270, 0, 180, 60, 300, 120, 240, 45, 315, 135, 225, 30, 330, 150, 210, 75, 285, 105, 255, 15, 345, 165, 195];

/** How wide each letter of Spectral is, and how far its capitals stand above the line and its tails hang below, in hundredths of its size. */
const WIDE = Object.fromEntries(Object.entries({ 25: ' ’‘/()', 30: 'ijl', 35: 'ft', 40: 'rIJ', 45: 's', 50: 'acevxyz0123456789', 55: 'bdgkopquS', 60: 'hnF', 65: 'BELPRTZ', 70: 'KY', 75: 'wACDGVX', 80: 'HNOQU', 85: 'm', 95: 'M', 100: 'W' }).flatMap(([w, l]) => [...l].map((c) => [c, Number(w)])));
const CAPITAL = 0.67, TAIL = 0.25, SPACED = 4;
export const widthOf = (name: string, size: number) => ([...name].reduce((w, c) => w + (WIDE[c] ?? 60) + SPACED, 0) * size) / 100;

/** From a point to the nearest edge of a box; nothing inside it. */
export const reach = (b: Box, x: number, y: number) => Math.hypot(Math.max(b[0] - x, 0, x - b[2]), Math.max(b[1] - y, 0, y - b[3]));
export const meet = (a: Box, b: Box, by = 0) => a[0] - by < b[2] && a[2] + by > b[0] && a[1] - by < b[3] && a[3] + by > b[1];
/** Whether a straight piece of line passes through a box. */
function cuts([x0, y0, x1, y1]: Box, [ax, ay]: Pt, [bx, by]: Pt): boolean {
  let from = 0, to = 1;
  for (const [p, d, lo, hi] of [[ax, bx - ax, x0, x1], [ay, by - ay, y0, y1]]) {
    if (d === 0) { if (p < lo || p > hi) return false; continue; }
    const s = (lo - p) / d, t = (hi - p) / d;
    from = Math.max(from, Math.min(s, t)); to = Math.min(to, Math.max(s, t));
  }
  return from <= to;
}
/** Whether any of these pieces of line passes through a box, or within `by` of it. */
const touched = (b: Box, pieces: [Pt, Pt][], by: number) => { const wide: Box = [b[0] - by, b[1] - by, b[2] + by, b[3] + by]; return pieces.some(([p, q]) => cuts(wide, p, q)); };
/** Whether any whole line does. */
export const crossed = (b: Box, lines: Pt[][]) => lines.some((l) => l.some((q, k) => k > 0 && cuts(b, l[k - 1], q)));

/** The paths as lines, closed. */
export const pathLines = (p: Plate, orbits: KeplerOrbit[], jd: number): Pt[][] => orbits.map((o) => { const pts = orbitPoints(p, o, jd, 144); return [...pts, pts[0]]; });
/** A square as a line. */
export const squareLine = (x: number, y: number, half: number): Pt[] => [[x - half, y - half], [x + half, y - half], [x + half, y + half], [x - half, y + half], [x - half, y - half]];

/** A name on one side of a disc, touching the circle `gap` outside it. */
export function beside(d: Disc, wide: number, high: number, at: number, gap: number): Box {
  const a = (at * Math.PI) / 180, ux = Math.sin(a), uy = -Math.cos(a), far = d.r + gap;
  let lo = 0, hi = far + wide + high;
  for (let k = 0; k < 14; k++) {
    const t = (lo + hi) / 2, x = d.x + ux * t, y = d.y + uy * t;
    if (reach([x - wide / 2, y - high / 2, x + wide / 2, y + high / 2], d.x, d.y) < far) lo = t; else hi = t;
  }
  const x = d.x + ux * hi, y = d.y + uy * hi;
  return [x - wide / 2, y - high / 2, x + wide / 2, y + high / 2];
}

/** How far the letters of a name hang below its line. */
export const tailOf = (name: string, size: number) => (/[gjpqy]/.test(name) ? TAIL * size : 0);

/** Next to a marked world, a dot smaller than this part of it is a speck: nobody takes the name for the speck's. */
export const SPECKS = 0.45;

/** Whether another disc stands as close to the start or the end of a name as the name's own: it would read as the one that is named. */
export function misread(b: Box, own: Disc, d: Disc): boolean {
  const high = (b[1] + b[3]) / 2, to = (x: number, c: Disc) => Math.hypot(c.x - x, c.y - high) - c.r;
  return Math.min(to(b[0], d), to(b[2], d)) <= Math.min(to(b[0], own), to(b[2], own));
}

/** A place for each name that has one. Clear ground comes first; where there is none, a name may stand on up to `CUTS` lines, which break off either side of it. */
export function settle(spots: Spot[], discs: Disc[], room: Room): Record<string, Place> {
  const { size, edge, lines, huddled, crowd, words = [] } = room, out: Record<string, Place> = {}, taken: Box[] = [...words], tight = new Set<Box>();
  const choices = spots.map((s) => {
    const own = discs.find((d) => d.id === s.id), fit: (Place & { cost: number })[] = [], wide = widthOf(s.name, size), tail = tailOf(s.name, size);
    // two worlds in the same place look like one
    const others = own ? discs.filter((d) => d !== own && Math.hypot(d.x - own.x, d.y - own.y) >= SAME) : [];
    // only the pieces of line that pass this world can run through its name
    const far = own ? own.r + wide + size * 2 : 0, around: Box = own ? [own.x - far, own.y - far, own.x + far, own.y + far] : [0, 0, 0, 0];
    const by = lines.map((l) => l.flatMap((q, k): [Pt, Pt][] => (k && cuts(around, l[k - 1], q) ? [[l[k - 1], q]] : []))).filter((l) => l.length);
    if (own) for (const [g, gap] of GAPS.entries()) for (const [n, at] of SIDES.entries()) {
      const b = beside(own, wide, CAPITAL * size + tail, at, gap);
      if (b[0] < -edge || b[1] < -edge || b[2] > edge || b[3] > edge) continue;
      const near = (loose: boolean) => others.some((d) => reach(b, d.x, d.y) - d.r < gap * (loose || (huddled && d.r < own.r * 0.7 && Math.hypot(d.x - own.x, d.y - own.y) < own.r + 45) ? 0.4 : d.r < 3 || d.r < own.r * 0.7 ? SPECK : CLEARLY));
      const nearer = (d: Disc) => !huddled && reach(b, d.x, d.y) - d.r <= gap, speck = (d: Disc) => !!s.marked && d.r < own.r * SPECKS;
      const rival = (d: Disc) => (speck(d) ? s.marked === 'seen' && nearer(d) : misread(b, own, d) || nearer(d));
      // in a crowd, no name may stand by a picture that it could be taken to name
      const beneath = crowd && others.some((d) => d.r > own.r * 2 && reach(b, d.x, d.y) - d.r < size * 1.4);
      if (near(!!s.marked) || beneath || others.some(rival) || words.some((w) => meet(b, w, 6))) continue;
      // a marked place may stand closer to its neighbours, but only where there is nothing better
      const close = s.marked && near(false) ? 20 : 0;
      const cut = by.filter((l) => touched(b, l, 2.5)).length;
      if (cut <= CUTS) fit.push({ x: (b[0] + b[2]) / 2, y: b[3] - tail, box: b, at, cost: close + cut * 10 + g * 3 + n * 0.2 - (at === s.at ? 5 : 0) });
    }
    return { s, fit: fit.sort((a, b) => a.cost - b.cost) };
  });
  // a marked place chooses first and lets its neighbours' names stand a little closer; then the names with the least choice
  for (const { s, fit } of choices.sort((a, b) => Number(!!b.s.marked) - Number(!!a.s.marked) || a.fit.length - b.fit.length)) {
    const place = fit.find((f) => !taken.some((t) => meet(f.box, t, size * (tight.has(t) ? 0.25 : 0.6))));
    if (!place) continue;
    out[s.id] = place;
    taken.push(place.box);
    if (s.marked) tight.add(place.box);
  }
  return out;
}

export type Kind = 'wide' | 'small';
/** How large the names are written, in drawing units, and how much larger the worlds are drawn, on a computer and on a phone. */
export const SIZE = { wide: 21, small: 32 }, GROW = { wide: 1, small: 1.55 };

/** The lines on one of the Atlas's drawings. In a crowd of far moons there is no clear ground at all: there the names stand on a patch of their own instead. */
export const linesOn = (p: Plate, f: SheetData, orbits: KeplerOrbit[], jd: number): Pt[][] => (f.crowd ? [] : [...pathLines(p, orbits, jd), ...(f.square ? [squareLine(...f.square)] : [])]);

/** Where each world is. A lone moon that nobody can place has only its path, so its name stands beside that. */
export const placesOn = (p: Plate, f: SheetData, orbits: Record<string, KeplerOrbit>, placed: string[], jd: number): Record<string, Pt> => Object.fromEntries((placed.length ? placed : f.ids).map((id) => [id, placed.length ? dotAt(p, orbits[id], jd) : pointAt(p, orbits[id], jd, 40)]));

/** The names on one of the Atlas's drawings, with its worlds at these places. */
export function writeNames(p: Plate, f: SheetData, kind: Kind, size: number, worlds: Record<string, Pt>, lines: Pt[][]): Record<string, Place> {
  const grow = f.crowd ? 1 : GROW[kind], discs = [...Object.entries(worlds).map(([id, [x, y]]): Disc => ({ x, y, r: (f.r[id] ?? f.dot) * grow, id })), { x: p.origin[0], y: p.origin[1], r: f.planet, id: '' }];
  // the scale bar at the foot, and the arrow to the Sun
  const words: Box[] = [[-460, 440 - size * 1.7, -200, 460], [388 - size * 5.4, -440, 460, -396]];
  return settle(f.names[kind], discs, { size, edge: 452, lines, words, crowd: f.crowd });
}
