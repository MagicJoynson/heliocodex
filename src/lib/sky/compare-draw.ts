// Two stars side by side: what is said about them, and how they are drawn. The page is written with this at build time, the browser
// uses it again when a reader chooses other stars, and the pictures that go with links are made from the same drawing.
import { SUN_WIDTH_KM } from '../sun';

/** `r` is the width in Suns, and 0 where `how` is 'none': nobody's figure for it is in the catalogues this site uses. */
export interface Entry { id: string; name: string; href: string; r: number; how: 'm' | 'e' | 'sun' | 'none'; k: number; kOver: boolean; kHow: string; rUnc?: number; lum: number; ly: number; type: string; rgb: string; con: string }

const nf = (n: number, d = 0) => n.toLocaleString('en-GB', { maximumFractionDigits: d });
const sig = (n: number, s = 3) => nf(Number(n.toPrecision(s)), 6);
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
/** The name inside a sentence. */
export const nm = (e: Entry) => (e.id === 'sun' ? 'the Sun' : e.name);

/**
 * The one rule for saying "about": a width known no better than a tenth. A width is an angle times a distance, and past 60 parsecs
 * (196 light years) the distance alone can be out by a tenth, as each star's own page says there. A published margin is used where there is one.
 */
export const isAbout = (e: Entry) => e.r > 0 && e.id !== 'sun' && (e.rUnc ? e.rUnc / e.r >= 0.1 : e.ly > 195.6);

const wide = (r: number, about: boolean) => (about ? sig(r, 2) : r >= 100 ? nf(Math.round(r / 10) * 10) : r >= 10 ? nf(Math.round(r)) : sig(r, 2));
const about = (e: Entry) => (isAbout(e) ? 'about ' : '');
const suns = (e: Entry) => (e.id === 'sun' ? '1 Sun' : e.rUnc ? `${e.r} ± ${e.rUnc} Suns` : Math.abs(e.r - 1) < 0.05 ? 'about 1 Sun' : `${about(e)}${wide(e.r, isAbout(e))} Suns`);
const km = (e: Entry) => { const m = (e.r * SUN_WIDTH_KM) / 1e6; return `${about(e)}${isAbout(e) ? sig(m, 2) : m >= 100 ? nf(Math.round(m)) : sig(m, 3)} million km`; };
const light = (l: number) => (l >= 0.995 && l < 1.005 ? '1 Sun' : `${l >= 100 ? nf(Math.round(l)) : sig(l, l >= 1 ? 3 : 2)} Suns`);
const far = (e: Entry) => (e.id === 'sun' ? '8 min 19 s of light' : `${e.ly < 10 ? sig(e.ly, 3) : e.ly < 1000 ? nf(Math.round(e.ly)) : nf(Math.round(e.ly / 10) * 10)} light years`);
const times = (x: number) => (x >= 0.95 && x < 1.05 ? 'about the same' : x >= 1000 ? `${sig(x, 2)} times` : x >= 100 ? `${nf(Math.round(x / 10) * 10)} times` : x >= 10 ? `${nf(Math.round(x))} times` : x >= 1 ? `${sig(x, 2)} times` : x >= 0.01 ? `${sig(x * 100, 2)} per cent of it` : `1 in ${sig(1 / x, 2)}`);

/** Too close to call: within a twentieth, or within a tenth where either width is only roughly known. */
const alike = (a: Entry, b: Entry) => { const r = Math.max(a.r, b.r) / Math.min(a.r, b.r); return r < 1.05 || (r < 1.1 && (isAbout(a) || isAbout(b))); };

