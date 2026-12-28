/**
 * The opening of Sky this week: the next sight drawn in the real sky it stands in, by the sky map's own drawing
 * (chart.ts), so that following the link to the map shows the same stars in the same places.
 */
import { draw, type SkyData, type View, type Mark, type Room } from './chart';
import { moment, toSky, planetFromEarth, sunFromEarth, moonSky, equatorToSky } from './place';
import { NAKED, NAME, SHOWERS, planetLook } from './week';
import type { Sight } from './sights';

const RAD = Math.PI / 180;

let file: Promise<SkyData> | null = null;
/** The bright stars, the figures and the bright stars' names: about 35 KB before it is compressed. */
export const brightSky = () => (file ??= Promise.all([
  fetch('/data/stars-bright.bin').then((r) => { if (!r.ok) throw new Error('stars'); return r.arrayBuffer(); }),
  fetch('/data/sky/lines.json').then((r) => { if (!r.ok) throw new Error('lines'); return r.json() as Promise<{ more: number[][]; names: [number, string][]; figures: SkyData['figures'] }>; }),
]).then(([bin, extra]) => {
  const short = new Float32Array(bin), stars = new Float32Array(short.length + extra.more.length * 5);
  stars.set(short); stars.set(extra.more.flat(), short.length);
  // every star here is a direction and how bright it looks, which is what `placed: 0` says
  return { stars, placed: 0, names: new Map(extra.names), figures: extra.figures };
}));

/** What the sight is made of, and where each part stands at its hour. */
function parts(s: Sight, lat: number, lon: number) {
  const m = moment(s.look!.from, lat, lon), shower = s.e.kind === 'meteors' ? SHOWERS.find((x) => s.e.title.startsWith(x.name)) : undefined;
  const at: { id: string; alt: number; az: number }[] = [];
  if (shower) {
    const a = shower.ra * RAD, d = shower.dec * RAD, q = equatorToSky([Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d)], m);
    at.push({ id: 'dso:radiant', alt: q.altDeg, az: q.azDeg });
  } else {
    if (s.e.kind === 'moon' || s.e.title.includes('Moon')) { const q = moonSky(m); at.push({ id: 'moon', alt: q.altDeg, az: q.azDeg }); }
    for (const id of NAKED) if (s.e.title.includes(NAME[id])) { const q = toSky(planetFromEarth(id, m.T).dir, m); at.push({ id, alt: q.altDeg, az: q.azDeg }); }
  }
  return { m, at, shower };
}

