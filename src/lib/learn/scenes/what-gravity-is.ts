/**
 * Pictures for the lesson "What gravity is". Falls and jumps run in real time under the measured
 * pull at the surface (9.81 m/s² on the Earth, 1.62 on the Moon). The fading of the pull with
 * distance is Newton's rule: four times weaker at twice the distance from the centre.
 */
import { type Scene, INK, SOFT, FAINT, ACCENT, clamp, ease, label, phone, stars, nf } from '../stage';
import { type Step, NONE } from '../steps';
import { TAU, blob, dot, globe, line, photo, photoScene, ring, rock, roundPhoto } from '../kit';

const backdrop = stars(120, 17);
const EARTH = '/img/learn/earth-blue-marble-apollo-17.jpg', MOON = '/img/learn/moon-galileo-1992.jpg';
const G_EARTH = 9.81, G_MOON = 1.62, R_EARTH = 6371, MOON_KM = 384_400;

// ---- the top of the page: the Earth and the Moon, to scale
// the opening is a photograph; the drawing that stood there is still the first picture of the story
export const lens = photoScene({ src: '/img/learn/earthrise-apollo-8.jpg', caption: 'A real photograph: the Earth rising over the edge of the Moon, taken by Bill Anders from Apollo 8 on 24 December 1968. Credit: NASA / Bill Anders.', say: ['', ''], hero: true });

const drawing: Scene = {
  caption: 'The Earth and the Moon with their sizes and the gap between them to scale, seen at a slant. The Moon is 30 Earths away and takes 27.3 days to go round; here a lap takes half a minute.',
  stillAt: 4,
  draw({ ctx, w, h, t }) {
    backdrop(ctx, w, h, 0.7);
    const wide = w > 760, cx = w * (wide ? 0.62 : 0.5), cy = h * (wide ? 0.42 : 0.3);
    const orbit = Math.min(w * (wide ? 0.33 : 0.44), h * 0.6), R = orbit / (MOON_KM / R_EARTH), a = -t * (TAU / 30) + 0.6, squash = 0.36;
    ctx.strokeStyle = 'rgba(236,231,220,.14)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(cx, cy, orbit, orbit * squash, 0, 0, TAU); ctx.stroke();
    const mx = cx + Math.cos(a) * orbit, my = cy + Math.sin(a) * orbit * squash, moon = () => globe(ctx, mx, my, Math.max(R * 0.2727, 1.3), '200,198,190', '70,70,72');
    if (Math.sin(a) < 0) moon();
    globe(ctx, cx, cy, Math.max(R, 3));
    if (Math.sin(a) >= 0) moon();
    label(ctx, 'Moon', mx > w - 60 ? mx - 8 : mx + 8, my - 8, { colour: SOFT, align: mx > w - 60 ? 'right' : 'left' });
  },
};

