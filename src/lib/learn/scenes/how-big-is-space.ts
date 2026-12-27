/**
 * Pictures for the lesson "How big is space". One scale runs through all of them, the lesson's own:
 * the Sun as a football 22 cm wide. On it, 1 au is 23.6 m, Neptune is 710 m out and the nearest
 * star, Proxima Centauri at 4.25 light years, is about 6,350 km away.
 */
import { type Scene, INK, SOFT, FAINT, ACCENT, clamp, ease, label as stageLabel, stars, nf } from '../stage';
import { type Step } from '../steps';
import { photoScene, sun, dot, ring, line } from '../kit';
import { SUN_WIDTH_KM } from '../../sun';

/** Phone text floor: nothing is drawn under 13 px on a narrow canvas. */
const label: typeof stageLabel = (ctx, text, x, y, o = {}) => {
  const narrow = ctx.canvas.clientWidth > 0 && ctx.canvas.clientWidth < 520, size = narrow ? Math.max(o.size ?? 11, 13) : o.size;
  if (narrow) {                                                  // keep the whole label on the canvas
    ctx.font = `400 ${size}px "IBM Plex Mono", monospace`;
    const tw = ctx.measureText(text.toUpperCase()).width, W = ctx.canvas.clientWidth, a = o.align ?? 'left';
    x = a === 'center' ? Math.min(Math.max(x, tw / 2 + 6), W - tw / 2 - 6) : a === 'right' ? Math.min(Math.max(x, tw + 6), W - 6) : Math.min(Math.max(x, 6), W - tw - 6);
  }
  stageLabel(ctx, text, x, y, { ...o, size });
};

const backdrop = stars(110, 3);
const SUN_KM = SUN_WIDTH_KM, AU_KM = 149_597_871, LIGHT_KM_S = 299_792.458;
const BALL_M = 0.22, M_PER_AU = (AU_KM / SUN_KM) * BALL_M;      // 23.6 m
const PLANETS: [string, number, number][] = [                     // name, distance in au, width in km
  ['Mercury', 0.387, 4879], ['Venus', 0.723, 12104], ['Earth', 1, 12742], ['Mars', 1.524, 6779],
  ['Jupiter', 5.203, 139820], ['Saturn', 9.537, 116460], ['Uranus', 19.19, 50724], ['Neptune', 30.07, 49244],
];
const PROXIMA_AU = 268_550, PROXIMA_M = PROXIMA_AU * M_PER_AU;

// ---- the top of the page: light leaving the Sun, at its real speed, to scale
export const lens: Scene = {
  caption: 'Light leaving the Sun, drawn to scale and in real time. The Sun is 4.6 light seconds wide, so even light takes a while to get anywhere.',
  stillAt: 9,
  draw({ ctx, w, h, t }) {
    backdrop(ctx, w, h, 0.6);
    const s = Math.min(w, h), wide = w > 760, cx = w * (wide ? 0.62 : 0.5), cy = wide ? h * 0.4 : Math.max(h * 0.3, Math.min(150, h * 0.5)), R = s * 0.07;
    const pxPerSec = (2 * R) / (SUN_KM / LIGHT_KM_S), loop = 26, age = t % loop, reach = R + age * pxPerSec;
    // on a phone the ring has faded away before it reaches the lettering at the top
    const fade = w < 520 ? clamp((cy - 66 - reach) / 30) : 1;
    ring(ctx, cx, cy, reach, `rgba(233,196,138,${0.75 * (1 - age / loop) * fade})`, 1.2);
    sun(ctx, cx, cy, R);
    const a = -0.5, lx = cx + Math.cos(a) * reach, ly = cy + Math.sin(a) * reach;
    // both figures from one moment, to a tenth of a second; the ring stands that far out from the Sun's surface
    const tenth = Math.round(age * 10) / 10;
    const gone = `${nf(Math.round((tenth * LIGHT_KM_S) / 100000) * 100000)} km gone. Earth: 8 min 19 s`;
    if (w < 520) {                                                // on a phone the two lines sit together at the foot, not on the moving light
      label(ctx, `Light, ${tenth.toFixed(1)} s after leaving`, 16, 26, { colour: ACCENT });
      label(ctx, gone, 16, 46);
    } else if (ly > 40) {
      // the longer line is about 7.5 px a letter: on the right of the light if it fits, otherwise on its left, so it never runs off the canvas
      const need = gone.length * 7.5 + 12, onRight = lx + 8 + need < w;
      const ax = onRight ? lx + 8 : lx - 8, al = onRight ? 'left' : 'right';
      label(ctx, `Light, ${tenth.toFixed(1)} s after leaving`, ax, ly - 8, { colour: ACCENT, align: al });
      label(ctx, gone, ax, ly + 8, { align: al });
    }
  },
};