/** Draws the sight, with its middle at `x` (a part of the width) and no part of it further left than `left` pixels, where words stand. Returns the view, for the link to the sky map. */
export function drawOpening(canvas: HTMLCanvasElement, data: SkyData, s: Sight, lat: number, lon: number, room: Room, x: number, left = 0): { view: View; first: string; note: string; stand: string } {
  const w = canvas.clientWidth, h = canvas.clientHeight, ratio = Math.min(devicePixelRatio || 1, 2), ctx = canvas.getContext('2d')!;
  canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio); ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  const { m, at, shower } = parts(s, lat, lon), high = Math.max(...at.map((a) => a.alt)), short = Math.min(w, h), top = room.top ?? 0;
  // pixels to a degree: as close as shows the sight and the ground under it, and never so close that the stars round it are lost
  const low = high < 42, px = low ? Math.min(w < 600 ? 9 : 14, (room.foot - 26 - Math.max(top, 60)) / (high + 7)) : w < 600 ? 6.5 : 11;
  const S = px / RAD, view: View = { azDeg: at[0].az, altDeg: low ? 18 : high, fovDeg: (4 * Math.atan(short / (4 * S))) / RAD };
  // what the eye could see at that hour: no star by day, the bright ones in twilight, all of them once it is dark
  const sun = toSky(sunFromEarth(m.T), m).altDeg, faintest = sun > -1 ? -9 : sun > -6 ? -5 - (sun + 1) * 1.4 : sun > -12 ? 2 - (sun + 6) * 0.45 : 9;
  const eye = { faintest, planets: NAKED.filter((id) => planetLook(id, s.look!.from).mag < Math.min(faintest, 4)) as string[] };
  room = { ...room, eye: { ...eye, ...(!low && h < 420 && { at: h * 0.42 }) } };
  let moonMost: number | undefined;
  const shown = () => ({ figures: faintest > 2.5, names: true, groups: faintest > 2.5, path: false, moonMost, objects: shower ? [{ id: 'radiant', m: 0, name: '', ra: shower.ra, dec: shower.dec }] : [] });
  // turned by about the right amount before the first drawing: a part that stood under the words there would not be found
  view.azDeg = (view.azDeg + (w / 2 - Math.max(w * x, left)) / (px * Math.max(0.3, Math.cos(high * RAD))) + 360) % 360;
  let marks: Mark[] = [];
  for (let k = 0; k < 3; k++) {
    marks = draw(ctx, w, h, data, m, view, shown(), null, room);
    const here = at.map((a) => marks.find((q) => q.id === a.id)).filter((q): q is Mark => !!q);
    if (!here.length) break;
    const moon = here.find((q) => q.id === 'moon');
    if (moon) for (const o of marks) if (o.kind === 'planet') moonMost = Math.max(5, Math.min(moonMost ?? Infinity, Math.hypot(o.x - moon.x, o.y - moon.y) - 12));
    const off = Math.min(here.reduce((t, q) => t + q.x, 0) / here.length - w * x, left ? Math.min(...here.map((q) => q.x)) - left : Infinity);
    if (Math.abs(off) < 3 && k) break;
    view.azDeg = (view.azDeg + off / (px * Math.max(0.3, Math.cos(high * RAD))) + 360) % 360;
  }
  // the point the meteors come from is named here and not by the map, so its place is kept clear of other names
  const stream = shower && marks.find((q) => q.id === 'dso:radiant');
  if (stream) room = { ...room, words: room.words ?? room.clear, clear: [...room.clear, [stream.x - 100, stream.y - 10, stream.x + 100, stream.y + 34]] };
  marks = draw(ctx, w, h, data, m, view, shown(), null, room);
  // by day the sky is too pale for the words, so the side they stand on is shaded, by as much as there is daylight
  const day = Math.max(0, Math.min(1, (sun + 9) / 10));
  if (day > 0) {
    const shade = top ? ctx.createLinearGradient(0, 0, 0, top + 150) : ctx.createLinearGradient(0, 0, w, 0);
    for (const [o, a] of top ? [[0, 0.74], [0.5, 0.7], [0.65, 0.55], [0.8, 0.26], [0.92, 0.07], [1, 0]] : [[0, 0.74], [0.18, 0.72], [0.32, 0.62], [0.46, 0.43], [0.6, 0.23], [0.74, 0.09], [0.88, 0.02], [1, 0]]) shade.addColorStop(o, `rgba(9,16,34,${a * day})`);
    ctx.fillStyle = shade; ctx.fillRect(0, 0, w, h);
  }
  // the map draws every planet alike; here the ones in the sight shine by how bright they really are
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const q of marks) if (q.kind === 'planet' && at.some((a) => a.id === q.id)) {
    const r = Math.max(16, 24 - 12 * planetLook(q.id as typeof NAKED[number], s.look!.from).mag), g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, r);
    for (const [o, a] of [[0, 0.75], [0.1, 0.42], [0.22, 0.2], [0.4, 0.085], [0.6, 0.03], [0.8, 0.008], [1, 0]]) g.addColorStop(o, `rgba(255,238,208,${a})`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.x, q.y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  const from = shower && marks.find((q) => q.id === 'dso:radiant');
  if (from) {
    // a few streaks away from the point, longer the further out, as meteors are, and none across the name beside it
    ctx.lineCap = 'round';
    // its name stands under it, on a clear patch of sky
    const said = 'The point they stream from';
    ctx.font = `400 ${w < 600 ? 15 : 16}px Spectral, Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.strokeStyle = 'rgba(7,8,13,.9)'; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.strokeText(said, from.x, from.y + 21);
    ctx.fillStyle = '#ece7dc'; ctx.fillText(said, from.x, from.y + 21);
    for (const [turn, out, long] of [[-78, 6, 7], [-52, 13, 10], [-30, 5, 5], [28, 9, 9], [57, 5, 6], [84, 12, 9], [118, 7, 8], [148, 13, 8], [-112, 11, 8], [-146, 6, 7]]) {
      const a = turn * RAD, r0 = px * out, r1 = px * (out + long), p = [from.x + r0 * Math.cos(a), from.y + r0 * Math.sin(a), from.x + r1 * Math.cos(a), from.y + r1 * Math.sin(a)];
      if (p[3] > room.foot - 30 || (room.over ?? []).some((o) => [0, 0.5, 1].some((t) => { const x = p[0] + (p[2] - p[0]) * t, y = p[1] + (p[3] - p[1]) * t; return x > o[0] - 6 && x < o[2] + 6 && y > o[1] - 6 && y < o[3] + 6; }))) continue;
      const g = ctx.createLinearGradient(p[0], p[1], p[2], p[3]);
      g.addColorStop(0, 'rgba(255,240,214,0)'); g.addColorStop(0.8, 'rgba(255,240,214,.85)'); g.addColorStop(1, 'rgba(255,250,238,1)');
      ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[2], p[3]); ctx.stroke();
    }
  }
  // left on the drawing for the check that whatever the headline names can be seen there, with its name (check:home-sky)
  canvas.dataset.sight = JSON.stringify(at.map((a) => { const q = marks.find((k) => k.id === a.id); return { id: a.id, x: q?.x, y: q?.y, hid: !q || !!q.hid, named: q?.named }; }));
  // what the caption may say stands in its true place is only what is drawn
  const seen = (kind: Mark['kind']) => marks.some((q) => q.kind === kind && !q.hid && q.x > 0 && q.x < w && q.y > 0 && q.y < h);
  const drawn = [seen('star') && 'the stars', seen('planet') && 'the planets', seen('moon') && 'the Moon'].filter(Boolean) as string[], list = drawn.length > 1 ? `${drawn.slice(0, -1).join(', ')} and ${drawn.at(-1)}` : drawn[0] ?? '';
  const stand = list && `${list[0].toUpperCase()}${list.slice(1).replace(/ the (?=planets)/, ' ')} ${list === 'the Moon' ? 'stands' : 'stand'} where the sky map puts ${list === 'the Moon' ? 'it' : 'them'}.`;
  return { stand, view: { azDeg: at[0].az, altDeg: low ? 20 : Math.min(80, high), fovDeg: 80 }, first: shower ? '' : at[0].id, note: `${seen('moon') ? 'The Moon is drawn larger than it looks.' : ''}${shower ? ' The meteors are drawn in, to show the way they fly.' : ''}`.trim() };
}
