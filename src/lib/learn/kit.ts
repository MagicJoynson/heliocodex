/**
 * Pieces shared by the lesson pictures: real photographs set into a scene, lit globes, a glowing
 * sun, and a few small helpers. Each lesson's own file holds what is particular to it.
 */
import { kindOf, wordsOf } from '../figcap';
import { type Scene, type Frame, INK, ACCENT, clamp, ease, mix, label } from './stage';

export const TAU = Math.PI * 2;

interface Loaded { img: HTMLImageElement | null; ready: Promise<void> }
const loaded = new Map<string, Loaded>();
/**
 * The file to fetch for a photograph: a lighter WebP copy the build makes (scripts/responsive-images.mjs). A phone takes one
 * 960 pixels wide; a wider screen, or a picture that fills the window, takes one with the original's own pixels.
 */
function lighter(src: string, whole: boolean): string {
  if (!/^\/img\/learn\/.*\.jpe?g$/.test(src)) return src;
  const phone = !whole && Math.min(innerWidth, screen.width) <= 480;
  return src.replace(/\.jpe?g$/, phone ? '-960w.webp' : '-s.webp');
}
/** Fetch a photograph once, however many scenes show it. `whole` keeps every pixel, for a picture that fills the window. */
export function photo(src: string, whole = false): Loaded {
  let l = loaded.get(src);
  if (!l) {
    const img = typeof Image === 'undefined' ? null : new Image();
    const ready = new Promise<void>((done) => {
      if (!img) return done();
      const file = lighter(src, whole);
      img.onload = () => done();
      img.onerror = () => { if (img.getAttribute('src') === src) done(); else img.src = src; }; // no copy (a dev server): the original
      img.src = file;
    });
    loaded.set(src, l = { img, ready });
  }
  return l;
}

/** A line from a point on a photograph out to a word beside it. Positions are fractions of the photograph. */
export interface Pointer { at: [number, number]; to: [number, number]; text: string; align?: CanvasTextAlign }

export interface PairOptions { a: string; b: string; caption: string; say: [string, string?]; tags?: [string, string]; focusA?: [number, number]; focusB?: [number, number] }
/**
 * Two real photographs, side by side when the picture is wide and one above the other when it is not, so captions call them the first and the second, each shown whole and
 * labelled, for a lesson that needs a second picture of the same kind of thing.
 */
export function pairScene(o: PairOptions): Scene {
  const A = photo(o.a), B = photo(o.b);
  return {
    caption: o.caption,
    kind: 'composite',
    stillAt: 4,
    ready: Promise.all([A.ready, B.ready]).then(() => undefined),
    draw({ ctx, w, h, t, say }) {
      const wide = w / h > 1.2, gap = 12, k = ease(clamp(t / 1.2, 0, 1));
      const rooms: [number, number, number, number][] = wide ? [[0, 0, (w - gap) / 2, h], [(w + gap) / 2, 0, (w - gap) / 2, h]] : [[0, 0, w, (h - gap) / 2], [0, (h + gap) / 2, w, (h - gap) / 2]];
      ([[A, o.focusA, o.tags?.[0] ?? 'Photograph'], [B, o.focusB, o.tags?.[1] ?? 'Photograph']] as const).forEach(([ph, , tag], i) => {
        const img = ph.img, [rx, ry, rw, rh] = rooms[i];
        if (!img?.naturalWidth) { label(ctx, 'Fetching the photograph', rx + rw / 2, ry + rh / 2, { align: 'center' }); return; }
        const top = 26, ratio = img.naturalWidth / img.naturalHeight, fit = Math.min(rw / ratio, (rh - top) * 0.98), pw = fit * ratio, x = rx + (rw - pw) / 2, y = ry + top + (rh - top - fit) / 2;
        ctx.globalAlpha = k; ctx.drawImage(img, x, y, pw, fit); ctx.globalAlpha = 1;
        label(ctx, tag, x, y - 10, { colour: ACCENT, size: w < 520 ? 13 : 11 });
      });
      say(o.say[0], o.say[1] ?? '');
    },
  };
}

