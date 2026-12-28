// The sky as someone would see it on the night of an event: the real stars, the planets where they stand and the ground. It is
// drawn for London when the site is built, and again in the browser for a reader who is somewhere else. Where the event is too
// low to see from there, it is drawn from the other half of the Earth and says so.
import { eclipseFrom, solarSeen } from './answers';
import type { Item } from './calendar';
import { fromEngine, fromEquator2000, moment, moonSky, planetFromEarth, sunFromEarth, toSky, type Moment, type Vec } from './place';
import { NAKED, NAME, SHOWERS, moonLit, nightEdges, planetLook, planetLL, apart } from './week';
import { wayOf } from './words';

const RAD = Math.PI / 180, LOW = 7;
const TINT: Record<string, string> = { mercury: '#e6ddd0', venus: '#fff6dc', mars: '#ff9c6b', jupiter: '#fbe6c4', saturn: '#f0dcA6' };
export interface Place { lat: number; lon: number; zone: string; /** how to name it in a sentence */ from: string }
export const LONDON: Place = { lat: 51.51, lon: -0.13, zone: 'Europe/London', from: 'London' };
const SYDNEY: Place = { lat: -33.87, lon: 151.21, zone: 'Australia/Sydney', from: 'Sydney' };

export interface Star { v: Vec; mag: number; tint: string; name?: string }
export interface SkyStuff { stars: Star[]; lines: [Vec, Vec][] }
/** The stars an eye could see and the figures' lines, from rows of five numbers: a place, a brightness and a colour. */
export function skyStuff(all: ArrayLike<number>, bright: (n: number) => number, names: Map<number, string>, figures: { lines: number[][] }[]): SkyStuff {
  const dir = (n: number): Vec => { const [x, y, z] = [all[n * 5], all[n * 5 + 1], all[n * 5 + 2]], h = Math.hypot(x, y, z); return fromEngine(x / h, y / h, z / h); };
  const stars: Star[] = [];
  for (let n = 0; n < all.length / 5; n++) {
    const mag = bright(n);
    if (mag < 4.6 && mag > -3) stars.push({ v: dir(n), mag, tint: all[n * 5 + 4] > 1.1 ? '#ffd9b0' : all[n * 5 + 4] < 0.1 ? '#d5e2ff' : '#fff', name: mag < 1.4 ? names.get(n) : undefined });
  }
  return { stars, lines: figures.flatMap((g) => g.lines.map(([a, b]): [Vec, Vec] => [dir(a), dir(b)])) };
}

const planetsIn = (e: Item) => NAKED.filter((id) => e.title.includes(NAME[id]));
const showerOf = (e: Item) => (e.kind === 'meteors' ? SHOWERS.find((s) => e.title.startsWith(s.name)) : undefined);
/** The best hour for it on that date, and how high its lowest part then stands; -90 where the night never gets dark enough.
 *  A planet's evening or morning is one of the date the page gives, so that the drawing and the words say the same day. */
