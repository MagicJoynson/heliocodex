/**
 * Pictures for the lesson "Double and multiple stars". The shares are from the survey of 454
 * Sun-like stars by Raghavan and others (2010), as the lesson gives them. Sirius A and B have
 * 2.06 and 1.02 times the Sun's mass and take 50.13 years to go round each other. Their paths are
 * drawn as circles to show the idea, though the real orbit is a stretched oval. Alpha Centauri A and B
 * have 1.13 and 0.97 Suns of mass, about 24 astronomical units apart on average, and take 79.91 years
 * to go round. Kepler-16b goes round its two stars every 229 days while they circle each other every
 * 41 days. The scenes follow the paragraphs of the lesson's first look, one to a step.
 */
import { type Scene, SOFT, ACCENT, FAINT, clamp, ease, label, stars, phone } from '../stage';
import { type Step, NONE } from '../steps';
import { TAU, dot, globe, grow, line, ring, shine } from '../kit';

const backdrop = stars(110, 709);
const MA = 2.06, MB = 1.02, PERIOD = 50.13;

// ---- 1. two stars round a balance point
export const lens: Scene = {
  caption: 'Sirius A and Sirius B going round the point where they balance, drawn with the masses the lesson gives: 2.06 and 1.02 times the Sun’s. The heavier star makes the smaller circle. The real orbit is a stretched oval and the two stars are not to scale; the circles show the idea. The motion is speeded up, with one orbit in about ten seconds.',
  stillAt: 3,
  draw({ ctx, w, h, t, say }) {
    backdrop(ctx, w, h, 0.35);
    const tight = phone(w, h), roomX = w > 760 ? w * 0.34 : 0, roomW = w - roomX, cx = tight ? w * 0.7 : roomX + roomW / 2, cy = tight ? h * 0.5 : h * (roomX ? 0.46 : 0.44), R = tight ? Math.min(h * 0.3, w * 0.17) : Math.min(roomW * (roomX ? 0.3 : 0.36), h * (roomX ? 0.3 : 0.33), tight ? Infinity : (cy - 40) / (2 * MA / (MA + MB))), total = MA + MB;
    const rA = (MB / total) * R * 2, rB = (MA / total) * R * 2, a = (t / 10) * TAU;
    ring(ctx, cx, cy, rA, 'rgba(233,196,138,.3)', 1, [3, 5]); ring(ctx, cx, cy, rB, 'rgba(159,192,230,.3)', 1, [3, 5]);
    const ax = cx + Math.cos(a) * rA, ay = cy + Math.sin(a) * rA, bx = cx - Math.cos(a) * rB, by = cy - Math.sin(a) * rB;
    line(ctx, [ax, ay, bx, by], 'rgba(236,231,220,.25)');
    dot(ctx, cx, cy, 2.4, 'rgba(236,231,220,.8)');
    const k = roomX ? 1 : tight ? 0.8 : grow(w, h);
    shine(ctx, ax, ay, 8 * k, 1, '255,236,200', '#fff6e0'); shine(ctx, bx, by, 5 * k, 0.9, '159,192,255', '#cfe0ff');
    // the names stand still in a key under the picture, each with its own dot, so nothing a star or the balance point does can run into them
    const lx = tight ? 14 : Math.max(14, cx - 80);
    [['#fff6e0', 8, 'Sirius A, 2.06 Suns', SOFT], ['#9fc0e6', 5, 'Sirius B, 1.02 Suns', SOFT], ['rgba(236,231,220,.8)', 2.4, 'Balance point', FAINT]].forEach(([colour, r, name, ink], k) => {
      const ky = tight ? 22 + k * 18 : h - 52 + k * 18; dot(ctx, lx, ky, Math.min(r as number, 5), colour as string); label(ctx, tight ? (name as string).replace('Sirius ', '').replace(', ', ': ') : name as string, lx + 14, ky, { colour: ink as string, size: 13 });
    });
    say('Neither star stands still', `They go round a point between them every ${PERIOD} years`);
  },
};

