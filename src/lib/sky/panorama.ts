// The horizon all the way round, unrolled: compass bearing across, height up. One drawing for the sky map and
// Sky this week. It shows the things the page lists, where they stand, with fainter stars behind them.
import { moment, toSky, fromEngine } from './place';
import type { Bright } from './bright';
import type { SkyData } from './chart';

export interface Pano { lat: number; lon: number; when: Date; data: SkyData; listed: Bright[]; /** given only while it is up, and then the sky is drawn by day */ sun?: { altDeg: number; azDeg: number } }

/** The figures a reader is likely to know by name; the rest are drawn without one. */
const NAMED = new Set(['Ori', 'UMa', 'Cas', 'Leo', 'Gem', 'Tau', 'Sco', 'Sgr', 'Cyg', 'Cru', 'CMa', 'Peg']);
const tint = (c: number) => (c < .1 ? '#cfdcff' : c < .6 ? '#f4f2ee' : c < 1.1 ? '#ffe9c4' : '#ffcf9a');
type Box = [number, number, number, number];
const meets = (a: Box, b: Box) => !(a[2] < b[0] || a[0] > b[2] || a[3] < b[1] || a[1] > b[3]);

const drawn = new WeakMap<SVGSVGElement, { p: Pano; w: number }>();
const watch = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver((all) => {
  for (const e of all) { const s = e.target as SVGSVGElement, was = drawn.get(s); if (was && Math.abs(e.contentRect.width - was.w) > 8) draw(s, was.p); }
});

export function panorama(svg: SVGSVGElement, p: Pano): void {
  if (!drawn.has(svg)) watch?.observe(svg);
  draw(svg, p);
}

