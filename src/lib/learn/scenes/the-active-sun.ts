/**
 * Pictures for the lesson "The active Sun", all from the lesson's own figures. A big group of sunspots
 * is about ten Earths wide; the Sun is 1,391,400 km across and the Earth 12,742 km. Sunspot centres
 * are about 3,300 °C, in a range of 2,700 to 3,700, and the surface round them about 5,500 °C. A flare's light takes 8 minutes to
 * reach us, a typical cloud about two days and the cloud of 1859 17.6 hours. The dates are the ones
 * the lesson gives. The look of the Sun and the spots is a drawing of the idea.
 */
import { type Scene, SOFT, ACCENT, clamp, ease, label, stars, rng, phone } from '../stage';
import { type Step, NONE, hold } from '../steps';
import { TAU, blob, dot, line, photo, ring, roundPhoto, shine } from '../kit';
import { SUN_WIDTH_KM } from '../../sun';

const backdrop = stars(100, 811);
const SUN_KM = SUN_WIDTH_KM, EARTH_KM = 12742;
const EARTH_PHOTO = '/img/learn/earth-blue-marble-apollo-17.jpg';

// the Sun's face: grains of hotter and cooler gas, darker towards the edge
const GRAIN = (() => { const r = rng(61); return Array.from({ length: 2600 }, () => ({ a: r() * TAU, d: Math.sqrt(r()), s: r(), hot: r(), ph: r() * TAU })); })();
function face(ctx: CanvasRenderingContext2D, cx: number, cy: number, R: number, t: number): void {
  blob(ctx, cx, cy, R * 1.35, '255,140,40', 0.35);
  const g = ctx.createRadialGradient(cx - R * 0.15, cy - R * 0.15, R * 0.1, cx, cy, R); g.addColorStop(0, '#ffdf9e'); g.addColorStop(0.7, '#f2a03a'); g.addColorStop(1, '#b85f16');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();
  for (const p of GRAIN) { const x = cx + Math.cos(p.a) * p.d * R * 0.98, y = cy + Math.sin(p.a) * p.d * R * 0.98, k = 0.5 + 0.5 * Math.sin(t * 1.4 + p.ph); dot(ctx, x, y, R * (0.006 + p.s * 0.009), p.hot > 0.5 ? `rgba(255,236,190,${0.14 + 0.16 * k})` : `rgba(150,70,10,${0.14 + 0.12 * k})`); }
}
// one sunspot: a dark middle inside a ring of fine threads
function spot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, seed: number): void {
  const rr = rng(seed);
  blob(ctx, x, y, r * 1.5, '110,50,8', 0.75);
  for (let i = 0; i < 320; i++) { const a = rr() * TAU, r0 = r * (0.45 + rr() * 0.25), r1 = r * (0.85 + rr() * 0.3); line(ctx, [x + Math.cos(a) * r0, y + Math.sin(a) * r0, x + Math.cos(a) * r1, y + Math.sin(a) * r1], rr() > 0.5 ? 'rgba(120,55,8,.85)' : 'rgba(215,125,40,.6)', Math.max(0.5, r * 0.016)); }
  ctx.fillStyle = '#2a1004'; ctx.beginPath();
  for (let i = 0; i <= 18; i++) { const a = (i / 18) * TAU, q = r * (0.46 + rr() * 0.1); ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); }
  ctx.fill();
}

// ---- 1. a spot group beside the Earth, to scale
export const lens: Scene = {
  caption: 'The Sun with a big group of sunspots, and the Earth beside it at the same scale. The Sun is 1,391,400 km across and the Earth 12,742 km, so the Earth is a small dot. A big group can be ten Earths wide. The look of the disc and the spots is a drawing of the idea.',
  stillAt: 3,
  draw({ ctx, w, h, t, say }) {
    backdrop(ctx, w, h, 0.25);
    const roomX = w > 760 ? w * 0.34 : 0, roomW = w - roomX, cx = roomX + roomW * (roomX ? 0.46 : 0.44), cy = h * (roomX ? 0.46 : phone(w, h) ? 0.42 : 0.47), R = Math.min(roomW * (roomX ? 0.3 : 0.36), h * (roomX ? 0.29 : phone(w, h) ? 0.32 : 0.38));
    face(ctx, cx, cy, R, t);
    const px = (km: number) => (km / SUN_KM) * 2 * R, group = px(10 * EARTH_KM), gx = cx - R * 0.22, gy = cy + R * 0.28;
    // two large spots and a scatter of small ones, the whole group ten Earths from end to end
    spot(ctx, gx - group * 0.3, gy, group * 0.17, 5); spot(ctx, gx + group * 0.3, gy + group * 0.06, group * 0.13, 9);
    const r = rng(5); for (let i = 0; i < 9; i++) dot(ctx, gx + (r() - 0.5) * group * 0.5, gy + (r() - 0.5) * group * 0.3, group * (0.012 + r() * 0.022), 'rgba(60,24,4,.85)');
    const ex = Math.min(cx + R + 46, w - 62), ey = cy - R * 0.72, k = 0.5 + 0.5 * Math.sin(t * 1.6);
    dot(ctx, ex, ey, Math.max(1.8, px(EARTH_KM) / 2), '#7fb2e5'); ring(ctx, ex, ey, 7 + k * 3, 'rgba(127,178,229,.45)');
    label(ctx, 'The Earth, to scale', ex, ey - 24, { align: 'center', colour: SOFT, size: 13 });
    line(ctx, [gx, gy + group * 0.3, gx, cy + R + 8], 'rgba(233,196,138,.6)'); label(ctx, 'A spot group ten Earths wide', gx, Math.min(h - 12, cy + R + 22), { align: 'center', colour: ACCENT, size: 13 });
    say('Spots as big as planets', 'Small only because the Sun is so much bigger');
  },
};