// ---- 1. a football on the centre spot
function pitch(ctx: CanvasRenderingContext2D, cx: number, cy: number, pxPerM: number, alpha = 1): void {
  const L = 105 * pxPerM, W = 68 * pxPerM, c = `rgba(236,231,220,${0.4 * alpha})`;
  ctx.fillStyle = `rgba(40,70,50,${0.35 * alpha})`; ctx.fillRect(cx - L / 2, cy - W / 2, L, W);
  ctx.strokeStyle = c; ctx.lineWidth = 1; ctx.strokeRect(cx - L / 2, cy - W / 2, L, W);
  line(ctx, [cx, cy - W / 2, cx, cy + W / 2], c);
  ring(ctx, cx, cy, 9.15 * pxPerM, c);
  for (const side of [-1, 1]) {
    ctx.strokeRect(side > 0 ? cx + L / 2 - 16.5 * pxPerM : cx - L / 2, cy - 20.16 * pxPerM, 16.5 * pxPerM, 40.32 * pxPerM);
    ctx.strokeRect(side > 0 ? cx + L / 2 - 5.5 * pxPerM : cx - L / 2, cy - 9.16 * pxPerM, 5.5 * pxPerM, 18.32 * pxPerM);
    ctx.strokeRect(side > 0 ? cx + L / 2 : cx - L / 2 - 2.4 * pxPerM, cy - 3.66 * pxPerM, 2.4 * pxPerM, 7.32 * pxPerM); // the goal
    dot(ctx, cx + side * (L / 2 - 11 * pxPerM), cy, 1.2, c);
  }
}
const ballScene: Scene = {
  caption: 'A football pitch, 105 m by 68 m, seen from above. The Sun is a football on the centre spot and the Earth a peppercorn 23.6 m away. The distances are to scale. The football and the peppercorn are drawn larger so that you can see them.',
  stillAt: 9,
  draw({ ctx, w, h, say }) {
    const pxPerM = Math.min((w - 24) / 110, (h - 24) / 72), cx = w / 2, cy = h * 0.5;
    pitch(ctx, cx, cy, pxPerM);
    const x = cx + M_PER_AU * pxPerM * 0.82, y = cy - M_PER_AU * pxPerM * 0.572; // up and to the right, clear of the circle's edge
    ring(ctx, cx, cy, M_PER_AU * pxPerM, 'rgba(233,196,138,.55)');
    sun(ctx, cx, cy, 5);
    dot(ctx, x, y, 3, ACCENT);
    label(ctx, 'The Sun, a football', cx, cy + 22, { align: 'center', colour: SOFT, plate: true, nudge: false });
    label(ctx, 'Earth, 24 m', x + 7, y - 6, { colour: ACCENT, plate: true });
    say('The Sun, 1.39 million km wide', 'shrunk to a football 22 cm wide');
  },
};

// ---- 2. the planets round the pitch
const planetsScene: Scene = {
  caption: 'The orbits of the Earth, Jupiter and Neptune drawn round the same pitch, to scale. The planets themselves are too small to draw at this size, so each is marked with a dot.',
  stillAt: 11,
  draw({ ctx, w, h, t, say }) {
    const loop = 16, x = t % loop, k = ease((x - 1) / 9), cx = w / 2, cy = h * 0.47, s = Math.min(w, h);
    const view = 70 * Math.pow(1600 / 70, k);                     // metres across the shorter side
    const pxPerM = (s * 0.94) / view;
    pitch(ctx, cx, cy, pxPerM, clamp(1.2 - k * 0.6));
    const shown: [string, string, string][] = [['Earth', 'a peppercorn', '24 m'], ['Jupiter', 'a large marble', '123 m'], ['Neptune', 'a pea', '710 m']];
    shown.forEach(([name, what, far], i) => {
      const au = PLANETS.find((p) => p[0] === name)![1], r = au * M_PER_AU * pxPerM;
      if (r < 10) return;
      const a = clamp((r - 10) / 30) * clamp((s * 0.9 - r) / 40 + 0.4);
      ring(ctx, cx, cy, r, `rgba(236,231,220,${0.3 * a})`);
      const ang = -0.9 - i * 0.5 + t * 0.03 / (i + 1), px = cx + Math.cos(ang) * r, py = cy + Math.sin(ang) * r;
      if (px > 14 && px < w - 14 && py > 22 && py < h - 8) {
        dot(ctx, px, py, 2.4, `rgba(233,196,138,${a})`);
        ctx.globalAlpha = a; label(ctx, `${name}, ${what}, ${far}`, px + (px > cx ? -8 : 8), py - 11, { colour: SOFT, align: px > cx ? 'right' : 'left', plate: true }); ctx.globalAlpha = 1;
      }
    });
    dot(ctx, cx, cy, Math.max((BALL_M / 2) * pxPerM, 1.2), '#ffd88c');
    say(`This picture is ${nf(Math.round(view / 10) * 10)} m across`, k > 0.95 ? 'The pitch is the small mark in the middle' : 'Pulling back from the pitch');
  },
};

