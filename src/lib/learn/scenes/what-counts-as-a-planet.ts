/**
 * Pictures for the lesson "What counts as a planet". The photographs are real, with their colours
 * strengthened where the captions say so. The line-up is drawn to scale from the published widths. The
 * belt beyond Neptune is a drawing of the idea: the orbits of Neptune, Pluto and Eris are at their real
 * average sizes, but the small bodies are made up and every body is drawn far too large.
 */
import { type Scene, INK, SOFT, FAINT, ACCENT, clamp, label, stars, rng, nf, phone } from '../stage';
import { type Step, NONE } from '../steps';
import { TAU, photo, photoScene, globe, sun, dot, line, ring } from '../kit';
import { beside } from '../beside';

const backdrop = stars(140, 58);
const NH = 'Credit: NASA/Johns Hopkins University Applied Physics Laboratory/Southwest Research Institute.';

const globeShot = photoScene({
  src: '/img/learn/pluto-new-horizons.jpg',
  caption: `A real photograph: Pluto on 14 July 2015, by NASA’s New Horizons spacecraft, with its colours strengthened. ${NH}`,
  say: ['', ''], hero: true, zoom: [1, 1.08], focus: [0.5, 0.5],
});

export const lens = beside(globeShot, '/img/learn/pluto-new-horizons.jpg', 'A photograph.');

// ---- 1. the ninth planet
const pluto = photoScene({
  src: '/img/learn/pluto-new-horizons.jpg',
  caption: `A real photograph: Pluto, by NASA’s New Horizons spacecraft. The colours have been strengthened to show the differences across the surface. ${NH}`,
  say: ['Pluto: a planet from 1930 to 2006', 'It has not changed. The meaning of the word has'],
  zoom: [0.96, 1.04],
});