// ---- 2. why a spot looks dark: close up, with the two temperatures
const spotTemp: Scene = {
  caption: 'A sunspot close up, a drawing of the idea, with the lesson’s temperatures: the middle of a spot is about 3,300 °C, in a range of 2,700 to 3,700 °C, and the surface around it about 5,500 °C. A spot is cooler, but it is still very bright. It only looks dark beside its surroundings.',
  stillAt: 4,
  draw({ ctx, w, h, t, say }) {
    const R = Math.hypot(w, h) * 0.75;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();
    ctx.fillStyle = '#e8922f'; ctx.fillRect(0, 0, w, h);
    const r = rng(17);
    for (let i = 0; i < 1100; i++) { const x = r() * w, y = r() * h, k = 0.5 + 0.5 * Math.sin(t * 1.2 + r() * TAU); blob(ctx, x, y, 5 + r() * 9, r() > 0.45 ? '255,232,170' : '160,75,12', 0.25 + 0.3 * k); }
    const S = Math.min(w * 0.34, h * 0.34), sx = w * 0.5, sy = h * 0.5;
    spot(ctx, sx, sy, S, 23);
    const g = ctx.createRadialGradient(sx, sy, R * 0.3, sx, sy, R * 0.75); g.addColorStop(0, 'rgba(11,11,12,0)'); g.addColorStop(1, 'rgba(11,11,12,.75)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    // the edges melt into the page, as a photograph's do, so the close-up is not a hard box
    const soft = Math.min(w, h) * 0.16;
    for (const [x0, y0, x1, y1, rx, ry, rw, rh] of [[0, 0, soft, 0, 0, 0, soft, h], [w, 0, w - soft, 0, w - soft, 0, soft, h], [0, 0, 0, soft, 0, 0, w, soft], [0, h, 0, h - soft, 0, h - soft, w, soft]]) {
      const e = ctx.createLinearGradient(x0, y0, x1, y1); e.addColorStop(0, 'rgba(11,11,12,1)'); e.addColorStop(1, 'rgba(11,11,12,0)');
      ctx.fillStyle = e; ctx.fillRect(rx, ry, rw, rh);
    }
    ctx.restore();
    line(ctx, [sx, sy, sx, sy + S * 0.05], '#fff4d9'); dot(ctx, sx, sy, 3, '#fff4d9');
    label(ctx, 'Middle: about 3,300 °C', sx, sy + 20, { align: 'center', colour: '#fff4d9', size: 13, plate: true });
    dot(ctx, sx - S * 1.1, sy - S * 0.95, 3, '#fff4d9');
    label(ctx, 'Around it: about 5,500 °C', Math.max(8, sx - S * 1.1), sy - S * 0.95 - 16, { align: 'left', colour: '#fff4d9', size: 13, plate: true });
    say('Cooler, not cold', 'It only looks dark beside the brighter surface');
  },
};

// ---- 3. the dates the lesson gives, down one line
const EVENTS: [number, string][] = [[1610, 'Galileo sees spots'], [1826, 'Schwabe starts counting'], [1859, 'Carrington storm'], [1908, 'Hale finds magnetism'], [1989, 'Quebec goes dark'], [2024, 'A big storm']];
const timeline: Scene = {
  caption: 'Dates from the lesson on one line from 1600 to 2030, reading downwards. The shaded stretch, about 1645 to 1715, is the Maunder Minimum, when sunspots almost vanished. The eleven-year beat is an average, and single cycles have run from about nine to fourteen years.',
  stillAt: 6,
  draw({ ctx, w, h, t, say }) {
    backdrop(ctx, w, h, 0.25);
    const tight = phone(w, h), x = w * (tight ? 0.2 : 0.3), y0 = h * 0.05, y1 = h * 0.95, Y = (yr: number) => y0 + ((yr - 1600) / 430) * (y1 - y0), k = ease(clamp(t / 3, 0, 1)), reach = y0 + (y1 - y0) * k;
    ctx.fillStyle = 'rgba(159,192,230,.2)'; ctx.fillRect(x - 24, Y(1645), 48, Math.max(0, Math.min(reach, Y(1715)) - Y(1645)));
    label(ctx, 'Maunder Minimum', x + 34, (Y(1645) + Y(1715)) / 2, { align: 'left', colour: '#9fc0e6', size: 13 });
    line(ctx, [x, y0, x, reach], 'rgba(236,231,220,.5)', 2);
    for (let yr = 1600; yr <= 2000; yr += 100) line(ctx, [x - 6, Y(yr), x + 6, Y(yr)], 'rgba(236,231,220,.5)');
    // the last two dates sit close together, so their words are spread a little apart
    EVENTS.forEach(([yr, name], i) => {
      if (Y(yr) > reach + 1) return;
      const y = Y(yr), ty = tight ? y + [0, -5, 2, 9, -3, 3][i] : y;
      shine(ctx, x, y, tight ? 2.6 : 4, 0.8);
      label(ctx, String(yr), x - (tight ? 14 : 22), ty, { align: 'right', colour: ACCENT, size: 13 });
      label(ctx, name, x + (tight ? 14 : 34), ty, { align: 'left', colour: SOFT, size: 13 });
    });
    say('We have watched the Sun for four hundred years', 'And the eleven-year beat is only an average');
  },
};

// ---- 4. how long the news takes to arrive
const race: Scene = {
  caption: 'A race from the Sun to the Earth, 150 million km. Light from a flare takes 8 minutes. The cloud of 1859 took 17.6 hours and a typical cloud takes about two days, both worked out from the distance and the time. The clock runs about four hours of real time for each second you watch. The Sun and the Earth are not to scale. The Earth is a real photograph (NASA, Apollo 17); the rest is drawn.',
  kind: 'composite',
  stillAt: 8,
  ready: photo(EARTH_PHOTO).ready,
  draw({ ctx, w, h, t, say }) {
    backdrop(ctx, w, h, 0.3);
    const tight = phone(w, h), sunR = h * 0.62, x0 = w * 0.16, x1 = w * 0.84, cy = h * 0.5, gap = h * (tight ? 0.24 : 0.2), hours = Math.min(48, t * 4);
    face(ctx, x0 - sunR, cy, sunR, t);
    const er = Math.min(w * 0.1, h * 0.14);
    roundPhoto(ctx, EARTH_PHOTO, w - er - 6, cy, er, 1.12);
    ([['Flare light', 8 / 60, '255,246,224', '8 minutes'], ['1859 cloud', 17.6, '208,88,74', '17.6 hours'], ['Typical cloud', 48, '159,192,230', 'about 2 days']] as [string, number, string, string][]).forEach(([name, hr, rgb, when], i) => {
      const y = cy + (i - 1) * gap, f = clamp(hours / hr, 0, 1), x = x0 + (x1 - x0) * f;
      line(ctx, [x0, y, x1, y], 'rgba(236,231,220,.14)', 1, [3, 6]);
      if (i === 0) { const g = ctx.createLinearGradient(x - 60, 0, x, 0); g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(1, `rgba(${rgb},1)`); ctx.fillStyle = g; ctx.fillRect(Math.max(x0, x - 60), y - 2, Math.min(60, x - x0), 4); dot(ctx, x, y, 4, `rgb(${rgb})`); }
      else { const size = (tight ? 7 : 12) * (0.7 + f * 0.7), r = rng(30 + i); blob(ctx, x, y, size * 2.2, rgb, 0.45); for (let p = 0; p < 70; p++) { const a = (r() - 0.5) * Math.PI * 1.1, d = size * (0.5 + r() * 0.6); dot(ctx, x - size * 0.5 + Math.cos(a) * d, y + Math.sin(a) * d * 1.2, 0.6 + r() * 1.6, `rgba(${rgb},${0.45 + r() * 0.5})`); } }
      label(ctx, f >= 1 ? `${name}: ${when}` : name, (x0 + x1) / 2, y - (tight ? 13 : 24), { align: 'center', colour: f >= 1 ? ACCENT : SOFT, size: 13 });
    });
    const gone = hours < 1 ? `${Math.round(hours * 60)} minutes gone` : `${hours.toFixed(1)} hours gone`;
    label(ctx, gone, (x0 + x1) / 2, h - 14, { align: 'center', colour: SOFT, size: 13 });
    say('Light comes first, the storm cloud later', 'A warning of hours to days');
  },
};

// one picture to each step of the first look: its paragraphs and photographs, in order
export const steps: Step[] = [lens, hold('the text compares the sunspots with the Earth, as the picture does'), timeline, race, timeline, lens, spotTemp, race, timeline, NONE, NONE];
/** Old name, kept until the lesson layout reads `steps`. */