// ---- 2b. the Moon, 6 cm from the Earth
const EARTH_KM = 12_742, MOON_KM = 3_474, MOON_DIST_KM = 384_400;
const KM_PER_M = SUN_KM / BALL_M;                                 // 6.32 million km to the metre
const moonScene: Scene = {
  caption: 'The Earth and the Moon on the football scale, with a ruler in centimetres. The Earth is a grain 2 mm wide and the Moon a speck about half a millimetre wide, 6 cm away. Every place people have visited in person is in the gap between them.',
  stillAt: 3,
  draw({ ctx, w, h, t, say }) {
    backdrop(ctx, w, h, 0.4);
    const cm = Math.min(w * 0.88, 760) / 8, x0 = (w - cm * 8) / 2, y = h * 0.52;       // pixels to the centimetre, 8 cm across
    const earthR = (EARTH_KM / KM_PER_M) * 50 * cm, moonR = (MOON_KM / KM_PER_M) * 50 * cm, gap = (MOON_DIST_KM / KM_PER_M) * 100 * cm;
    const k = ease(t / 1.6);
    line(ctx, [x0, y + 34, x0 + cm * 8, y + 34], 'rgba(236,231,220,.35)');
    for (let i = 0; i <= 8; i++) { line(ctx, [x0 + i * cm, y + 34, x0 + i * cm, y + 42], 'rgba(236,231,220,.35)'); label(ctx, `${i}`, x0 + i * cm, y + 56, { align: 'center', colour: FAINT }); }
    label(ctx, 'Centimetres', x0 + cm * 8, y + 76, { align: 'right', colour: FAINT });
    const ex = x0 + cm * 0.9, mx = ex + gap * k;
    dot(ctx, ex, y, Math.max(earthR, 2), '#6ea8ff'); label(ctx, 'The Earth, 2 mm', ex, y - 26, { align: 'center', colour: SOFT });
    dot(ctx, mx, y, Math.max(moonR, 1.2), INK); label(ctx, 'The Moon, 0.5 mm', mx, y - 42, { align: 'center', colour: SOFT }); // a row above the Earth's, so the two never meet while the Moon sets out
    line(ctx, [ex + 8, y, mx - 6, y], `rgba(233,196,138,${0.5 * k})`, 1, [2, 5]);
    if (k > 0.95) label(ctx, '6 cm: every place people have visited', (ex + mx) / 2, y + 14, { align: 'center', colour: ACCENT, size: w < 520 ? 10 : 11 });
    say('The Earth and the Moon', 'Shrunk like the Sun: 6 cm apart');
  },
};

