// Read at build time only: the numbers for a constellation's star map (src/components/ConstellationMap.astro).
import { readFileSync } from 'node:fs';
import { allStars, type PageStar } from './starlist';
import { tint, starHref, slugOf } from './star';

type V = [number, number, number];
const EPS = (23.4393 * Math.PI) / 180;
// a star's direction is in the ecliptic frame: turn it to the equator, so that north is up
const toEq = ([x, y, z]: V): V => [x, y * Math.cos(EPS) - z * Math.sin(EPS), y * Math.sin(EPS) + z * Math.cos(EPS)];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (v: V): V => { const n = Math.hypot(...v); return [v[0] / n, v[1] / n, v[2] / n]; };

let figures: { name: string; lines: [number, number][] }[] | null = null;
let byRow: Map<number, PageStar> | null = null;

/**
 * The stars HYG gives no usable distance for. A map needs only their direction, so they are drawn as dots like the rest;
 * they have no page, so they are never named or linked.
 */
let unplaced: PageStar[] | null = null;
export function noDistance(): PageStar[] {
  if (unplaced) return unplaced;
  const cons = new Map((JSON.parse(readFileSync('public/data/deep/constellations.json', 'utf8')) as { id: string; name: string }[]).map((f) => [f.id, f.name]));
  const file = JSON.parse(readFileSync('public/data/stars-no-distance.json', 'utf8')) as { stars: [number, number, number, number, number, string, string][] };
  // the file's frame has y to the ecliptic pole, as the star file's does: turned as starlist.ts turns it
  return (unplaced = file.stars.map(([x, y, z, appMag, bv, , con], k) => ({ index: -1 - k, slug: '', proper: '', name: '', appMag, bv, dir: [x, -z, y] as V, constellation: cons.get(con) ?? '' }) as unknown as PageStar));
}

const KINDS = {
  // ref: the width in CSS pixels the names are laid out for (the narrowest this drawing is shown at)
  narrow: { ref: 350, min: 0.74, max: 1.05, font: 14 },
  // wide: the sky runs the full width of the window behind the name. The frame is far wider than any window is tall,
  // the figure fits a region in its middle that every window from 900 px up shows whole, and the sides are cut to suit.
  wide: { ref: 1800, min: 2.6, max: 2.6, font: 17 },
};

type Box = [number, number, number, number];
const crosses = ([x1, y1, x2, y2]: Box, [ax, ay, bx, by]: Box) => {
  // does the segment pass through the box (Liang and Barsky)
  let lo = 0, hi = 1;
  for (const [p, q] of [[x1 - x2, x1 - ax], [x2 - x1, bx - x1], [y1 - y2, y1 - ay], [y2 - y1, by - y1]]) {
    if (p === 0) { if (q < 0) return false; continue; }
    const t = q / p;
    if (p < 0) lo = Math.max(lo, t); else hi = Math.min(hi, t);
  }
  return lo < hi;
};