// ---- 1. drop a ball
const dropScene: Scene = {
  caption: 'A ball dropped from 45 m, the height of a 15-storey building, falling in real time under the Earth\'s pull with the air left out. The marks show where it is after each second.',
  stillAt: 2.6,
  draw({ ctx, w, h, t, say }) {
    backdrop(ctx, w, h, 0.4);
    const top = h * 0.07, ground = h * 0.9, pxPerM = (ground - top) / 45, x = w * (phone(w, h) ? 0.3 : 0.44), loop = 5.2, tt = Math.min(t % loop, Math.sqrt(90 / G_EARTH));
    // fifteen storeys of 3 m, with a few lit windows
    const bw = w * 0.19, bx = w * 0.77;
    ctx.fillStyle = '#141a26'; ctx.fillRect(bx, top, bw, ground - top);
    for (let floor = 0; floor < 15; floor++) for (let n = 0; n < 4; n++) { ctx.fillStyle = (floor * 7 + n * 5) % 6 === 0 ? 'rgba(255,214,150,.85)' : 'rgba(150,170,205,.18)'; ctx.fillRect(bx + bw * (0.09 + n * 0.23), top + (floor + 0.25) * 3 * pxPerM, bw * 0.13, 1.6 * pxPerM); }
    line(ctx, [x, top, bx, top], 'rgba(236,231,220,.3)', 1, [2, 4]);
    line(ctx, [w * 0.08, ground, w * 0.96, ground], 'rgba(236,231,220,.45)', 1.5);
    line(ctx, [x - 46, top, x - 46, ground], 'rgba(236,231,220,.18)');
    for (let m = 0; m <= 45; m += 5) { line(ctx, [x - 50, top + m * pxPerM, x - 42, top + m * pxPerM], 'rgba(236,231,220,.3)'); if (m % 15 === 0) label(ctx, `${m} m`, x - 56, top + m * pxPerM - (m === 45 ? 9 : 0), { align: 'right' }); }
    for (let sec = 1; sec <= 3; sec++) {
      const d = 0.5 * G_EARTH * sec * sec; if (sec > tt) break;
      ring(ctx, x, top + d * pxPerM, 8, 'rgba(236,231,220,.45)');
      label(ctx, `${sec} s: ${nf(d, 1)} m fallen`, x + 14, top + d * pxPerM, { colour: SOFT });
    }
    const fallen = 0.5 * G_EARTH * tt * tt;
    blob(ctx, x, top + fallen * pxPerM, 26, '233,196,138', 0.5); dot(ctx, x, top + fallen * pxPerM, 8, ACCENT);
    say(`Falling at ${nf(G_EARTH * tt * 3.6)} km/h`, 'Every second it gains another 35 km/h');
  },
};

// ---- 2. everything pulls on everything
// Two bodies, one three times as heavy as the other, let go at rest. Time runs in steps under
// Newton's law; the pair is worked out once and replayed.
const pair = (() => {
  const m1 = 3, m2 = 1, out: [number, number][] = [];
  let x1 = -0.25, x2 = 0.75, v1 = 0, v2 = 0;                   // centre of mass at 0
  for (let i = 0; i < 4000 && x2 - x1 > 0.13; i++) {
    const d = x2 - x1, f = 0.00002 / (d * d);
    v1 += f * m2; v2 -= f * m1; x1 += v1; x2 += v2;
    if (i % 4 === 0) out.push([x1, x2]);
  }
  return out;
})();
const pullScene: Scene = {
  caption: 'Two bodies let go in empty space, one three times as heavy as the other, moving under Newton\'s law of gravity. The pull on each is the same size. The heavy one is simply harder to move. Sizes and distances are for show.',
  stillAt: 3,
  draw({ ctx, w, h, t, say }) {
    backdrop(ctx, w, h, 0.5);
    const loop = 9, tt = t % loop, k = clamp((tt - 0.8) / 6), i = Math.min(Math.floor(k * k * pair.length), pair.length - 1);
    const [x1, x2] = pair[i], cx = w * 0.4, cy = h * 0.48, span = Math.min(w * 0.64, h * 1.1), r1 = span * 0.15, r2 = r1 * Math.cbrt(1 / 3);
    const a = cx + x1 * span, b = cx + x2 * span;
    line(ctx, [cx, cy - r1 - 20, cx, cy + r1 + 20], 'rgba(233,196,138,.5)', 1, [2, 4]);
    label(ctx, 'They meet here', cx, cy + r1 + 36, { align: 'center', colour: ACCENT });
    blob(ctx, a, cy, r1 * 1.8, '93,126,166', 0.3); blob(ctx, b, cy, r2 * 1.8, '200,198,190', 0.2);
    rock(ctx, a, cy, r1, '126,150,186', '24,34,56', 3); rock(ctx, b, cy, r2, '206,200,188', '62,60,62', 8);
    // equal and opposite arrows
    const arrow = (from: number, dir: number) => { const len = span * 0.11; line(ctx, [from, cy, from + dir * len, cy, from + dir * (len - 6), cy - 4, from + dir * len, cy, from + dir * (len - 6), cy + 4], ACCENT, 1.4); };
    if (b - a > r1 + r2 + span * 0.26) { arrow(a + r1 + 4, 1); arrow(b - r2 - 4, -1); }
    say('You pull on the Earth exactly as hard as it pulls on you', 'The Earth is too heavy for you to notice it move');
  },
};

