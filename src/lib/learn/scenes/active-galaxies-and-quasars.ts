/**
 * Pictures for the lesson "Active galaxies and quasars", one to each step of its first look. All are drawings
 * of the idea and not to scale. The only figures they state are the lesson's: about one in ten galaxies is
 * active, a quasar can give out thousands of times as much light as our whole galaxy, and the Milky Way's
 * giant black hole is quiet at present.
 */
import { type Scene, SOFT, ACCENT, label, phone, stars, rng } from '../stage';
import { type Step, NONE, hold } from '../steps';
import { TAU, dot, line } from '../kit';

const backdrop = stars(80, 7301);
const room = (w: number) => (w > 760 ? w * 0.34 : 0);
const glow = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, rgb: string, a: number) => { if (r <= 0) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
// a spiral galaxy drawn as grains of light on two arms, seen at a slant
const ARMS = (() => { const r = rng(31); return Array.from({ length: 1100 }, (_, i) => { const d = Math.pow(r(), 0.75); return { d, a: (i % 2) * Math.PI + d * 5.2 + (r() - 0.5) * (1.5 - d), b: r() }; }); })();
const galaxy = (ctx: CanvasRenderingContext2D, x: number, y: number, R: number, tilt: number, turn: number, flat = 0.55) => {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(1, flat);
  glow(ctx, 0, 0, R * 1.15, '150,170,220', 0.28); glow(ctx, 0, 0, R * 0.36, '255,226,180', 0.6);
  for (const p of ARMS) { const a = p.a + turn; dot(ctx, Math.cos(a) * p.d * R, Math.sin(a) * p.d * R, 0.4 + p.b * p.b * R * 0.011, p.d < 0.3 ? `rgba(255,232,196,${0.3 + p.b * 0.5})` : `rgba(196,212,255,${0.25 + p.b * 0.55})`); }
  ctx.restore();
};
// hot gas circling a black hole: the inner grains run faster and glow whiter; the near side passes in front
const GAS = (() => { const r = rng(4); return Array.from({ length: 1500 }, () => ({ a: r() * TAU, d: 0.16 + Math.pow(r(), 1.15) * 0.84, b: r(), l: 0.5 + r() })); })();
const DISC = (ctx: CanvasRenderingContext2D, x: number, y: number, R: number, t: number, bright: number, tilt = 0.34) => {
  const hole = R * 0.1;
  const grains = (near: boolean) => {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (const p of GAS) {
      const a = p.a + t * 0.12 * Math.pow(p.d, -1.5); if ((Math.sin(a) > 0) !== near) continue;
      const hot = 1 - p.d, streak = 0.05 + p.l * 0.07;
      ctx.strokeStyle = `rgba(255,${150 + 100 * hot},${70 + 150 * hot * hot},${(0.12 + p.b * 0.4) * bright})`; ctx.lineWidth = 0.6 + p.b * R * 0.008;
      ctx.beginPath(); ctx.ellipse(x, y, p.d * R, p.d * R * tilt, 0, a - streak, a + streak); ctx.stroke();
    }
    ctx.restore();
  };
  glow(ctx, x, y, R * 0.55, '255,190,120', 0.4 * bright);
  grains(false);
  dot(ctx, x, y, hole, '#000'); ctx.strokeStyle = `rgba(255,226,180,${0.25 + 0.55 * bright})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, hole + 2.5, 0, TAU); ctx.stroke();
  grains(true);
};

// ---- 1. most galaxies shine with starlight; about one in ten has a bright centre (the hero)
export const lens: Scene = {
  caption: 'Two galaxies, a drawing of the idea. Most shine only with the light of their stars. About one in ten is different: right at its centre is a tiny point that gives out more light than all the rest of the galaxy.',
  stillAt: 4,
  draw({ ctx, w, h, t, say }) {
    backdrop(ctx, w, h, 0.3);
    const rx = room(w), wide = w - rx, tight = phone(w, h), stack = !rx && !tight;
    // one above the other where the frame is about square, side by side where it is wide
    const at = stack ? [[w * 0.36, h * 0.25], [w * 0.64, h * 0.71]] : [[rx + wide * 0.27, h * 0.4], [rx + wide * 0.73, h * 0.4]];
    const R = stack ? Math.min(w * 0.3, h * 0.24) : Math.min(wide * 0.21, h * (rx ? 0.24 : 0.32));
    at.forEach(([x, y], i) => galaxy(ctx, x, y, R, i ? 0.35 : -0.4, t * 0.04 + i * 2));
    const [x1, y1] = at[1], p = 0.9 + 0.1 * Math.sin(t * 3);
    glow(ctx, x1, y1, R * 0.5 * p, '255,240,205', 0.75); glow(ctx, x1, y1, R * 0.14, '255,250,230', 1); dot(ctx, x1, y1, Math.max(3, R * 0.035), '#fffbe8');
    for (const [dx, dy] of [[1, 0], [0, 1]]) line(ctx, [x1 - dx * R * 0.42, y1 - dy * R * 0.42, x1 + dx * R * 0.42, y1 + dy * R * 0.42], 'rgba(255,240,205,.5)', 1);
    label(ctx, 'Starlight only', at[0][0], at[0][1] + R * 0.62 + 14, { align: 'center', colour: SOFT, size: 13 }); label(ctx, 'Bright centre', x1, y1 + R * 0.62 + 14, { align: 'center', colour: ACCENT, size: 13 });
    say('Most galaxies shine with starlight alone', 'About one in ten has a tiny, very bright centre');
  },
};

// ---- 2. gas swirling into a giant black hole
const disc: Scene = {
  caption: 'Gas falling towards a giant black hole, a drawing of the idea. A black hole gives out no light of its own. The gas does not drop straight in: it swirls round in a flat disc, and the light comes from this gas, not from stars.',
  stillAt: 4,
  draw({ ctx, w, h, t, say }) {
    backdrop(ctx, w, h, 0.25);
    const tight = phone(w, h), cx = w / 2, cy = h * (tight ? 0.44 : 0.5), R = Math.min(w * 0.49, h * (tight ? 0.64 : 1.05));
    DISC(ctx, cx, cy, R, t, 1, 0.42);
    line(ctx, [cx, cy - R * 0.11, cx, cy - R * 0.45], 'rgba(236,231,220,.4)');
    label(ctx, 'Giant black hole', cx, cy - R * 0.45 - 12, { align: 'center', colour: SOFT, size: 13 });
    label(ctx, 'Gas swirling in a flat disc', cx, tight ? h * 0.79 : Math.min(h - 14, cy + R * 0.42 + 24), { align: 'center', colour: ACCENT, size: 13, nudge: true });
    say('The light does not come from stars', 'Gas swirls round a giant black hole in a flat disc');
  },
};

// ---- 3. a quasar: so far off that it looks like a star
const FIELD = (() => { const r = rng(57); return Array.from({ length: 380 }, () => ({ x: r(), y: r(), m: Math.pow(r(), 4), c: r() })); })();
const quasar: Scene = {
  caption: 'A patch of sky with a quasar in it, a drawing of the idea, with every star placed at random. The brightest active galaxies can give out thousands of times as much light as our whole galaxy. They are so far away that one looks like a faint star, a single point of light.',
  stillAt: 5,
  draw({ ctx, w, h, t, say }) {
    const qx = w * 0.57, qy = h * 0.47;
    for (const s of FIELD) { const x = s.x * w, y = s.y * h; if (Math.hypot(x - qx, y - qy) < 34) continue; const rgb = s.c < 0.2 ? '255,200,160' : s.c > 0.75 ? '190,212,255' : '240,238,232', r = 0.5 + s.m * 3; if (s.m > 0.5) glow(ctx, x, y, r * 4, rgb, 0.3); dot(ctx, x, y, r, `rgba(${rgb},${0.45 + s.m * 0.55})`); }
    const p = 0.85 + 0.15 * Math.sin(t * 3);
    glow(ctx, qx, qy, 12, '255,240,200', 0.6 * p); dot(ctx, qx, qy, 2.2, '#fffbe8');
    const mark = 22 + 3 * Math.sin(t * 2);
    ctx.strokeStyle = ACCENT; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(qx, qy, mark, 0, TAU); ctx.stroke();
    label(ctx, 'This one is a quasar', qx, qy - mark - 14, { align: 'center', colour: ACCENT, size: 13, plate: true });
    label(ctx, 'To the eye, just another faint star', qx, qy + mark + 16, { align: 'center', colour: SOFT, size: 13, plate: true });
    say('The brightest are called quasars', 'Thousands of times the light of our whole galaxy');
  },
};

// ---- 4. jets
const KNOTS = (() => { const r = rng(12); return Array.from({ length: 260 }, () => ({ f: r(), o: (r() - 0.5) * 2, b: r() })); })();
const jets: Scene = {
  caption: 'Some active galaxies also fire out two thin jets of fast particles, one each way, reaching far beyond the galaxy itself. A drawing of the idea, not to scale.',
  stillAt: 6,
  draw({ ctx, w, h, t, say }) {
    backdrop(ctx, w, h, 0.25);
    const cx = w / 2, cy = h * 0.49, L = Math.min(h * 0.45, w * 0.7), R = Math.min(w * 0.33, h * 0.33), lean = 0.32;
    galaxy(ctx, cx, cy, R, lean, t * 0.03, 0.34);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(lean); ctx.globalCompositeOperation = 'lighter';
    for (const s of [-1, 1]) {
      const g = ctx.createLinearGradient(0, 0, 0, s * L); g.addColorStop(0, 'rgba(170,205,255,.9)'); g.addColorStop(1, 'rgba(120,160,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(2, 0); ctx.lineTo(L * 0.07, s * L); ctx.lineTo(-L * 0.07, s * L); ctx.closePath(); ctx.fill();
      for (const p of KNOTS) { const f = (p.f + t * 0.22) % 1; dot(ctx, p.o * f * L * 0.055, s * f * L, 0.7 + p.b * 2, `rgba(215,232,255,${(1 - f) * (0.35 + p.b * 0.6)})`); }
      glow(ctx, 0, s * L * 0.93, L * 0.13, '130,165,255', 0.28);
    }
    glow(ctx, 0, 0, R * 0.22, '255,248,228', 0.95);
    ctx.restore();
    label(ctx, 'Two thin jets of fast particles', cx, h - 14, { align: 'center', colour: ACCENT, size: 13, plate: true });
    say('Some fire out two thin jets', 'One each way, far beyond the galaxy');
  },
};

// ---- 5. our own galaxy: a giant black hole, but quiet
const BULGE = (() => { const r = rng(88); return Array.from({ length: 700 }, () => ({ a: r() * TAU, d: Math.pow(r(), 1.4), b: r() })); })();
const ORBITS = [[0.34, 0.55, 0.3, 0], [0.5, 0.42, 1.9, 2], [0.66, 0.7, -0.9, 4], [0.82, 0.5, 2.7, 1]];
const quiet: Scene = {
  caption: 'The middle of our own galaxy, a drawing of the idea: a giant black hole with stars going round it, placed and timed for show. It is quiet at present, with no bright disc or jets. The Milky Way is not an active galaxy.',
  stillAt: 4,
  draw({ ctx, w, h, t, say }) {
    backdrop(ctx, w, h, 0.2);
    const cx = w / 2, cy = h * 0.49, R = Math.min(w * 0.46, h * 0.5);
    glow(ctx, cx, cy, R * 1.2, '190,140,100', 0.2);
    for (const p of BULGE) { const x = cx + Math.cos(p.a) * p.d * R * 1.15, y = cy + Math.sin(p.a) * p.d * R * 0.92; dot(ctx, x, y, 0.4 + p.b * p.b * 1.8, `rgba(255,${205 + p.b * 40},${165 + p.b * 60},${0.2 + p.b * 0.5})`); }
    for (const [size, flat, turn, start] of ORBITS) {
      const a = R * size, b = a * flat, off = a * Math.sqrt(1 - flat * flat); // the black hole sits at one focus
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(turn);
      ctx.strokeStyle = 'rgba(236,231,220,.2)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(off, 0, a, b, 0, 0, TAU); ctx.stroke();
      // the star hurries when it is close in: solve for where it is from the time
      const M = start + t * 0.35 / Math.pow(size, 1.5), e = off / a; let E = M; for (let i = 0; i < 12; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
      const x = off - a * Math.cos(E), y = b * Math.sin(E);
      glow(ctx, x, y, 13, '200,220,255', 0.55); dot(ctx, x, y, 3, '#eef3ff'); ctx.restore();
    }
    dot(ctx, cx, cy, 7, '#000'); ctx.strokeStyle = 'rgba(255,226,180,.45)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(cx, cy, 9, 0, TAU); ctx.stroke();
    label(ctx, 'Giant black hole', cx, cy - 24, { align: 'center', colour: SOFT, size: 13, plate: true });
    label(ctx, 'Quiet at present', cx, h - 14, { align: 'center', colour: ACCENT, size: 13, plate: true });
    say('Our own galaxy has a giant black hole too', 'But it is quiet: the Milky Way is not active');
  },
};

// one picture to each step of the first look (six steps; a photograph shares the step of the paragraph after it)
export const steps: Step[] = [lens, disc, quasar, hold('this step is about 3C 273, the first quasar found, and the picture is of a quasar'), NONE, jets, quiet, hold('the photograph of Sagittarius A* shows the quiet black hole drawn above')];
/** Old name, kept until the lesson layout reads `steps`. */
