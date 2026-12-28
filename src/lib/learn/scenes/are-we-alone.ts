/**
 * Pictures for the lesson "Are we alone?", one to each step of its first look. Real photographs stand for the real
 * places and the rest is drawn, not to scale. They state only the lesson's claims: life is known on exactly one world, we have barely
 * started to search, all known life needs liquid water, and spacecraft are on their way to some of the places
 * that have it or had it.
 */
import { type Scene, SOFT, ACCENT, FAINT, clamp, ease, label, stars, rng, phone } from '../stage';
import { type Step, NONE } from '../steps';
import { TAU, blob, globe, grow, line, photo, roundPhoto, shine } from '../kit';

const backdrop = stars(120, 8801);
const room = (w: number) => (w > 760 ? w * 0.34 : 0);
const EARTH = '/img/learn/earth-blue-marble-apollo-17.jpg';
const WORLDS = (() => { const r = rng(14), tones = ['196,160,130', '170,178,190', '150,120,100', '205,195,170', '130,150,180']; return Array.from({ length: 46 }, () => ({ x: r(), y: r(), s: 0.8 + r() * r() * 2.6, tone: tones[Math.floor(r() * tones.length)] })); })();

// ---- 1. one world with life (the hero)
export const lens: Scene = {
  caption: 'Worlds, a drawing of the idea, with the one known to have life: the Earth, in a real photograph (NASA, Apollo 17). The other worlds are drawn. No sign of living things has been confirmed anywhere else.',
  kind: 'composite',
  stillAt: 5,
  ready: photo(EARTH).ready,
  draw({ ctx, w, h, t, say }) {
    backdrop(ctx, w, h, 0.35);
    const rx = room(w), x0 = rx + (w - rx) * 0.04, W = (w - rx) * 0.92, y0 = h * (rx ? 0.12 : 0.04), H = h * (rx ? 0.5 : 0.84), s = rx ? 1 : grow(w, h);
    const ex = x0 + W * 0.6, ey = y0 + H * 0.44, R = Math.min(W * 0.2, H * (rx ? 0.3 : 0.2));
    for (const p of WORLDS) { const x = x0 + p.x * W, y = y0 + p.y * H; if (Math.hypot(x - ex, y - ey) > R * 1.5) globe(ctx, x, y, p.s * 2.2 * s, p.tone, '30,32,40'); }
    const pulse = 0.5 + 0.5 * Math.sin(t * 2); blob(ctx, ex, ey, R * (1.7 + 0.15 * pulse), '111,168,230', 0.4);
    roundPhoto(ctx, EARTH, ex, ey, R, 1.12);
    label(ctx, 'The one world known to have life', ex, ey + R + 20, { align: 'center', colour: ACCENT, size: 13, plate: true });
    say('Life is known on exactly one world', 'No sign of living things has been confirmed anywhere else');
  },
};