// ---- 3. how much stuff
const UP = Math.sqrt(2 * G_EARTH * 0.5);                       // take-off speed for a 50 cm jump on the Earth
// a small figure: head, body, arms and legs, with the knees bent as it lands
function person(ctx: CanvasRenderingContext2D, x: number, feet: number, tall: number, bend: number): void {
  const hip = feet - tall * (0.45 - bend * 0.08), neck = hip - tall * 0.33, wide = Math.max(2, tall * 0.07);
  ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    line(ctx, [x, hip, x + s * tall * (0.1 + bend * 0.09), (hip + feet) / 2, x + s * tall * 0.12, feet], INK, wide);
    line(ctx, [x, neck + tall * 0.05, x + s * tall * 0.17, neck + tall * (0.2 - bend * 0.12), x + s * tall * 0.23, neck + tall * (0.33 - bend * 0.35)], INK, wide * 0.8);
  }
  line(ctx, [x, neck, x, hip], INK, wide * 1.3); dot(ctx, x, neck - tall * 0.11, tall * 0.09, INK);
}
const jumpScene: Scene = {
  caption: 'The same jump on the Earth and on the Moon, in real time. Leaving the ground at the same speed, the jumper rises 50 cm on the Earth and just over 3 m on the Moon, because the Moon’s pull is a sixth as strong. The jumpers are drawn; the Earth (NASA, Apollo 17) and the Moon (NASA’s Galileo, colours strengthened; NASA/JPL/USGS) under them are real photographs, not to scale.',
  kind: 'composite',
  stillAt: 1.9,
  ready: Promise.all([photo(EARTH).ready, photo(MOON).ready]),
  draw({ ctx, w, h, t, say }) {
    backdrop(ctx, w, h, 0.4);
    const tight = phone(w, h), ground = h * (tight ? 0.8 : 0.77), pxPerM = (h * (tight ? 0.6 : 0.68)) / 4.3, loop = 5.4, tt = t % loop, tall = Math.max(tight ? 28 : 34, 1.1 * pxPerM);
    const places: [string, number, number, string][] = [['Earth', G_EARTH, w * 0.27, EARTH], ['Moon', G_MOON, w * 0.73, MOON]];
    for (const [name, g, x, src] of places) {
      const air = (2 * UP) / g, at = Math.min(tt, air), y = Math.max(UP * at - 0.5 * g * at * at, 0), top = (UP * UP) / (2 * g);
      ctx.save(); ctx.beginPath(); ctx.rect(x - w * 0.22, ground, w * 0.44, h - ground); ctx.clip(); roundPhoto(ctx, src, x, ground + w * 0.42, w * 0.42, 1.12); ctx.restore();
      line(ctx, [x - w * 0.14, ground - top * pxPerM, x + w * 0.14, ground - top * pxPerM], 'rgba(233,196,138,.55)', 1, [3, 5]);
      label(ctx, `${nf(top, 1)} m up`, x + tall * 0.4, ground - top * pxPerM - 10, { align: 'left', colour: SOFT, size: 13 });
      person(ctx, x, ground - y * pxPerM, tall, y === 0 ? 1 : 0);
      // on a phone the two names head their columns, clear of the drawing's own button
      const ny = tight ? 12 : ground + h * 0.09;
      label(ctx, name, x, ny, { align: 'center', colour: ACCENT, size: 13, plate: true });
      label(ctx, `${nf(air, 1)} s in the air`, x, ny + 19, { align: 'center', colour: SOFT, size: 13, plate: true });
    }
    say('On the Moon you weigh a sixth as much', 'and the same jump takes you six times as high');
  },
};

