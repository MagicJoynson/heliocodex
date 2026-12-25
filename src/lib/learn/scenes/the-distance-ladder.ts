/**
 * Pictures for the lesson "The distance ladder", one to each step of its first look. All are drawings of the
 * idea and not to scale. The only figure they state is the lesson's: Hubble's Cepheid in Andromeda beats
 * about once a month (the photographs show 31.4 days).
 */
import { type Scene, SOFT, ACCENT, FAINT, clamp, label, phone, stars, rng } from '../stage';
import { type Step, NONE } from '../steps';
import { TAU, dot, line, ring } from '../kit';

const backdrop = stars(90, 1923);
const room = (w: number) => (w > 760 ? w * 0.34 : 0);

const glow = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, rgb: string, a: number) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
// brightness over one beat, 0 to 1: a quick rise and a slower fade, as a Cepheid does
const beat = (u: number) => { const f = u - Math.floor(u); return f < 0.25 ? f / 0.25 : 1 - (f - 0.25) / 0.75; };

// how much larger than the smallest drawing this one can be; the hero keeps its own small size
const size = (w: number, h: number) => clamp(Math.min(w, h * 1.1) / 300, 1, 2.2);
// a curve of brightness across a box, `beats` beats wide, sliding by `shift` beats
const trace = (ctx: CanvasRenderingContext2D, x: number, y: number, gw: number, gh: number, beats: number, shift: number, upto = 1) => {
  ctx.strokeStyle = 'rgba(233,196,138,.9)'; ctx.lineWidth = 2; ctx.beginPath();
  for (let i = 0; i <= 160 * upto; i++) { const px = x + (i / 160) * gw, py = y + gh - beat((i / 160) * beats + shift) * gh; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.stroke();
};
// a star with a soft light round it and four thin rays, as a telescope shows a bright one
const shine = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, a: number) => {
  glow(ctx, x, y, r * 6, '255,205,130', 0.2 * a); glow(ctx, x, y, r * 2.4, '255,235,195', 0.75 * a);
  for (const [dx, dy] of [[1, 0], [0, 1]]) line(ctx, [x - dx * r * 4.5, y - dy * r * 4.5, x + dx * r * 4.5, y + dy * r * 4.5], `rgba(255,236,200,${0.28 * a})`, 1);
  dot(ctx, x, y, r, '#fff4d9');
};

// ---- 1. a variable star brightens and fades (the hero)
export const lens: Scene = {
  caption: 'A variable star, a drawing of the idea: it grows brighter, fades and brightens again, over and over. The line below follows its brightness.',
  stillAt: 3,
  draw({ ctx, w, h, t, say }) {
    backdrop(ctx, w, h, 0.35);
    const rx = room(w), k = rx ? 1 : size(w, h), cx = rx + (w - rx) / 2, cy = h * (rx ? 0.36 : 0.34), b = beat(t / 4);
    shine(ctx, cx, cy, (5 + b * 6) * k, 0.45 + b * 0.55);
    const gw = Math.min((w - rx) * (rx ? 0.6 : 0.82), rx ? 420 : 560), gx = cx - gw / 2, gy = rx ? cy + 76 : h * 0.66, gh = rx ? 46 : h * 0.18;
    line(ctx, [gx, gy + gh, gx + gw, gy + gh], 'rgba(236,231,220,.25)');
    trace(ctx, gx, gy, gw, gh, 3, t / 4);
    dot(ctx, gx, gy + gh - b * gh, 4, '#fff4d9');
    label(ctx, 'Its brightness over time', cx, gy + gh + 20, { align: 'center', colour: ACCENT, size: 13 });
    say('Most stars look the same night after night', 'Some grow brighter, fade and brighten again');
  },
};

// ---- 2. a Cepheid: the slower the beat, the brighter
const beatScene: Scene = {
  caption: 'Two Cepheids, a drawing of the idea: each swells and shrinks on a steady beat, and the line under it follows its light. The one that beats slowly is really the brighter star. The sizes and speeds are only for show.',
  stillAt: 4,
  draw({ ctx, w, h, t, say }) {
    backdrop(ctx, w, h, 0.3);
    const k = size(w, h), tight = phone(w, h), cy = h * (tight ? 0.24 : 0.34);
    // on a phone the names sit under the stars, so that the graphs end above the drawing's own button
    const nameY = h * (tight ? 0.51 : 0.89), top = h * (tight ? 0.64 : 0.57), gh = h * (tight ? 0.19 : 0.2);
    [{ x: w * 0.27, p: 1.6, br: 0.4, wide: 0.45, lit: 0.45, name: 'Quick beat', means: 'Fainter' }, { x: w * 0.73, p: 4, br: 1, wide: 1.45, lit: 1, name: 'Slow beat', means: 'Brighter' }].forEach(({ x, p, br, wide, lit, name, means }) => {
      const b = beat(t / p), r = (9 + b * 4) * wide * k, gw = w * 0.38, gy = top;
      shine(ctx, x, cy, r, (0.6 + b * 0.4) * lit);
      ring(ctx, x, cy, 13 * wide * k, 'rgba(236,231,220,.18)', 1, [3, 5]);
      line(ctx, [x - gw / 2, gy + gh, x + gw / 2, gy + gh], 'rgba(236,231,220,.25)');
      trace(ctx, x - gw / 2, gy + gh * (1 - br), gw, gh * br, 8 / p, t / p);
      dot(ctx, x - gw / 2, gy + gh - b * gh * br, 4, '#fff4d9');
      label(ctx, name, x, nameY, { align: 'center', colour: SOFT, size: 13, nudge: false }); label(ctx, means, x, nameY + 18, { align: 'center', colour: ACCENT, size: 13, nudge: false });
    });
    say('A Cepheid swells and shrinks on a steady beat', 'The slower the beat, the brighter the star really is');
  },
};

