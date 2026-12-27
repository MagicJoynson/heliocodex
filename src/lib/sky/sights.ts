/**
 * The sights worth going out for in the coming days from one place, and each one drawn as you would face it.
 * Shared by Sky this week, the home page's sky band and the sky map's glance, so they never disagree.
 */
import { dayText } from '../day';
import { STARS_BRIGHT } from '../star-files';
import { moment, toSky, planetFromEarth, moonSky, sunFromEarth, equatorToSky, fromEngine } from './place';
import { dayIn, clockIn, clocksDiffer } from './cities';
import { wayOf, heightOf } from './words';
import { bestLook } from './best';
import { events, planetLook, moonLit, SHOWERS, NAKED, NAME, type Event as Ev } from './week';

export const WAY_LONG = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
const NS = 'http://www.w3.org/2000/svg';
const svg = (tag: string, attrs: Record<string, string | number>, text?: string) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, String(attrs[k])); if (text !== undefined) e.textContent = text; return e; };
const list = (a: string[]) => (a.length < 2 ? a[0] ?? '' : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);
const mag = (m: number) => { const t = Math.abs(m).toFixed(1); return m < 0 && t !== '0.0' ? `−${t}` : t; };

export type Seen = Extract<NonNullable<ReturnType<typeof bestLook>>, { seen: true }>;
export interface Sight { e: Ev; title: string; look: Seen | null; night: string; score: number; venus?: boolean }
// how much a sight is worth going out for; only used to choose the three drawn
function score(e: Ev): number {
  if (e.kind === 'meteors') { const s = SHOWERS.find((x) => e.title.startsWith(x.name)); return (s && s.zhr >= 50 ? 85 : 35) - 25 * moonLit(e.at).lit; }
  if (e.kind === 'moon') return e.title === 'Full Moon' ? 30 : 20;
  if (e.title.includes('Mercury')) return 30;
  if (e.title.startsWith('Moon near')) return 66;
  return e.kind === 'planets' ? 74 : 10;
}

// Venus is brighter than anything but the Sun and Moon: the next dawn or dusk it can be seen, at a time a person might be up
function venusSight(start: Date, lat: number, lon: number): Sight | null {
  const RAD = Math.PI / 180;
  let run: { t: number; alt: number; az: number }[] = [];
  for (let t = Math.ceil(start.getTime() / 600000) * 600000; t <= start.getTime() + 48 * 3600000; t += 600000) {
    const m = moment(new Date(t), lat, lon), sun = toSky(sunFromEarth(m.T), m).altDeg, v = toSky(planetFromEarth('venus', m.T).dir, m);
    if (sun < -5 && v.altDeg >= 8 && Math.sin(v.altDeg * RAD) > 0) run.push({ t, alt: v.altDeg, az: v.azDeg });
    else if (run.length) break;
  }
  if (!run.length) return null;
  const morning = run[0].az < 180;
  // before dawn: while the sky is just starting to pale. After sunset: the first moment it shows.
  const pale = run.filter((r) => { const m = moment(new Date(r.t), lat, lon); return toSky(sunFromEarth(m.T), m).altDeg < -10; });
  const pick = morning ? (pale.length ? pale[pale.length - 1] : run[0]) : run[0];
  const from = new Date(pick.t), { mag: mg, elongDeg } = planetLook('venus', from);
  // the planet list calls anything this close to the Sun hard to see, so it is not also put forward as something to go out for
  if (elongDeg < 15) return null;
  const e: Ev = { at: from, kind: 'planets', title: 'Venus', text: `Venus is magnitude ${mag(mg)}, far brighter than any star. It is the first thing you will see in that part of the sky.` };
  return { e, title: morning ? 'Venus before dawn' : 'Venus after sunset', night: '', score: 80, venus: true, look: { seen: true, from, until: new Date(run[run.length - 1].t + 600000), alt: pick.alt, az: pick.az, where: `${heightOf(pick.alt)} in the ${wayOf(pick.az)}` } };
}