function draw(svg: SVGSVGElement, p: Pano): void {
  // drawn at the size it is shown, so the words stay at reading size on a phone
  const rect = svg.getBoundingClientRect(), W = Math.max(300, Math.round(rect.width || 1000)), H = Math.round(rect.height || 440);
  drawn.set(svg, { p, w: rect.width });
  const narrow = W < 600, hz = H - 34, day = !!p.sun;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const top = Math.min(90, Math.max(50, Math.ceil(Math.max(0, p.sun?.altDeg ?? 0, ...p.listed.map((k) => k.alt)) + 14)));
  const X = (az: number) => 6 + (az / 360) * (W - 12), Y = (alt: number) => hz - (alt / top) * (hz - 14);
  const mk = (tag: string, at: Record<string, string | number>, text?: string) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in at) e.setAttribute(k, String(at[k])); if (text) e.textContent = text; return e; };
  const sky = `pano-${svg.id}`, grad = mk('linearGradient', { id: sky, x1: 0, y1: 0, x2: 0, y2: 1 });
  (day ? ['#1c2c4c', '#2d456e', '#4a6690'] : ['#07080d', '#111627', '#222a43']).forEach((c, i) => grad.append(mk('stop', { offset: [0, .7, 1][i], 'stop-color': c })));
  const out: Element[] = [mk('defs', {})];
  out[0].append(grad);
  out.push(mk('rect', { width: W, height: hz + 2, fill: `url(#${sky})` }));

  const m = moment(p.when, p.lat, p.lon), { stars, placed, figures } = p.data;
  const at = (i: number) => { const o = i * 5; return toSky(fromEngine(stars[o], stars[o + 1], stars[o + 2]), m); };
  // every name keeps clear of the marks, the other names and the words on the scale
  const taken: Box[] = [];
  const clear = (b: Box) => b[0] >= 2 && b[2] <= W - 2 && b[1] >= 2 && b[3] <= hz && !taken.some((o) => meets(o, b));
  const heights = [30, 60].filter((h) => h < top - 4);
  for (const h of heights) out.push(mk('line', { x1: 0, x2: W, y1: Y(h), y2: Y(h), class: 'p-grid' }));
  // where stars and lines lie, so that the figure names and the scale can be set clear of them
  const busy: [number, number][] = [];
  const empty = (b: Box) => clear(b) && !busy.some(([x, y]) => x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3]);

  // ---- the stars behind, and the lines that join the figures
  const names: { name: string; x: number; y: number }[] = [];
  if (!day) {
    for (const fig of figures) {
      const where = new Map<number, { altDeg: number; azDeg: number }>();
      let d = '';
      // a figure may name a star too faint to be in this list
      for (const i of fig.lines.flat()) if (i * 5 < stars.length && !where.has(i)) where.set(i, at(i));
      if (narrow && ![...where.values()].some((s) => p.listed.some((k) => k.kind === 'star' && Math.abs(k.alt - s.altDeg) < .3 && Math.abs(k.az - s.azDeg) < .5))) continue;
      for (const [a, b] of fig.lines) {
        if (!where.has(a) || !where.has(b)) continue;
        const s = where.get(a)!, e = where.get(b)!;
        // near the top the unrolling stretches a line out of its shape, so it is left off there
        if (s.altDeg <= 0 || e.altDeg <= 0 || s.altDeg > Math.min(top, 68) || e.altDeg > Math.min(top, 68) || Math.abs(s.azDeg - e.azDeg) > 60) continue;
        const x1 = X(s.azDeg), y1 = Y(s.altDeg), x2 = X(e.azDeg), y2 = Y(e.altDeg), steps = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 4);
        for (let k = 0; k <= steps; k++) busy.push([x1 + (x2 - x1) * k / (steps || 1), y1 + (y2 - y1) * k / (steps || 1)]);
        d += `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`;
      }
      if (!d) continue;
      out.push(mk('path', { d, class: 'p-line' }));
      const seen = [...where.values()].filter((s) => s.altDeg > 0 && s.altDeg < Math.min(top, 60));
      if (NAMED.has(fig.id) && seen.length >= where.size * .8 && Math.max(...seen.map((s) => s.azDeg)) - Math.min(...seen.map((s) => s.azDeg)) < 120)
        names.push({ name: fig.name, x: seen.reduce((t, s) => t + X(s.azDeg), 0) / seen.length, y: seen.reduce((t, s) => t + Y(s.altDeg), 0) / seen.length });
    }
    const faintest = narrow ? 3.7 : 4.3;
    for (let i = 0; i * 5 < stars.length; i++) {
      const o = i * 5, mag = i < placed ? stars[o + 3] + 5 * Math.log10(Math.hypot(stars[o], stars[o + 1], stars[o + 2]) / 10) : stars[o + 3];
      if (!(mag <= faintest)) continue;
      const s = at(i);
      if (s.altDeg <= 0 || s.altDeg > top) continue;
      busy.push([X(s.azDeg), Y(s.altDeg)]);
      out.push(mk('circle', { cx: X(s.azDeg).toFixed(1), cy: Y(s.altDeg).toFixed(1), r: Math.min(2.6, Math.max(.8, (4.8 - mag) * (narrow ? .5 : .62))).toFixed(1), fill: tint(stars[o + 4]), opacity: Math.min(.9, .42 + (4.6 - mag) * .2).toFixed(2) }));
    }
  }

  // ---- what the page lists
  const marks = p.listed.map((k) => ({ name: k.name, alt: k.alt, az: k.az, kind: k.kind === 'the Moon' ? 'moon' : k.kind, r: k.kind === 'the Moon' ? 9 : k.kind === 'planet' ? 6 : Math.max(4, 5 - k.mag * .7) }));
  if (p.sun) marks.unshift({ name: 'Sun', alt: p.sun.altDeg, az: p.sun.azDeg, kind: 'sun', r: 11 });
  for (const k of marks) taken.push([X(k.az) - k.r - 2, Y(k.alt) - k.r - 2, X(k.az) + k.r + 2, Y(k.alt) + k.r + 2]);
  for (const k of marks) {
    const x = X(k.az), y = Y(k.alt), w = k.name.length * 8 + 4, side = k.r + 6;
    // right, left, above, below, then further off
    const spots: [number, number, string][] = [[x + side, y + 5, 'start'], [x - side, y + 5, 'end'], [x, y - side - 4, 'middle'], [x, y + side + 12, 'middle'], [x + side, y - 13, 'start'], [x - side, y - 13, 'end'], [x + side, y + 23, 'start'], [x - side, y + 23, 'end'], [x, y - side - 24, 'middle'], [x, y + side + 32, 'middle']];
    const box = ([tx, ty, a]: [number, number, string]): Box => { const l = a === 'start' ? tx : a === 'end' ? tx - w : tx - w / 2; return [l, ty - 13, l + w, ty + 4]; };
    const spot = spots.find((s) => clear(box(s))) ?? spots[x > W / 2 ? 1 : 0];
    taken.push(box(spot));
    out.push(mk('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: k.r, class: `p-${k.kind}` }), mk('text', { x: spot[0].toFixed(1), y: spot[1].toFixed(1), 'text-anchor': spot[2], class: `p-name p-${k.kind}` }, k.name));
  }
  for (const h of heights) {
    const x = [6, W - 34, ...Array.from({ length: Math.floor((W - 80) / 30) }, (_, i) => 40 + i * 30)].find((x) => empty([x - 2, Y(h) - 18, x + 30, Y(h) - 2]));
    if (x === undefined) continue;
    taken.push([x - 2, Y(h) - 18, x + 30, Y(h) - 2]);
    out.push(mk('text', { x, y: Y(h) - 5, class: 'p-scale' }, `${h}°`));
  }
  for (const n of names) {
    const w = n.name.length * 7 + 4;
    // the nearest clear space to the middle of the figure, or no name
    const near = [0, -18, 18, -36, 36, -54, 54].flatMap((dy) => [0, -30, 30, -60, 60].map((dx) => [dx, dy])).sort((a, b) => Math.hypot(...a as [number, number]) - Math.hypot(...b as [number, number]));
    for (const [dx, dy] of near) {
      const x = n.x + dx, y = n.y + dy, b: Box = [x - w / 2, y - 12, x + w / 2, y + 4];
      if (!empty(b)) continue;
      taken.push(b);
      out.push(mk('text', { x: x.toFixed(1), y: y.toFixed(1), 'text-anchor': 'middle', class: 'p-figure' }, n.name));
      break;
    }
  }

  // ---- the ground, and the points of the compass on it
  let d = `M0 ${H}L0 ${hz}`;
  for (let i = 0; i <= 120; i++) { const x = (i / 120) * W; d += `L${x.toFixed(1)} ${(hz - 2 - 2.4 * Math.sin(i * .13) - 1.6 * Math.sin(i * .41)).toFixed(1)}`; }
  out.push(mk('path', { d: `${d}L${W} ${H}Z`, class: 'p-ground' }));
  ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW', 'N'].forEach((t, i) => {
    if (!narrow || t.length === 1) out.push(mk('text', { x: i === 0 ? 6 : i === 8 ? W - 6 : X(i * 45), y: H - 10, 'text-anchor': i === 0 ? 'start' : i === 8 ? 'end' : 'middle', class: 'p-way' }, t));
  });
  svg.replaceChildren(...out);
}
