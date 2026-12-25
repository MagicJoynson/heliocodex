// Read at build time only: the numbers for a constellation's star map (src/components/ConstellationMap.astro).
import { readFileSync } from 'node:fs';
import { allStars, type PageStar } from './starlist';
import { tint, starHref } from './star';

type V = [number, number, number];
const EPS = (23.4393 * Math.PI) / 180;
// a star's direction is in the ecliptic frame: turn it to the equator, so that north is up
const toEq = ([x, y, z]: V): V => [x, y * Math.cos(EPS) - z * Math.sin(EPS), y * Math.sin(EPS) + z * Math.cos(EPS)];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (v: V): V => { const n = Math.hypot(...v); return [v[0] / n, v[1] / n, v[2] / n]; };

let figures: { name: string; lines: [number, number][] }[] | null = null;
let byRow: Map<number, PageStar> | null = null;

const KINDS = {
  // ref: the width in CSS pixels the names are laid out for (the narrowest this drawing is shown at)
  narrow: { ref: 350, min: 0.74, max: 1.05, font: 14 },
  wide: { ref: 860, min: 1.45, max: 1.8, font: 17 },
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
  const aspect = Math.min(k.max, Math.max(k.min, w / h));
  if (w / h < aspect) w = h * aspect; else h = w / aspect;
  const left = (x0 + x1) / 2 - w / 2, top = (y0 + y1) / 2 - h / 2;
  const height = Math.round(1000 / aspect);
  const at = (s: PageStar) => { const p = project(s); return { x: ((p.x - left) / w) * 1000, y: ((p.y - top) / h) * height, front: p.front }; };

  const u = 1000 / k.ref; // one CSS pixel, in drawing units, at the reference width
  const span = (w * 180) / Math.PI;
  const limit = span > 70 ? (kind === 'narrow' ? 5 : 5.6) : span > 40 ? (kind === 'narrow' ? 5.5 : 6) : 6.5;
  const n1 = (v: number) => Math.round(v * 10) / 10;
  const radius = (m: number) => Math.max(0.6, Math.min(7, 0.7 + Math.pow(Math.max(0, 6.5 - m), 1.45) * 0.34)) * (kind === 'narrow' ? 0.85 : 1);

  const stars = allStars()
    .filter((s) => s.appMag <= limit || (s.constellation === name && (s.proper && s.appMag <= 6.5)))
    .map((s) => ({ s, p: at(s) }))
    .filter(({ p }) => p.front && p.x >= 0 && p.x <= 1000 && p.y >= 0 && p.y <= height)
    .sort((a, b) => b.s.appMag - a.s.appMag)
    .map(({ s, p }) => {
      const own = s.constellation === name, r = radius(s.appMag);
      const rgb = s.bv === null ? [236, 231, 220] : tint(s.bv);
      return {
        s, x: n1(p.x), y: n1(p.y), r: n1(r * u), own, fill: `rgb(${rgb.join(',')})`,
        glow: own && s.appMag <= 2.6 ? n1(r * 2.8 * u) : 0,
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

  // names, brightest first: beside the star where there is room, left out where there is none (the dot is still a link)
  const taken = stars.filter((d) => d.s.appMag <= 4).map((d) => [d.x - d.r, d.y - d.r, d.x + d.r, d.y + d.r]);
  const names: { name: string; href: string; left: number; top: number }[] = [];
  for (const d of [...stars].reverse()) {
    if (!d.href) continue;
    const tw = d.s.name.length * k.font * 0.47 * u, th = k.font * 1.15 * u, gap = d.r + 4 * u;
    const spots = [[d.x + gap, d.y - th / 2], [d.x - gap - tw, d.y - th / 2], [d.x - tw / 2, d.y + gap], [d.x - tw / 2, d.y - gap - th]];
    const spot = spots.find(([x, y]) => x >= 2 && y >= 2 && x + tw <= 998 && y + th <= height - 2
      && !taken.some(([ax, ay, bx, by]) => x < bx && x + tw > ax && y < by && y + th > ay));
    if (!spot) continue;
    taken.push([spot[0], spot[1], spot[0] + tw, spot[1] + th]);
    names.push({ name: d.s.name, href: d.href, left: n1(spot[0] / 10), top: n1((spot[1] / height) * 100) });
  }
  return { kind, aspect: Math.round(aspect * 1000) / 1000, height, stars, lines, names };
}