// ---- 3. a torch nearby or a lighthouse far off, at night by the sea
const lighthouse: Scene = {
  caption: 'Two lights at night, a drawing of the idea. A faint light could be a weak torch close by or a strong lighthouse far off, and from where you stand they can look the same. If you know how bright a light really is, how faint it looks gives its distance.',
  stillAt: 3,
  draw({ ctx, w, h, t, say }) {
    const k = size(w, h), sea = h * 0.48;
    const sky = ctx.createLinearGradient(0, 0, 0, sea); sky.addColorStop(0, 'rgba(30,44,72,0)'); sky.addColorStop(1, 'rgba(62,86,128,.5)'); ctx.fillStyle = sky; ctx.fillRect(0, 0, w, sea);
    backdrop(ctx, w, h * 0.55, 0.45);
    const g = ctx.createLinearGradient(0, sea, 0, h); g.addColorStop(0, '#1c2638'); g.addColorStop(1, '#0a0d14'); ctx.fillStyle = g; ctx.fillRect(0, sea, w, h - sea);
    line(ctx, [0, sea, w, sea], 'rgba(159,192,230,.3)');
    // the far headland and its lighthouse, small because it is far away
    const lx = w * 0.74;
    ctx.fillStyle = '#0b0f17'; ctx.beginPath(); ctx.moveTo(w * 0.58, sea); ctx.quadraticCurveTo(lx, sea - 22 * k, w, sea - 10 * k); ctx.lineTo(w, sea); ctx.fill();
    const top = sea - 46 * k;
    ctx.fillStyle = '#c9c3b6'; ctx.beginPath(); ctx.moveTo(lx - 4 * k, sea - 12 * k); ctx.lineTo(lx - 2 * k, top); ctx.lineTo(lx + 2 * k, top); ctx.lineTo(lx + 4 * k, sea - 12 * k); ctx.fill();
    line(ctx, [lx - 2.5 * k, top, lx + 2.5 * k, top, lx, top - 5 * k, lx - 2.5 * k, top], 'rgba(236,231,220,.35)');
    // the near shore and a hand torch standing on a post
    const tx = w * 0.27, ty = h * 0.7;
    ctx.fillStyle = '#04050a'; ctx.beginPath(); ctx.moveTo(0, h * 0.8); ctx.quadraticCurveTo(w * 0.3, h * 0.73, w * 0.55, h); ctx.lineTo(0, h); ctx.fill();
    line(ctx, [tx, ty, tx, h * 0.83], '#3a3f4a', 3 * k);
    const flick = 0.93 + 0.07 * Math.sin(t * 3);
    // the two lights, drawn exactly alike
    shine(ctx, tx, ty, 3 * k, 0.8 * flick); shine(ctx, lx, top, 3 * k, 0.8 * flick);
    for (const [x, y] of [[tx, ty], [lx, top]]) for (let i = 1; i < 9; i++) { const yy = sea + i * i * 0.9 * k; if (x === lx && yy < h) line(ctx, [x - (3 + i) * k, yy, x + (3 + i) * k, yy], `rgba(255,225,170,${0.22 - i * 0.022})`, 1.2); }
    label(ctx, 'A weak torch, close', tx, ty - 24 * k, { align: 'center', colour: ACCENT, size: 13 });
    label(ctx, 'A strong lighthouse, far', lx, top - 24 * k, { align: 'center', colour: ACCENT, size: 13 });
    label(ctx, 'Both can look equally faint', w / 2, h * 0.93, { align: 'center', colour: SOFT, size: 13 });
    say('A light in the dark does not tell you how far away it is', 'Know how bright it really is and its faintness gives the distance');
  },
};

