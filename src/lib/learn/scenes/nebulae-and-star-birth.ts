/**
 * Pictures for the lesson "Nebulae and star birth", one to each part of its first look: real photographs where
 * one shows the thing, and drawings of the idea elsewhere, with the dust and motion placed at random. The only
 * figures they state are the lesson's: a nebula is a cloud of gas and dust, the Orion Nebula lies just
 * below the three stars of Orion's belt for people in the northern half of the world, and a dying star
 * puffs its outer layers away, leaving a small hot core.
 */
import { type Scene, SOFT, ACCENT, clamp, ease, label, stars, rng, phone } from '../stage';
import { type Step, NONE } from '../steps';
import { TAU, dot, line, ring, photo, photoScene } from '../kit';

const blob = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, rgb: string, a: number) => { if (r <= 0 || a <= 0) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };

const backdrop = stars(110, 1013);
const room = (w: number) => (w > 760 ? w * 0.34 : 0);

// ---- 1. a cloud of gas and dust
const PUFFS = (() => { const r = rng(7); return Array.from({ length: 38 }, () => ({ a: r() * TAU, d: Math.pow(r(), 0.6), s: 0.18 + r() * 0.3, hue: r() })); })();
// the opening is a photograph; the drawing that stood there is still the first picture of the story
export const lens = photoScene({ src: '/img/learn/eagle-nebula-eso.jpg', caption: 'A real photograph: the Eagle Nebula, a cloud of gas and dust with young stars in it, by the Wide-Field Imager on the MPG/ESO 2.2-metre telescope at La Silla, cut down in size. Credit: ESO, CC BY 4.0.', say: ['', ''], hero: true });

