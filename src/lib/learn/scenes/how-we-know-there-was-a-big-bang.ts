/**
 * Pictures for the lesson "How we know there was a Big Bang". The map of the oldest light, the antenna
 * and the Hubble Ultra Deep Field are real. The rewinding dots are a drawing of the rule, not
 * measurements. The bar of elements is to scale.
 */
import { type Scene, SOFT, ACCENT, clamp, ease, label, stars, rng, phone } from '../stage';
import { type Step, NONE } from '../steps';
import { photoScene, dot } from '../kit';
import { beside } from '../beside';

const backdrop = stars(90, 449);
const HUDF = 'A real photograph: the Hubble Ultra Deep Field, a patch of sky a tenth as wide as the full Moon, built up over 11.3 days of exposure in 2003 and 2004. Nearly everything in it is a galaxy. Credit: NASA, ESA, and S. Beckwith (STScI) and the HUDF Team, CC BY 4.0.';

const map = photoScene({
  src: '/img/learn/cmb-wmap-9-year.jpg',
  caption: 'A real map of the whole sky in microwaves, from nine years of measurements by NASA’s WMAP spacecraft. Microwaves have no colour: red was chosen for slightly warmer patches and blue for slightly cooler, and the glow of our own galaxy has been taken out. Credit: NASA/WMAP Science Team.',
  say: ['', ''], hero: true, whole: true, zoom: [1, 1], focus: [0.5, 0.5],
});
export const lens = beside(map, '/img/learn/cmb-wmap-9-year.jpg', 'A map of the oldest light: the leftover glow of the Big Bang.');

// ---- 1. run it backwards
const DOTS = (() => { const r = rng(29); return Array.from({ length: 240 }, () => [(r() - 0.5) * 2, (r() - 0.5) * 2, r()] as [number, number, number]); })();
const rewind: Scene = {
  caption: 'Galaxies spreading apart as space stretches, and then the same film run backwards. A drawing of the idea. There is no centre: the view from any one of the dots would look the same.',
  stillAt: 3,
  draw({ ctx, w, h, t, say }) {
    const c = t % 12, s = c < 6 ? 0.25 + 0.75 * ease(clamp(c / 4, 0, 1)) : 1 - 0.93 * ease(clamp((c - 6.5) / 4.5, 0, 1)), cx = w / 2, tight = phone(w, h), cy = h * (tight ? 0.58 : 0.4), R = Math.min(w * 0.46, h * (tight ? 0.28 : 0.36));
    const heat = clamp((0.3 - s) / 0.25, 0, 1); ctx.fillStyle = `rgba(255,150,70,${heat * 0.35})`; ctx.fillRect(0, 0, w, h * 0.8);
    for (const [x, y, b] of DOTS) dot(ctx, cx + x * R * s, cy + y * R * s * 0.9, 1 + b * 1.4, `rgba(236,225,200,${0.45 + b * 0.5})`);
    label(ctx, c < 6 ? 'Now: spreading apart' : 'Run backwards: closer, denser, hotter', cx, tight ? 12 : h * 0.78, { align: 'center', colour: ACCENT, nudge: !tight });
    say('Everything is moving apart', 'So once it was all together');
  },
};

// ---- 2. the oldest light: the antenna that found it (its map opens the page)
const horn = photoScene({
  src: '/img/learn/holmdel-horn-antenna-1962.jpg',
  caption: 'A real photograph: the horn antenna at Bell Telephone Laboratories in Holmdel, New Jersey, in June 1962, two years before it picked up the glow. Credit: NASA.',
  say: ['Predicted in 1948, found in 1964', 'A hiss from every part of the sky'], zoom: [0.95, 1.08], focus: [0.55, 0.45],
});

// ---- 4. the first elements
const mix: Scene = {
  caption: 'What the first few minutes should have made, by mass: three quarters hydrogen and one quarter helium, with only traces of anything else. The helium measured in the least-touched gas is 24.5 per cent. The bars are to scale.',
  stillAt: 3,
  draw({ ctx, w, h, t, say }) {
    backdrop(ctx, w, h, 0.4);
    const x0 = w * 0.08, bw = w * 0.84, bh = h * 0.1, k = ease(clamp(t / 2, 0, 1));
    ([[h * 0.16, 'Predicted', 25], [h * 0.46, 'Measured', 24.5]] as [number, string, number][]).forEach(([y, name, he]) => {
      label(ctx, name, x0, y - 10, { align: 'left', colour: SOFT });
      ctx.fillStyle = '#7fb4ff'; ctx.fillRect(x0, y, bw * (1 - he / 100) * k, bh); ctx.fillStyle = ACCENT; ctx.fillRect(x0 + bw * (1 - he / 100) * k, y, (bw * he * k) / 100, bh);
      if (k > 0.9) { label(ctx, 'Hydrogen', x0 + 8, y + bh + 18, { align: 'left', colour: '#7fb4ff' }); label(ctx, `Helium ${he}%`, x0 + bw, y + bh + 18, { align: 'right', colour: ACCENT }); }
    });
    say('A quarter helium, as predicted', 'Cooked in the first few minutes');
  },
};

// ---- 5. a changing past
const deep = photoScene({ src: '/img/learn/hubble-ultra-deep-field.jpg', caption: HUDF, say: ['Looking far is looking back', 'The furthest galaxies here are small, ragged and young'], cover: true, zoom: [1.1, 1.5], focus: [0.5, 0.5] });

export const steps: Step[] = [rewind, horn, mix, deep, NONE];
/** Old name, kept until the lesson layout reads `steps`. */