export function chooseSights(start: Date, p: { lat: number; lon: number; zone: string }): { sights: Sight[]; coming: Sight[] } {
  const { zone } = p;
  const all = events(new Date(start.getTime() - 86400000), new Date(start.getTime() + 24 * 86400000));
  const sights: Sight[] = [];
  for (const e of all) {
    const look = bestLook(e, p.lat, p.lon, start);
    const seen = look?.seen ? look : null;
    // the night something belongs to is the evening before, when it is best after midnight
    const night = dayIn(seen ? new Date(seen.from.getTime() - 12 * 3600000) : e.at, zone);
    const sight: Sight = { e, title: e.title, look: seen, night, score: score(e) };
    const other = e.title.startsWith('Moon near') && seen ? sights.find((x) => x.night === night && x.look && x.e.title.startsWith('Moon near')) : undefined;
    if (!other) { sights.push(sight); continue; }
    const names = NAKED.map((id) => NAME[id]).filter((n) => other.e.title.includes(n) || e.title.includes(n));
    const gap = (t: string) => t.match(/passes ([\d.]+°)/)?.[1];
    const joined: Ev = { ...other.e, title: `Moon near ${list(names)}`, text: `At their closest, the Moon passes ${gap(other.e.text)} from ${other.e.title.slice(10)} and ${gap(e.text)} from ${e.title.slice(10)}, measured from the centre of the Earth. From where you stand each gap can differ by up to a degree.` };
    const both = bestLook(joined, p.lat, p.lon, start);
    if (!both?.seen) { sights.push(sight); continue; }
    other.e = joined; other.title = `The Moon with ${list(names)}`; other.look = both; other.score = 82; other.night = dayIn(new Date(both.from.getTime() - 12 * 3600000), zone);
  }

  // the three best, soonest first. Venus earns a place while it can be seen.
  const venus = venusSight(start, p.lat, p.lon);
  // nor is a meeting of planets put forward when one of them is that close to the Sun
  const glare = (x: Sight) => x.e.kind === 'planets' && NAKED.some((id) => x.e.title.includes(NAME[id]) && planetLook(id, x.look!.from).elongDeg < 15);
  const seen = sights.filter((x) => x.look && x.look.until > start && !glare(x) && !(venus && x.e.title.startsWith('Venus at greatest')));
  if (venus) seen.push(venus);
  const soon = start.getTime() + 12 * 86400000;
  const coming = seen.sort((a, b) => Number(a.look!.from.getTime() > soon) - Number(b.look!.from.getTime() > soon) || b.score - a.score)
    .slice(0, 3).sort((a, b) => a.look!.from.getTime() - b.look!.from.getTime());
  return { sights, coming };
}