function hour(e: Item, p: Place): { at: Date; alt: number } {
  const noon = new Date(Math.floor(e.at.getTime() / 86400000) * 86400000 + (12 - p.lon / 15) * 3600000), eve = new Date(noon.getTime() - 86400000), from = e.kind === 'meteors' ? eve : noon;
  const shower = showerOf(e);
  const low = (at: Date) => {
    const m = moment(at, p.lat, p.lon);
    if (toSky(sunFromEarth(m.T), m).altDeg > -5) return -90;
    return shower ? toSky(fromEquator2000(shower.ra, shower.dec), m).altDeg : Math.min(...planetsIn(e).map((id) => toSky(planetFromEarth(id, m.T).dir, m).altDeg));
  };
  // as dark as the night gets there
  const night = (since: Date, ...depths: number[]) => { for (const d of depths) { const n = nightEdges(since, p.lat, p.lon, d, 0); if (n.dark) return n; } return { evening: since, morning: since }; };
  const best = shower ? new Date(night(from, -14, -9, -6).morning.getTime() - 3600000) : new Date(night(from, -12, -9, -6).evening.getTime() + 3 * 3600000);
  if (shower || e.kind === 'opposition') return { at: best, alt: low(best) };
  return [night(noon, -7).evening, night(eve, -7).morning].map((at) => ({ at, alt: low(at) })).sort((a, b) => b.alt - a.alt)[0];
}
/** Whether it can be seen from a place, with a sentence where there is something to say about it. */
export function seenFrom(e: Item, p: Place): { seen: boolean; words: string } {
  if (e.kind === 'eclipse') {
    const f = eclipseFrom(e, p);
    return { seen: f.seen === 'yes' && (!e.title.includes('solar') || solarSeen(e.at, p.lat, p.lon).cover > 0.2), words: f.words };
  }
  const shower = showerOf(e);
  if (!shower && !planetsIn(e).length) return { seen: true, words: '' };
  const { alt } = hour(e, p);
  const other = p.lat > 0 ? SYDNEY : LONDON, far = () => (hour(e, other).alt >= (shower ? 12 : LOW) ? `Best seen from further ${p.lat > 0 ? 'south' : 'north'}. ` : '');
  if (alt === -90) return { seen: false, words: `From ${p.from} the night does not get dark enough for it.` };
  if (shower) return alt < 12 ? { seen: false, words: `${far()}From ${p.from} few are seen, because the part of the sky they come from ${Math.abs(p.lat - shower.dec) > 90 ? 'does not rise there' : 'stays low'}.` } : { seen: true, words: '' };
  return alt < LOW ? { seen: false, words: `${far()}From ${p.from} it is too low${e.kind === 'opposition' ? '' : ' in the twilight'} to see well.` } : { seen: true, words: '' };
}

/** What someone new would go outside for, in plain words, or nothing: Mercury and the outer two planets are too hard to find for a
 *  first try, and a shower under a bright Moon or with few meteors disappoints. An eclipse of the Sun is named for how it looks there. */