export function drawMap(name: string, kind: keyof typeof KINDS) {
  figures ??= JSON.parse(readFileSync('public/data/deep/constellations.json', 'utf8'));
  byRow ??= new Map(allStars().map((s) => [s.index, s]));
  const figure = figures!.find((f) => f.name === name);
  const members = allStars().filter((s) => s.constellation === name);
  if (!figure || !members.length) return null;
  const k = KINDS[kind];
  const shape = [...new Set(figure.lines.flat())].map((i) => byRow!.get(i)).filter((s): s is PageStar => !!s);
  const core = [...shape, ...members.filter((s) => s.appMag <= 4)];
  const frame = core.length > 1 ? core : members;

  // a stereographic view centred on the figure: x grows westwards (so east is left), y southwards
  const c = unit(frame.map((s) => toEq(s.dir)).reduce((a, d) => [a[0] + d[0], a[1] + d[1], a[2] + d[2]] as V, [0, 0, 0] as V));
  const east = unit([-c[1], c[0], 0]);
  const north: V = [c[1] * east[2] - c[2] * east[1], c[2] * east[0] - c[0] * east[2], c[0] * east[1] - c[1] * east[0]];
  const project = (s: PageStar) => { const d = toEq(s.dir), w = 2 / (1 + dot(d, c)); return { x: -dot(d, east) * w, y: -dot(d, north) * w, front: dot(d, c) > -0.2 }; };

  const pts = frame.map(project);
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const least = 0.22; // about 12 degrees: a small figure keeps some sky round it
  let w = Math.max((x1 - x0) * 1.2, least), h = Math.max((y1 - y0) * 1.2, least);
  let aspect = Math.min(k.max, Math.max(k.min, w / h)), left = 0, top = 0;
  if (kind === 'wide') {
    // the figure's region: 1.5 as wide as the frame is tall, from 7% down to 82%, so that its foot stays clear of the fade
    // A figure that would run into the name at the foot, on the left, is fitted higher up instead.
    for (const [tall, mid] of [[0.75, 0.445], [0.66, 0.39]]) {
      h = Math.max((y1 - y0) / tall, (x1 - x0) / 1.42, least / 0.75);
      w = h * aspect;
      left = (x0 + x1) / 2 - w / 2; top = (y0 + y1) / 2 - h * mid;
      if (!shape.map(project).some((p) => (p.x - left) / w < 0.45 && (p.y - top) / h > 0.74)) break;
    }
  } else {
    if (w / h < aspect) w = h * aspect; else h = w / aspect;
    left = (x0 + x1) / 2 - w / 2; top = (y0 + y1) / 2 - h / 2;
  }
  const height = Math.round(1000 / aspect);
  const at = (s: PageStar) => { const p = project(s); return { x: ((p.x - left) / w) * 1000, y: ((p.y - top) / h) * height, front: p.front }; };

  const u = 1000 / k.ref; // one CSS pixel, in drawing units, at the reference width
  const span = ((kind === 'wide' ? h * 1.6 : w) * 180) / Math.PI;
  const limit = span > 70 ? (kind === 'narrow' ? 5 : 5.6) : span > 40 ? (kind === 'narrow' ? 5.5 : 6) : 6.5;
  const n1 = (v: number) => Math.round(v * 10) / 10;
  const radius = (m: number) => Math.max(0.6, Math.min(9, 0.7 + Math.pow(Math.max(0, 6.5 - m), 1.55) * 0.34)) * (kind === 'narrow' ? 0.85 : 1);

  const stars = [...allStars(), ...noDistance()]
    .filter((s) => s.appMag <= limit || (s.constellation === name && (s.proper && s.appMag <= 6.5)))
    .map((s) => ({ s, p: at(s) }))
    .filter(({ p }) => p.front && p.x >= 0 && p.x <= 1000 && p.y >= 0 && p.y <= height)
    .sort((a, b) => b.s.appMag - a.s.appMag)
    .map(({ s, p }) => {
      // on a map that takes in a great deal of sky the neighbours are many: drawn smaller and fainter, so the figure leads
      const own = s.constellation === name, crowd = !own && span > 60, r = radius(s.appMag) * (crowd ? 0.65 : 1);
      const rgb = s.bv === null ? [236, 231, 220] : tint(s.bv);
      return {
        s, x: n1(p.x), y: n1(p.y), r: n1(r * u), own, faint: crowd, fill: `rgb(${rgb.join(',')})`,
        glow: s.appMag <= (own ? 2.6 : 2.0) ? n1(r * (own ? 4 : 3) * u) : 0,
        hit: n1(Math.max(r + 4, 12) * u),
        href: own && s.proper && s.slug ? starHref(s) : '',
      };
    });

  const lines = figure.lines.map(([a, b]) => {
    const p = byRow!.get(a), q = byRow!.get(b);
    if (!p || !q) return '';
    const m = at(p), t = at(q);
    return `M${n1(m.x)} ${n1(m.y)}L${n1(t.x)} ${n1(t.y)}`;
  }).join('');

  // Names, brightest first, each beside its star where it covers no line, star or other name. Where there is no such
  // room the name is left out (the dot is still a link). The two brightest neighbours are named too.
  const taken: Box[] = stars.filter((d) => d.s.appMag <= 3.6).map((d) => [d.x - d.r, d.y - d.r, d.x + d.r, d.y + d.r]);
  const segments: Box[] = figure.lines.flatMap(([a, b]) => { const p = byRow!.get(a), q = byRow!.get(b); if (!p || !q) return []; const m = at(p), t = at(q); return [[m.x, m.y, t.x, t.y] as Box]; });
  // on a wide window only the middle of the frame is sure to be on screen
  const minX = kind === 'wide' ? 1000 * (0.5 - 0.29) : 2, maxX = kind === 'wide' ? 1000 * (0.5 + 0.29) : 998;
  // The brightest neighbours in the whole frame, and the brightest two in the middle of it. One out towards the side is
  // only on screen on a wider window, so its name carries the shape of window it needs (see `from` below).
  // A neighbour is named only where its whole dot is on the map, and on a phone only where no other bright star is so
  // close that the name could be taken for that one's.
  const bright = stars.filter((d) => !d.own && d.s.proper && d.s.slug && d.s.appMag <= 2 && !(kind === 'wide' && d.x < 450 && d.y > height * 0.72)
    && d.x - d.r >= 0 && d.x + d.r <= 1000 && d.y - d.r >= 0 && d.y + d.r <= height
    && !(kind === 'narrow' && stars.some((o) => o !== d && o.glow > 0 && Math.hypot(o.x - d.x, o.y - d.y) < 34 * u)));
  const neighbours = [...new Set([...bright.filter((d) => d.x > minX && d.x < maxX).slice(-2), ...bright.slice(-3)])];
  // A second star of a pair adds nothing by name, and nor do the faintest on a phone.
  const own = stars.filter((d) => d.href && !/ [B-D]$/.test(d.s.proper!) && d.s.proper !== 'Toliman' && (kind === 'wide' || d.s.appMag <= 5));
  // Two stars drawn on one spot, as Alpha Centauri's pair are, get the brighter one's name only.
  for (const d of [...own]) if (own.some((o) => o !== d && o.s.appMag < d.s.appMag && Math.hypot(o.x - d.x, o.y - d.y) < 4 * u)) own.splice(own.indexOf(d), 1);
  // Where few stars have names of their own, the brightest are named by letter or number, so that no map is wordless.
  if (own.length < 3) {
    const rest = stars.filter((d) => d.own && d.s.slug + d.s.name !== '' && !own.includes(d) && !own.some((o) => Math.hypot(o.x - d.x, o.y - d.y) < 4 * u)).sort((a, b) => a.s.appMag - b.s.appMag).slice(0, 3 - own.length);
    for (const d of rest) d.href = starHref(d.s);
    own.push(...rest);
  }
  const wanted = [...own, ...neighbours].sort((a, b) => a.s.appMag - b.s.appMag);
  // on a wide window the constellation's own name stands over the foot, on the left: keep the stars' names out of it
  if (kind === 'wide') taken.push([0, height * 0.74, 215 + Math.max(170, name.length * 19), height]);
  const names: { name: string; href: string; left: number; top: number; own: boolean; from: number; pull: string }[] = [];
  let leaders = '';
  for (const d of wanted) {
    const tw = d.s.name.length * k.font * (kind === 'wide' ? 0.64 : 0.62) * u, th = k.font * 1.3 * u; // a small phone and a small laptop draw these maps below their reference width, with the same size of words
    const around = (gap: number) => { const g = gap * 0.6; return [
      [d.x + gap, d.y - th / 2], [d.x - gap - tw, d.y - th / 2], [d.x - tw / 2, d.y + gap], [d.x - tw / 2, d.y - gap - th],
      [d.x + g, d.y - g - th], [d.x + g, d.y + g], [d.x - g - tw, d.y - g - th], [d.x - g - tw, d.y + g],
    ]; };
    const [lo, hi] = d.own ? [minX, maxX] : [2, 998];
    const clear = ([x, y]: number[], lines: boolean) => x >= lo && y >= 2 && x + tw <= hi && y + th <= height - 2
      && !taken.some(([ax, ay, bx, by]) => x < bx && x + tw > ax && y < by && y + th > ay)
      && !(lines && segments.some((l) => crosses(l, [x, y, x + tw, y + th])));
    // a bright star is one a reader looks for: try every way round it, and farther out, and only then let its name lie
    // across a faint line
    const bright = d.s.appMag <= 2.3, gap = d.r + 4 * u;
    const ring = (far: number) => Array.from({ length: 16 }, (_, i) => {
      const c = Math.cos((i * Math.PI) / 8), n = Math.sin((i * Math.PI) / 8);
      return [d.x + c * far + ((c - 1) * tw) / 2, d.y + n * far + ((n - 1) * th) / 2];
    });
    const spots = bright ? [0, 5, 10, 16, 22].flatMap((more) => [...around(gap + more * u), ...ring(gap + more * u)]) : around(gap);
    const spot = spots.find((s) => clear(s, true)) ?? (bright ? spots.find((s) => clear(s, false)) : undefined);
    if (!spot) continue;
    taken.push([spot[0], spot[1], spot[0] + tw, spot[1] + th]);
    // a name that had to stand off from its star is tied to it with a short line
    const nx = Math.max(spot[0], Math.min(d.x, spot[0] + tw)), ny = Math.max(spot[1], Math.min(d.y, spot[1] + th));
    const off = Math.hypot(nx - d.x, ny - d.y);
    if (off > d.r + 8 * u) {
      const from = (d.r + 2 * u) / off, to = 1 - (2 * u) / off;
      leaders += `M${n1(d.x + (nx - d.x) * from)} ${n1(d.y + (ny - d.y) * from)}L${n1(d.x + (nx - d.x) * to)} ${n1(d.y + (ny - d.y) * to)}`;
    }
    // the width of window, against the height of the band, at which the whole name is on screen
    const need = Math.ceil((Math.max(500 - spot[0], spot[0] + tw - 500, d.own ? 0 : Math.abs(d.x - 500) + d.r) * 2 * aspect) / 100) / 10;
    // Pinned at the point of its box nearest the star: the lettering keeps one size while the map grows and shrinks with
    // the window, and the name must neither slide over its own star nor drift away from it.
    const ax = Math.max(0, Math.min(1, (d.x - spot[0]) / tw)), ay = Math.max(0, Math.min(1, (d.y - spot[1]) / th));
    const pull = `${n1(-ax * 100)}% ${n1(-ay * 100)}%`;
    names.push({ pull, from: kind === 'wide' && need > 1.5 ? Math.min(26, Math.round(need * 10)) : 0, name: d.s.name, href: starHref(d.s), own: d.own, left: n1((spot[0] + ax * tw) / 10), top: n1(((spot[1] + ay * th) / height) * 100) });
  }
  return { kind, aspect: Math.round(aspect * 1000) / 1000, height, stars, lines, leaders, names };
}