export interface PhotoOptions {
  src: string;
  /** Says it is a photograph, what of, who took it and under what licence. */
  caption: string;
  say: [string, string?];
  /** The part of the picture to keep in the middle, as fractions. */
  focus?: [number, number];
  /** A row of pictures that is shown whole on a narrow screen. */
  whole?: boolean;
  /** How much of the room the picture fills at the start and after it has drifted closer. */
  zoom?: [number, number];
  /** Fill the room and let the edges run off, for a picture with no black border of its own. */
  cover?: boolean;
  /** For the top of a page: keep the picture to the right, clear of the words. */
  hero?: boolean;
  /** The widest, in CSS pixels, that a picture holding little detail may be drawn. It is shown whole on the dark ground. */
  most?: number;
  /** At the top of a page on a wide screen: how much farther right to move it, as a share of the width, for a bright picture whose own edges are black. */
  aside?: number;
  /** At the top of a page on a tablet held upright, where the words stand low: the share of the height to keep the picture in, above them. */
  upright?: number;
  /** How much of the usual melting-in of the edges to keep, from 0 to 1. A picture whose own edges are clean can use less. */
  edge?: number;
  pointers?: Pointer[];
  /** The small word in the corner, for a picture that is real data but not a photograph. */
  tag?: string;
  /** The kind line under the picture, where the reader must be told what they are looking at. */
  words?: string;
  /** Anything more to draw over the photograph. `box` is where it was put: left, top, width, height. */
  over?(f: Frame, box: [number, number, number, number]): void;
}

/**
 * Pictures of a whole world whose edge comes close to the edge of the file, with the narrowest black margin round each as a share of
 * the width. The melting must stop inside that margin, and the picture must stay inside the room, or the world's own edge is smudged.
 */
const GLOBES: Record<string, number> = {
  'earth-blue-marble-apollo-17': 0.03, 'europa-galileo': 0.04, 'jupiter-aurora-hubble': 0.06, 'mars-viking-global': 0.01,
  'moon-far-side-apollo-16': 0.01, 'moon-galileo-1992': 0.01, 'neptune-voyager-2': 0.06, 'pluto-new-horizons': 0.07,
  'sun-filament-sdo': 0.03, 'sun-sunspots-sdo': 0.01, 'venus-mariner-10': 0.08,
};