// one view, facing the thing: a window of sky above the horizon, heights and gaps to the same scale both ways
let views = 0;
/** Settles when a drawing has its stars, and fails if the star file does. */
export const starsIn = new WeakMap<SVGSVGElement, Promise<void>>();
export function view(e: Ev, title: string, look: { from: Date; az: number }, lat: number, lon: number): SVGSVGElement {
  const W = 360, H = 220, G = 184, m = moment(look.from, lat, lon), RAD = Math.PI / 180, uid = `wkv${++views}`;
  const moon = moonSky(m), sun = toSky(sunFromEarth(m.T), m);
  const bodies = [
    { id: 'moon', name: 'Moon', alt: moon.altDeg, az: moon.azDeg, moon: true, mag: -10 },
    ...NAKED.map((id) => { const a = toSky(planetFromEarth(id, m.T).dir, m); return { id: id as string, name: NAME[id], alt: a.altDeg, az: a.azDeg, moon: false, mag: planetLook(id, look.from).mag }; }),
  ].filter((b) => b.alt > 0);
  const shower = e.kind === 'meteors' ? SHOWERS.find((x) => e.title.startsWith(x.name)) : undefined;
  let radiant: { alt: number; az: number } | null = null;
  if (shower) { const a = shower.ra * RAD, d = shower.dec * RAD, q = equatorToSky([Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d)], m); radiant = { alt: q.altDeg, az: q.azDeg }; }
  // face the event: midway between the things it names, or the place its direction was given for
  const named = bodies.filter((b) => e.title.includes(b.name));
  const aim = radiant ? [radiant] : named.length ? named : [{ alt: moon.altDeg, az: look.az }];
  const off = (az: number, c: number) => ((az - c + 540) % 360) - 180;
  const mid = aim[0].az + aim.reduce((t, b) => t + off(b.az, aim[0].az), 0) / aim.length;
  const high = Math.max(...aim.map((b) => b.alt));
  const k = Math.min(W / 70, (G - 34) / (high + 4)), squeeze = Math.max(0.35, Math.cos((aim.reduce((t, b) => t + b.alt, 0) / aim.length) * RAD));
  const x = (az: number) => W / 2 + off(az, mid) * squeeze * k, y = (alt: number) => G - alt * k;
  const s = svg('svg', { class: 'skv', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': `${title}: ${aim.map((b) => `${'name' in b ? b.name : 'the point they stream from'} ${Math.round(b.alt)} degrees up`).join(', ')}` }) as SVGSVGElement;
  // the way the drawing faces, for the words under it, and where to look, for a link to the sky map
  s.dataset.az = String(Math.round(((mid % 360) + 360) % 360));
  s.dataset.alt = String(Math.round(high));
  s.dataset.facing = WAY_LONG[Math.round((((mid % 360) + 360) % 360) / 45) % 8];
  const defs = svg('defs', {});
  const fade = (id: string, tag: string, attrs: Record<string, string | number>, stops: [number, string, number][]) => {
    const g = svg(tag, { id, ...attrs });
    for (const [o, c, a] of stops) g.append(svg('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }));
    defs.append(g);
    return `url(#${id})`;
  };
  // the colour of the sky at that hour, by how far the Sun is below the horizon
  const [top, low] = sun.altDeg > -9 ? ['#14244a', '#56618a'] : sun.altDeg > -12 ? ['#0e1a38', '#33406a'] : sun.altDeg > -18 ? ['#0a1229', '#1d2a4c'] : ['#060a17', '#131c33'];
  const air = fade(`${uid}a`, 'linearGradient', { x1: 0, y1: 0, x2: 0, y2: 1 }, [[0, top, 1], [0.55, top, 1], [1, low, 1]]);
  const stars = svg('g', { class: 'stars' });
  s.append(defs, svg('rect', { width: W, height: G + 2, fill: air }));
  // the glow where the Sun has set or is coming up, only while there is twilight and only if that side is in view
  if (sun.altDeg > -18 && Math.abs(off(sun.azDeg, mid)) < 100) {
    const warm = fade(`${uid}w`, 'radialGradient', {}, [[0, '#d9825a', Math.min(0.75, (sun.altDeg + 18) / 12)], [0.5, '#8a5270', Math.min(0.4, (sun.altDeg + 18) / 24)], [1, '#8a5270', 0]]);
    s.append(svg('ellipse', { cx: x(sun.azDeg), cy: G, rx: 260, ry: 92, fill: warm }));
  }
  s.append(stars);
  for (let a = 20; y(a) > 16; a += 20) s.append(svg('line', { x1: 0, x2: W, y1: y(a), y2: y(a), class: 'grid' }), svg('text', { x: 6, y: y(a) - 4, class: 'ax' }, `${a}° up`));
  // a plain skyline of roofs and trees, lower than anything drawn
  s.append(svg('path', { class: 'ground', d: `M0 ${H}V${G - 3}Q22 ${G - 9} 40 ${G - 4}H58V${G - 7}L68 ${G - 12}L78 ${G - 7}V${G - 3}H96Q104 ${G - 13} 112 ${G - 5}Q120 ${G - 10} 128 ${G - 3}H166V${G - 8}H170V${G - 11}H174V${G - 8}L184 ${G - 11}L196 ${G - 5}V${G - 2}Q230 ${G - 6} 250 ${G - 3}H262V${G - 9}L274 ${G - 14}L286 ${G - 9}V${G - 4}H300Q312 ${G - 10} 322 ${G - 4}Q338 ${G - 8} ${W} ${G - 3}V${H}Z` }));
  (['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'] as const).forEach((w, i) => {
    const px = x(i * 45);
    if (px > 30 && px < W - 30) s.append(svg('line', { x1: px, x2: px, y1: G + 2, y2: G + 8, class: 'horizon' }), svg('text', { x: px, y: G + 25, class: 'way', 'text-anchor': 'middle' }, w));
  });
  if (radiant) {
    const cx = x(radiant.az), cy = y(radiant.alt);
    for (let i = 0; i < 9; i++) { const a = (i * 40 + 10) * RAD, r0 = 14 + (i % 3) * 8, r1 = r0 + 22 + (i % 2) * 14; s.append(svg('line', { x1: cx + r0 * Math.cos(a), y1: cy + r0 * Math.sin(a), x2: cx + r1 * Math.cos(a), y2: cy + r1 * Math.sin(a), class: 'streak' })); }
    s.append(svg('circle', { cx, cy, r: 2, class: 'radiant' }));
  }
  const shownBodies = bodies.filter((b) => x(b.az) > 8 && x(b.az) < W - 8 && y(b.alt) > 8 && y(b.alt) < G - 14);
  const moonAt = shownBodies.find((b) => b.moon);
  const COLOUR: Record<string, string> = { mercury: '#f1e3cf', venus: '#fffbea', mars: '#ffa878', jupiter: '#fff2d2', saturn: '#f0d89a' };
  const names: SVGElement[] = [];
  // every dot is in the way of every name
  const taken = shownBodies.map((b) => [x(b.az) - 5, y(b.alt) - 5, x(b.az) + 5, y(b.alt) + 5]);
  for (const b of shownBodies) {
    const cx = x(b.az), cy = y(b.alt);
    let r = b.moon ? 13 : Math.max(2.4, Math.min(5.4, 3.6 - b.mag * 0.45));
    // where a planet is close beside the Moon the Moon is drawn smaller, so that the gap stays true and can be seen
    if (b.moon) for (const o of shownBodies) if (!o.moon) r = Math.max(5, Math.min(r, Math.hypot(x(o.az) - cx, y(o.alt) - cy) - 8));
    if (b.moon) {
      const lit = moon.lit, q = 1 - 2 * lit;
      const halo = fade(`${uid}m`, 'radialGradient', {}, [[0, '#dfe4ef', 0.34 * lit], [1, '#dfe4ef', 0]]);
      s.append(svg('circle', { cx, cy, r: r * 3.2, fill: halo }));
      // the bright side faces the Sun: the way to it across the sky, as a turn from straight up
      const d = (sun.azDeg - b.az) * RAD, turn = Math.atan2(Math.cos(sun.altDeg * RAD) * Math.sin(d), Math.cos(b.alt * RAD) * Math.sin(sun.altDeg * RAD) - Math.sin(b.alt * RAD) * Math.cos(sun.altDeg * RAD) * Math.cos(d)) / RAD;
      const g = svg('g', { transform: `translate(${cx} ${cy}) rotate(${turn - 90})` });
      g.append(svg('circle', { r, class: 'dark' }), svg('path', { class: 'lit', d: `M0 ${-r} A${r} ${r} 0 0 1 0 ${r} A${Math.abs(q) * r} ${r} 0 0 ${q > 0 ? 0 : 1} 0 ${-r}Z` }));
      s.append(g);
    } else {
      const halo = fade(`${uid}${b.id}`, 'radialGradient', {}, [[0, COLOUR[b.id], 0.7], [0.3, COLOUR[b.id], 0.22], [1, COLOUR[b.id], 0]]);
      s.append(svg('circle', { cx, cy, r: r * Math.max(2.4, 3.2 - b.mag * 0.45), fill: halo }), svg('circle', { cx, cy, r, fill: COLOUR[b.id] }));
    }
    // the name goes beside its dot, on the side away from the Moon, and moves if another dot or name is there
    const first = moonAt && !b.moon ? cx < x(moonAt.az) : cx > W - 90, wide = b.name.length * 8 + 4;
    let spot = { tx: 0, ty: 0, left: first, box: [0, 0, 0, 0] };
    for (const [dy, left] of [[5, first], [5, !first], [21, first], [-11, first], [21, !first], [-11, !first]] as [number, boolean][]) {
      const tx = left ? cx - r - 7 : cx + r + 7, ty = cy + dy, box = [left ? tx - wide : tx, ty - 12, left ? tx : tx + wide, ty + 4];
      const clear = box[0] > 2 && box[2] < W - 2 && !taken.some((o) => !(box[2] < o[0] || box[0] > o[2] || box[3] < o[1] || box[1] > o[3]));
      if (clear || !spot.ty) spot = { tx, ty, left, box };
      if (clear) break;
    }
    taken.push(spot.box);
    names.push(svg('text', { x: spot.tx, y: spot.ty, class: 'name', 'text-anchor': spot.left ? 'end' : 'start' }, b.name));
  }
  s.append(...names);
  const ready = stardata().then((f) => {
    for (let i = 0; i < f.length; i += 5) {
      const mg = f[i + 3];
      // twilight hides the fainter stars
      if (mg > (sun.altDeg > -9 ? 2 : sun.altDeg > -12 ? 3 : 4.6)) continue;
      const q = toSky(fromEngine(f[i], f[i + 1], f[i + 2]), m);
      if (q.altDeg < 1) continue;
      const px = x(q.azDeg), py = y(q.altDeg);
      if (Math.abs(off(q.azDeg, mid)) < 90 && px > 0 && px < W && py > 0 && !shownBodies.some((b) => Math.hypot(x(b.az) - px, y(b.alt) - py) < 14) && !taken.some((o) => px > o[0] - 4 && px < o[2] + 4 && py > o[1] - 4 && py < o[3] + 4)) stars.append(svg('circle', { cx: px.toFixed(1), cy: py.toFixed(1), r: Math.max(0.55, 2.3 - mg * 0.4).toFixed(2), opacity: Math.max(0.4, Math.min(1, 1.1 - mg * 0.15)).toFixed(2) }));
    }
  });
  // the view is true without its stars, so a failure is only reported to a caller that asks
  ready.catch(() => {});
  starsIn.set(s, ready);
  return s;
}
let starFile: Promise<Float32Array> | null = null;
const stardata = () => (starFile ??= fetch(STARS_BRIGHT).then((r) => { if (!r.ok) throw new Error('stars'); return r.arrayBuffer(); }).then((b) => new Float32Array(b)));


/** When to go out, as two parts: the day (marked when it is after midnight) and the time. */
export function whenWords(x: Sight, zone: string): [string, string] {
  const from = x.look!.from, early = +clockIn(from, zone).slice(0, 2) < 12;
  const day = dayText(from, { weekday: 'short', day: 'numeric', month: 'short', timeZone: zone });
  return [`${early ? 'Before dawn, ' : ''}${day}`, `${x.venus ? 'best around' : 'from about'} ${clockIn(from, zone)}${clocksDiffer(from, zone) ? ' local time' : ''}`];
}

/**
 * The next thing worth going out for: the best of tonight's, or else the soonest that is more than a phase of the Moon and
 * stands clear of the horizon. Where nothing in the coming weeks can be seen (a far northern summer, say) it looks further on, up to half a year.
 */
export function nextSight(start: Date, p: { lat: number; lon: number; zone: string }, coming = chooseSights(start, p).coming): Sight | null {
  for (let k = 0; k < 9; k++) {
    const found = k ? chooseSights(new Date(start.getTime() + k * 20 * 86400000), p).coming : coming;
    const tonight = found.filter((x) => whenSaid(x, start, p).soon).sort((a, b) => b.score - a.score)[0];
    const pick = tonight ?? found.find((x) => x.score >= 60 && x.look!.alt >= 8) ?? found[0];
    if (pick) return pick;
  }
  return null;
}

/** The same moment as whenWords, said the way a person would: "Tonight, from about 18:20". `soon` is true when it belongs to the night now coming, or the one going on. */
export function whenSaid(x: Sight, now: Date, p: { lat: number; lon: number; zone: string }): { day: string; time: string; soon: boolean } {
  const { from, until } = x.look!, { zone } = p, hour = (d: Date) => +clockIn(d, zone).slice(0, 2);
  const date = (d: Date) => Date.parse(d.toLocaleDateString('en-CA', { timeZone: zone })) / 86400000;
  const days = date(from) - date(now), h = hour(from), there = clocksDiffer(from, zone) ? ' local time' : '';
  const m = moment(from, p.lat, p.lon), light = toSky(sunFromEarth(m.T), m).altDeg > -1;
  const soon = days === 0 || (days === 1 && h < 12 && !light);
  if (from.getTime() - now.getTime() < 11 * 60000) return { day: 'Now', time: `until about ${clockIn(until, zone)}${there}`, soon };
  // the part of the night, unless the sight's own name says it already
  const part = light ? 'in daylight' : /dawn|sunset/.test(x.title) ? '' : h < 4 ? 'after midnight' : h < 12 ? 'before dawn' : 'in the evening';
  const full = `${from.toLocaleDateString('en-GB', { weekday: 'long', timeZone: zone })} ${from.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: zone })}`;
  const day = part === 'in the evening' && days < 2 ? (days ? 'Tomorrow evening' : 'Tonight')
    : days === 0 && !part ? (h < 12 ? 'This morning' : 'Tonight')
    : days === 1 && part === 'after midnight' ? 'Tonight, after midnight'
    : `${days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : full}${part && (days < 2 ? ` ${part}` : `, ${part}`)}`;
  return { day, time: `${x.venus ? 'best around' : 'from about'} ${clockIn(from, zone)}${there}`, soon };
}

/** A sight's name as a headline. */
export const headline = (title: string) => title === 'Full Moon' ? 'The full Moon' : /quarter$/.test(title) ? 'The half Moon' : /^Moon near/.test(title) ? `The ${title}`
  : title.replace(/^(.+) peak$/, 'The $1').replace(/ at opposition$/, ' at its best').replace(/ at greatest elongation.*$/, ', well clear of the Sun');