/** For something that is not a star: its place, and what the map must also show to lead a reader to it. */
export interface Place { ra: number; dec: number; label: string; near: string[]; lines?: string[]; /** the words beside the map: of the stars in `near`, only those they name are named on it */ words: string }
export function finderAt(p: Place, name: string, constellation: string): string {
  const a = (p.ra * Math.PI) / 180, d = (p.dec * Math.PI) / 180, [x, y, z] = [Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d)];
  // from the equator to the ecliptic frame, as the stars' directions are kept
  const dir: V = [x, y * Math.cos(EPS) + z * Math.sin(EPS), -y * Math.sin(EPS) + z * Math.cos(EPS)];
  return finderMap({ index: -1e6, slug: '', proper: '', name: p.label, appMag: 9, bv: null, dir, constellation } as unknown as PageStar, { near: p.near, lines: p.lines, words: p.words, says: name.replace(/^The /, 'the ') });
}

// A small chart for one star's own page: its constellation, with the star ringed. Far fewer dots than the large map,
// because it is written into thousands of pages.
export function finderMap(star: PageStar, more?: { near: string[]; lines?: string[]; words: string; says: string }): string {
  const name = star.constellation;
  if (!name) return '';
  figures ??= JSON.parse(readFileSync('public/data/deep/constellations.json', 'utf8'));
  byRow ??= new Map(allStars().map((s) => [s.index, s]));
  const figure = figures!.find((f) => f.name === name);
  if (!figure) return '';
  const shape = [...new Set(figure.lines.flat())].map((i) => byRow!.get(i)).filter((s): s is PageStar => !!s);
  const near = more ? more.near.map((n) => { const s = allStars().find((o) => o.proper === n); if (!s) throw new Error(`No star called ${n} for the map of ${star.name}`); return s; }) : [];
  const frame = [...shape, ...near, star];
  const c = unit(frame.map((s) => toEq(s.dir)).reduce((a, d) => [a[0] + d[0], a[1] + d[1], a[2] + d[2]] as V, [0, 0, 0] as V));
  const east = unit([-c[1], c[0], 0]);
  const north: V = [c[1] * east[2] - c[2] * east[1], c[2] * east[0] - c[0] * east[2], c[0] * east[1] - c[1] * east[0]];
  const project = (s: PageStar) => { const d = toEq(s.dir), w = 2 / (1 + dot(d, c)); return { x: -dot(d, east) * w, y: -dot(d, north) * w, front: dot(d, c) > -0.2 }; };
  const pts = frame.map(project), xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
  const side = Math.max((Math.max(...xs) - Math.min(...xs)) * 1.24, (Math.max(...ys) - Math.min(...ys)) * 1.24, 0.22);
  const left = (Math.min(...xs) + Math.max(...xs) - side) / 2, top = (Math.min(...ys) + Math.max(...ys) - side) / 2;
  const n1 = (v: number) => Math.round(v * 10) / 10;
  const at = (s: PageStar) => { const p = project(s); return { x: ((p.x - left) / side) * 400, y: ((p.y - top) / side) * 400, front: p.front }; };
  const u = 400 / 300; // one CSS pixel in drawing units, at the narrowest the chart is shown
  const limit = (side * 180) / Math.PI > 70 ? 4.6 : 5.2;
  const radius = (m: number) => Math.max(0.9, Math.min(6.5, 0.8 + Math.pow(Math.max(0, 6 - m), 1.5) * 0.36));
  const dots = [...allStars(), ...noDistance()].filter((s) => s !== star && s.index !== star.index && s.appMag <= limit)
    .map((s) => ({ s, p: at(s), r: radius(s.appMag) }))
    .filter(({ p }) => p.front && p.x >= 0 && p.x <= 400 && p.y >= 0 && p.y <= 400);
  const me = { p: at(star), r: Math.max(3, radius(star.appMag)) };
  const rgb = (s: PageStar) => `rgb(${(s.bv === null ? [236, 231, 220] : tint(s.bv)).join(',')})`;
  const lines = [figure, ...figures!.filter((f) => more?.lines?.includes(f.name))].flatMap((f) => f.lines).map(([a, b]) => { const p = byRow!.get(a), q = byRow!.get(b); if (!p || !q) return ''; const m = at(p), t = at(q); return `M${n1(m.x)} ${n1(m.y)}L${n1(t.x)} ${n1(t.y)}`; }).join('');

  const ring = me.r + 6 * u;
  const taken: Box[] = [[me.p.x - ring, me.p.y - ring, me.p.x + ring, me.p.y + ring], ...dots.filter((d) => d.s.appMag <= 3.6).map((d) => [d.p.x - d.r, d.p.y - d.r, d.p.x + d.r, d.p.y + d.r] as Box)];
  const strokes: Box[] = figure.lines.flatMap(([a, b]) => { const p = byRow!.get(a), q = byRow!.get(b); if (!p || !q) return []; const m = at(p), t = at(q); return [[m.x, m.y, t.x, t.y] as Box]; });
  const names: Box[] = [taken[0]]; // the ring and the names already placed
  const place = (text: string, x0: number, y0: number, gap: number, must: boolean, led = false) => {
    const tw = text.length * 14 * 0.54 * u, th = 14 * 1.2 * u;
    const spots = [[x0 + gap, y0 - th / 2], [x0 - gap - tw, y0 - th / 2], [x0 - tw / 2, y0 + gap], [x0 - tw / 2, y0 - gap - th], [x0 + gap * 0.7, y0 - gap - th], [x0 + gap * 0.7, y0 + gap], [x0 - gap * 0.7 - tw, y0 - gap - th], [x0 - gap * 0.7 - tw, y0 + gap],
      // a star at the right-hand edge: its name above or below, ending at the edge
      ...(x0 + tw / 2 > 398 ? [[397 - tw, y0 - gap - th], [397 - tw, y0 + gap]] : [])];
    // each place by its anchor, the point nearest the star, so that a larger drawing, where the words are smaller beside it, keeps every name close
    const held = [[x0 + gap, y0, 0, -50], [x0 - gap, y0, -100, -50], [x0, y0 + gap, -50, 0], [x0, y0 - gap, -50, -100], [x0 + gap * 0.7, y0 - gap, 0, -100], [x0 + gap * 0.7, y0 + gap, 0, 0], [x0 - gap * 0.7, y0 - gap, -100, -100], [x0 - gap * 0.7, y0 + gap, -100, 0], [397, y0 - gap, -100, -100], [397, y0 + gap, -100, 0]];
    const inside = ([x, y]: number[]) => x >= 2 && y >= 2 && x + tw <= 398 && y + th <= 398;
    const clear = (from: Box[], of = spots) => of.find((q) => inside(q) && !from.some(([ax, ay, bx, by]) => q[0] < bx && q[0] + tw > ax && q[1] < by && q[1] + th > ay));
    // off every small star and off the figure's lines too, where a place can be found
    const open = (q: number[]) => !dots.some((d) => d.p.x + d.r > q[0] && d.p.x - d.r < q[0] + tw && d.p.y + d.r > q[1] && d.p.y - d.r < q[1] + th && Math.hypot(d.p.x - x0, d.p.y - y0) > 1)
      && !strokes.some((l) => crosses(l, [q[0], q[1], q[0] + tw, q[1] + th]));
    const spot = (more && spots.find((q) => inside(q) && open(q) && clear(taken, [q]))) ?? clear(taken)
      // a star the words send a reader to may stand over a small star, but never over another name
      ?? (led ? clear(names) : undefined)
      // the page's own star is always named
      ?? (must ? spots.find(inside) ?? [Math.max(2, Math.min(398 - tw, x0 - tw / 2)), Math.max(2, Math.min(398 - th, y0 + gap))] : undefined);
    if (!spot) return null;
    taken.push([spot[0], spot[1], spot[0] + tw, spot[1] + th]); names.push(taken.at(-1)!);
    const [ax, ay, tx, ty] = held[spots.indexOf(spot)] ?? [spot[0], spot[1], 0, 0];
    return `left:${n1(ax / 4)}%;top:${n1(ay / 4)}%${tx || ty ? `;translate:${tx}% ${ty}%` : ''}`;
  };
  const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  // The stars the words send a reader to are named before anything else, unless that leaves no clear place for the ringed one's own name.
  const told = (s: PageStar) => near.includes(s) && new RegExp(`\\b${s.proper}\\b`).test(more!.words);
  const lead = () => new Map(dots.filter((d) => told(d.s)).map((d) => [d, place(d.s.name, d.p.x, d.p.y, d.r + 4 * u, false, true)]));
  const fixed = taken.length;
  let led = lead(), mine = place(star.name, me.p.x, me.p.y, ring + 3 * u, !more);
  if (!mine) {
    taken.length = fixed; names.length = 1;
    mine = place(star.name, me.p.x, me.p.y, ring + 3 * u, true)!;
    led = lead();
  }
  const others = dots.filter((d) => told(d.s) || ((d.s.constellation === name || (more && d.s.appMag <= 1.5)) && d.s.proper && d.s.slug && !/ [B-D]$/.test(d.s.proper)
    // in a tight row, such as Orion's belt, a name could be taken for the next star's
    && !dots.some((o) => o !== d && o.s.appMag <= 2.6 && Math.hypot(o.p.x - d.p.x, o.p.y - d.p.y) < 16 * u)))
    .sort((a, b) => Number(told(b.s)) - Number(told(a.s)) || a.s.appMag - b.s.appMag)
    .map((d) => ({ d, style: led.has(d) ? led.get(d)! : Math.hypot(d.p.x - me.p.x, d.p.y - me.p.y) > ring ? place(d.s.name, d.p.x, d.p.y, d.r + 4 * u, false) : null }))
    // on a galaxy's or a nebula's map, only the stars its words name and the one or two bright ones a reader may know
    .filter((o) => o.style && (!more || told(o.d.s) || o.d.s.appMag <= 2.5)).slice(0, more ? led.size + 2 : 4);
  return `<figure class="rec-pic star-face finder"><div class="fd"><svg viewBox="0 0 400 400" aria-hidden="true" focusable="false"><path class="fd-lines" d="${lines}"/>${dots.map((d) => `<circle cx="${n1(d.p.x)}" cy="${n1(d.p.y)}" r="${n1(d.r)}" fill="${rgb(d.s)}"${d.s.constellation === name || near.includes(d.s) ? '' : ' opacity=".4"'}/>`).join('')}<circle cx="${n1(me.p.x)}" cy="${n1(me.p.y)}" r="${n1(me.r)}" fill="${rgb(star)}"/><circle class="fd-ring" cx="${n1(me.p.x)}" cy="${n1(me.p.y)}" r="${n1(ring)}"/></svg>`
    + `<ul><li class="fd-me" style="${mine}">${esc(star.name)}</li>${others.map(({ d, style }) => `<li style="${style}"><a href="${starHref(d.s)}">${esc(d.s.name)}</a></li>`).join('')}</ul></div>`
    + `<figcaption><b data-k="diagram">A star map.</b> Where ${esc(more?.says ?? star.name)} is in ${esc(name)}, ringed. North is at the top and east is on the left. <a href="/stars/in/${slugOf(name)}">See all of ${esc(name)}</a>. Stars: <a href="https://codeberg.org/astronexus/hyg" rel="noopener">HYG 4.4</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/" rel="noopener">CC BY-SA 4.0</a>. Lines: <a href="/sources">d3-celestial</a>.</figcaption></figure>`;
}
