/**
 * Draws the sky above one place the way it is seen: you face one way, the ground is at your feet
 * and the sky rises over it. Looking straight up gives the whole sky as a round chart, with the
 * horizon round the edge and east on the left, as it looks lying on your back with your head to the north.
 */
import { SKY_STARS_FILE } from '../star-files';
import { cuts, meets, placeNames, type Box, type Spot } from './names';
import { type Moment, type Vec, PLANETS, fromEngine, fromEquator2000, toSky, planetFromEarth, sunFromEarth, moonSky } from './place';

const RAD = Math.PI / 180, LY_PER_PC = 3.26156;
const INK = '236,231,220', ACCENT = '#e9c48a', MONO = '"IBM Plex Mono", ui-monospace, monospace', SERIF = 'Spectral, Georgia, serif';

export interface Figure { id: string; name: string; lines: [number, number][] }
export interface SkyData {
  /** x, y, z in parsecs (star file frame), absolute magnitude, colour index: five numbers a star, brightest first. */
  stars: Float32Array;
  /** From this number on a star has no usable distance: x, y, z are only its direction and the fourth number is how bright it looks. */
  placed: number;
  names: Map<number, string>;
  figures: Figure[];
}
export interface Shown { /** the time as a year and a part of one, and the stars whose distance is known to a year: the year its light set off is then written after the name of each of them */ light?: { now: number; sure: Set<number> }; /** only these planets are marked */ planets?: readonly string[]; figures: boolean; names: boolean; path: boolean; /** the largest the Moon may be drawn, in pixels from its middle, where a planet stands close beside it */ moonMost?: number; /** false leaves the constellations' own names off a small chart */ groups?: boolean; /** galaxies, nebulae and clusters to mark: Messier number (or 0), and where each is */ objects?: { id: string; m: number; name: string; ra: number; dec: number }[] }
/** Which way the eye is turned: bearing (north 0°, east 90°), height above the horizon, and how many degrees fit across the shorter side of the picture. */
export interface View { azDeg: number; altDeg: number; fovDeg: number; /** looking low: how far the horizon is lifted from the foot, as a part of the picture's height, to leave ground under a low thing */ lift?: number }
export interface Mark {
  kind: 'star' | 'planet' | 'moon' | 'sun' | 'dso';
  id: string;
  name: string;
  x: number; y: number; r: number;
  altDeg: number; azDeg: number;
  /** Stars only. */
  mag?: number; ly?: number; index?: number; colour?: number; suns?: number;
  /** Planets only. */
  au?: number;
  /** The Moon only. */
  lit?: number; km?: number;
  /** It lies behind the words over the picture, so it is not drawn and cannot be touched. */
  hid?: boolean;
  /** Planets, the Moon and the Sun only: where the name was written, if there was room for it. */
  named?: [number, number, number, number];
}

/** Brightness as seen from here, from brightness at a standard distance. */
const seenMag = (abs: number, pc: number) => abs + 5 * Math.log10(pc / 10);

/** A star's tint from its colour index: blue-white through white to orange. */
function tint(bv: number): string {
  const t = Math.max(-0.3, Math.min(1.8, bv));
  if (t < 0.3) { const k = (t + 0.3) / 0.6; return `${Math.round(185 + 55 * k)},${Math.round(205 + 35 * k)},255`; }
  if (t < 0.8) { const k = (t - 0.3) / 0.5; return `255,${Math.round(244 - 14 * k)},${Math.round(236 - 46 * k)}`; }
  const k = (t - 0.8) / 1; return `255,${Math.round(230 - 50 * k)},${Math.round(190 - 80 * k)}`;
}

export const PLANET_NAMES: Record<string, string> = { mercury: 'Mercury', venus: 'Venus', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune' };
const PLANET_TINT: Record<string, string> = { mercury: '#cfc8bd', venus: '#fff3d6', mars: '#ff9b6b', jupiter: '#ffe2b8', saturn: '#f1dca0', uranus: '#bfe9ee', neptune: '#a9d3e8' };
const BY_EYE = new Set(['mercury', 'venus', 'mars', 'jupiter', 'saturn']);

/** Where each star stands for one moment, as east, north and up. Worked out once and kept while only the view turns. */
const stood = new WeakMap<Moment, { dirs: Float32Array; mags: Float32Array }>();
function standing(data: SkyData, m: Moment) {
  let got = stood.get(m);
  if (!got) {
    const n = data.stars.length / 5, dirs = new Float32Array(n * 3), mags = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = data.stars[i * 5], y = data.stars[i * 5 + 1], z = data.stars[i * 5 + 2];
      const s = toSky(fromEngine(x, y, z), m), ca = Math.cos(s.altDeg * RAD);
      dirs[i * 3] = Math.sin(s.azDeg * RAD) * ca; dirs[i * 3 + 1] = Math.cos(s.azDeg * RAD) * ca; dirs[i * 3 + 2] = Math.sin(s.altDeg * RAD);
      // a star with no usable distance is kept as a direction and how bright it looks: there is nothing to work out
      mags[i] = i >= data.placed ? data.stars[i * 5 + 3] : seenMag(data.stars[i * 5 + 3], Math.hypot(x, y, z));
    }
    stood.set(m, (got = { dirs, mags }));
  }
  return got;
}

/** Room the page needs kept: how far down the sky may reach before the controls begin, and boxes no name should be written in. */
export interface Room { foot: number; clear: [number, number, number, number][]; /** Each line of the words over the picture (and the card), for the names that are written wherever there is room at all. */ words?: [number, number, number, number][]; /** The same lines without the card: what is drawn in the sky fades out behind these. */ over?: [number, number, number, number][]; /** Where the round chart may begin, when words run right across the top. */ top?: number; /** A picture and not the map (the opening of Sky this week): the eight ways stand along the skyline, a star behind the land goes without its dot and name, lines fade out before they reach the words, and only what the eye could see is marked, down to this magnitude. */ eye?: { faintest: number; planets: string[]; /** the height in the picture where the middle of the view goes, in a small one that looks high */ at?: number } }

