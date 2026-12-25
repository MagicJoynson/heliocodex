/**
 * Pictures for the lesson "Kinds of galaxy", one to each step of its first look: real photographs where one
 * shows the thing, and drawings of the idea elsewhere, with the stars placed at random and not to scale. They state no figures beyond the lesson's: a
 * galaxy is an island of stars with almost nothing between, there are three main shapes, and galaxies gather
 * in groups and clusters that join into threads round huge empty spaces.
 */
import { type Scene, SOFT, ACCENT, clamp, ease, label, stars, rng } from '../stage';
import { type Step, NONE } from '../steps';
import { TAU, blob, dot, grow, photo, photoScene, ring, roundPhoto } from '../kit';

const backdrop = stars(90, 2207);
const room = (w: number) => (w > 760 ? w * 0.34 : 0);

type Star = { x: number; y: number; b: number };
// a face-on spiral: a bright bulge and two arms of stars
const spiral = (n: number, seed: number): Star[] => { const r = rng(seed); return Array.from({ length: n }, (_, i) => { const arm = i % 2, k = Math.pow(r(), 0.7), a = k * 5.2 + arm * Math.PI + (r() - 0.5) * 0.5 * (1.2 - k); return { x: Math.cos(a) * (0.08 + k * 0.92), y: Math.sin(a) * (0.08 + k * 0.92), b: r() }; }); };
const SPIRAL = spiral(520, 3);
const BULGE = (() => { const r = rng(9); return Array.from({ length: 90 }, () => { const a = r() * TAU, d = Math.pow(r(), 1.6) * 0.18; return { x: Math.cos(a) * d, y: Math.sin(a) * d, b: r() }; }); })();

const draw = (ctx: CanvasRenderingContext2D, pts: Star[], cx: number, cy: number, R: number, rot: number, rgb: string, size = 1) => {
  const c = Math.cos(rot), s = Math.sin(rot);
  for (const p of pts) dot(ctx, cx + (p.x * c - p.y * s) * R, cy + (p.x * s + p.y * c) * R, (0.7 + p.b * 1.1) * size, `rgba(${rgb},${0.3 + p.b * 0.6})`);
};

// ---- 1. a galaxy is an island of stars (the hero)
export const lens: Scene = {
  caption: 'A galaxy, drawn as an island of stars with almost nothing around it. A drawing of the idea, not a real galaxy: the stars are placed at random and the arms are only roughly drawn.',
  stillAt: 4,
  draw({ ctx, w, h, t, say }) {
    backdrop(ctx, w, h, 0.25);
    const rx = room(w), cx = rx + (w - rx) / 2, cy = h * (rx ? 0.46 : 0.47), R = rx ? Math.min((w - rx) * 0.34, h * 0.24) : Math.min(w * 0.45, h * 0.42);
    blob(ctx, cx, cy, R * 1.1, '150,170,220', 0.2); blob(ctx, cx, cy, R * 0.4, '255,225,170', 0.6);
    draw(ctx, SPIRAL, cx, cy, R, t * 0.04, '200,220,255', grow(w, h) * 0.9); draw(ctx, BULGE, cx, cy, R, 0, '255,230,180', 1.3);
    label(ctx, 'An island of stars', cx, Math.min(h - 14, cy + R + 22), { align: 'center', colour: ACCENT, size: 13 });
    say('A galaxy is an island of stars', 'Between galaxies there is almost nothing at all');
  },
};

// ---- 2. there are a great many: a real photograph full of them
const many = photoScene({
  src: '/img/learn/hubble-ultra-deep-field.jpg', tag: 'Photograph', cover: true, zoom: [1, 1.3], focus: [0.5, 0.5],
  caption: 'A real photograph: the Hubble Ultra Deep Field, a tiny patch of sky by the Hubble Space Telescope. Nearly every smudge and speck in it is a whole galaxy. Credit: NASA, ESA, and S. Beckwith (STScI) and the HUDF Team, CC BY 4.0.',
  say: ['A hundred years ago other galaxies were in doubt', 'This is one tiny patch of sky: nearly every speck is a galaxy'],
});

// ---- 3. three main shapes, each a real one
const THREE = [
  { name: 'Spiral', src: '/img/learn/ngc-1300-hubble.jpg', zoom: 1 },
  { name: 'Elliptical', src: '/img/learn/m87-elliptical-galaxy-hubble.jpg', zoom: 1.15 },
  { name: 'Irregular', src: '/img/learn/smc-vista-eso.jpg', zoom: 1.15 },
];
const shapes: Scene = {
  caption: 'The three main shapes, each a real galaxy, photographed and cut to a circle, not to the same scale: the spiral NGC 1300 by the Hubble Space Telescope (NASA, ESA, and The Hubble Heritage Team, STScI/AURA; acknowledgment: P. Knezek, WIYN), the elliptical M87 by Hubble (NASA, ESA and the Hubble Heritage Team, STScI/AURA; acknowledgement P. Cote and E. Baltz) and the irregular Small Magellanic Cloud, seen in infrared light by the VISTA telescope (ESO/VISTA VMC), which is CC BY 4.0.',
  kind: 'composite',
  stillAt: 4,
  ready: Promise.all(THREE.map((g) => photo(g.src).ready)),
  draw({ ctx, w, h, say }) {
    backdrop(ctx, w, h, 0.25);
    // one above two where the frame is about square, three in a row where it is wide and low
    const low = w > h * 1.35;
    const r = low ? Math.min(w * 0.15, h * 0.3) : Math.min(w * 0.23, h * 0.205);
    const at = low ? [[w * 0.17, h * 0.45], [w * 0.5, h * 0.45], [w * 0.83, h * 0.45]] : [[w * 0.5, h * 0.04 + r], [w * 0.26, h * 0.54 + r], [w * 0.74, h * 0.54 + r]];
    THREE.forEach((g, i) => {
      const [x, y] = at[i];
      roundPhoto(ctx, g.src, x, y, r, g.zoom); ring(ctx, x, y, r, 'rgba(236,231,220,.25)');
      label(ctx, g.name, x, y + r + 14, { align: 'center', colour: ACCENT, size: 13 });
    });
    say('Three main shapes', 'Spirals, ellipticals and irregulars');
  },
};