/** A scene that shows a real photograph, drifting slowly closer, with its edges melted into the page. */
export function photoScene(o: PhotoOptions): Scene {
  const p = photo(o.src, o.hero || o.cover);
  return {
    caption: o.caption,
    kind: kindOf(o.src),
    words: o.words ?? wordsOf(o.src),
    src: o.src,
    stillAt: 12,
    ready: p.ready,
    draw(f) {
      const { ctx, w, h, t } = f, img = p.img;
      if (!img?.naturalWidth) { label(ctx, 'Fetching the photograph', w / 2, h / 2, { align: 'center' }); return; }
      const [z0, z1] = o.zoom ?? [1, 1.1], z = mix(z0, z1, ease(t / 12));
      const ratio = img.naturalWidth / img.naturalHeight;
      const wide = o.hero && w > 760, roomX = wide ? w * 0.34 : 0, roomW = w - roomX, above = wide && o.upright && h > w * 0.8 ? o.upright : 0;
      // a photograph shown whole is never drawn larger than its file
      const scale = ctx.getTransform().a / Math.min(devicePixelRatio || 1, 2);
      const margin = o.cover || o.hero ? undefined : GLOBES[o.src.slice(o.src.lastIndexOf('/') + 1, -4)];
      const room = Math.min(roomW / ratio, h * 0.98, img.naturalHeight / scale / Math.max(z0, z1));
      // a whole world is sized and centred so that all of it is still there at the end of the drift
      const fit = above ? h * above : o.cover || o.hero ? Math.max(roomW / ratio, h) : margin === undefined ? room : Math.min(room, (h * 0.92) / Math.max(z0, z1), roomW / ratio / Math.max(z0, z1, 1));
      // a strip of pictures that only makes sense whole is not cropped on a narrow screen
      const all = o.whole && w <= 760;
      const ph = o.most ? Math.min(o.most, roomW, h * 0.9 * ratio) / ratio : all ? w / ratio : fit * z, pw = ph * ratio, [fx, fy] = margin === undefined ? o.focus ?? [0.5, 0.5] : [0.5, 0.5];
      let x = roomX + roomW / 2 - pw * fx, y = h * (o.hero ? 0.5 : 0.49) - ph * fy;
      // room above it for the word in the corner
      if (margin !== undefined) y = Math.max(y, h * 0.05);
      // a picture that fills its room never shows a bare strip along one side
      if (all) { x = 0; y = (h - ph) / 2; }
      else if (o.cover || o.hero) { if (pw >= roomW) x = clamp(x, roomX + roomW - pw, roomX); if (ph >= h) y = clamp(y, h - ph, 0); }
      if (above) { x = w - pw; y = 0; }
      else if (wide && o.aside) x += w * o.aside;
      // round a whole world the file is pure black, a shade darker than the page: take the lighter of the two so no box shows
      if (margin !== undefined) { ctx.fillStyle = 'rgb(11,11,12)'; ctx.fillRect(0, 0, w, h); ctx.globalCompositeOperation = 'lighten'; }
      ctx.drawImage(img, x, y, pw, ph);
      ctx.globalCompositeOperation = 'source-over';
      // the edges of the photograph are melted into the page, so it never sits in a hard box
      const usual = Math.min(w, h) * (o.hero ? 0.3 : 0.12) * (above ? 0.4 : o.edge ?? 1), soft = all ? 0 : margin === undefined ? usual : Math.min(usual, pw * margin);
      const fade = (x0: number, y0: number, x1: number, y1: number, rx: number, ry: number, rw: number, rh: number) => {
        const g = ctx.createLinearGradient(x0, y0, x1, y1);
        g.addColorStop(0, 'rgba(11,11,12,1)'); g.addColorStop(1, 'rgba(11,11,12,0)');
        ctx.fillStyle = g; ctx.fillRect(rx, ry, rw, rh);
      };
      const l = Math.max(x, o.hero ? roomX - soft * 0.6 : 0), r = Math.min(x + pw, w), top = Math.max(y, 0), bot = Math.min(y + ph, h);
      ctx.fillStyle = 'rgb(11,11,12)';
      ctx.fillRect(0, 0, l, h); ctx.fillRect(r, 0, w - r, h); ctx.fillRect(0, 0, w, top); ctx.fillRect(0, bot, w, h - bot);
      fade(l, 0, l + soft, 0, l - 1, 0, soft + 1, h); fade(r, 0, r - soft, 0, r - soft, 0, soft + 1, h);
      if (!o.hero || o.most || above) { fade(0, top, 0, top + soft * 0.7, 0, top - 1, w, soft * 0.7 + 1); fade(0, bot, 0, bot - soft * 0.7, 0, bot - soft * 0.7, w, soft * 0.7 + 1); }
      const k = ease((t - 2) / 1.5);
      if (k > 0 && o.pointers) {
        ctx.globalAlpha = k;
        for (const q of o.pointers) {
          const ax = x + pw * q.at[0], ay = y + ph * q.at[1], by = clamp(y + ph * q.to[1], 30, h - 12);
          let bx = clamp(x + pw * q.to[0], 12, w - 12);
          const right = (q.align ?? (bx > ax ? 'left' : 'right')) === 'left';
          ctx.font = `400 13px "IBM Plex Mono", monospace`; const tw = ctx.measureText(q.text.toUpperCase()).width + 12;
          bx = right ? Math.min(bx, w - tw) : Math.max(bx, tw);
          ctx.strokeStyle = 'rgba(236,231,220,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
          ctx.shadowColor = 'rgba(0,0,0,.9)'; ctx.shadowBlur = 6;
          label(ctx, q.text, bx + (right ? 6 : -6), by, { colour: INK, align: right ? 'left' : 'right', size: 13, plate: true });
          ctx.shadowBlur = 0;
        }
        ctx.globalAlpha = 1;
      }
      o.over?.(f, [x, y, pw, ph]);
      // just above the picture, wherever it sits, not at the top of a tall stage
      if (!o.hero) label(ctx, o.tag ?? 'Photograph', Math.max(14, l), Math.max(18, top - 12), { colour: ACCENT, size: w < 520 ? 13 : 11 });
      f.say(o.say[0], o.say[1] ?? '');
    },
  };
}

/** A globe lit from the upper left. Colours are "r,g,b". */
export function globe(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, lit = '93,126,166', dark = '27,42,64'): void {
  if (r <= 0) return;
  const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.5, r * 0.1, x, y, r);
  g.addColorStop(0, `rgb(${lit})`); g.addColorStop(1, `rgb(${dark})`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}