// ---- 2. which have been seen close up, to one scale
/** Name, width in km, and where the photograph's disc sits in its file: left, top, width, height. */
const SEEN: [string, number, string, [number, number, number, number]][] = [
  ['Our Moon', 3476, '/img/learn/moon-galileo-1992.jpg', [10, 18, 1086, 1078]],
  ['Pluto', 2377, '/img/learn/pluto-new-horizons.jpg', [75, 65, 947, 946]],
  ['Ceres', 940, '/img/learn/ceres-dawn.jpg', [0, 0, 1100, 1100]],
];
/** Never seen close up, so drawn: name, width and height in km. Haumea is not round. */
const DRAWN: [string, number, number][] = [['Eris', 2326, 2326], ['Haumea', 2322, 1026], ['Makemake', 1430, 1430]];
const prints = SEEN.map((s) => photo(s[2]));
const lineUp: Scene = {
  caption: 'Top: real photographs of our Moon, by NASA’s Galileo spacecraft, of Pluto, by New Horizons, and of Ceres, by Dawn, colours strengthened on the first two. Bottom: drawings of Eris, Haumea and Makemake, which no spacecraft has been near. All to one scale. Haumea is drawn at its greatest length and least width. Credit: NASA/JPL/USGS, NASA/JHUAPL/SwRI, NASA/JPL-Caltech/UCLA/MPS/DLR/IDA.',
  kind: 'composite',
  stillAt: 1,
  ready: Promise.all(prints.map((p) => p.ready)).then(() => {}),
  draw({ ctx, w, h, say }) {
    backdrop(ctx, w, h, 0.35);
    const k = Math.max(0.012, Math.min((w * 0.82) / 7000, (h - 150) / 5900)), gap = Math.max(18, w * 0.05);
    const row = (widths: number[], cy: number, each: (i: number, x: number, r: number) => void) => {
      let x = (w - widths.reduce((n, d) => n + d * k, 0) - gap * (widths.length - 1)) / 2;
      widths.forEach((d, i) => { const r = (d * k) / 2; each(i, x + r, r); x += r * 2 + gap; });
    };
    // heading, row, names; then the same again, centred in the stage with nothing on anything
    const free = Math.max(0, h - 150 - 5802 * k) / 2, top = free + 24 + 1738 * k, mid = top + 1738 * k + 14 + 30, low = mid + 16 + 1163 * k;
    label(ctx, 'Photographed close up', w / 2, free + 10, { align: 'center', colour: ACCENT });
    row(SEEN.map((s) => s[1]), top, (i, x, r) => {
      const img = prints[i].img, [sx, sy, sw, sh] = SEEN[i][3];
      label(ctx, SEEN[i][0], x, top + r + 14, { align: 'center' });
      if (!img?.naturalWidth) return;
      ctx.save(); ctx.beginPath(); ctx.arc(x, top, r, 0, TAU); ctx.clip();
      ctx.drawImage(img, sx, sy, sw, sh, x - r, top - r, r * 2, r * 2);
      ctx.restore();
    });
    label(ctx, 'Never seen close up: drawings', w / 2, mid, { align: 'center', colour: ACCENT });
    row(DRAWN.map((d) => d[1]), low, (i, x, r) => {
      ctx.save(); ctx.setLineDash([4, 4]); ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.fillStyle = 'rgba(236,231,220,.07)';
      ctx.beginPath(); ctx.ellipse(x, low, r, (DRAWN[i][2] * k) / 2, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
      label(ctx, DRAWN[i][0], x, low + 1163 * k + 14, { align: 'center' });
    });
    say('Five named dwarf planets', 'Only Pluto and Ceres have been photographed close up');
  },
};

// ---- 3. it has company
const crowd = (() => { const r = rng(14); return Array.from({ length: 260 }, () => ({ a: r() * TAU, d: 36 + r() * 14 + (r() < 0.12 ? r() * 20 : 0), s: 0.6 + r() * 1.1, v: 0.6 + r() * 0.5 })); })();
const beltScene: Scene = {
  caption: 'The outer Solar System from above. The orbits of Neptune, Pluto and Eris are drawn at their real average sizes as plain circles, which the real orbits are not, and the small icy bodies are made up to show the crowd. Nothing here is to scale in size. A drawing of the idea.',
  stillAt: 3,
  draw({ ctx, w, h, t, say }) {
    backdrop(ctx, w, h, 0.35);
    const cx = w / 2, cy = h * 0.48, au = Math.min(w * 0.47, h * 0.45) / 70;
    sun(ctx, cx, cy, 3, 1);
    for (const c of crowd) { const a = c.a + t * 0.02 * c.v; dot(ctx, cx + Math.cos(a) * c.d * au, cy + Math.sin(a) * c.d * au, c.s, 'rgba(190,205,225,.5)'); }
    const round = (r: number, speed: number, phase: number, colour: string, name: string, size: number) => {
      ring(ctx, cx, cy, r * au, 'rgba(236,231,220,.2)');
      const a = phase - t * speed, x = cx + Math.cos(a) * r * au, y = cy + Math.sin(a) * r * au; dot(ctx, x, y, size, colour); label(ctx, name, x + size + 5, y - size - 4, { colour: name === 'Neptune' ? SOFT : ACCENT });
    };
    round(30.1, 0.05, 0.6, '#7fafc6', 'Neptune', 5); round(39.5, 0.033, 2.4, '#c9a98c', 'Pluto', 2.6); round(68, 0.015, 4.3, '#d8d4cc', 'Eris', 2.6);
    say('Beyond Neptune there is a belt of icy bodies', 'Pluto and Eris share it with a great many others');
  },
};

// ---- 4. the three tests
const TESTS = ['Goes round the Sun', 'Pulled into a ball by its own gravity', 'Has cleared its path'];
const BODIES: [string, boolean[], string][] = [['The Earth', [true, true, true], 'A planet'], ['Pluto', [true, true, false], 'A dwarf planet'], ['Ceres', [true, true, false], 'A dwarf planet'], ['A small asteroid', [true, false, false], 'A small body']];
const testScene: Scene = {
  caption: 'The three tests the International Astronomical Union agreed in August 2006, tried on four bodies. A drawing.',
  stillAt: 30,
  draw({ ctx, w, h, t, say }) {
    const narrow = w < 520, x0 = w * 0.06, c0 = w * (narrow ? 0.4 : 0.34), cw = (w * 0.94 - c0) / 3, y0 = Math.max(34, h * 0.16), rh = Math.max(42, Math.min((h - y0) / 4.4, 48)), n = Math.floor(clamp(t / 1.1, 0, 12)), row = Math.min(3, Math.floor(n / 3));
    const tightT = phone(w, h), HEAD = ['Orbit', 'Round', 'Clear'];
    TESTS.forEach((name, j) => { label(ctx, tightT ? HEAD[j] : `${j + 1}`, c0 + cw * (j + 0.5), y0 - rh * 0.9, { align: 'center', colour: ACCENT }); if (!tightT) label(ctx, `${j + 1}  ${name}`, x0, y0 + rh * 3.75 + j * 14, { colour: SOFT }); });
    BODIES.forEach(([name, marks, verdict], i) => {
      const y = y0 + i * rh; line(ctx, [x0, y - rh / 2, w * 0.94, y - rh / 2], 'rgba(236,231,220,.12)');
      label(ctx, name, x0, y - 10, { colour: i === row ? INK : SOFT });
      marks.forEach((ok, j) => {
        if (i * 3 + j >= n) return; const cx = c0 + cw * (j + 0.5);
        if (ok) { line(ctx, [cx - 7, y, cx - 2, y + 6], '#9fd6a0', 2); line(ctx, [cx - 2, y + 6, cx + 8, y - 7], '#9fd6a0', 2); } else { line(ctx, [cx - 6, y - 6, cx + 6, y + 6], '#e08a7a', 2); line(ctx, [cx + 6, y - 6, cx - 6, y + 6], '#e08a7a', 2); }
      });
      if (i === 1 && n >= 6) ring(ctx, c0 + cw * 2.5, y, 14, '#e08a7a'); // the one Pluto fails
      if (n >= i * 3 + 3) label(ctx, verdict, x0, y + 10, { colour: verdict === 'A planet' ? ACCENT : FAINT });
    });
    say(n >= 12 ? 'All three, or it is not a planet' : BODIES[row][0], n >= 12 ? 'Pluto passes two and fails the third' : TESTS[Math.min(2, n % 3)]);
  },
};

// ---- 5. it had happened before
const ceres = photoScene({
  src: '/img/learn/ceres-dawn.jpg',
  caption: 'A real photograph: Ceres, pieced together from pictures by NASA’s Dawn spacecraft. Credit: NASA/JPL-Caltech/UCLA/MPS/DLR/IDA.',
  say: ['Ceres: a planet, then an asteroid, now a dwarf planet', 'Found in 1801, and about 940 kilometres wide'],
  zoom: [0.96, 1.04],
});

export const steps: Step[] = [pluto, lineUp, beltScene, testScene, ceres, NONE];
/** Old name, kept until the lesson layout reads `steps`. */