// ---- 4, 5 and 6. one of each, close up
const spirals = photoScene({
  src: '/img/learn/ngc-1300-hubble.jpg', tag: 'Photograph', zoom: [1.02, 1.25], focus: [0.5, 0.5],
  caption: 'A real photograph: NGC 1300, a spiral galaxy with a bar across its middle, by the Hubble Space Telescope. A flat disc with bright arms winding out. Credit: NASA, ESA, and The Hubble Heritage Team (STScI/AURA); Acknowledgment: P. Knezek (WIYN).',
  say: ['Spirals: flat discs with bright arms', 'Like cream stirred into coffee'],
});
const ellipticals = photoScene({
  src: '/img/learn/m87-elliptical-galaxy-hubble.jpg', tag: 'Photograph', cover: true, zoom: [1, 1.2], focus: [0.5, 0.5],
  caption: 'A real photograph: M87, a giant elliptical galaxy, by the Hubble Space Telescope. Smooth, with no arms. Credit: NASA, ESA and the Hubble Heritage Team (STScI/AURA); acknowledgement P. Cote and E. Baltz.',
  say: ['Ellipticals: smooth and egg-shaped', 'Mostly old, yellow and red stars'],
});
const irregulars = photoScene({
  src: '/img/learn/smc-vista-eso.jpg', tag: 'Infrared photograph', cover: true, zoom: [1.02, 1.2], focus: [0.5, 0.5],
  caption: 'A real photograph, in infrared light: the Small Magellanic Cloud, an irregular galaxy beside our own, by the VISTA survey telescope, cut down in size. Credit: ESO/VISTA VMC, CC BY 4.0.',
  say: ['Irregulars have no tidy shape', 'Most are small, like this one beside our own galaxy'],
});

// ---- 7. groups, clusters and threads
const NODES = (() => { const r = rng(77), out: { x: number; y: number; m: number }[] = []; for (let i = 0; i < 4000 && out.length < 34; i++) { const x = 0.04 + r() * 0.92, y = 0.04 + r() * 0.92; if (out.every((n) => Math.hypot(n.x - x, n.y - y) > 0.12)) out.push({ x, y, m: Math.pow(r(), 2) }); } return out; })();
const LINKS = NODES.flatMap((a, i) => NODES.map((b, j) => ({ a, b, j, i, d: Math.hypot(a.x - b.x, a.y - b.y) })).filter((l) => l.j > l.i && l.d < 0.22));
const web: Scene = {
  caption: 'Galaxies in groups and great clusters, a drawing of the idea and not to scale. From far enough away the clusters join up into long threads with huge empty spaces between, a little like the inside of a sponge.',
  stillAt: 6,
  draw({ ctx, w, h, t, say }) {
    backdrop(ctx, w, h, 0.15);
    const x0 = w * 0.04, y0 = h * 0.04, W = w * 0.92, H = h * 0.84, k = ease(clamp(t / 4, 0, 1)), r = rng(5), s = grow(w, h);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const { a, b, d } of LINKS) {
      // galaxies strung along a thread that sags and wanders a little
      const bend = (r() - 0.5) * 0.08, mx = (a.x + b.x) / 2 - (b.y - a.y) * bend * 4, my = (a.y + b.y) / 2 + (b.x - a.x) * bend * 4;
      for (let i = 0; i < d * 260; i++) {
        const u = r(), v = 1 - u, spread = (r() - 0.5) * 9 * s, x = x0 + (v * v * a.x + 2 * u * v * mx + u * u * b.x) * W + spread, y = y0 + (v * v * a.y + 2 * u * v * my + u * u * b.y) * H + (r() - 0.5) * 9 * s;
        dot(ctx, x, y, 0.4 + r() * 0.8 * s, `rgba(160,188,240,${(0.2 + r() * 0.5) * k})`);
      }
    }
    for (const n of NODES) {
      const x = x0 + n.x * W, y = y0 + n.y * H;
      blob(ctx, x, y, (10 + n.m * 22) * s, '255,214,160', 0.3);
      for (let i = 0; i < 16 + n.m * 60; i++) { const a = r() * TAU, d = Math.pow(r(), 1.6) * (8 + n.m * 16) * s; dot(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, 0.5 + r() * s, `rgba(245,228,196,${0.5 + r() * 0.5})`); }
    }
    ctx.restore();
    label(ctx, 'Clusters joined by threads', w / 2, h - 14, { align: 'center', colour: ACCENT, size: 13, plate: true });
    say('Galaxies gather in groups and clusters', 'The clusters join up into threads round huge empty spaces');
  },
};

// one picture to each step of the first look (eight steps; a photograph shares the step of the paragraph after it)
export const steps: Step[] = [lens, many, shapes, spirals, ellipticals, irregulars, web, spirals, ellipticals, NONE, irregulars, NONE];
/** Old name, kept until the lesson layout reads `steps`. */