// ---- 2. how many stars share a home
const SHARES: [string, number, string][] = [['One star alone', 56, '#9fc0e6'], ['Two stars', 33, '#e9c48a'], ['Three stars', 8, '#d0584a'], ['Four or more', 3, '#c9a0dc']];
// where each of a hundred systems sits: the kinds are mixed, as they would be in the sky
const HUNDRED = (() => { const kinds = SHARES.flatMap(([, v], i) => Array.from({ length: v }, () => i)); let seed = 7; for (let i = kinds.length - 1; i > 0; i--) { seed = (seed * 9301 + 49297) % 233280; const j = Math.floor((seed / 233280) * (i + 1)); [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; } return kinds; })();
// one system: its stars, close together
function system(ctx: CanvasRenderingContext2D, x: number, y: number, kind: number, r: number, turn: number, colour: string): void {
  if (kind === 0) { dot(ctx, x, y, r * 1.15, colour); return; }
  const n = kind + 1, out = r * (n === 2 ? 1.3 : 1.7);
  if (n === 2) line(ctx, [x + Math.cos(turn) * out, y + Math.sin(turn) * out, x - Math.cos(turn) * out, y - Math.sin(turn) * out], 'rgba(236,231,220,.25)');
  for (let i = 0; i < n; i++) { const a = turn + (i / n) * TAU; dot(ctx, x + Math.cos(a) * out, y + Math.sin(a) * out, r * 0.9, colour); }
}
const share: Scene = {
  caption: 'A hundred star systems, coloured in the shares found among the 454 Sun-like stars in the survey by Raghavan and others (2010), and mixed up as they would be. Counted star by star and not system by system, about two in three of these stars have a partner: the 44 in 100 systems with company hold at least 102 stars, against 56 alone. That sum is ours, from the survey’s figures.',
  stillAt: 4,
  draw({ ctx, w, h, t, say }) {
    backdrop(ctx, w, h, 0.25);
    const tight = phone(w, h), cols = tight ? 20 : 10, rows = 100 / cols, keyH = tight ? 40 : 56;
    // the key stands under the hundred, but on a phone over it, clear of the drawing's own button
    const x0 = w * 0.04, W = w * 0.92, y0 = tight ? keyH + 8 : h * 0.04, H = tight ? h - y0 - 44 : h - y0 - keyH - 24, r = Math.min(W / cols, H / rows) * 0.11, k = ease(clamp(t / 2.5, 0, 1));
    HUNDRED.forEach((kind, i) => {
      if (i / 100 > k) return;
      system(ctx, x0 + ((i % cols) + 0.5) * (W / cols), y0 + (Math.floor(i / cols) + 0.5) * (H / rows), kind, r, i * 2.4 + t * (kind ? 0.5 : 0), SHARES[kind][2]);
    });
    // the key, two by two, clear of the drawing's own button on a phone
    SHARES.forEach(([name, v, col], i) => {
      const x = w * (i % 2 ? (tight ? 0.6 : 0.55) : 0.06), y = tight ? 14 + Math.floor(i / 2) * 20 : y0 + H + 18 + Math.floor(i / 2) * 24;
      system(ctx, x + 8, y, i, 3, 0.4, col); label(ctx, `${name}: ${v}`, x + 24, y, { align: 'left', colour: SOFT, size: 13 });
    });
    say('Most Sun-like systems hold a single star', 'But counting stars, about two in three have a partner');
  },
};

// ---- 3. Alpha Centauri A and B, against our own planets
const centauri: Scene = {
  caption: 'Alpha Centauri A and B going round their balance point, 24 times the Earth’s distance from the Sun apart on average, drawn against the orbits of Uranus and Neptune for scale. Their masses are 1.13 and 0.97 Suns and they take 79.91 years to go round. The real orbit is a stretched oval and the stars are not to scale. Motion speeded up. The third star, Proxima, is about 13,000 times the Earth’s distance from the Sun away, far off the edge of the picture.',
  stillAt: 4,
  draw({ ctx, w, h, t, say }) {
    backdrop(ctx, w, h, 0.3);
    const tight = phone(w, h), cx = w / 2, cy = tight ? Math.min(w * 0.3, (h - 40) / 2) + 36 : h * 0.49, s = (tight ? Math.min(w * 0.3, (h - 40) / 2) : Math.min(w * 0.46, h * 0.43)) / 30.07, MA2 = 1.13, MB2 = 0.97, sep = 24;
    for (const [name, au] of [['Uranus', 19.19], ['Neptune', 30.07]] as [string, number][]) { ring(ctx, cx, cy, au * s, 'rgba(236,231,220,.2)'); label(ctx, `${name}’s orbit`, cx, cy - au * s - 9, { align: 'center', colour: FAINT, size: 13 }); }
    const rA = (MB2 / (MA2 + MB2)) * sep * s, rB = (MA2 / (MA2 + MB2)) * sep * s, a = (t / 12) * TAU;
    const k = tight ? 1 : grow(w, h);
    shine(ctx, cx + Math.cos(a) * rA, cy + Math.sin(a) * rA, 6 * k, 1, '255,226,170', '#fff3d0'); shine(ctx, cx - Math.cos(a) * rB, cy - Math.sin(a) * rB, 5 * k, 0.9, '255,190,120', '#ffcf8a');
    label(ctx, 'A', cx + Math.cos(a) * rA, cy + Math.sin(a) * rA - 13 * k - 6, { align: 'center', colour: SOFT, size: 13 }); label(ctx, 'B', cx - Math.cos(a) * rB, cy - Math.sin(a) * rB + 12 * k + 8, { align: 'center', colour: SOFT, size: 13 });
    if (tight) label(ctx, 'One orbit: 79.91 years', 6, 10, { align: 'left', colour: ACCENT, size: 13, nudge: false });
    else label(ctx, 'One orbit: 79.91 years', cx, Math.min(h - 12, cy + 30.07 * s + 20), { align: 'center', colour: ACCENT, size: 13 });
    say('Two stars about as far apart as Uranus is from the Sun', 'A third, Proxima, circles them far beyond the picture');
  },
};

// ---- 5. a planet with two suns
const kepler: Scene = {
  caption: 'A planet going round two stars at once, drawn after the lesson’s figures for Kepler-16b: the two stars circle each other every 41 days and the planet circles both every 229 days, so the pair turns about five and a half times for each lap of the planet. The sizes and distances are not to scale.',
  stillAt: 5,
  draw({ ctx, w, h, t, say }) {
    backdrop(ctx, w, h, 0.3);
    const cx = w / 2, cy = h * 0.49, R = Math.min(w * (w > 560 ? 0.3 : 0.33), h * 0.4), k = grow(w, h), pa = (t / 229) * 24 * TAU * 0.5, sa = (t / 41) * 24 * TAU * 0.5, r1 = R * 0.16, r2 = R * 0.3;
    ring(ctx, cx, cy, R, 'rgba(159,192,230,.3)', 1, [3, 5]);
    ring(ctx, cx, cy, r1, 'rgba(236,231,220,.14)'); ring(ctx, cx, cy, r2 * 0.75, 'rgba(236,231,220,.14)');
    shine(ctx, cx + Math.cos(sa) * r1, cy + Math.sin(sa) * r1, 7 * k, 1, '255,205,140', '#ffe4bc'); shine(ctx, cx - Math.cos(sa) * r2 * 0.75, cy - Math.sin(sa) * r2 * 0.75, 4.5 * k, 0.8, '232,130,80', '#ffb184');
    globe(ctx, cx + Math.cos(pa) * R, cy + Math.sin(pa) * R, 6 * k, '170,200,240', '40,60,100');
    // the planet's name and its 229 days ride together on the outside of its orbit, in the planet's own colour, away from the stars
    const per = w > 560 ? 'Planet: 229 days' : '229 days', ux = Math.cos(pa), uy = Math.sin(pa), px = cx + ux * R, py = cy + uy * R, PL = '#9fc0e6';
    {
      // always beside the planet, never above or below it, where the top and bottom of the drawing would push the text onto the dot
      const al = ux >= 0 ? 'left' : 'right', lx = px + (ux >= 0 ? 6 + 6 * k : -6 - 6 * k);
      label(ctx, 'Kepler-16b', lx, py + uy * 6 - 8, { align: al, colour: PL, size: 13 }); label(ctx, per, lx, py + uy * 6 + 9, { align: al, colour: PL, size: 13, nudge: true });
    }
    label(ctx, 'Stars: 41 days', cx, cy + r2 + 30, { align: 'center', colour: SOFT, size: 13 });
    say('A planet that has two suns', 'The pair turns about five and a half times for each lap of the planet');
  },
};

export const steps: Step[] = [lens, share, centauri, lens, kepler, NONE, NONE, NONE, NONE, NONE, NONE, NONE];
/** Old name, kept until the lesson layout reads `steps`. */