// ---- 2. we have barely started: all the oceans against a hot tub
const search: Scene = {
  caption: 'How much we have searched, a drawing of the idea and not to scale. The space we could search has been compared to all the Earth’s oceans, and what we have searched so far to a large hot tub of water. The Earth is a real photograph (NASA, Apollo 17); the tub is drawn.',
  kind: 'composite',
  stillAt: 4,
  ready: photo(EARTH).ready,
  draw({ ctx, w, h, t, say }) {
    backdrop(ctx, w, h, 0.3);
    const tight = phone(w, h), k = ease(clamp(t / 2.5, 0, 1));
    const ex = w * (tight ? 0.27 : 0.5), ey = h * (tight ? 0.48 : 0.34), R = tight ? Math.min(w * 0.23, h * 0.36) : Math.min(w * 0.36, h * 0.29);
    blob(ctx, ex, ey, R * 1.4, '111,168,230', 0.25 * k);
    roundPhoto(ctx, EARTH, ex, ey, R, 1.12);
    // the tub, drawn large enough to see: it is not to scale
    const bx = w * (tight ? 0.73 : 0.5), by = h * (tight ? 0.4 : 0.77), bw = Math.min(w * (tight ? 0.3 : 0.26), 150), bh = bw * 0.36;
    ctx.fillStyle = 'rgba(111,168,230,.55)'; ctx.beginPath(); ctx.moveTo(bx - bw * 0.44, by); ctx.bezierCurveTo(bx - bw * 0.4, by + bh * 1.1, bx + bw * 0.4, by + bh * 1.1, bx + bw * 0.44, by); ctx.fill();
    line(ctx, [bx - bw * 0.54, by - 3, bx + bw * 0.54, by - 3], '#ece7dc', 3);
    ctx.strokeStyle = '#ece7dc'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx - bw * 0.46, by); ctx.bezierCurveTo(bx - bw * 0.42, by + bh * 1.2, bx + bw * 0.42, by + bh * 1.2, bx + bw * 0.46, by); ctx.stroke();
    for (const s of [-1, 1]) line(ctx, [bx + s * bw * 0.26, by + bh * 0.83, bx + s * bw * 0.31, by + bh * 1.12], '#ece7dc', 3);
    label(ctx, tight ? 'To search: the oceans' : 'All the Earth’s oceans: the space we could search', tight ? ex : w / 2, tight ? Math.min(h - 12, ey + R + 16) : ey + R + 18, { align: 'center', colour: SOFT, size: 13 });
    label(ctx, tight ? 'Searched: a hot tub' : 'A large hot tub: what we have searched so far', bx, tight ? by - 26 : by + bh * 1.2 + 22, { align: 'center', colour: ACCENT, size: 13 });
    say('We have barely started', 'The space to search is like the oceans, and we have searched a hot tub');
  },
};

// ---- 3. follow the water
const PLACES = [
  { name: 'Mars', note: 'water long ago', src: '/img/learn/mars-viking-global.jpg', zoom: 1.14 },
  { name: 'Icy moons', note: 'oceans under the ice', src: '/img/learn/europa-galileo.jpg', zoom: 1.06 },
  { name: 'Other stars', note: 'some may qualify', src: '', zoom: 1 },
];
const places: Scene = {
  caption: 'Where to look for liquid water, not to scale. Mars had rivers and lakes long ago: a real picture from the Viking orbiters (NASA/JPL/USGS). Several moons of Jupiter and Saturn have whole oceans hidden under their ice, like Europa, photographed by the Galileo spacecraft (NASA/JPL-Caltech/SETI Institute). The planet round another star is drawn: none has been seen this closely.',
  kind: 'composite',
  stillAt: 4,
  ready: Promise.all(PLACES.filter((p) => p.src).map((p) => photo(p.src).ready)),
  draw({ ctx, w, h, t, say }) {
    backdrop(ctx, w, h, 0.3);
    const low = w > h * 1.35, r = low ? Math.min(w * 0.14, h * 0.28) : Math.min(w * 0.22, h * 0.19);
    const at = low ? [[w * 0.17, h * 0.42], [w * 0.5, h * 0.42], [w * 0.83, h * 0.42]] : [[w * 0.27, h * 0.04 + r], [w * 0.73, h * 0.04 + r], [w * 0.5, h * 0.53 + r]];
    PLACES.forEach((p, i) => {
      const [x, y] = at[i];
      if (p.src) roundPhoto(ctx, p.src, x, y, r, p.zoom);
      else {
        shine(ctx, x + r * 0.95, y - r * 0.75, r * 0.07, 0.6 + 0.2 * Math.sin(t * 2), '255,190,130', '#ffe0c0');
        globe(ctx, x, y, r * 0.8, '120,170,210', '14,24,44');
        ctx.save(); ctx.beginPath(); ctx.arc(x, y, r * 0.8, 0, TAU); ctx.clip();
        const rr = rng(33); for (let n = 0; n < 60; n++) blob(ctx, x + (rr() - 0.5) * r * 1.7, y + (rr() - 0.5) * r * 1.5, r * (0.06 + rr() * 0.2), '236,240,245', 0.22);
        ctx.restore();
      }
      label(ctx, p.name, x, y + r + 14, { align: 'center', colour: ACCENT, size: 13 }); label(ctx, low && w < 560 ? ['long ago', 'under ice', 'maybe'][i] : p.note, x, y + r + 31, { align: 'center', colour: SOFT, size: 13 });
    });
    say('All life on Earth needs liquid water', 'So that is the first thing to look for');
  },
};