export interface Said { title: string; sub: string; rows: [name: string, a: string, b: string, x: string][] }
/** The answer, in words and in a table. The heading is true for any two stars, whichever way round they were chosen. */
export function say(a: Entry, b: Entry): Said {
  const same = a.id === b.id, none = same ? [] : [a, b].filter((e) => !e.r), hi = a.r >= b.r ? a : b, lo = hi === a ? b : a, rough = isAbout(a) || isAbout(b), ratio = hi.r / lo.r;
  const title = same ? `This is ${nm(a)} twice`
    : none.length === 2 ? 'Neither of these stars has a width on record here'
    : none.length ? `${none[0].name} has no width on record here`
    : alike(a, b) ? `${cap(nm(a))} and ${nm(b)} are about the same width`
    : `${cap(nm(hi))} is ${rough ? `about ${ratio >= 1000 ? sig(ratio, 2) : wide(ratio, true)} times` : times(ratio)} as wide as ${nm(lo)}`;
  const br = a.lum >= b.lum ? a : b, di = br === a ? b : a, l = br.lum / di.lum;
  let sub = same ? 'Choose another star to set beside it.' : l < 1.05 ? 'They give out about as much visible light as each other.'
    : `${cap(nm(br))} gives out ${times(l)} as much visible light${!none.length && !alike(a, b) && br === lo ? ', though it is the smaller of the two' : ''}.`;
  if (none.length) sub = `Neither of the catalogues used here gives ${none.length === 2 ? 'their sizes' : 'its size'}. ${sub}`;
  const guess = same ? [] : [a, b].filter((e) => e.how === 'e');
  if (guess.length) sub += ` ${guess.length === 2 ? 'Both widths are estimates from brightness and colour, not measurements.' : `The width of ${nm(guess[0])} is an estimate from brightness and colour, not a measurement.`}`;
  const how = (e: Entry) => (e.how === 'e' ? ', estimated' : e.how === 'm' ? ', measured' : '');
  const temp = (e: Entry) => `${e.kOver ? 'over ' : ''}${nf(e.k)} K, from ${e.kHow}`;
  const x = (r: number, rough = false) => (same ? '' : rough && r < 1.1 && r > 1 / 1.1 ? 'about the same' : `${rough && !(r >= 0.95 && r < 1.05) ? 'about ' : ''}${rough && r >= 1 && r < 1000 ? `${wide(r, true)} times` : times(r)}`);
  return { title, sub, rows: [
    ['Width', a.r ? suns(a) + how(a) : 'not on record here', b.r ? suns(b) + how(b) : 'not on record here', none.length ? '' : x(b.r / a.r, rough)],
    ['Width in kilometres', a.r ? km(a) : '', b.r ? km(b) : '', ''],
    ['Surface temperature', temp(a), temp(b), a.kOver || b.kOver ? '' : x(b.k / a.k)],
    ['Visible light given out', light(a.lum), light(b.lum), x(b.lum / a.lum)],
    ['Spectral type', a.type, b.type, ''],
    ['Distance from us', far(a), far(b), ''],
  ] };
}

export interface Frame { w: number; h: number; left: number; phone: boolean; /** the size of the names, where it is not the usual one */ type?: number }
/** One view of the two: the width of the larger, where its left edge stands, and the middle of the smaller. */
interface View { d: number; edge: number; x: number }
export interface Plan { near: View; all: View; split: boolean; hi: Entry; lo: Entry; ratio: number; type: number }

/** Where the two go. `split` means that the larger is so much larger that a close view shows only its edge. */
export function plan(a: Entry, b: Entry, f: Frame): Plan {
  const known = a.r > 0 && b.r > 0, hi = !known ? (a.r ? a : b) : a.r >= b.r ? a : b, lo = hi === a ? b : a, ratio = known ? hi.r / lo.r : 1.6;
  const type = f.type ?? (f.phone ? 17 : 22), W = f.w - f.left, letters = (e: Entry) => e.name.length * type * 0.52, side = f.phone ? 14 : 44, gap = f.phone ? 18 : 60;
  const split = known && ratio > (f.phone ? 9 : 14);
  // all of both: each stands over its own name, and neither name reaches the other star
  let d = Math.min(f.h * (f.phone ? 0.72 : 0.7), (W - 2 * side - gap) / (1 + 1 / ratio));
  const room = (dHi: number) => Math.max(dHi / ratio, letters(lo));
  d = Math.min(d, W - 2 * side - gap - letters(lo) < d ? Math.max(W * 0.4, W - 2 * side - gap - letters(lo)) : d);
  const total = Math.max(d, letters(hi)) + gap + room(d), start = f.left + (W - total) / 2, left = split || hi === b;
  const mid = (big: boolean) => (big === left ? start + total - (big ? Math.max(d, letters(hi)) : room(d)) / 2 : start + (big ? Math.max(d, letters(hi)) : room(d)) / 2);
  const all: View = { d, edge: mid(true) - d / 2, x: mid(false) };
  const small = Math.max(f.phone ? 9 : 14, Math.min(f.phone ? 40 : 70, (f.phone ? 900 : 2600) / ratio));
  const near: View = split ? { d: small * ratio, edge: f.left + W * (f.phone ? 0.52 : 0.46), x: f.left + Math.max(W * 0.2, letters(lo) / 2 + side) } : all;
  return { near, all, split, hi, lo, ratio, type };
}

const mix = (rgb: string, to: number, k: number) => `rgb(${rgb.split(',').map((v) => Math.round(Number(v) + (to - Number(v)) * k)).join(',')})`;
const n1 = (n: number) => String(Math.round(n * 10) / 10);
const stops = (list: [number, string, number?][]) => list.map(([o, c, op]) => `<stop offset="${Math.round(o * 1e5) / 1e5}" stop-color="${c}"${op === undefined ? '' : ` stop-opacity="${op}"`}/>`).join('');