/** The widest view worth having: the whole sky as a round chart that fits the room. */
export function wholeSky(w: number, h: number, room: Room): View {
  const short = Math.min(w, h), across = Math.max(120, Math.min(w, room.foot - (room.top ?? 0)) - 44);
  return { azDeg: 180, altDeg: 90, fovDeg: (4 * Math.atan(short / across)) / RAD };
}

export function draw(ctx: CanvasRenderingContext2D, w: number, h: number, data: SkyData, m: Moment, view: View, shown: Shown, picked: Mark | null, room: Room = { foot: h, clear: [] }): Mark[] {
  const marks: Mark[] = [], cx = w / 2, short = Math.min(w, h);
  // the eye: forward, right and up, each as east, north, up
  const az0 = view.azDeg * RAD, alt0 = view.altDeg * RAD;
  const f: Vec = [Math.sin(az0) * Math.cos(alt0), Math.cos(az0) * Math.cos(alt0), Math.sin(alt0)];
  const r: Vec = [Math.cos(az0), -Math.sin(az0), 0];
  const u: Vec = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  // a projection that keeps small shapes true anywhere in the picture (stereographic)
  const S = short / 2 / (2 * Math.tan((view.fovDeg / 4) * RAD));
  // looking low, the horizon is set near the foot of the picture, so the sky fills it; looking high, the view centres itself
  const high = Math.max(0, Math.min(1, (view.altDeg - 30) / 40)), k0 = high * high * (3 - 2 * high);
  const cy = room.eye?.at ?? (room.foot - 26 - (view.lift ?? 0) * room.foot - 2 * S * Math.tan(alt0 / 2)) * (1 - k0) + ((room.foot + (room.top ?? 0)) / 2 + 6) * k0;
  const put = (e: number, n: number, up: number, least = -0.72): [number, number] | null => {
    const d = e * f[0] + n * f[1] + up * f[2];
    if (d < least) return null;
    const k = (2 * S) / (1 + Math.max(d, -0.96));
    return [cx + k * (e * r[0] + n * r[1] + up * r[2]), cy - k * (e * u[0] + n * u[1] + up * u[2])];
  };
  const place = (altDeg: number, azDeg: number, least?: number) => { const ca = Math.cos(altDeg * RAD); return put(Math.sin(azDeg * RAD) * ca, Math.cos(azDeg * RAD) * ca, Math.sin(altDeg * RAD), least); };
  const onScreen = (x: number, y: number, pad = 30) => x > -pad && x < w + pad && y > -pad && y < h + pad;

  const sunDir = sunFromEarth(m.T), sun = toSky(sunDir, m);
  // how much daylight: none with the Sun 12° or more under the horizon, full once it is up
  const day = Math.max(0, Math.min(1, (sun.altDeg + 12) / 12)), dusk = Math.max(0, 1 - Math.abs(sun.altDeg + 4) / 14);
  // how far the view has opened out to the whole sky, 0 to 1, so every change of look between the two is smooth and nothing pops
  const wk = Math.max(0, Math.min(1, (view.fovDeg - 90) / 60)), Wraw = wk * wk * (3 - 2 * wk);
  // the whole-sky look comes in between blend 0.15 and 0.75, so by day the sky darkens gently: below that the view is the ordinary one, untouched
  const V = Math.max(0, Math.min(1, (Wraw - 0.15) / 0.6)), VV = V * V * (3 - 2 * V), W = VV;

  // ---- the sky: darkest overhead, paler towards the horizon
  ctx.clearRect(0, 0, w, h);
  const top = put(0, 0, 1, -2)!, edge = place(0, view.azDeg, -2)!, reach = Math.max(Math.hypot(edge[0] - top[0], edge[1] - top[1]), 1);
  // the sky ends at the horizon: past it (ground, always covered or dark) nothing pale is painted, so the ground can fade in and out without a light slab showing
  const air = ctx.createRadialGradient(top[0], top[1], 0, top[0], top[1], reach * (1 + 0.05 * VV));
  const tone = (n: [number, number, number], d: [number, number, number]) => `rgb(${n.map((v, i) => Math.round(v + (d[i] - v) * day)).join(',')})`;
  // looking at the whole sky it stays dark right out towards the edge and only brightens in a thin band at the skyline, as the real dome does
  const mix3 = (a: [number, number, number], b: [number, number, number]): [number, number, number] => [a[0] + (b[0] - a[0]) * W, a[1] + (b[1] - a[1]) * W, a[2] + (b[2] - a[2]) * W];
  air.addColorStop(0, tone([5, 7, 14], [38, 78, 138])); air.addColorStop(0.55 / (1 + 0.05 * VV), tone(mix3([8, 11, 22], [7, 9, 19]), mix3([58, 104, 164], [48, 92, 152])));
  air.addColorStop(0.86 / (1 + 0.05 * VV), tone(mix3([15, 20, 36], [10, 14, 27]), mix3([104, 146, 190], [84, 124, 176]))); air.addColorStop(1 / (1 + 0.05 * VV), tone(mix3([27, 33, 52], [24, 31, 50]), mix3([158, 184, 206], [112, 150, 192])));
  // and past the horizon it goes dark, by as much as the whole-sky look is on; with it off the gradient ends exactly as it always did
  air.addColorStop(1, tone(mix3([27, 33, 52], [7, 9, 15]), mix3([158, 184, 206], [26, 34, 38])));
  ctx.fillStyle = air; ctx.fillRect(0, 0, w, h);
  // the glow over where the Sun has set or is about to rise
  if (dusk > 0) {
    const at = place(Math.min(sun.altDeg, 2), sun.azDeg, -0.9);
    if (at) {
      const glow = ctx.createRadialGradient(at[0], at[1], 0, at[0], at[1], S * 1.5);
      glow.addColorStop(0, `rgba(255,170,96,${0.5 * dusk})`); glow.addColorStop(0.3, `rgba(214,120,96,${0.24 * dusk})`); glow.addColorStop(0.65, `rgba(120,96,150,${0.1 * dusk})`); glow.addColorStop(1, 'rgba(120,96,150,0)');
      ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
    }
  }

  // names are placed at the end, most important first, and one that would sit on another is left out
  const wanted: { text: string; x: number; y: number; font: string; colour: string; centred: boolean; rank: number; endAt?: number; must?: number; disc?: number; back?: number; /** the end of the text, written in the accent colour */ year?: string }[] = [];
  // fainter stars come in as the view closes in, so a wide view is not a blur of dots
  const faintest = Math.max(4.6, Math.min(6.5, 2.1 + 1.7 * Math.log10(S))), grow = Math.max(0.8, Math.min(1.5, Math.sqrt(S / 300)));
  // by day the stars are all but lost in the blue: far fainter, and so are their names and lines; planets, Moon and Sun stay clear
  const dim = 1 - 0.88 * day;
  const open = VV > 0.001, beyond: [number, number, number, number, string][] = [];
  let capBox: [number, number, number, number] | null = null;
  // under the words over the picture, where nothing else may be written
  const behindWords = (b: [number, number, number, number]) => (room.words ?? room.clear).some((t) => b[0] < t[2] && b[2] > t[0] && b[1] < t[3] && b[3] > t[1]);
  // whatever is drawn in the sky fades out as it nears those words, so no star, line or planet shows through them: 0 behind a word, 1 well clear of it
  const clearOf = (x: number, y: number, rad: number) => {
    let near = 1;
    for (const t of room.over ?? []) near = Math.min(near, (Math.hypot(Math.max(t[0] - x, 0, x - t[2]), Math.max(t[1] - y, 0, y - t[3])) - rad) / 18);
    return Math.max(0, near);
  };
  // the land's own height, in degrees, and whether something stands behind it
  const lie = (az: number) => 0.5 + 0.34 * Math.sin(az * 0.061 + 1.3) + 0.22 * Math.sin(az * 0.173 + 4.1) + 0.12 * Math.sin(az * 0.47 + 0.6) + 0.06 * Math.sin(az * 1.31 + 2.2);
  const behindLand = (altDeg: number, azDeg: number) => !!room.eye && altDeg < lie(azDeg) + 16 / (S * RAD);
  const besideWords = (line: Path2D) => {
    ctx.save(); ctx.beginPath();
    for (const t of room.over ?? []) { ctx.rect(-2, -2, w + 4, h + 4); ctx.rect(t[0], t[1], t[2] - t[0], t[3] - t[1]); ctx.clip('evenodd'); ctx.beginPath(); }
    ctx.stroke(line); ctx.restore();
  };

  // ---- stars
  const { dirs, mags } = standing(data, m), n = mags.length, at = new Float32Array(n * 2), up = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const e = dirs[i * 3], no = dirs[i * 3 + 1], z = dirs[i * 3 + 2];
    if (z < -0.02 && !(VV > 0.02 && z > -0.6)) continue;
    const p = put(e, no, z, open ? -0.62 : undefined);
    if (!p) continue;
    // beyond the horizon: the sky on the far side of the Earth, out of sight, shown only as a faint warm sprinkle so the picture has no edge
    if (z < 0) {
      if (mags[i] > faintest || !onScreen(p[0], p[1])) continue;
      // never brighter than the faintest star that is really up (0.34 * 0.45 of full), so none can pass for one
      const a = Math.min(0.15, (faintest - mags[i]) * 0.05) * VV * dim * (1 + z * 1.2) * clearOf(p[0], p[1], 1);
      if (a <= 0.01) continue;
      beyond.push([p[0], p[1], 0.55, a, tint(data.stars[i * 5 + 4])]);
      continue;
    }
    at[i * 2] = p[0]; at[i * 2 + 1] = p[1]; up[i] = 1;
    const mag = mags[i];
    if (mag > Math.min(faintest, room.eye?.faintest ?? 99) || !onScreen(p[0], p[1]) || (room.eye && behindLand(Math.asin(z) / RAD, ((Math.atan2(e, no) / RAD) + 360) % 360))) continue;
    // a brighter star is a bigger dot; low down, the thicker air dims it
    const low = Math.min(1, 0.45 + z * 4), size = Math.max(0.55, 3.5 * Math.pow(10, -0.155 * mag)) * grow, rgb = tint(data.stars[i * 5 + 4]);
    const fade = clearOf(p[0], p[1], size), alpha = Math.min(1, (0.34 + (faintest - mag) * 0.2) * dim * low) * fade;
    if (mag < 2.4 && dim > 0.3) {
      const halo = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], size * 4.5);
      halo.addColorStop(0, `rgba(${rgb},${0.34 * alpha})`); halo.addColorStop(1, `rgba(${rgb},0)`);
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(p[0], p[1], size * 4.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = `rgba(${rgb},${alpha})`;
    ctx.beginPath(); ctx.arc(p[0], p[1], size, 0, Math.PI * 2); ctx.fill();
    if ((mag < 4.8 || (picked && picked.index === i)) && z > 0) marks.push({ kind: 'star', id: i < data.placed ? `star:${i}` : `star:u${i - data.placed}`, index: i, name: data.names.get(i) ?? '', x: p[0], y: p[1], r: size, altDeg: Math.asin(z) / RAD, azDeg: ((Math.atan2(e, no) / RAD) + 360) % 360, mag, ...(i < data.placed && { ly: Math.hypot(data.stars[i * 5], data.stars[i * 5 + 1], data.stars[i * 5 + 2]) * LY_PER_PC, suns: Math.pow(10, (4.83 - data.stars[i * 5 + 3]) / 2.5) }), colour: data.stars[i * 5 + 4], hid: fade < 0.15 });
  }

  // by day, looking at the whole sky: the air round the Sun scatters its light, a wide pale glow that fades into the blue, so the dome is not one flat colour
  const sf = Math.max(0, Math.min(1, (sun.altDeg + 2) / 3)), sfade = sf * sf * (3 - 2 * sf); // fades out as the Sun sets, no step
  if (VV > 0.001 && day > 0.05 && sfade > 0.001) {
    const sp = place(Math.max(sun.altDeg, 0.5), sun.azDeg, -0.9);
    if (sp) {
      const rr = Math.max(reach * 0.8, 60), au = ctx.createRadialGradient(sp[0], sp[1], 0, sp[0], sp[1], rr), ka = (0.5 * day * VV * sfade).toFixed(3);
      au.addColorStop(0, `rgba(255,244,222,${ka})`); au.addColorStop(0.25, `rgba(236,232,226,${(0.5 * +ka).toFixed(3)})`); au.addColorStop(1, 'rgba(200,220,240,0)');
      ctx.save(); ctx.beginPath(); ctx.arc(top[0], top[1], reach, 0, Math.PI * 2); ctx.clip(); ctx.fillStyle = au; ctx.fillRect(0, 0, w, h); ctx.restore();
    }
  }

  // ---- the path the Sun, Moon and planets keep to
  if (shown.path) {
    ctx.strokeStyle = 'rgba(233,196,138,.3)'; ctx.lineWidth = 1; ctx.setLineDash([2, 6]);
    const line = new Path2D();
    let pen = false;
    for (let lon = 0; lon <= 360; lon += 2) {
      const s = toSky([Math.cos((lon - m.slide / RAD) * RAD), Math.sin((lon - m.slide / RAD) * RAD), 0], m), p = s.altDeg < -1 ? null : place(s.altDeg, s.azDeg);
      if (!p) { pen = false; continue; }
      if (pen) line.lineTo(p[0], p[1]); else line.moveTo(p[0], p[1]);
      pen = true;
    }
    besideWords(line); ctx.setLineDash([]);
  }

  // ---- the figures, and a name where enough of a figure is in sight
  const labels: { name: string; x: number; y: number }[] = [];
  ctx.strokeStyle = `rgba(${INK},${0.22 * (1 - 0.85 * day)})`; ctx.lineWidth = 1;
  const drawn = new Path2D();
  for (const fig of data.figures) {
    let sx = 0, sy = 0, count = 0, total = 0;
    for (const [a, b] of fig.lines) {
      total += 2;
      if (a >= n || b >= n || !up[a] || !up[b]) continue;
      if (shown.figures) { drawn.moveTo(at[a * 2], at[a * 2 + 1]); drawn.lineTo(at[b * 2], at[b * 2 + 1]); }
      sx += at[a * 2] + at[b * 2]; sy += at[a * 2 + 1] + at[b * 2 + 1]; count += 2;
    }
    if (count >= total * 0.6 && count > 0) labels.push({ name: fig.name, x: sx / count, y: sy / count });
  }
  if (shown.figures && room.eye) {
    // in short lengths, each fainter the nearer it is to the words
    for (const fig of data.figures) for (const [a, b] of fig.lines) {
      if (a >= n || b >= n || !up[a] || !up[b]) continue;
      const [x0, y0, x1, y1] = [at[a * 2], at[a * 2 + 1], at[b * 2], at[b * 2 + 1]], parts = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 10));
      for (let k = 0; k < parts; k++) {
        const x = x0 + ((x1 - x0) * (k + 0.5)) / parts, y = y0 + ((y1 - y0) * (k + 0.5)) / parts;
        if (!onScreen(x, y, 12)) continue;
        let near = 1;
        for (const t of room.over ?? []) near = Math.min(near, Math.hypot(Math.max(t[0] - x, 0, x - t[2]), Math.max(t[1] - y, 0, y - t[3])) / 110 - 0.06);
        if (near <= 0) continue;
        ctx.globalAlpha = near * near * (3 - 2 * near);
        ctx.beginPath(); ctx.moveTo(x0 + ((x1 - x0) * k) / parts, y0 + ((y1 - y0) * k) / parts); ctx.lineTo(x0 + ((x1 - x0) * (k + 1)) / parts, y0 + ((y1 - y0) * (k + 1)) / parts); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  } else if (shown.figures) besideWords(drawn);
  if (shown.names) {
    const phone = w < 600, figureFont = `italic 300 ${Math.max(phone ? 13 : 12, Math.min(17, S / 22))}px ${SERIF}`, starFont = `400 ${Math.max(phone ? 13 : 9.5, Math.min(11.5, S / 34))}px ${MONO}`;
    const named = S > 260 ? 2.7 : 2.1;
    if (shown.groups !== false) for (const l of labels) if (onScreen(l.x, l.y, -20)) wanted.push({ text: l.name, x: l.x, y: l.y, font: figureFont, colour: `rgba(${INK},${(0.5 * (1 - 0.8 * day)).toFixed(3)})`, centred: true, rank: 3 });
    for (const s of marks) if (s.kind === 'star' && s.name && !s.hid && ((s.mag ?? 9) < named || s.id === picked?.id)) {
      // where the years are written, the star someone asked for is named first, larger and outside its ring
      const light = shown.light, asked = !!light && s.id === picked?.id, sure = light?.sure.has(s.index ?? -1), gap = asked ? 15 : 6;
      wanted.push({
        text: s.name.toUpperCase(), year: !light ? undefined : s.ly && (sure || asked) ? `${sure ? '' : ' ABOUT'} ${Math.floor(light.now - s.ly)}` : '',
        x: s.x + s.r + gap, y: s.y + 1, font: asked ? `400 16px ${MONO}` : starFont, colour: asked ? ACCENT : `rgba(${INK},${(0.72 * (1 - 0.8 * day)).toFixed(3)})`, centred: false, rank: asked ? -1 : 2 + (s.mag ?? 0) / 10, back: 2 * (s.r + gap),
      });
    }
  }

  // the planets, Moon and Sun are drawn over the ground when the whole sky is in view (so the dark band never veils them), and under it otherwise
  // galaxies, nebulae and clusters: a small quiet diamond, named only where there is room after the stars
  for (const o of shown.objects ?? []) {
    const s = toSky(fromEquator2000(o.ra, o.dec), m);
    if (s.altDeg < 0) continue;
    const p = place(s.altDeg, s.azDeg);
    if (!p || !onScreen(p[0], p[1], 0) || behindWords([p[0] - 4, p[1] - 4, p[0] + 4, p[1] + 4])) continue;
    const [x, y] = p, r = 4.5;
    ctx.strokeStyle = `rgba(${INK},${(0.6 * (1 - 0.8 * day)).toFixed(3)})`; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y); ctx.closePath(); ctx.stroke();
    marks.push({ kind: 'dso', id: `dso:${o.id}`, name: o.name, x, y, r, altDeg: s.altDeg, azDeg: s.azDeg });
    wanted.push({ text: o.m ? `M${o.m}` : o.name, x: x + r + 5, y: y + 1, font: `400 ${w < 600 ? 12 : 12}px ${MONO}`, colour: `rgba(${INK},${(0.6 * (1 - 0.8 * day)).toFixed(3)})`, centred: false, rank: 4, back: 2 * (r + 5) });
  }
  const bodies = () => {
    // ---- planets
    const bodyFont = `400 ${Math.max(13, Math.min(17, S / 20))}px ${SERIF}`;
    const seen = PLANETS.filter((id) => (room.eye?.planets ?? shown.planets ?? PLANETS).includes(id)).map((id) => { const p = planetFromEarth(id, m.T), s = toSky(p.dir, m); return { id, p, s, at: s.altDeg < 0 || behindLand(s.altDeg, s.azDeg) ? null : place(s.altDeg, s.azDeg) }; }).filter((k) => k.at);
    for (const { id, p, s, at: [px, py] = [0, 0] } of seen as { id: string; p: { au: number }; s: { altDeg: number; azDeg: number }; at: [number, number] }[]) {
      const eye = BY_EYE.has(id), rad = (eye ? 4 : 2.2) * grow, fade = clearOf(px, py, rad + 4);
      ctx.globalAlpha = fade;
      if (eye && dim > 0.3) {
        const halo = ctx.createRadialGradient(px, py, 0, px, py, rad * 4);
        halo.addColorStop(0, 'rgba(255,236,200,.3)'); halo.addColorStop(1, 'rgba(255,236,200,0)');
        ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(px, py, rad * 4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = PLANET_TINT[id]; ctx.beginPath(); ctx.arc(px, py, rad, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = ACCENT; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(px, py, rad + 4, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
      // another planet close on the right: this name goes on the left, so it does not sit on that planet's dot
      const crowded = seen.some((k) => k.id !== id && Math.abs(k.at![1] - py) < 14 && k.at![0] > px && k.at![0] - px < 90);
      if (fade >= 0.15) wanted.push({ text: PLANET_NAMES[id], x: px + rad + 9, y: py, font: bodyFont, colour: eye ? ACCENT : 'rgba(233,196,138,.75)', centred: false, rank: eye ? 0 : 1, endAt: crowded ? px - rad - 9 : undefined, must: rad + 9, disc: rad + 4 });
      marks.push({ kind: 'planet', id, name: PLANET_NAMES[id], x: px, y: py, r: rad + 4, altDeg: s.altDeg, azDeg: s.azDeg, au: p.au, hid: fade < 0.15 });
    }

    // ---- the Moon, with the right amount of its face lit and the lit edge turned towards the Sun
    const moon = moonSky(m), moonAt = moon.altDeg > -1 ? place(moon.altDeg, moon.azDeg) : null;
    if (moonAt) {
      const [px, py] = moonAt, rad = Math.min(shown.moonMost ?? Infinity, Math.max(8, S / 34)), fade = clearOf(px, py, rad);
      ctx.globalAlpha = fade;
      const sunAt = place(sun.altDeg, sun.azDeg, -2)!, turn = Math.atan2(sunAt[1] - py, sunAt[0] - px);
      if (dim > 0.3) {
        const halo = ctx.createRadialGradient(px, py, rad * 0.8, px, py, rad * (2 + 4 * moon.lit));
        halo.addColorStop(0, `rgba(239,233,218,${0.22 * moon.lit + 0.04})`); halo.addColorStop(1, 'rgba(239,233,218,0)');
        ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(px, py, rad * (2 + 4 * moon.lit), 0, Math.PI * 2); ctx.fill();
      }
      ctx.save(); ctx.translate(px, py); ctx.rotate(turn);
      ctx.fillStyle = '#26272b'; ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#efe9da'; ctx.beginPath();
      ctx.arc(0, 0, rad, -Math.PI / 2, Math.PI / 2);
      // the inner edge of the lit part is half an ellipse: thin for a crescent, bulging for a gibbous Moon
      const k = 1 - 2 * moon.lit;
      ctx.ellipse(0, 0, Math.abs(k) * rad, rad, 0, Math.PI / 2, -Math.PI / 2, k > 0);
      ctx.fill(); ctx.restore(); ctx.globalAlpha = 1;
      if (fade >= 0.15) wanted.push({ text: 'The Moon', x: px + rad + 8, y: py, font: bodyFont, colour: `rgb(${INK})`, centred: false, rank: -1, must: rad + 8, disc: rad });
      marks.push({ kind: 'moon', id: 'moon', name: 'The Moon', x: px, y: py, r: rad, altDeg: moon.altDeg, azDeg: moon.azDeg, lit: moon.lit, km: moon.km, hid: fade < 0.15 });
    }
    if (sun.altDeg > -1) {
      const p = place(sun.altDeg, sun.azDeg);
      if (p) {
        const fade = clearOf(p[0], p[1], 14), glow = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], S * 0.22);
        ctx.globalAlpha = fade;
        glow.addColorStop(0, 'rgba(255,246,220,1)'); glow.addColorStop(0.12, 'rgba(255,226,160,.9)'); glow.addColorStop(0.4, 'rgba(255,190,110,.25)'); glow.addColorStop(1, 'rgba(255,170,80,0)');
        ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(p[0], p[1], S * 0.22, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
        if (fade >= 0.15) wanted.push({ text: 'The Sun', x: p[0] + 22, y: p[1], font: bodyFont, colour: `rgb(${INK})`, centred: false, rank: -2, must: 22, disc: 12 });
        marks.push({ kind: 'sun', id: 'sun', name: 'The Sun', x: p[0], y: p[1], r: 12, altDeg: sun.altDeg, azDeg: sun.azDeg, hid: fade < 0.15 });
      }
    }
  };
  if (!open) bodies();

  // ---- the ground: everything outside the line where the sky meets it
  const rim: [number, number][] = [];
  for (let az = 0; az < 360; az += 2) rim.push(place(0, az, -2)!);
  // a low, rolling skyline (a few slow waves, never a real place) so the horizon is land and not a drawn edge
  const land: [number, number][] = [], stepAz = 3;
  for (let az = 0; az < 360; az += stepAz) land.push(place(Math.max(0.05, (1 - W) * lie(az)), az, -2)!);
  // airglow hugging the horizon: a soft band of light that thins upwards, pale at night, warmer towards the Sun's side at dusk
  // one gradient fill each, because stroking wide rings (or a blur filter) was slow to redraw
  const gc = `${Math.round(120 + 60 * dusk)},${Math.round(142 + 10 * dusk)},${Math.round(190 - 60 * dusk)}`;
  const glowBand = (alpha: number) => {
    if (W > 0.01) {
      const g = ctx.createRadialGradient(top[0], top[1], reach * 0.86, top[0], top[1], reach * 1.06);
      g.addColorStop(0, `rgba(${gc},0)`); g.addColorStop(0.75, `rgba(${gc},${(alpha * W * 1.7).toFixed(3)})`); g.addColorStop(1, `rgba(${gc},0)`);
      ctx.fillStyle = g; ctx.fillRect(-2, -2, w + 4, h + 4);
    }
    if (W < 0.99) {
      const g = ctx.createLinearGradient(0, edge[1] - Math.max(30, S * 0.5), 0, edge[1] + 2);
      g.addColorStop(0, `rgba(${gc},0)`); g.addColorStop(1, `rgba(${gc},${(alpha * (1 - W)).toFixed(3)})`);
      ctx.fillStyle = g; ctx.fillRect(-2, -2, w + 4, h + 4);
    }
  };
  glowBand(0.2 * (1 - 0.6 * day) + 0.14 * dusk);
  const outline = (pts: [number, number][]) => { ctx.beginPath(); ctx.rect(-2, -2, w + 4, h + 4); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); };
  // with an open horizon the land and ridge give way to a soft dark band instead
  const solid = 1 - VV;
  // the land, in nearly the colour of the page, so it falls away and the sky has no lid
  ctx.save(); ctx.globalAlpha = solid;
  outline(land);
  // whole sky: the ground is the ring outside the disc, darkest at the edge of the picture; facing, it is a band under the horizon
  const soilRound = ctx.createRadialGradient(top[0], top[1], reach * 0.98, top[0], top[1], reach * 1.75);
  soilRound.addColorStop(0, tone([17, 21, 32], [26, 34, 38])); soilRound.addColorStop(0.4, tone([10, 12, 19], [18, 24, 28])); soilRound.addColorStop(1, tone([6, 7, 11], [12, 16, 18]));
  const soilFlat = ctx.createLinearGradient(0, edge[1], 0, edge[1] + S * 0.6);
  soilFlat.addColorStop(0, tone([16, 19, 28], [26, 34, 38])); soilFlat.addColorStop(0, tone([6, 7, 11], [26, 34, 38])); soilFlat.addColorStop(1, tone([7, 8, 13], [14, 18, 20]));
  ctx.fillStyle = W >= 0.5 ? soilRound : soilFlat; ctx.fill('evenodd');
  ctx.globalAlpha = solid * (W >= 0.5 ? 1 - W : W); ctx.fillStyle = W >= 0.5 ? soilFlat : soilRound; ctx.fill('evenodd'); ctx.globalAlpha = solid;
  // looking at the whole sky the ground is a ring round the edge: a faint glow spills over it so the sky fades into the dark and has no rim
  if (W > 0.01) { const g = ctx.createRadialGradient(top[0], top[1], reach * 0.98, top[0], top[1], reach * 1.14); g.addColorStop(0, `rgba(${gc},${((0.05 * (1 - 0.6 * day) + 0.05 * dusk) * W).toFixed(3)})`); g.addColorStop(1, `rgba(${gc},0)`); ctx.fillStyle = g; ctx.fillRect(-2, -2, w + 4, h + 4); }
  // a thin cool line along the very top of the land: light catching the edge, not a stroked rim
  ctx.beginPath(); land.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
  ctx.strokeStyle = `rgba(${INK},.08)`; ctx.lineWidth = 1; ctx.stroke();
  ctx.restore();
  if (open) {
    // the dark band: clear well inside the horizon, darkest at it, and thinning but never ending outside, so the stars beyond are faint and there is no line to see
    const vs = VV * 0.96;
    // by day the blue starts to thin well inside the horizon so it fades out into the page, with no bright rim
    const r0 = reach * (0.9 - 0.14 * day), veil = ctx.createRadialGradient(top[0], top[1], r0, top[0], top[1], reach * 1.9), vk = (reach * 1.0 - r0) / (reach * 1.9 - r0);
    // by day the ground is lit a little, most near the horizon, and falls to the dark of the page further out
    const near = tone([7, 9, 15], [12, 18, 28]).replace('rgb(', '').replace(')', ''), far = tone([6, 8, 13], [15, 19, 23]).replace('rgb(', '').replace(')', '');
    veil.addColorStop(0, `rgba(${near},0)`); veil.addColorStop(vk, `rgba(${near},${vs.toFixed(3)})`); veil.addColorStop(0.4, `rgba(${far},${vs.toFixed(3)})`); veil.addColorStop(1, `rgba(${far},${vs.toFixed(3)})`);
    ctx.fillStyle = veil; ctx.fillRect(-2, -2, w + 4, h + 4);
    // a soft haze centred on the horizon, palest by day, so the edge of the sky is felt even with no line
    const haze = ctx.createRadialGradient(top[0], top[1], reach * 0.78, top[0], top[1], reach * 1.07);
    const ha = (0.045 - 0.005 * day) * VV;
    // the pale of the air is thickest at the horizon and builds up towards it from inside, then ends quickly, so it reads as haze on the sky and not as a ring round it
    haze.addColorStop(0, 'rgba(196,214,232,0)'); haze.addColorStop(0.72, `rgba(196,214,232,${(ha * 0.9).toFixed(3)})`); haze.addColorStop(0.8, `rgba(196,214,232,${ha.toFixed(3)})`); haze.addColorStop(1, 'rgba(196,214,232,0)');
    ctx.fillStyle = haze; ctx.fillRect(-2, -2, w + 4, h + 4);
    // then the stars below the horizon, faint and in their own colours, over the dark band, so the dark is not flat
    for (const [x, y, r, a, rgb] of beyond) { ctx.fillStyle = `rgba(${rgb},${a.toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
    bodies();
    // said in the picture, where it is seen
    const cap = Math.max(0, (Wraw - 0.55) / 0.45);
    if (cap > 0.01 && beyond.length) {
      // under the picture, clear of the dock; if the S of the compass is there, just above it
      const south = place(-Math.min(5, view.fovDeg / 26), 180, -0.3);
      // one continuous rule (the higher of the two), so it never jumps as the view opens
      let capY = south ? Math.min(room.foot - 46, south[1] - 18) : room.foot - 46;
      ctx.font = `400 ${w < 600 ? 11 : 11.5}px ${MONO}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = `rgba(${INK},${(0.55 * cap).toFixed(3)})`;
      const cw = ctx.measureText('Faint dots beyond the edge are below the horizon').width;
      // on a narrow screen the sentence is as wide as the ring, where SE and SW are written: go under them, or else over
      const both = [135, 225].map((az) => place(-Math.min(5, view.fovDeg / 26), az, -0.3)).filter((p): p is NonNullable<typeof p> => !!p);
      const corners = both.filter((p) => Math.abs(p[0] - w / 2) < cw / 2 + 14 && Math.abs(p[1] - capY) < 16);
      if (corners.length) { const under = Math.max(...corners.map((p) => p[1])) + 18; capY = under <= room.foot - 8 ? under : Math.min(...corners.map((p) => p[1])) - 18; }
      // where the sky is only a small picture (a short, narrow screen) the sentence would lie across it: leave it out
      const small = both.length === 2 && Math.abs(both[0][0] - both[1][0]) < cw * 0.55;
      const boxAt = (y: number): [number, number, number, number] => [w / 2 - cw / 2 - 6, y - 9, w / 2 + cw / 2 + 6, y + 9];
      // never across a planet, the Moon or the Sun, or where their names go; on a phone, not across the round sky at all
      const kept = marks.filter((k) => k.kind !== 'star' && !k.hid).map((k) => [k.x - k.r - 6, k.y - k.r - 16, k.x + k.r + 70, k.y + k.r + 16]);
      // nor through one of the eight ways written round the edge
      for (let az = 0; az < 360; az += 45) { const p = place(-Math.min(5, view.fovDeg / 26), az, -0.3); if (p) kept.push([p[0] - 14, p[1] - 9, p[0] + 14, p[1] + 9]); }
      const fits = (y: number) => {
        const [x0, y0, x1, y1] = boxAt(y);
        return y < room.foot - (w < 600 ? 44 : 8) && !behindWords([x0, y0, x1, y1]) && !kept.some((t) => x0 < t[2] && x1 > t[0] && y0 < t[3] && y1 > t[1]) && !(w < 600 && y0 < top[1] + reach);
      };
      const lineY = small ? undefined : [capY, top[1] + reach + 14, room.foot - 14].find(fits);
      if (lineY !== undefined) { ctx.fillText('Faint dots beyond the edge are below the horizon', w / 2, lineY); capBox = boxAt(lineY); }
    }
  }
  // the eight ways, written on the ground under the horizon
  const wayFont = `400 ${Math.max(w < 600 ? 13 : 10, Math.min(12, S / 30))}px ${MONO}`, drop = Math.min(5, view.fovDeg / 26);
  const waysAt: [number, number, number, number][] = [];
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const [word, az] of [['N', 0], ['NE', 45], ['E', 90], ['SE', 135], ['S', 180], ['SW', 225], ['W', 270], ['NW', 315]] as const) {
    const p = room.eye ? place(lie(az), az, -0.3) : place(-drop, az, -0.3);
    // on the map just under the horizon; in a picture standing on the skyline, clear of whatever is written on the land
    if (p && room.eye) p[1] -= 9;
    if (!p || !onScreen(p[0], p[1], -8) || (!room.eye && p[1] > room.foot - (w < 600 ? 44 : 6))) continue;
    if (behindWords([p[0] - 10, p[1] - 8, p[0] + 10, p[1] + 8])) continue;
    ctx.font = wayFont; ctx.fillStyle = word.length === 1 || room.eye ? ACCENT : `rgba(${INK},.55)`;
    if (room.eye && day > 0.3) { ctx.strokeStyle = 'rgba(7,8,13,.8)'; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.strokeText(word, p[0], p[1]); }
    ctx.fillText(word, p[0], p[1]);
    if (room.eye) waysAt.push([p[0] - 14, p[1] - 10, p[0] + 14, p[1] + 9]);
  }

  // ---- names
  const taken: [number, number, number, number][] = [...room.clear, ...waysAt, [0, room.foot - 24, w, h]];
  if (capBox) taken.push(capBox);
  ctx.textBaseline = 'middle';
  // a name must not run down into the ground: it has to sit inside the line of the horizon
  const below = (x: number, y: number, soft = true) => {
    // with the whole sky in view the edge is soft, so a name keeps well inside it and never sits in the fading band
    if (soft && W > 0.5 && Math.hypot(x - top[0], y - top[1]) > reach * 0.93) return true;
    let inside = false;
    for (let i = 0, j = rim.length - 1; i < rim.length; j = i++) {
      const [xi, yi] = rim[i], [xj, yj] = rim[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return !inside;
  };
  const sits = (b: Box, soft: boolean) => b[0] > 3 && b[2] < w - 3 && b[1] > 4 && b[3] < h - 4 && !below(b[0] + 3, (b[1] + b[3]) / 2, soft) && !below(b[2] - 3, (b[1] + b[3]) / 2, soft);
  const clear = (b: Box) => !taken.some((t) => meets(b, t));
  wanted.sort((a, b) => a.rank - b.rank);
  // the planets, the Moon and the Sun are named first, all together, so that no name covers another or another body. They may stand in the
  // fading edge of the sky, but never over the words on the picture: one with no room goes without its name (it can still be touched, and is in the list below)
  const bodyNames = wanted.filter((l) => l.must !== undefined), lines: Spot['line'][] = [];
  const chosen = picked ? marks.find((k) => k.id === picked.id && !k.hid) : undefined;
  const spotsFor = placeNames(
    bodyNames.map((l) => {
      ctx.font = l.font;
      // the one that is chosen has a ring round it, and its name stands outside the ring
      const x = l.x - l.must!, ring = chosen && Math.hypot(x - chosen.x, l.y - chosen.y) < 1 ? chosen.r + 9 : 0;
      return { x, y: l.y, disc: Math.max(l.disc!, ring && ring + 1), reach: Math.max(l.must!, ring && ring + 5), wide: ctx.measureText(l.text).width, left: l.endAt !== undefined };
    }),
    (b) => (sits(b, true) && clear(b) ? 0 : sits(b, false) && !behindWords(b) && !(capBox && meets(b, capBox)) ? 1 : null),
    (b) => b.x > 0 && b.x < w && b.y > 0 && b.y < h,
  );
  ctx.textAlign = 'left';
  bodyNames.forEach((l, i) => {
    const spot = spotsFor[i];
    if (!spot) return;
    if (spot.line) {
      const [ax, ay, bx, by] = spot.line;
      lines.push(spot.line);
      ctx.strokeStyle = l.colour; ctx.globalAlpha = 0.7; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); ctx.globalAlpha = 1;
    }
    taken.push(spot.box);
    const whose = marks.find((k) => k.kind !== 'star' && Math.hypot(k.x - (l.x - l.must!), k.y - l.y) < 1);
    if (whose) whose.named = spot.box;
    ctx.font = l.font; ctx.fillStyle = l.colour;
    // a dark edge round the letters, so no line of a figure or of the Sun's path runs through them
    ctx.strokeStyle = 'rgba(7,8,13,.85)'; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.strokeText(l.text, spot.x, spot.y);
    ctx.fillText(l.text, spot.x, spot.y);
  });
  // no star or figure is named across a planet, the Moon or the Sun, or across one of those lines
  for (const l of bodyNames) taken.push([l.x - l.must! - l.disc!, l.y - l.disc!, l.x - l.must! + l.disc!, l.y + l.disc!]);
  for (const l of wanted) {
    if (l.must !== undefined) continue;
    ctx.font = l.font;
    // a star's name goes to its left when there is no room on the right
    const wide = ctx.measureText(l.text + (l.year ?? '')).width, xs = [l.centred ? l.x - wide / 2 : l.x, ...(l.back !== undefined ? [l.x - l.back - wide] : [])];
    const tall = l.rank < 0 ? 12 : 8, boxAt = (x: number): Box => [x - 3, l.y - tall, x + wide + 3, l.y + tall];
    const fits = (x: number) => { const b = boxAt(x); return x > 6 && x + wide < w - 6 && l.y > 12 && l.y < h - 12 && sits(b, true) && clear(b) && !lines.some((k) => cuts(k!, b)); };
    // a year must not have another star's dot in it if there is a side where it has none
    const dotless = (x: number) => { const b = boxAt(x); return !wanted.some((k) => k !== l && k.back && k.x - k.back / 2 > b[0] - 2 && k.x - k.back / 2 < b[2] + 2 && k.y > b[1] && k.y < b[3]); };
    const x = (l.year && l.rank >= 0 ? xs.find((x) => fits(x) && dotless(x)) : undefined) ?? xs.find(fits);
    if (x === undefined) continue;
    taken.push(boxAt(x));
    if (l.rank < 0) { ctx.strokeStyle = 'rgba(7,8,13,.9)'; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.strokeText(l.text + (l.year ?? ''), x, l.y); }
    ctx.fillStyle = l.colour; ctx.fillText(l.text, x, l.y);
    if (l.year) { ctx.fillStyle = ACCENT; ctx.fillText(l.year, x + ctx.measureText(l.text).width, l.y); }
  }
  if (picked) {
    const now = marks.find((k) => k.id === picked.id);
    if (now && !now.hid) { ctx.strokeStyle = ACCENT; ctx.lineWidth = shown.light ? 2 : 1; ctx.beginPath(); ctx.arc(now.x, now.y, now.r + 9, 0, Math.PI * 2); ctx.stroke(); }
  }
  return marks;
}

export { wayOf, heightOf } from './words';

/** How many stars the sky map's own file holds. They are stored brightest first, so this is every star the eye can see. */
export const SKY_STARS = 7200;

/** Fetch the stars the eye can see, their names and the constellation figures. */
export async function load(): Promise<SkyData> {
  const [bin, names, figures, unplaced] = await Promise.all([
    fetch(SKY_STARS_FILE).then((r) => r.arrayBuffer()),
    fetch('/data/deep/stars.json').then((r) => r.json() as Promise<[number, string][]>),
    fetch('/data/deep/constellations.json').then((r) => r.json() as Promise<Figure[]>),
    fetch('/data/stars-no-distance.json').then((r) => r.json() as Promise<{ stars: [number, number, number, number, number, string, string][] }>),
  ]);
  // the stars with no usable distance go after the rest, so no star's number moves
  const known = new Float32Array(bin.slice(0, bin.byteLength - (bin.byteLength % 20))), placed = known.length / 5;
  const stars = new Float32Array(known.length + unplaced.stars.length * 5), called = new Map(names);
  stars.set(known);
  unplaced.stars.forEach(([x, y, z, mag, bv, name], k) => { stars.set([x, y, z, mag, bv], known.length + k * 5); called.set(placed + k, name); });
  return { stars, placed, names: called, figures };
}