// ---- 4. Hubble's Cepheid in Andromeda
// a spiral galaxy drawn as grains of light on two arms, seen at a slant
const DISC = (() => { const r = rng(31); return Array.from({ length: 900 }, (_, i) => { const d = Math.pow(r(), 0.75); return { d, a: (i % 2) * Math.PI + d * 5.2 + (r() - 0.5) * (1.5 - d), b: r() }; }); })();
const galaxy = (ctx: CanvasRenderingContext2D, x: number, y: number, R: number, tilt: number, turn: number) => {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(1, 0.42);
  glow(ctx, 0, 0, R * 1.15, '150,170,220', 0.3); glow(ctx, 0, 0, R * 0.4, '255,226,180', 0.8);
  for (const p of DISC) { const a = p.a + turn; dot(ctx, Math.cos(a) * p.d * R, Math.sin(a) * p.d * R, 0.4 + p.b * p.b * 1.5, p.d < 0.3 ? `rgba(255,232,196,${0.35 + p.b * 0.5})` : `rgba(196,212,255,${0.25 + p.b * 0.55})`); }
  ctx.restore();
};
const far: Scene = {
  caption: 'The 1923 discovery, a drawing of the idea and not to scale. A Cepheid in the hazy patch called Andromeda beat about once a month, so it had to be very bright, yet it looked very faint. It was far too distant to be part of our own galaxy: Andromeda was a galaxy of its own.',
  stillAt: 5,
  draw({ ctx, w, h, t, say }) {
    backdrop(ctx, w, h, 0.3);
    const xa = w * 0.62, ya = h * 0.33, Ra = Math.min(w * 0.36, h * 0.46), xo = w * 0.24, yo = h * 0.77, Ro = Ra * 0.6, b = beat(t / 3);
    galaxy(ctx, xa, ya, Ra, -0.5, t * 0.015); galaxy(ctx, xo, yo, Ro, 0.15, t * 0.02);
    const sx = xa + Ra * 0.48, sy = ya - Ra * 0.34;
    shine(ctx, sx, sy, 1.8 + b * 1.6, 0.45 + b * 0.55); ring(ctx, sx, sy, 13, ACCENT, 1.2);
    line(ctx, [xo + Ro * 0.45, yo - Ro * 0.3, sx - 11, sy + 9], 'rgba(236,231,220,.4)', 1);
    label(ctx, 'Hubble’s Cepheid', sx, sy - 26, { align: 'center', colour: ACCENT, size: 13 });
    label(ctx, 'Andromeda', xa + Ra * 0.1, ya + Ra * 0.56, { align: 'center', colour: SOFT, size: 13 });
    label(ctx, 'Our galaxy', xo, yo + Ro * 0.46 + 14, { align: 'center', colour: SOFT, size: 13 });
    say('Hubble found a Cepheid in Andromeda in 1923', 'It was far outside our own galaxy');
  },
};

// ---- 5. four photographs of the beat
const curve: Scene = {
  caption: 'One whole beat of a Cepheid, a drawing of the idea: the star above brightens and fades as the graph below is drawn. The four photographs of Hubble’s star were taken on four dates, faint in the first two and bright in the last two, and the star goes through the whole beat every 31.4 days.',
  stillAt: 4.2,
  draw({ ctx, w, h, t, say }) {
    backdrop(ctx, w, h, 0.25);
    const k = size(w, h), gx = w * 0.1, gw = w * 0.8, gy = h * 0.46, gh = h * 0.36, on = clamp(t / 3, 0, 1);
    // once the line is drawn, the point runs along it again and again
    const at = on < 1 ? on : ((t - 3) / 6) % 1, b = beat(at);
    shine(ctx, w / 2, h * 0.21, (7 + b * 8) * k, 0.4 + b * 0.6);
    line(ctx, [gx, gy + gh, gx + gw, gy + gh], 'rgba(236,231,220,.3)'); line(ctx, [gx, gy - 8, gx, gy + gh], 'rgba(236,231,220,.3)');
    trace(ctx, gx, gy, gw, gh - 4, 1, 0, on);
    if (on > 0.99) [0, 0.07, 0.2, 0.27].forEach((u) => ring(ctx, gx + u * gw, gy + gh - 4 - beat(u) * (gh - 4), 6, '#fff4d9', 1.6));
    dot(ctx, gx + at * gw, gy + gh - 4 - b * (gh - 4), 5, '#fff4d9');
    label(ctx, 'One whole beat: 31.4 days', gx + gw / 2, gy + gh + 22, { align: 'center', colour: ACCENT, size: 13 });
    label(ctx, 'Brighter', gx + 8, gy - 8, { align: 'left', colour: FAINT, size: 13 });
    say('Four photographs of one star', 'Faint, faint, bright, bright: one whole beat every 31.4 days');
  },
};

// one picture to each step of the first look (five steps; a photograph shares the step of the paragraph after it)
export const steps: Step[] = [lens, beatScene, lighthouse, far, curve, NONE, NONE, NONE];
/** Old name, kept until the lesson layout reads `steps`. */