// ---- 3. everything in between is empty
const emptyScene: Scene = {
  caption: 'The straight line from the Sun to Neptune, to scale, folded into rows like lines of writing so that it fits. The Sun is the first mark. Each planet is drawn at its true size where it would be more than a speck, and as the smallest dot the screen can show where it would not.',
  stillAt: 30,
  draw({ ctx, w, h, t, say }) {
    const x0 = w * 0.05, rowW = w * 0.9, gap = w < 520 ? 9 : 12, rows = Math.max(12, Math.floor((h * 0.86) / gap)), y0 = (h - rows * gap) / 2 + gap / 2;
    const total = rows * rowW, pxPerAu = total / 30.5, loop = 34, k = clamp((t % loop) / 22), upto = k * total;
    for (let r = 0; r < rows; r++) {
      const from = r * rowW; if (from > upto) break;
      line(ctx, [x0, y0 + r * gap, x0 + Math.min(rowW, upto - from), y0 + r * gap], 'rgba(236,231,220,.13)');
    }
    const place = (au: number): [number, number, boolean] => { const d = au * pxPerAu, r = Math.floor(d / rowW); return [x0 + (d - r * rowW), y0 + r * gap, d <= upto]; };
    // ruler ticks: a short mark on the line at every 5 au, so a distance can be read off the rows
    for (const tick of [5, 10, 15, 20, 25, 30]) {
      const [tx, ty, here] = place(tick); if (!here) continue;
      line(ctx, [tx, ty - 4, tx, ty + 4], 'rgba(233,196,138,.7)');
    }
    label(ctx, `Ticks: every 5 au, ${nf(Math.round(5 * M_PER_AU))} m on this scale`, x0, y0 + (rows - 1) * gap + 24, { colour: FAINT });
    const sunPx = (SUN_KM / AU_KM) * pxPerAu;
    dot(ctx, x0, y0, Math.max(sunPx / 2, 1.5), '#ffd88c');
    label(ctx, 'Sun', x0 + 8, y0 - 9, { colour: ACCENT });
    let last = 'the Sun';
    const drawn: [number, number, number][] = [];                    // label boxes already placed: left, right, y
    for (const [name, au, km] of PLANETS) {
      const [px, py, seen] = place(au); if (!seen) continue;
      last = name;
      dot(ctx, px, py, Math.max(((km / AU_KM) * pxPerAu) / 2, 0.9), INK);
      const left = px > x0 + rowW - 70;
      // on a phone the labels are 13 px, so one that would land on another is left out; the dots and the caption still name every planet
      const lx = px + (left ? -6 : 6), ly = py - 8, tw = name.length * (w < 520 ? 9 : 7), box: [number, number, number] = left ? [lx - tw, lx, ly] : [lx, lx + tw, ly];
      if (drawn.some(([a, b, y]) => Math.abs(y - ly) < 14 && box[0] < b + 4 && box[1] > a - 4)) continue;
      drawn.push(box);
      label(ctx, name, lx, ly, { colour: SOFT, align: left ? 'right' : 'left', plate: true });
    }
    const au = (upto / pxPerAu);
    say(`${nf(au * M_PER_AU)} m from the football: ${nf(au * AU_KM / 1e6)} million km`, k >= 1 ? 'All the rest of the line is empty space' : `Last thing passed: ${last}`);
  },
};

// ---- 4. the nearest star
const MARKS: [number, string][] = [[1_000, '1 km'], [10_000, '10 km'], [100_000, '100 km'], [1_000_000, '1,000 km']];
const nextScene: Scene = {
  caption: 'Pulling back from Neptune\'s orbit until the nearest star comes into view, on the same scale. Each ring is ten times wider than the one before. Proxima Centauri is 4.25 light years away, which on this scale is about 6,350 km.',
  stillAt: 14.5,
  draw({ ctx, w, h, t, say }) {
    backdrop(ctx, w, h, 0.35);
    const loop = 19, x = t % loop, k = ease((x - 1) / 12), cx = w * 0.2, cy = h * 0.6;
    const view = 1_800 * Math.pow((PROXIMA_M * 1.25) / 1_800, k), pxPerM = (w * 0.76) / view;
    const fadeFor = (r: number) => clamp((r - 6) / 24) * clamp((Math.hypot(w, h) - r) / 80);
    // labels are placed in order of importance, and a ring's name is left out while it would sit on one already placed (the ring itself stays)
    const taken: number[][] = [], wid = (text: string) => text.length * (w < 520 ? 8 : 6.8) + 4, hh = w < 520 ? 8 : 5;
    const put = (text: string, x: number, y: number, right: boolean, colour?: string): boolean => {
      const wd = wid(text), x0 = Math.min(Math.max(right ? x - wd : x, 4), w - 4 - wd), box = [x0, x0 + wd, y - hh, y + hh]; // where label() will keep it
      if (taken.some((o) => box[0] < o[1] + 3 && o[0] < box[1] + 3 && box[2] < o[3] + 3 && o[2] < box[3] + 3)) return false;
      taken.push(box); label(ctx, text, x0, y, { align: 'left', colour, plate: true }); return true;
    };
    const px = cx + PROXIMA_M * pxPerM, pa = px < w + 20 ? clamp((w + 20 - px) / 60) : 0;
    if (pa > 0) { ctx.globalAlpha = pa; put('Proxima Centauri', px, cy - 26, true, ACCENT); put('a ball 3 cm across', px, cy - 9, true); ctx.globalAlpha = 1; }
    put('The Sun and all its planets', cx - 4, cy + 16, false, k > 0.4 ? ACCENT : FAINT);
    const nep = 710 * pxPerM;
    if (nep > 26) put('Neptune\'s orbit, 710 m', cx + nep * 0.72 + 8, cy - nep * 0.72, false, SOFT);
    for (const [m, name] of MARKS) {
      const r = m * pxPerM, a = fadeFor(r); if (a <= 0) continue;
      ring(ctx, cx, cy, r, `rgba(236,231,220,${0.16 * a})`, 1, [2, 6]);
      ctx.globalAlpha = a; if (cx + r * 0.94 + 70 < w) put(name, cx + r * 0.94 + 6, cy - r * 0.34, false); ctx.globalAlpha = 1;
    }
    if (nep > 3) ring(ctx, cx, cy, nep, `rgba(236,231,220,${0.4 * clamp(nep / 20)})`);
    dot(ctx, cx, cy, 2, '#ffd88c');
    if (px < w + 20) {
      line(ctx, [cx + 6, cy, px - 6, cy], `rgba(233,196,138,${0.3 * pa})`, 1, [1, 5]);
      dot(ctx, px, cy, 2, `rgba(255,170,130,${pa})`);
    }
    say(`This picture is ${view < 10_000 ? `${nf(Math.round(view / 100) * 100)} m` : `${nf(Math.round(view / 1000))} km`} across`, k >= 1 ? 'About 6,350 km to the next star: London to Chicago' : 'Nothing but empty space so far');
  },
};