/** Where both stars stand, `t` of the way from the close view (0) to the view of all of both (1). */
export function place(p: Plan, f: Frame, t: number) {
  const { near, all } = p, d = near.d * (all.d / near.d) ** t, edge = near.edge + (all.edge - near.edge) * t;
  return { d, edge, cy: f.h * (f.phone ? 0.46 : 0.48), hi: { x: edge + d / 2, r: d / 2 }, lo: { x: near.x + (all.x - near.x) * t, r: d / p.ratio / 2 } };
}

/**
 * The patches on a star's face. A cool giant's is made of a few great cells of rising gas; a star like the Sun has millions of small ones,
 * so its grain is fine and faint, and a hot star's is nearly smooth. Which patch is dark is made up, and the caption says so.
 */
function patches(id: string, e: Entry, rad: number, f: Frame) {
  if (rad <= 40 || !e.r) return null;
  const giant = e.r > 15, size = Math.min(rad, f.h) / (giant ? 2.2 : 34), cool = Math.max(0, Math.min(1, (7500 - e.k) / 4000));
  const [red, green, blue] = e.rgb.split(',').map((v) => (Number(v) / 255) ** 2 * 0.5);
  return {
    opacity: Number(((0.1 + cool * 0.28) * (giant ? 1 : 0.5)).toFixed(2)),
    finest: size / (giant ? 4 : 2),
    filter: `<filter id="${id}n" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${(1 / size).toFixed(4)}" numOctaves="${giant ? 3 : 2}" seed="${e.name.length}"/><feColorMatrix values="0 0 0 0 ${red.toFixed(2)}  0 0 0 0 ${(green * 0.7).toFixed(2)}  0 0 0 0 ${(blue * 0.5).toFixed(2)}  2 0 0 0 -.6"/></filter>`,
  };
}