/** A sun: a bright disc of radius r with a glow round it. Colour is "r,g,b" for the disc. */
export function sun(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, alpha = 1, colour = '255,214,140'): void {
  if (r <= 0 || alpha <= 0) return;
  const out = r * 2.6, g = ctx.createRadialGradient(x, y, 0, x, y, out);
  g.addColorStop(0, `rgba(255,246,222,${alpha})`); g.addColorStop(0.3, `rgba(${colour},${alpha})`);
  g.addColorStop(0.385, `rgba(${colour},${0.95 * alpha})`); g.addColorStop(0.42, `rgba(${colour},${0.26 * alpha})`); g.addColorStop(1, `rgba(${colour},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, out, 0, TAU); ctx.fill();
}

export function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, colour: string): void {
  ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}
export function line(ctx: CanvasRenderingContext2D, pts: number[], colour: string, width = 1, dash?: number[]): void {
  ctx.strokeStyle = colour; ctx.lineWidth = width; if (dash) ctx.setLineDash(dash);
  ctx.beginPath(); for (let i = 0; i < pts.length; i += 2) { if (i) ctx.lineTo(pts[i], pts[i + 1]); else ctx.moveTo(pts[i], pts[i + 1]); }
  ctx.stroke(); if (dash) ctx.setLineDash([]);
}
export function ring(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, colour: string, width = 1, dash?: number[]): void {
  if (r <= 0) return;
  ctx.strokeStyle = colour; ctx.lineWidth = width; if (dash) ctx.setLineDash(dash);
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); if (dash) ctx.setLineDash([]);
}
/** Words in the reading face, for a name written on a picture. */
export function words(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, opts: { align?: CanvasTextAlign; colour?: string; size?: number; italic?: boolean } = {}): void {
  ctx.font = `${opts.italic ? 'italic ' : ''}300 ${opts.size ?? 15}px Spectral, Georgia, serif`;
  ctx.textAlign = opts.align ?? 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = opts.colour ?? INK; ctx.fillText(text, x, y);
}

/** How much larger than the smallest drawing a drawing of this size can be, for lines, dots and stars. */
export const grow = (w: number, h: number): number => clamp(Math.min(w, h * 1.1) / 300, 1, 2.2);

/** A soft round light. The colour is "r,g,b". */
export function blob(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, rgb: string, a: number): void {
  if (r <= 0 || a <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}

/** A star with a soft light round it and four thin rays, as a telescope shows a bright one. */
export function shine(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, a = 1, rgb = '255,205,130', core = '#fff4d9'): void {
  blob(ctx, x, y, r * 6, rgb, 0.2 * a); blob(ctx, x, y, r * 2.4, rgb, 0.75 * a);
  for (const [dx, dy] of [[1, 0], [0, 1]]) line(ctx, [x - dx * r * 4.5, y - dy * r * 4.5, x + dx * r * 4.5, y + dy * r * 4.5], `rgba(${rgb},${0.3 * a})`, 1);
  dot(ctx, x, y, r, core);
}

/** A round piece cut from a photograph: `zoom` 1 takes the widest square, `fx` and `fy` say where its middle is. */
export function roundPhoto(ctx: CanvasRenderingContext2D, src: string, x: number, y: number, r: number, zoom = 1, fx = 0.5, fy = 0.5): void {
  const img = photo(src).img;
  if (r <= 0) return;
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
  ctx.fillStyle = '#111114'; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  if (img?.naturalWidth) {
    const side = Math.min(img.naturalWidth, img.naturalHeight) / zoom;
    ctx.drawImage(img, img.naturalWidth * fx - side / 2, img.naturalHeight * fy - side / 2, side, side, x - r, y - r, r * 2, r * 2);
  }
  ctx.restore();
}

/** A rocky ball lit from the upper left, with craters placed at random. Colours are "r,g,b". */
export function rock(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, lit: string, dark: string, seed: number): void {
  globe(ctx, x, y, r, lit, dark);
  let n = seed * 97;
  const next = () => (n = (n * 9301 + 49297) % 233280) / 233280;
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
  for (let i = 0; i < 70; i++) {
    const a = next() * TAU, d = Math.sqrt(next()) * r, s = r * (0.02 + next() * next() * 0.16), cx = x + Math.cos(a) * d, cy = y + Math.sin(a) * d;
    dot(ctx, cx, cy, s, 'rgba(0,0,0,.18)'); ring(ctx, cx + s * 0.12, cy + s * 0.12, s, 'rgba(255,255,255,.12)', 1);
  }
  ctx.restore();
}