// ---- 4. spacecraft on their way
const ships: Scene = {
  caption: 'Spacecraft on their way, not to scale. Some are heading for the places that have water, or had it, such as Europa, a moon of Jupiter. The Earth (NASA, Apollo 17) and Europa (NASA/JPL-Caltech/SETI Institute) are real photographs; the spacecraft and its path are drawn.',
  kind: 'composite',
  stillAt: 5,
  ready: Promise.all([photo(EARTH).ready, photo(PLACES[1].src).ready]),
  draw({ ctx, w, h, t, say }) {
    backdrop(ctx, w, h, 0.4);
    const k = grow(w, h), R = Math.min(w * 0.17, h * 0.22), x0 = R + w * 0.03, y0 = h * 0.72, x1 = w - R - w * 0.03, y1 = h * 0.3, f = (t * 0.09) % 1;
    roundPhoto(ctx, EARTH, x0, y0, R * 0.85, 1.12); roundPhoto(ctx, PLACES[1].src, x1, y1, R, 1.06);
    const P = (u: number): [number, number] => { const v = 1 - u, ax = x0 + R * 0.5, ay = y0 - R * 0.9, cx = w * 0.42, cy = h * 0.14, bx = x1 - R * 1.15, by = y1; return [v * v * ax + 2 * u * v * cx + u * u * bx, v * v * ay + 2 * u * v * cy + u * u * by]; };
    ctx.strokeStyle = 'rgba(236,231,220,.3)'; ctx.lineWidth = 1; ctx.setLineDash([3, 6]); ctx.beginPath(); for (let i = 0; i <= 60; i++) { const [x, y] = P(i / 60); ctx[i ? 'lineTo' : 'moveTo'](x, y); } ctx.stroke(); ctx.setLineDash([]);
    const [sx, sy] = P(0.08 + f * 0.84), [ax, ay] = P(0.08 + f * 0.84 + 0.02), turn = Math.atan2(ay - sy, ax - sx);
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(turn); ctx.scale(k * 0.9, k * 0.9);
    for (const s of [-1, 1]) { ctx.fillStyle = '#35548a'; ctx.fillRect(-4, s > 0 ? 4 : -22, 8, 18); for (let n = 1; n < 4; n++) line(ctx, [-4, s * (4 + n * 4.5), 4, s * (4 + n * 4.5)], 'rgba(236,231,220,.45)', 0.5); }
    ctx.fillStyle = '#e8d6a8'; ctx.fillRect(-6, -4, 12, 8); ctx.strokeStyle = '#f4efe4'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(9, 0, 6, Math.PI * 0.6, Math.PI * 1.4); ctx.stroke();
    ctx.restore();
    label(ctx, 'Earth', x0, y0 + R * 0.85 + 15, { align: 'center', colour: SOFT, size: 13 });
    label(ctx, 'A world with water', x1, y1 + R + 18, { align: 'center', colour: ACCENT, size: 13 });
    say('Spacecraft are on their way', 'To some of these places now');
  },
};

// one picture to each step of the first look (five steps: the opening paragraph, the one-world paragraph, the search, the water, the spacecraft; two photographs in a row share the step of the paragraph after them)
export const steps: Step[] = [NONE, lens, search, places, ships, NONE, NONE, NONE, NONE];
/** Old name, kept until the lesson layout reads `steps`. */