export function outing(e: Item, p: Place): string | undefined {
  if (e.kind === 'eclipse') {
    if (e.title.includes('solar')) return `${solarSeen(e.at, p.lat, p.lon).cover > 1 && e.title.startsWith('Total') ? 'Total' : 'Partial'} eclipse of the Sun`;
    return e.title.startsWith('Penumbral') ? undefined : e.title.replace(' lunar eclipse', ' eclipse of the Moon');
  }
  const first = e.title.split(' ')[0];
  if (e.kind === 'pair') return /Uranus|Neptune|Mercury/.test(e.title) ? undefined : e.title.replace(' close', ' side by side');
  if (e.kind === 'elongation') return first === 'Venus' ? `Venus, bright in the ${e.title.endsWith('east') ? 'evening' : 'morning'} sky` : undefined;
  if (e.kind === 'opposition') return /Uranus|Neptune/.test(first) ? undefined : `${first} at its best, all night`;
  const s = showerOf(e);
  return s && s.zhr >= 40 && moonLit(e.at).lit < 0.65 ? `Shooting stars: the ${s.name}` : undefined;
}
/** When to look for an eclipse from a place, and how much of it there is. */
export function eclipseLine(e: Item, p: Place): string {
  const at = e.title.includes('solar') ? solarSeen(e.at, p.lat, p.lon).at : e.at;
  return `${at.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: p.zone })}. ${eclipseFrom(e, p).words}`;
}
/** The Sun as the Moon covers it from that place, or the Moon as far into the Earth's shadow as it goes. */
function eclipseDrawing(e: Item, p: Place, W: number, H: number, mid: number): Scene | null {
  const x = W * mid, y = H * 0.42, R = H * 0.23, id = `${e.at.getTime().toString(36)}${W}`;
  const wrap = (alt: string, defs: string, s: string) => `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${alt}"><defs>${defs}</defs><rect width="${W}" height="${H}" fill="#05060a"/>${s}</svg>`;
  if (e.title.includes('solar')) {
    const best = solarSeen(e.at, p.lat, p.lon), m = moment(best.at, p.lat, p.lon), sun = toSky(sunFromEarth(m.T), m), moon = moonSky(m), u = R / 0.2666;
    if (best.cover <= 0) return null;
    const mx = x + (((moon.azDeg - sun.azDeg + 540) % 360) - 180) * Math.cos(sun.altDeg * RAD) * u, my = y - (moon.altDeg - sun.altDeg) * u, r = (Math.asin(1737.4 / moon.km) / RAD) * u;
    const alt = `The Sun with ${best.cover > 1 ? 'all' : 'part'} of its disc hidden by the Moon.`, time = best.at.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: p.zone }), day = best.at.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: p.zone });
    const svg = wrap(alt, `<radialGradient id="e${id}"><stop offset=".55" stop-color="#ffb347" stop-opacity=".28"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>`, `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(R * 1.7)}" fill="url(#e${id})"/><circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(R)}" fill="#ffb347"/><circle cx="${n1(mx)}" cy="${n1(my)}" r="${n1(r)}" fill="#05060a"/>`);
    return { svg, alt, caption: `The Sun through eclipse glasses, from ${p.from} at ${time} on ${day}, when the most is covered.`, way: wayOf(sun.azDeg), high: sun.altDeg, away: false };
  }
  const k = parseFloat((e.figure ?? '').replace('Magnitude ', ''));
  if (!(k > 0)) return null;
  const U = R * 2.65, alt = k >= 1 ? 'The full Moon, dark red in the Earth’s shadow.' : 'The full Moon with part of it in dark red shadow.';
  const svg = wrap(alt, `<clipPath id="e${id}"><circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(R)}"/></clipPath>`, `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(R)}" fill="#d8d4cb"/><circle cx="${n1(x)}" cy="${n1(y - R + 2 * R * k - U)}" r="${n1(U)}" fill="${k >= 1 ? '#6b2e1c' : '#3a1a12'}" fill-opacity=".94" clip-path="url(#e${id})"/>`);
  return { svg, alt, caption: `The Moon at the deepest of the eclipse${k >= 1 ? '' : `, with ${Math.round(k * 100)}% of its width in the Earth’s shadow. Which side goes dark is not worked out here`}.`, way: '', high: 0, away: false };
}