// ---- 5. the real thing
const paleBlueDot = photoScene({
  src: '/img/learn/pale-blue-dot-voyager.jpg',
  caption: 'A real photograph: the Earth from 6 billion km away, taken by Voyager 1 on 14 February 1990 from beyond Neptune. The Earth is the speck in the band of light, which is sunlight scattered inside the camera. Credit: NASA/JPL-Caltech. The mark was added here.',
  say: ['The Earth, from 40 times as far as the Sun', 'Everyone who has ever lived is on that speck'],
  cover: true, focus: [0.56, 0.5], zoom: [1, 1.35],
  pointers: [{ at: [0.6, 0.522], to: [0.72, 0.42], text: 'The Earth' }],
});

// ---- 6. the nearest pair of stars, and what lies further out on the same scale
const centauri = photoScene({
  src: '/img/learn/alpha-centauri-a-b-hubble.jpg',
  caption: 'A real photograph, in colours built from filters, some infrared: Alpha Centauri A and B, the pair of stars that Proxima Centauri very probably goes round, from the Hubble Space Telescope. The four spikes on each star are made inside the telescope. Credit: ESA/Hubble and NASA, CC BY 4.0.',
  say: ['Alpha Centauri A and B', 'A little beyond Proxima: 4.4 light years'],
  cover: true, zoom: [1, 1.12], focus: [0.5, 0.5],
});
const milkyWay = photoScene({
  src: '/img/learn/milky-way-panorama-eso.jpg',
  caption: 'A real photograph: the whole Milky Way, pieced together over several months. Credit: ESO/S. Brunier, CC BY 4.0.',
  say: ['The Milky Way: 100,000 light years across', 'On the football scale, 150 million km'],
  cover: true, zoom: [1, 1.15], focus: [0.5, 0.5],
});
const M31 = 'A real photograph, in colours built from filters, some infrared: the Andromeda galaxy, pieced together from more than 600 pictures taken by the Hubble Space Telescope over ten years. Credit: NASA, ESA, B. Williams (University of Washington), CC BY 4.0.';
const andromeda = photoScene({
  src: '/img/learn/andromeda-hubble-mosaic.jpg', caption: M31,
  say: ['Andromeda: 2.5 million light years away', 'On the football scale, 3.7 billion km'], zoom: [1, 1.04], focus: [0.5, 0.5], edge: 0.3,
});
const oldestLight = photoScene({
  src: '/img/learn/cmb-wmap-9-year.jpg',
  caption: 'A real map of the whole sky in microwaves, from nine years of measurements by NASA’s WMAP spacecraft. Microwaves have no colour: red was chosen for slightly warmer patches and blue for slightly cooler, and the glow of our own galaxy has been taken out. Credit: NASA/WMAP Science Team.',
  say: ['The oldest light we can see', 'Set free about 380,000 years after the Big Bang'], zoom: [0.95, 1.05], focus: [0.5, 0.5], tag: 'Microwave map',
});

/** One picture for each paragraph of the first look, in order. A picture that carries on over two paragraphs is not restarted between them. */
export const steps: Step[] = [ballScene, planetsScene, emptyScene, moonScene, emptyScene, nextScene, centauri, paleBlueDot, milkyWay, andromeda, oldestLight, nextScene];
/** Old name, kept until the lesson layout reads `steps`. */