// ---- 4. how far away
const HEIGHTS: [number, string][] = [[408, 'Space station'], [6371, 'Half an Earth-width up'], [20_200, 'Sat-nav satellites'], [35_786, 'TV satellites']];
const farScene: Scene = {
  caption: 'How the Earth’s pull fades with height, from Newton’s law: it goes as one over the square of the distance from the Earth’s centre. The Earth and the heights are to scale. The Earth is a real photograph (NASA, Apollo 17).',
  ready: photo(EARTH).ready,
  stillAt: 8,
  draw({ ctx, w, h, t, say }) {
    backdrop(ctx, w, h, 0.4);
    const R = w * 0.1, cx = w * 0.06 + R, base = h * 0.76, top = h * 0.08, reach = 7.4;       // Earth radii shown
    const X = (r: number) => cx + ((r - 1) / (reach - 1)) * (w * 0.9 - cx - R) + R, Y = (pull: number) => base - pull * (base - top);
    roundPhoto(ctx, EARTH, cx, base, R, 1.12);
    ctx.fillStyle = 'rgba(233,196,138,.1)'; ctx.beginPath(); ctx.moveTo(X(1), base); for (let r = 1; r <= reach; r += 0.05) ctx.lineTo(X(r), Y(1 / (r * r))); ctx.lineTo(X(reach), base); ctx.fill();
    // the curve of pull against distance
    ctx.strokeStyle = 'rgba(236,231,220,.55)'; ctx.lineWidth = 1.2; ctx.beginPath();
    for (let r = 1; r <= reach; r += 0.05) { if (r === 1) ctx.moveTo(X(r), Y(1)); else ctx.lineTo(X(r), Y(1 / (r * r))); }
    ctx.stroke();
    line(ctx, [X(1), base, X(reach), base], 'rgba(236,231,220,.2)');
    label(ctx, 'Pull', X(1) + 8, top - 4, { colour: FAINT }); label(ctx, 'Height', phone(w, h) ? X(3.4) : X(reach), base + 16, { align: 'right', nudge: false });
    for (const [km, name] of HEIGHTS) {
      const r = 1 + km / R_EARTH, p = 1 / (r * r);
      dot(ctx, X(r), Y(p), 2.6, INK);
      if (phone(w, h)) {
        // on a phone the names stand in order, one under another, each joined to its dot
        const row = ['Space station', 'Half an Earth-width up', '', 'TV satellites'].indexOf(name);
        if (row >= 0) { const ly = [h * 0.14, h * 0.34, 0, h * 0.52][row], lx = w * 0.42; line(ctx, [X(r) + 3, Y(p) - 3, lx - 4, ly], 'rgba(236,231,220,.25)'); label(ctx, `${name}: ${nf(p * 100, p < 0.1 ? 1 : 0)}%`, lx, ly, { align: 'left', colour: SOFT, size: 13 }); }
        continue;
      }
      if (w > 520 || km !== 20_200) { const end = X(r) > w * 0.7, text = `${name}: ${nf(p * 100, p < 0.1 ? 1 : 0)}%`;
        // the last, flattest part of the curve leaves room just above and to the right of its dot, so the TV label sits there, kept in from the edge by label()
        if (end && w > 520) label(ctx, text, X(r) + 7, Y(p) - 48, { colour: SOFT });
        else label(ctx, text, X(r) + (end ? 0 : 7), Y(p) - (end ? 24 : 11), { colour: SOFT, align: end ? 'right' : 'left' }); }
    }
    const loop = 13, k = ease(((t % loop) - 0.6) / 9), r = 1 + k * (reach - 1), p = 1 / (r * r);
    line(ctx, [X(r), base, X(r), Y(p)], 'rgba(233,196,138,.5)');
    dot(ctx, X(r), Y(p), 4, ACCENT);
    say(`${nf((r - 1) * R_EARTH, 0)} km up: ${nf(p * 100, p < 0.1 ? 1 : 0)}% of your weight on the ground`, 'At the Moon\'s distance: 0.03%, and still enough to hold the Moon');
  },
};

// ---- 5. falling together
const floating = photoScene({
  src: '/img/learn/astronaut-floating-iss.jpg',
  caption: 'A real photograph: astronaut Greg Chamitoff floating in the Destiny laboratory of the International Space Station, 13 October 2008. Credit: NASA.',
  say: ['Gravity here is 88% as strong as on the ground', 'He floats because he and the station are falling together'],
  cover: true, zoom: [1, 1.08], focus: [0.5, 0.48],
});

export const steps: Step[] = [dropScene, pullScene, jumpScene, farScene, floating, NONE, NONE, NONE, NONE, NONE, NONE];
/** Old name, kept until the lesson layout reads `steps`. */