/** How far the lit side is turned from the picture's right, clockwise, so that it faces the Sun. */
const moonTurn = (a: { altDeg: number; azDeg: number }, b: { altDeg: number; azDeg: number }) => { const A = a.altDeg * RAD, B = b.altDeg * RAD, d = (b.azDeg - a.azDeg) * RAD; return -Math.atan2(Math.cos(A) * Math.sin(B) - Math.sin(A) * Math.cos(B) * Math.cos(d), Math.cos(B) * Math.sin(d)) / RAD; };
const n1 = (n: number) => String(Math.round(n * 10) / 10);
export interface Scene { svg: string; caption: string; alt: string; /** which way to look, and how high it stands */ way: string; high: number; /** drawn from another place, because it is too low from the one asked for */ away: boolean }
/** `x` is where the subject stands across the picture and `foot` where the ground begins, both as parts of its size. */
export function eventSky(d: SkyStuff, e: Item, place: Place, { W = 1200, H = 760, x: mid = 0.5, foot = 0.9 } = {}): Scene | null {
  if (e.kind === 'eclipse') return eclipseDrawing(e, place, W, H, mid);
  const shower = showerOf(e), ids = planetsIn(e);
  if (!shower && !ids.length) return null;
  const id = `${e.at.getTime().toString(36)}${W}`, tries = [place, place.lat > 0 ? SYDNEY : LONDON].map((p) => ({ p, ...hour(e, p) })), pick = tries[0].alt >= LOW || tries[0].alt >= tries[1].alt ? tries[0] : tries[1];
  if (pick.alt < 2) return null;
  const m: Moment = moment(pick.at, pick.p.lat, pick.p.lon), sun = toSky(sunFromEarth(m.T), m);
  const main = shower ? toSky(fromEquator2000(shower.ra, shower.dec), m) : toSky(planetFromEarth(ids[0], m.T).dir, m);
  const px = Math.min(13, (H * (foot - 0.28)) / Math.max(18, main.altDeg)), ground = H * foot, S = px / RAD, az0 = main.azDeg + (sun.altDeg > -12 ? 6 * Math.sign(((sun.azDeg - main.azDeg + 540) % 360) - 180) : 0), alt0 = (ground - H / 2) / px;
  // stereographic, about a point half way up the picture, so that the horizon lies a little above its foot
  const put = (alt: number, az: number): [number, number, number] => {
    const a = alt * RAD, b = (az - az0) * RAD, c = alt0 * RAD, z = Math.sin(c) * Math.sin(a) + Math.cos(c) * Math.cos(a) * Math.cos(b), k = 2 / (1 + z);
    return [W * mid + S * k * Math.cos(a) * Math.sin(b), H / 2 - S * k * (Math.cos(c) * Math.sin(a) - Math.sin(c) * Math.cos(a) * Math.cos(b)), z];
  };
  const at = (v: Vec) => { const q = toSky(v, m), [x, y, z] = put(q.altDeg, q.azDeg); return { x, y, on: z > 0.2 && q.altDeg > 0.8 && x > -20 && x < W + 20 && y > -20 }; };
  const faintest = sun.altDeg > -9 ? 2.3 : sun.altDeg > -12 ? 3.2 : 4.6, taken: [number, number, number][] = [];
  let s = '';
  if (faintest > 3) s += `<path d="${d.lines.map(([a, b]) => [at(a), at(b)]).filter(([a, b]) => a.on && b.on && (mid <= 0.5 || Math.min(a.x, b.x) > W * 0.47) && Math.hypot(a.x - b.x, a.y - b.y) < 500).map(([a, b]) => `M${n1(a.x)} ${n1(a.y)}L${n1(b.x)} ${n1(b.y)}`).join('')}" fill="none" stroke="#8fa3c8" stroke-opacity=".3"/>`;
  let words = '';
  // the view through binoculars of a pair, in the upper right corner
  const glass = { R: 128, x: W * (mid > 0.5 ? mid + 0.2 : 1) - (mid > 0.5 ? 0 : 165), y: 160 };
  const label = (x: number, y: number, t: string, cls: string, size: number) => {
    if (mid > 0.5 && x < W * 0.47) return; // the words stand there
    if (y > ground - 14) return;
    const w = t.length * size * 0.5, free = (left: boolean) => { const from = left ? x - 18 - w : x + 18; if (e.kind === 'pair' && y < 400 && from + w > glass.x - glass.R - 70) return false; return from > 8 && from + w < W * (mid > 0.5 ? 0.83 : 0.993) && !taken.some(([a, b, r]) => Math.abs(b - y) < size * 1.1 && from + w > a - 6 && from < a + r + 6); };
    const left = !free(false);
    if (left && !free(true)) return;
    taken.push([left ? x - 18 - w : x + 18, y, w]);
    words += `<text class="${cls}" x="${n1(x + (left ? -18 : 18))}" y="${n1(y + size * 0.34)}"${left ? ' text-anchor="end"' : ''}>${t}</text>`;
  };
  const dot = (x: number, y: number, mag: number, tint: string, glow: number) => `${glow ? `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(glow * 1.6)}" fill="url(#w${id})"/>` : ''}<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(Math.max(0.7, 3.6 - mag * 0.72))}" fill="${tint}"/>`;
  for (const id of NAKED) {
    const q = at(planetFromEarth(id, m.T).dir), mag = planetLook(id, pick.at).mag;
    if (!q.on || mag > faintest) continue;
    s += dot(q.x, q.y, Math.max(-4.4, mag), TINT[id], 10 - mag * 4);
  }
  // two planets side by side carry one name between them
  const spots = NAKED.map((id) => ({ id, ...at(planetFromEarth(id, m.T).dir), mag: planetLook(id, pick.at).mag })).filter((q) => q.on && q.mag < faintest);
  for (const q of spots.sort((a, b) => Number(ids.includes(b.id)) - Number(ids.includes(a.id)))) {
    if (e.kind === 'pair' && q.id === ids[1] && Math.hypot(q.x - spots.find((z) => z.id === ids[0])!.x, q.y - spots.find((z) => z.id === ids[0])!.y) < 60) continue;
    label(q.x + 6, q.y, e.kind === 'pair' && q.id === ids[0] ? `${NAME[ids[0]]} and ${NAME[ids[1]]}` : NAME[q.id], ids.includes(q.id) ? 'big' : '', ids.includes(q.id) ? 34 : 24);
  }
  const moon = moonSky(m), [mx, my, mz] = put(moon.altDeg, moon.azDeg);
  if (mz > 0.2 && moon.altDeg > 0 && mx > 0 && mx < W && my > 0) { const r = 11, k = 1 - 2 * moon.lit, turn = moonTurn(moon, sun); s += `<g transform="translate(${n1(mx)} ${n1(my)}) rotate(${n1(turn)})"><circle r="${r}" fill="#2a3040"/><path d="M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${n1(Math.abs(k) * r)} ${r} 0 0 ${k > 0 ? 0 : 1} 0 ${-r}z" fill="#f4efe2"/></g>`; label(mx + 4, my, 'the Moon', '', 24); }
  for (const t of d.stars) { if (t.mag > faintest) continue; const q = at(t.v); if (!q.on || q.y > ground) continue; if (mid > 0.5 && q.x < W * 0.44) continue; s += dot(q.x, q.y, t.mag, t.tint, 0); if (t.name) label(q.x, q.y, t.name, '', 22); }
  if (shower) {
    const r = at(fromEquator2000(shower.ra, shower.dec));
    // streaks all run outwards from the radiant; where each one falls is made up
    let k = shower.name.length; const rnd = () => (k = (k * 16807 + 11) % 2147483647) / 2147483647;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9 + rnd() * 0.09) * Math.PI * 2, near = 110 + rnd() * 230, l = 50 + near * 0.35, x = r.x + Math.cos(a) * near, y = r.y + Math.sin(a) * near;
      if (y > ground - 30 || y < 10) continue;
      s += `<path d="M${n1(x)} ${n1(y)}L${n1(x + Math.cos(a) * l)} ${n1(y + Math.sin(a) * l)}" stroke="url(#m${id})" stroke-width="3" stroke-linecap="round" opacity="${n1(0.5 + rnd() * 0.5)}"/>`;
    }
  }
  // the ground, and the bearings along it
  const pts = Array.from({ length: 41 }, (_, i) => { const x = (i * W) / 40; return `${n1(x)} ${n1(ground - 6 - 5 * Math.sin(i * 0.7) - 4 * Math.sin(i * 0.31 + 2))}`; });
  s += `<path d="M0 ${H}L${pts.join('L')}L${W} ${H}z" fill="#020203"/>`;
  for (let az = 0; az < 360; az += 45) { const [x, , z] = put(0, az); if (z > 0.3 && x > 60 && x < W - 60) s += `<text class="way" x="${n1(x)}" y="${n1(ground + 42)}" text-anchor="middle">${wayOf(az)}</text>`; }
  const [sx] = put(1, sun.azDeg), dusk = sun.altDeg > -12;
  let inset = '';
  if (e.kind === 'pair') {
    // the pair through binoculars, to scale, with the Moon's width for comparison
    const g = apart(planetLL(ids[0], e.at), planetLL(ids[1], e.at)), { R, x: cx, y: cy } = glass, u = (2 * R * 0.86) / Math.max(1.2, g * 1.6), r = 0.26 * u;
    // they lie as they do in the sky at that hour, and the Moon's disc stands to one side of the line between them
    const [p, q] = ids.map((i) => { const s = toSky(planetFromEarth(i, m.T).dir, m); return put(s.altDeg, s.azDeg); }), l = Math.hypot(q[0] - p[0], q[1] - p[1]), dx = (q[0] - p[0]) / l, dy = (q[1] - p[1]) / l, side = dx < 0 ? -1 : 1, off = Math.max(R - r - 9, 0);
    inset = `<g class="in"><circle cx="${n1(cx)}" cy="${cy}" r="${R}" fill="#05060a" stroke="#8f8b84" stroke-width="1.5"/><circle cx="${n1(cx - dy * side * off)}" cy="${n1(cy + dx * side * off)}" r="${n1(r)}" fill="#d8d4cb" fill-opacity=".2"/>${dot(cx - (dx * g * u) / 2, cy - (dy * g * u) / 2, -3, TINT[ids[0]], 13)}${dot(cx + (dx * g * u) / 2, cy + (dy * g * u) / 2, -1, TINT[ids[1]], 10)}<text x="${n1(cx + R + 17)}" y="${cy + R + 40}" text-anchor="end">disc: the Moon’s width</text></g>`;
  }
  const local = pick.at.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: pick.p.zone }), way = wayOf(main.azDeg);
  const svg = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" role="img" aria-label="%ALT%"><defs><linearGradient id="g${id}" x1="0" y1="0" x2="0" y2="1">${(dusk ? [[0, '#0a1020'], [0.45, '#16243c'], [0.75, '#3a4150'], [0.9, '#8a5a34']] : [[0, '#05070d'], [0.7, '#0a101c'], [0.9, '#121a28']]).map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>${dusk ? `<radialGradient id="s${id}" gradientUnits="userSpaceOnUse" cx="${n1(Math.max(-200, Math.min(W + 200, sx)))}" cy="${n1(ground)}" r="${n1(W * 0.52)}" gradientTransform="translate(0 ${n1(ground * 0.6)}) scale(1 .4)"><stop offset="0" stop-color="#ffb860" stop-opacity=".7"/><stop offset=".3" stop-color="#f0a558" stop-opacity=".42"/><stop offset=".65" stop-color="#d08a50" stop-opacity=".12"/><stop offset="1" stop-color="#d08a50" stop-opacity="0"/></radialGradient>` : ''}<radialGradient id="w${id}"><stop offset="0" stop-color="#fff3d6" stop-opacity=".75"/><stop offset=".25" stop-color="#fff3d6" stop-opacity=".28"/><stop offset="1" stop-color="#fff3d6" stop-opacity="0"/></radialGradient><linearGradient id="m${id}"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#fff"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#g${id})"/>${dusk ? `<rect width="${W}" height="${H}" fill="url(#s${id})"/>` : ''}${s}${words}${inset}</svg>`;
  const day = pick.at.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: pick.p.zone });
  const caption = `The sky from ${pick.p.from} at ${local} on ${day}, looking ${way}${shower ? '; where the streaks fall is made up' : ''}.`;
  const alt = `${shower ? `Streaks spreading from one point in the ${way}` : `${ids.map((i) => NAME[i]).join(' and ')} ${Math.round(main.altDeg)} degrees up in the ${way}`}, over a dark skyline.`;
  return { svg: svg.replace('%ALT%', alt), caption, alt, way, high: main.altDeg, away: pick.p !== place };
}