const drawing: Scene = {
  caption: 'A nebula, which is Latin for cloud: a huge cloud of gas and dust between the stars. A drawing of the idea, not a real nebula, with the puffs of gas placed at random.',
  stillAt: 4,
  draw({ ctx, w, h, t, say }) {
    backdrop(ctx, w, h, 0.3);
    const rx = room(w), cx = rx + (w - rx) / 2, cy = h * (rx ? 0.46 : 0.3), R = Math.min((w - rx) * 0.36, h * (rx ? 0.32 : 0.2));
    for (const p of PUFFS) {
      const a = p.a + t * 0.02, x = cx + Math.cos(a) * p.d * R, y = cy + Math.sin(a) * p.d * R * 0.75, s = p.s * R;
      const g = ctx.createRadialGradient(x, y, 0, x, y, s); const c = p.hue < 0.5 ? '230,110,120' : '120,150,230'; g.addColorStop(0, `rgba(${c},.28)`); g.addColorStop(1, `rgba(${c},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fill();
    }
    label(ctx, 'A cloud of gas and dust', cx, cy + R * 0.75 + 36, { align: 'center', colour: ACCENT, size: 10 });
    say('The space between the stars is not quite empty', 'Here and there it holds huge clouds');
  },
};

// ---- the cloud itself, in a real photograph
const cloud = photoScene({
  src: '/img/learn/eagle-nebula-eso.jpg', tag: 'Photograph', cover: true, zoom: [1.05, 1.22], focus: [0.5, 0.47],
  caption: 'A real photograph: the Eagle Nebula, a cloud of gas and dust with young stars in it, by the Wide-Field Imager on the MPG/ESO 2.2-metre telescope at La Silla, cut down in size. Credit: ESO, CC BY 4.0.',
  say: ['The space between the stars is not quite empty', 'Here and there it holds huge clouds, like the Eagle Nebula'],
});

// ---- 2. a clump falls in on itself
// the gas lies in clumps and threads, not evenly: each grain starts on one of a few wandering arms
const CLUMP = (() => { const r = rng(19); return Array.from({ length: 1400 }, () => { const arm = Math.floor(r() * 5), d = 0.12 + Math.pow(r(), 0.7) * 0.88; return { a: (arm / 5) * TAU + d * 2.4 + (r() - 0.5) * (0.5 + d), d, b: r() }; }); })();
const collapse: Scene = {
  caption: 'A clump of gas falling in on itself, a drawing of the idea and enormously speeded up. As the clump grows its gravity gets stronger and it pulls in more. The middle is squeezed and heats up, and that hot ball is the start of a new star.',
  stillAt: 6.4,
  draw({ ctx, w, h, t, say }) {
    backdrop(ctx, w, h, 0.35);
    const tight = phone(w, h), cx = w / 2, cy = h * (tight ? 0.56 : 0.47), R = Math.min(w * 0.47, h * (tight ? 0.42 : 0.44)), u = ((t % 14) / 14), fall = ease(clamp(u / 0.8, 0, 1)), heat = ease(clamp((u - 0.45) / 0.35, 0, 1));
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    blob(ctx, cx, cy, R * (1.05 - fall * 0.45), '150,70,90', 0.2);
    blob(ctx, cx - R * 0.22, cy + R * 0.1, R * 0.7 * (1 - fall * 0.4), '70,90,160', 0.16);
    for (const p of CLUMP) {
      const d = p.d * (1 - fall * 0.62), a = p.a + fall * 2.2 * (1 - p.d), x = cx + Math.cos(a) * d * R, y = cy + Math.sin(a) * d * R * 0.82;
      dot(ctx, x, y, 0.5 + p.b * p.b * R * 0.009, `rgba(${200 + heat * 55},${175 - heat * 20},${165 - heat * 80},${0.25 + p.b * 0.5})`);
    }
    blob(ctx, cx, cy, R * (0.3 + heat * 0.25), '255,200,130', 0.25 + heat * 0.55);
    blob(ctx, cx, cy, R * 0.09, '255,244,215', heat);
    if (heat > 0) for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.6; line(ctx, [cx, cy, cx + Math.cos(a) * R * 0.34 * heat, cy + Math.sin(a) * R * 0.34 * heat], `rgba(255,236,200,${0.4 * heat})`, 1); }
    ctx.restore();
    label(ctx, heat > 0.5 ? 'The middle is squeezed and heats up' : 'Gravity pulls the gas together', cx, tight ? 12 : h - 14, { align: 'center', colour: ACCENT, size: 13, nudge: !tight });
    say('Gravity pulls the thin gas into clumps', 'In the end a clump falls in on itself and a star begins');
  },
};

// ---- 3. Orion's belt and the nebula below it
// right ascension, declination (degrees) and brightness of the stars of Orion, from the HYG catalogue, version 4.4
const ORION: [number, number, number][] = [[78.63,-8.2,0.2],[88.79,7.41,0.5],[81.28,6.35,1.6],[84.05,-1.2,1.7],[85.19,-1.94,1.7],[86.94,-9.67,2.1],[83.0,-0.3,2.2],[83.86,-5.91,2.8],[76.96,-5.09,2.8],[72.46,6.96,3.2],[81.12,-2.4,3.4],[83.78,9.93,3.4],[79.4,-6.84,3.6],[72.8,5.61,3.7],[73.56,2.44,3.7],[84.69,-2.6,3.8],[93.71,-6.27,4.0],[84.23,9.29,4.1],[90.6,9.65,4.1],[80.99,-7.81,4.1],[82.7,5.95,4.2],[77.29,-8.75,4.2],[72.65,8.9,4.3],[78.31,-12.94,4.4],[73.22,-5.45,4.4],[95.94,4.59,4.4],[83.71,9.49,4.4],[78.07,-11.87,4.5],[78.32,2.86,4.5],[74.64,1.71,4.5],[84.8,4.12,4.5],[90.01,-3.07,4.5],[83.85,-4.84,4.6],[81.71,3.1,4.6],[82.98,-7.3,4.6],[73.72,10.15,4.6],[82.43,-1.09,4.7],[80.44,-0.38,4.7],[88.11,1.86,4.8],[84.72,-7.21,4.8],[74.98,-12.54,4.8],[83.76,-6.0,4.8],[75.36,-7.17,4.8],[87.39,12.65,4.9],[81.19,1.85,4.9],[85.62,1.47,4.9],[95.0,-2.94,4.9],[90.46,-10.6,4.9],[85.21,-1.13,5.0],[83.85,-5.42,5.0],[80.71,3.54,5.0],[94.11,12.27,5.0],[89.77,-9.56,5.0],[92.97,-6.55,5.1],[81.12,-0.89,5.1],[77.18,-4.46,5.1],[76.69,-4.66,5.1],[73.7,11.43,5.2],[91.06,-6.71,5.2],[89.71,0.55,5.2],[83.91,-4.86,5.2],[87.0,6.45,5.3],[94.93,-7.82,5.3],[80.0,-12.32,5.3],[83.57,3.77,5.3],[76.97,8.5,5.3],[73.7,7.78,5.3],[73.34,2.51,5.3],[83.17,-1.59,5.3],[79.8,2.6,5.3],[87.84,-7.52,5.4],[94.71,-9.39,5.4],[83.38,-1.16,5.4],[91.66,-4.19,5.4],[74.96,-10.26,5.4],[94.28,9.94,5.4],[77.33,9.83,5.4],[93.94,12.55,5.4],[82.81,3.29,5.5],[95.35,-11.77,5.5],[74.1,-5.17,5.5],[78.68,5.16,5.5],[79.02,11.34,5.5],[83.81,10.24,5.6],[77.85,-11.85,5.6],[81.26,-10.33,5.6]];
const orion: Scene = {
  caption: 'Where to look for the Orion Nebula. The stars are those of Orion down to about the faintest the eye can see on a dark night, placed from the HYG star catalogue (version 4.4, CC BY-SA 4.0), north at the top. The lines that join them are only a guide to the shape. The glow is drawn too: to the eye the nebula is much fainter and smaller than this.',
  stillAt: 4,
  draw({ ctx, w, h, t, say }) {
    backdrop(ctx, w, h, 0.3);
    const tight = phone(w, h), scale = Math.min(w / 17, (h * (tight ? 0.9 : 0.86)) / 19.5), cx = w / 2, cy = h * (tight ? 0.53 : 0.49);
    const at = (ra: number, dec: number): [number, number] => [cx - (ra - 83.4) * scale, cy - (dec + 1) * scale];
    const [nx, ny] = at(83.82, -5.39);
    // the shape people pick out: shoulders, belt and feet
    const FIGURE: [number, number][][] = [[[88.79, 7.41], [81.28, 6.35], [83.0, -0.3], [78.63, -8.2]], [[88.79, 7.41], [85.19, -1.94], [86.94, -9.67]], [[85.19, -1.94], [84.05, -1.2], [83.0, -0.3]]];
    for (const run of FIGURE) for (let i = 1; i < run.length; i++) line(ctx, [...at(...run[i - 1]), ...at(...run[i])], 'rgba(236,231,220,.16)', 1);
    blob(ctx, nx, ny, scale * 2.1, '230,120,140', 0.42); blob(ctx, nx + scale * 0.2, ny - scale * 0.15, scale * 0.8, '190,160,230', 0.45);
    for (const [ra, dec, mag] of ORION) {
      const [x, y] = at(ra, dec), r = Math.max(1, (6.2 - mag) * scale * 0.034), twinkle = 0.88 + 0.12 * Math.sin(t * 2 + ra);
      const warm = ra > 88.7 && dec > 7; // Betelgeuse is the orange one
      if (mag < 2.6) blob(ctx, x, y, r * 4, warm ? '255,170,110' : '190,210,255', 0.3 * twinkle);
      dot(ctx, x, y, r * twinkle, warm ? '#ffb784' : '#e6eeff');
    }
    const [bx, by] = at(83.0, -0.3), [ax] = at(85.19, -1.94);
    label(ctx, 'Orion’s belt', Math.max(ax, bx) + 18, by - 6, { align: 'left', colour: SOFT, size: 13 });
    if (tight) label(ctx, 'The Orion Nebula', nx, ny + scale * 2.6, { align: 'center', colour: ACCENT, size: 13 });
    else {
      line(ctx, [nx + scale * 1.1, ny + scale * 0.5, nx + scale * 2.4, ny + scale * 1.1], 'rgba(236,231,220,.45)');
      label(ctx, 'The Orion Nebula', nx + scale * 2.4 + 6, ny + scale * 1.1, { align: 'left', colour: ACCENT, size: 13 });
    }
    say('Look below the three stars of the belt', 'A faint fuzzy patch: thousands of young stars inside');
  },
};

// ---- 4. a dying star puffs its layers away, in a real photograph
const shell = photoScene({
  src: '/img/learn/dumbbell-nebula-hubble.jpg', tag: 'Photograph', cover: true, zoom: [1.02, 1.2], focus: [0.5, 0.5],
  caption: 'A real photograph: a close-up of part of the Dumbbell Nebula, gas thrown off by a dying star, from the Hubble Space Telescope, cut down in size. Credit: NASA/ESA and the Hubble Heritage Team (STScI/AURA).',
  say: ['Some nebulae mark the end of a star', 'Close up: part of the gas one star threw off, the Dumbbell Nebula'],
});

// ---- 5. the cycle, each part of it shown by a photograph
const ROUND = [
  { name: 'A cloud of gas and dust', src: '/img/learn/eagle-nebula-eso.jpg', zoom: 1.2 },
  { name: 'New stars', src: '/img/learn/pleiades-eso.jpg', zoom: 1.5 },
  { name: 'A dying star', src: '/img/learn/dumbbell-nebula-hubble.jpg', zoom: 1.1 },
  { name: 'Gas thrown back', src: '/img/learn/crab-nebula-hubble.jpg', zoom: 1.15 },
].map((p) => ({ ...p, pic: photo(p.src) }));
const cycle: Scene = {
  caption: 'The round the lesson ends on: gas gathers into clouds, clouds make stars, dying stars throw their gas back, and that gas drifts into new clouds. The dashed ring and the moving dot are drawn; the four pictures are real photographs of four different places, each cut to a circle. The Eagle Nebula (ESO) and the Pleiades (ESO/S. Brunier), CC BY 4.0; part of the Dumbbell Nebula (NASA/ESA and the Hubble Heritage Team, STScI/AURA) and the Crab Nebula, left by an exploded star (NASA, ESA, J. Hester and A. Loll, CC BY 4.0).',
  kind: 'composite',
  stillAt: 6,
  ready: Promise.all(ROUND.map((p) => p.pic.ready)),
  draw({ ctx, w, h, t, say }) {
    backdrop(ctx, w, h, 0.3);
    const tight = phone(w, h), cx = w / 2, cy = h * (tight ? 0.5 : 0.49), R = Math.min(w * (tight ? 0.35 : 0.31), h * 0.3), r = Math.min(R * (tight ? 0.38 : 0.52), h * 0.15);
    ring(ctx, cx, cy, R, 'rgba(236,231,220,.3)', 1.5, [5, 7]);
    const a = -Math.PI / 2 + ((t / 8) % 1) * TAU; dot(ctx, cx + Math.cos(a) * R, cy + Math.sin(a) * R, 4, '#f4efe4');
    ROUND.forEach((p, i) => {
      const at = -Math.PI / 2 + (i / 4) * TAU, x = cx + Math.cos(at) * R, y = cy + Math.sin(at) * R, img = p.pic.img;
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip(); ctx.fillStyle = '#111114'; ctx.fillRect(x - r, y - r, r * 2, r * 2);
      if (img?.naturalWidth) { const side = Math.min(img.naturalWidth, img.naturalHeight) / p.zoom; ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, x - r, y - r, r * 2, r * 2); }
      ctx.restore(); ring(ctx, x, y, r, 'rgba(236,231,220,.25)');
      // names under the top, left and right pictures, and over nothing: the bottom one reads above its picture's lower edge
      label(ctx, p.name, x, i === 2 ? y + r + 14 : i === 0 ? y - r - 12 : y + r + 14, { align: 'center', colour: SOFT, size: 13 });
    });
    // on a phone the middle is narrow, so the words take two lines and stay off the pictures at either side
    (tight ? ['And round', 'again'] : ['And round again']).forEach((words, i) => label(ctx, words, cx, cy + (tight ? i * 17 - 8 : 0), { align: 'center', colour: ACCENT, size: 13, nudge: false }));
    say('The gas is used again', 'New stars are made from what old stars gave back');
  },
};

// one picture to each step of the first look: its paragraphs and photographs, in order
export const steps: Step[] = [cloud, collapse, orion, shell, cycle, cloud, orion, NONE, NONE];
/** Old name, kept until the lesson layout reads `steps`. */