/** How much smaller the close view's patches grow in the pull back before those of the whole star have taken their place. */
const HANDOVER = 4;
/** One star's patches as a picture: where it lies, measured from the star's middle in star radii, and which end of the pull back it belongs to. */
export interface Skin { star: 'hi' | 'lo'; end: 0 | 1; x: number; y: number; w: number; h: number; opacity: number; svg: string; px: [number, number] }
/** The patches at each end of the pull back, to be made into pictures: scaling a picture is quick, and making the patches afresh for every step is not. */
export function skins(p: Plan, f: Frame): Skin[] {
  return ([0, 1] as const).flatMap((end) => (['hi', 'lo'] as const).flatMap((star): Skin[] => {
    const at = place(p, f, end), { x, r } = at[star], m = patches('s', p[star], r, f);
    if (!m) return [];
    // the close view's picture reaches past the window, because the pull back brings more of the star into it
    const x0 = Math.max(x - r, end ? -Infinity : -f.w * HANDOVER), x1 = Math.min(x + r, end ? Infinity : f.w * (HANDOVER + 1)), y0 = Math.max(at.cy - r, end ? -Infinity : at.cy - f.h * HANDOVER), y1 = Math.min(at.cy + r, end ? Infinity : at.cy + f.h * HANDOVER);
    const w = x1 - x0, h = y1 - y0, small = Math.min(1, 6 / m.finest), px: [number, number] = [Math.ceil(w * small), Math.ceil(h * small)];
    return [{ star, end, x: (x0 - x) / r, y: (y0 - at.cy) / r, w: w / r, h: h / r, opacity: m.opacity, px, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${px[0]}" height="${px[1]}" viewBox="${n1(x0)} ${n1(y0)} ${n1(w)} ${n1(h)}">${m.filter}<rect x="${n1(x0)}" y="${n1(y0)}" width="${n1(w)}" height="${n1(h)}" filter="url(#sn)"/></svg>` }];
  }));
}
/** How strongly the patches of one end show, `t` of the way through: they give way to the other end's as they are scaled, so that no change is seen. */
export function skinFade(p: Plan, end: 0 | 1, t: number): number {
  const all = Math.log(p.near.d / p.all.d), k = Math.max(0, Math.min(1, (t * all) / Math.min(all, Math.log(HANDOVER)))), s = k * k * (3 - 2 * k);
  return end ? s : 1 - s;
}

/**
 * The drawing. `t` runs from 0, close up, to 1, all of both. While it moves (`still` false) the patches are left out, and the page lays pictures of them over it.
 * A star's edge is darker than its middle, because there we look through higher, cooler gas.
 */
export function draw(p: Plan, f: Frame, t: number, still = true): string {
  const { hi, lo } = p, { d, edge, cy, hi: { x: xHi, r: R }, lo: { x: xLo, r } } = place(p, f, t);
  const seen = Math.min(d, f.w - edge) / R; // how much of the larger star's radius is in the picture
  const ball = (id: string, e: Entry, x: number, rad: number, show: number) => {
    const deep = Math.min(1, show), o = (k: number) => 1 - deep * (1 - k), c = `cx="${n1(x)}" cy="${n1(cy)}"`, unit = 'gradientUnits="userSpaceOnUse"';
    const halo = Math.min(rad * 0.55, f.phone ? 70 : 200), q = rad + halo;
    const top = Math.max(-f.h * 0.3, cy - rad); // a little past the frame, for a window of another shape
    const face = still ? patches(id, e, rad, f) : null;
    return `<defs><radialGradient id="${id}h" ${unit} ${c} r="${n1(q)}">${stops([0, 0.25, 0.55, 1].map((k) => [(rad + halo * k) / q, `rgb(${e.rgb})`, Number((0.32 * (1 - k) ** 2.2).toFixed(3))]))}</radialGradient>`
      + `<radialGradient id="${id}" ${unit} ${c} r="${n1(rad)}">${stops([[o(0), mix(e.rgb, 255, 0.18)], [o(0.55), `rgb(${e.rgb})`], [o(0.86), mix(e.rgb, 0, 0.2)], [o(0.97), mix(e.rgb, 0, 0.42)], [1, mix(e.rgb, 0, 0.56)]])}</radialGradient>`
      + (face ? `<clipPath id="${id}c"><circle ${c} r="${n1(rad)}"/></clipPath>${face.filter}` : '')
      + `</defs><circle ${c} r="${n1(q)}" fill="url(#${id}h)"/><circle ${c} r="${n1(rad)}" fill="url(#${id})"/>`
      + (face ? `<g clip-path="url(#${id}c)"><rect x="${n1(Math.max(0, x - rad))}" y="${n1(top)}" width="${n1(Math.min(f.w, x + rad) - Math.max(0, x - rad))}" height="${n1(Math.min(f.h * 1.3, cy + rad) - top)}" filter="url(#${id}n)" opacity="${face.opacity}"/></g>` : '');
  };
  // a star with no width on record is a point, with a broken ring where a disc would be
  const unsized = (e: Entry, x: number) => `<circle class="cp-ring" cx="${n1(x)}" cy="${n1(cy)}" r="${f.phone ? 42 : 90}"/><circle cx="${n1(x)}" cy="${n1(cy)}" r="3" fill="rgb(${e.rgb})"/>`;
  const speck = p.lo.r > 0 && r < 1.5;
  let s = hi.r ? ball('a', hi, xHi, R, seen) : unsized(hi, xHi);
  s += !lo.r ? unsized(lo, xLo) : speck ? `<circle class="cp-ring" cx="${n1(xLo)}" cy="${n1(cy)}" r="10"/><circle cx="${n1(xLo)}" cy="${n1(cy)}" r="1.5" fill="rgb(${lo.rgb})"/>` : ball('b', lo, xLo, r, 1);
  const text = (x: number, y: number, e: Entry, on = false) => `<text x="${n1(x)}" y="${n1(y)}" text-anchor="${on ? 'end' : 'middle'}" style="font-size:${p.type}px"${on ? ' class="on"' : ''}>${e.name}</text>`;
  const under = cy + R + p.type * 1.9, own = lo.r ? cy + Math.max(r, speck ? 10 : 4) + p.type * 1.5 : cy + (f.phone ? 42 : 90) + p.type * 1.5;
  s += p.split && t < 0.5 ? text(f.w * (f.phone ? 0.97 : 0.95), cy + 6, hi, true) : under < f.h ? text(xHi, hi.r ? under : own, hi) : '';
  return s + text(xLo, lo.r && r > R * 0.3 ? Math.min(under, f.h - 8) : own, lo);
}

/** The heading of the table's last column. */
export const beside = (a: Entry, b: Entry) => (a.id === b.id ? '' : `${cap(nm(b))} beside ${nm(a)}`);

/** What stands under the drawing. */
export const scaleNote = (a: Entry, b: Entry, p: Plan, whole: boolean) => (a.id === b.id ? '' : !a.r || !b.r ? `A broken ring stands for ${!a.r && !b.r ? 'each star' : nm(a.r ? b : a)}: its size here is not to scale.` : p.split && !whole ? `Both to one scale. Only the edge of ${nm(p.hi)} fits.` : p.all.d / p.ratio < 3 ? `Both to one scale. ${cap(nm(p.lo))} would be a speck, so a dot marks it.` : 'Both to one scale.');
