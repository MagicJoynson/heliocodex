// Four more controls: unseen matter in a galaxy, stars passing through a spiral arm, a wider mirror, and a star
// cluster growing old. The sums are in ./tryit.
import { type Parts, type Control, whileSeen } from './tryit-more';
import { tint } from '../sky/star';
import { galaxyKmS, seenSuns, unseenSuns, MILKY_WAY, finestArcsec, coinKm, lifeYears, oldestMass } from './tryit';

const find = <T extends Element>(host: Element, what: string) => host.querySelector<T>(what)!;
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
/** The same scatter every visit: a number from 0 to 1 for each whole number. */
const rnd = (k: number) => { const v = Math.sin(k * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
/** Sizes a canvas to its box and returns it cleared, one unit to a CSS pixel. */
function fit(canvas: HTMLCanvasElement) {
  const W = canvas.clientWidth, H = canvas.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
  if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
  const g = canvas.getContext('2d')!;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  return { g, W, H };
}
const dot = (g: CanvasRenderingContext2D, x: number, y: number, r: number) => { g.beginPath(); g.arc(x, y, r, 0, 2 * Math.PI); g.fill(); };
/** A "play" button that runs the slider from its start to its end, and says Stop while it does. */
function player(button: HTMLButtonElement, slider: HTMLInputElement, seconds: number, draw: () => void) {
  const label = button.textContent!;
  let id = 0;
  const halt = () => { cancelAnimationFrame(id); id = 0; button.textContent = label; };
  button.addEventListener('click', () => {
    if (id) return halt();
    const lo = Number(slider.min), hi = Number(slider.max);
    if (still()) { slider.value = String(hi); draw(); return; }
    const from = Number(slider.value) >= hi ? lo : Number(slider.value), began = performance.now();
    const step = (now: number) => {
      const v = from + ((now - began) / 1000 / seconds) * (hi - lo);
      slider.value = String(Math.min(hi, v)); draw();
      if (v < hi) id = requestAnimationFrame(step); else halt();
    };
    button.textContent = 'Stop'; id = requestAnimationFrame(step);
  });
  slider.addEventListener('input', halt);
  return halt;
}

export function halo({ host, slider, value, told }: Parts): Control {
  const canvas = find<HTMLCanvasElement>(host, '[data-galaxy]'), curve = find<SVGPathElement>(host, '[data-model]'), gaps = find<SVGPathElement>(host, '[data-gaps]');
  const miss = find<HTMLElement>(host, '[data-miss]'), share = find<HTMLElement>(host, '[data-share]');
  const stars = Array.from({ length: 4600 }, (_, i) => {
    // a disc that thins outwards, most of it crowded loosely along two arms whose outer ends trail behind the turning; the first 3,600 are faint
    const r = 0.4 + 24 * rnd(i) ** 1.7, arm = i % 4 ? (i % 2) * Math.PI - Math.log(r + 1) * 2.4 + (rnd(i + 2000) - 0.5) * 0.8 : rnd(i + 1000) * 2 * Math.PI;
    const faint = i < 3600;
    return { r, a: arm, size: faint ? 0.35 + 0.5 * rnd(i + 3000) : 0.6 + 1.2 * rnd(i + 3000) ** 4, light: faint ? 0.2 + 0.35 * rnd(i + 4000) : 0.45 + 0.55 * rnd(i + 4000), warm: r < 5 };
  });
  const marked = [{ r: 22, a: 0.6 }];
  let unseen = 0, turned = 0, last = 0;
  const paint = () => {
    const { g, W, H } = fit(canvas);
    if (!W) return;
    const cx = W / 2, cy = H / 2, k = Math.min(W / 2 / 27, H / 2 / 14), tip = 0.5;
    // the haze is only there so that the unseen matter can be seen
    g.save(); g.translate(cx, cy); g.scale(1, 0.62);
    const haze = g.createRadialGradient(0, 0, 0, 0, 0, 27 * k);
    const a = Math.min(0.34, 0.22 * unseen);
    haze.addColorStop(0, `rgba(196,200,208,${a})`); haze.addColorStop(0.55, `rgba(196,200,208,${a * 0.6})`); haze.addColorStop(1, 'rgba(196,200,208,0)');
    g.fillStyle = haze; dot(g, 0, 0, 27 * k); g.restore();
    const at = (r: number, angle: number) => [cx + r * k * Math.cos(angle), cy + r * k * tip * Math.sin(angle)] as const;
    // how far round each star has gone: its speed over its distance
    const angle = (r: number, a0: number) => a0 + (turned * galaxyKmS(r, unseen)) / r;
    for (const s of stars) {
      g.fillStyle = s.warm ? `rgba(255,222,170,${s.light})` : `rgba(206,218,244,${s.light})`;
      dot(g, ...at(s.r, s.a + turned * 9), s.size);
    }
    for (const m of marked) {
      const now = angle(m.r, m.a), back = galaxyKmS(m.r, unseen) / m.r / 10;
      g.strokeStyle = '#ffb347'; g.lineWidth = 2.5; g.beginPath();
      for (let i = 0; i <= 16; i++) { const [x, y] = at(m.r, now - (back * i) / 16); if (i) g.lineTo(x, y); else g.moveTo(x, y); }
      g.stroke(); g.fillStyle = '#ffb347'; dot(g, ...at(m.r, now), 4.5);
    }
  };
  whileSeen(canvas, 0, (t) => { turned += Math.min(0.05, t - last) * 0.035; last = t; paint(); });
  addEventListener('resize', paint);
  // the chart: 0 to 27 kiloparsecs across, 0 to 260 km a second up
  const X = (r: number) => 40 + (r / 27) * 312, Y = (v: number) => 134 - (v / 260) * 120;
  const draw = () => {
    unseen = Number(slider.value);
    curve.setAttribute('d', Array.from({ length: 101 }, (_, i) => { const r = 2 + i / 4; return `${i ? 'L' : 'M'}${X(r).toFixed(1)} ${Y(galaxyKmS(r, unseen)).toFixed(1)}`; }).join(''));
    gaps.setAttribute('d', MILKY_WAY.map(([r, v]) => `M${X(r).toFixed(1)} ${Y(v).toFixed(1)}V${Y(galaxyKmS(r, unseen)).toFixed(1)}`).join(''));
    const off = MILKY_WAY.reduce((n, [r, v]) => n + galaxyKmS(r, unseen) - v, 0) / MILKY_WAY.length;
    const part = unseenSuns(25, unseen) / (unseenSuns(25, unseen) + seenSuns(25));
    const near = Math.abs(off) <= 6;
    miss.textContent = near ? 'fits the measurements' : `is ${Math.round(Math.abs(off))} km/s too ${off < 0 ? 'slow' : 'fast'}`;
    share.textContent = `${Math.round(part * 100)}% is unseen`;
    value.textContent = unseen < 0.005 ? 'None' : `${Math.round(unseenSuns(25, unseen) / 1e9)} billion Suns`;
    told(unseen < 0.02 ? 'With stars and gas alone, the outer stars should dawdle. The dots show that they do not.'
      : near ? `It fits. Within 80,000 light years of the centre, about ${Math.round(part * 100)}% of the matter in this model gives no light. Nobody has yet caught any of it.`
      : off < 0 ? 'Closer. The outer part of the line is still under the dots.'
      : 'Too much: now the stars would have to move faster than they do.');
    paint();
  };
  return { draw };
}

export function arm({ host, slider, value, presets, press, told }: Parts): Control {
  const canvas = find<HTMLCanvasElement>(host, '[data-disc-arm]'), where = find<HTMLElement>(host, '[data-where]'), passes = find<HTMLElement>(host, '[data-passes]');
  const halt = player(find<HTMLButtonElement>(host, '[data-play]'), slider, 18, () => draw());
  // seen turning along with the pattern, so the arms hold still. Stars go round at 230 km a second; the pattern's
  // own rate, one turn matching the stars 15 kiloparsecs out, is our choice
  const PATTERN = 230 / 15, BUNCH = 0.43, MYR = 1 / 977.8;
  // the outer ends trail behind the turning, as they do in nearly every real spiral
  const shape = (r: number) => -Math.log(r) * 2.6;
  const seen = (r: number, a0: number, myr: number) => {
    const free = a0 + (230 / r - PATTERN) * myr * MYR;
    return free + BUNCH * Math.sin(2 * (free - shape(r)));
  };
  const stars = Array.from({ length: 2600 }, (_, i) => ({ r: 2.5 + 11.5 * rnd(i + 9) ** 0.9, a: rnd(i + 5000) * 2 * Math.PI, size: 0.7 + 1.1 * rnd(i + 7000) ** 3, light: 0.35 + 0.65 * rnd(i + 8000) }));
  const MINE = { r: 8, a: shape(8) };
  /** how close the marked star is to the middle of an arm: 1 in it, -1 midway between */
  const inArm = (myr: number) => -Math.cos(2 * (seen(MINE.r, MINE.a, myr) - shape(MINE.r)));
  let myr = 0;
  const paint = () => {
    const { g, W, H } = fit(canvas);
    if (!W) return;
    const cx = W / 2, cy = H / 2, k = Math.min(W, H) / 2 / 14.6;
    const at = (r: number, a: number) => [cx + r * k * Math.cos(a), cy + r * k * Math.sin(a)] as const;
    const core = g.createRadialGradient(cx, cy, 0, cx, cy, 3.4 * k);
    core.addColorStop(0, 'rgba(255,226,170,.95)'); core.addColorStop(1, 'rgba(255,190,110,0)');
    g.fillStyle = core; dot(g, cx, cy, 3.4 * k);
    for (const s of stars) { g.fillStyle = `rgba(206,216,240,${s.light})`; dot(g, ...at(s.r, seen(s.r, s.a, myr)), s.size); }
    // new blue stars and pink gas clouds, lit where the gas is squeezed: along the arms
    for (let i = 0; i < 120; i++) {
      const r = 3 + 10.5 * rnd(i + 100), a = shape(r) + Math.PI / 2 + (i % 2) * Math.PI + (rnd(i + 200) - 0.5) * 0.22;
      g.fillStyle = i % 5 ? 'rgba(150,190,255,.9)' : 'rgba(255,140,170,.85)'; dot(g, ...at(r, a), 0.8 + 1.4 * rnd(i + 300) ** 2);
    }
    g.strokeStyle = '#ffb347'; g.lineWidth = 2.5; g.beginPath();
    for (let i = 0; i <= 40; i++) { const t = Math.max(0, myr - 90 + (90 * i) / 40), [x, y] = at(MINE.r, seen(MINE.r, MINE.a, t)); if (i) g.lineTo(x, y); else g.moveTo(x, y); }
    g.stroke();
    const [x, y] = at(MINE.r, seen(MINE.r, MINE.a, myr));
    g.fillStyle = '#ffb347'; dot(g, x, y, 5.5); g.strokeStyle = '#05060a'; g.lineWidth = 1.5; g.stroke();
  };
  addEventListener('resize', paint);
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); paint(); } }).observe(canvas);
  const draw = () => {
    myr = Number(slider.value);
    let through = 0;
    for (let t = 2, was = inArm(0); t <= myr; t += 2) { const is = inArm(t); if (was >= 0.6 && is < 0.6) through++; was = is; }
    const now = inArm(myr);
    where.textContent = now >= 0.6 ? 'in an arm' : now <= -0.6 ? 'between arms' : 'on its way';
    passes.textContent = String(through);
    value.textContent = `${Math.round(myr)} million years`;
    told(now >= 0.6 ? 'In an arm, the marked star slows and the others bunch round it, like cars in a jam.'
      : through ? 'Out of the arm it pulls ahead again. The arm stays; the stars in it keep changing.'
      : 'Here the marked star goes round faster than the arms do, so it is catching one up.');
    press((b) => Math.abs(Number(b.dataset.v) - myr) < 0.5);
    paint();
  };
  for (const b of presets) b.addEventListener('click', () => { halt(); slider.value = b.dataset.v!; draw(); });
  return { draw, back: halt };
}

/** Bessel's J1, near enough for a picture. */
function j1(x: number) {
  const a = Math.abs(x);
  if (a < 8) {
    const y = x * x;
    return (x * (72362614232 + y * (-7895059235 + y * (242396853.1 + y * (-2972611.439 + y * (15704.4826 + y * -30.16036606)))))) / (144725228442 + y * (2300535178 + y * (18583304.74 + y * (99447.43394 + y * (376.9991397 + y)))));
  }
  const z = 8 / a, y = z * z, p = 1 + y * (0.00183105 + y * -0.000035163964), q = 0.04687499995 + y * -0.000200269087;
  return Math.sign(x) * Math.sqrt(0.636619772 / a) * (Math.cos(a - 2.35619449) * p - z * Math.sin(a - 2.35619449) * q);
}

export function mirror({ host, slider, value, presets, press, told }: Parts): Control {
  const canvas = find<HTMLCanvasElement>(host, '[data-eyepiece]'), seeing = find<HTMLElement>(host, '[data-seeing]'), coin = find<HTMLElement>(host, '[data-fine]');
  const APART = 0.1, FIELD = 0.6; // seconds of arc
  let queued = 0, exact: number | null = null;
  const metres = () => exact ?? Number((10 ** Number(slider.value)).toPrecision(2));
  const paint = () => {
    const W = canvas.clientWidth;
    if (!W) return;
    const H = 200, N = Math.round((H * W) / canvas.clientHeight), off = document.createElement('canvas'); off.width = N; off.height = H;
    const g = off.getContext('2d')!, img = g.createImageData(N, H), D = metres();
    const scale = (Math.PI * D) / 550e-9 / 206265; // the ring pattern's measure for one second of arc
    const one = (x: number, y: number) => { const u = Math.hypot(x, y) * scale; if (u < 1e-4) return 1; const a = (2 * j1(u)) / u; return a * a; };
    const v = new Float32Array(N * H);
    let top = 0;
    for (let j = 0; j < H; j++) for (let i = 0; i < N; i++) {
      const x = ((i + 0.5 - N / 2) / H) * FIELD, y = ((j + 0.5) / H - 0.5) * FIELD;
      const s = one(x + APART / 2, y) + one(x - APART / 2, y);
      v[j * N + i] = s; if (s > top) top = s;
    }
    for (let k = 0; k < v.length; k++) {
      const l = (v[k] / top) ** 0.55;
      img.data[k * 4] = 6 + 232 * l; img.data[k * 4 + 1] = 7 + 236 * l; img.data[k * 4 + 2] = 12 + 243 * l; img.data[k * 4 + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    const { g: to, W: w, H: h } = fit(canvas);
    to.imageSmoothingQuality = 'high';
    to.drawImage(off, 0, 0, w, h);
    // past a few metres the true points would be too small to see
    if (finestArcsec(D) < 0.02) for (const side of [-1, 1]) {
      const x = w / 2 + ((side * APART) / 2 / FIELD) * h;
      const glow = to.createRadialGradient(x, h / 2, 0, x, h / 2, 9);
      glow.addColorStop(0, '#eef3ff'); glow.addColorStop(0.3, 'rgba(238,243,255,.9)'); glow.addColorStop(1, 'rgba(238,243,255,0)');
      to.fillStyle = glow; dot(to, x, h / 2, 9);
    }
  };
  addEventListener('resize', paint);
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); paint(); } }).observe(canvas);
  const draw = () => {
    const D = metres(), fine = finestArcsec(D);
    cancelAnimationFrame(queued); queued = requestAnimationFrame(paint);
    const two = fine <= APART, hint = fine <= APART * 1.3;
    seeing.textContent = two ? 'two stars' : hint ? 'a stretched blob' : 'one smudge';
    const km = coinKm(fine);
    coin.textContent = `a £1 coin ${km < 1 ? `${Math.round(km * 1000)} m` : `${Number(km.toPrecision(2)).toLocaleString('en-GB')} km`} away`;
    value.textContent = D < 1 ? `${Math.round(D * 100)} cm` : `${D.toLocaleString('en-GB')} m`;
    const eye = Number(((D / 0.007) ** 2).toPrecision(2)).toLocaleString('en-GB');
    told(`This mirror catches ${eye} times the light of your eye in the dark. ${two ? 'It is wide enough to part the pair.' : 'It is too narrow to part the pair, however much you magnify.'}`);
    press((b) => Math.abs(Number(b.dataset.v) - D) < 0.005);
  };
  slider.addEventListener('input', () => { exact = null; });
  for (const b of presets) b.addEventListener('click', () => { exact = Number(b.dataset.v); slider.value = Math.log10(exact).toFixed(3); draw(); });
  return { draw, back: () => { exact = null; } };
}

export function cluster({ host, slider, value, presets, press, told }: Parts): Control {
  const canvas = find<HTMLCanvasElement>(host, '[data-cluster]'), top = find<HTMLElement>(host, '[data-top]'), gone = find<HTMLElement>(host, '[data-gone]');
  const halt = player(find<HTMLButtonElement>(host, '[data-play]'), slider, 14, () => { exact = null; draw(); });
  // many light stars and few heavy ones, with the heavy end made commoner than life so that it can be seen
  const stars = Array.from({ length: 420 }, (_, i) => {
    const u = (i + 0.5) / 420, m = Math.min(25, 0.25 * (1 - u * 0.9975) ** -0.78);
    const r = Math.abs(Math.sqrt(-2 * Math.log(1 - rnd(i + 11) * 0.985))) * 0.34, a = rnd(i + 12) * 2 * Math.PI;
    return { m, x: r * Math.cos(a), y: r * Math.sin(a) * 0.8 };
  });
  let exact: number | null = null, years = 2e6;
  const colourOf = (m: number) => { const k = Math.max(2800, Math.min(36000, 5772 * m ** 0.55)); return tint(k < 3500 ? 1.6 : k < 5000 ? 1.0 : k < 5900 ? 0.65 : k < 7500 ? 0.35 : k < 10000 ? 0.05 : -0.2); };
  const paint = () => {
    const { g, W, H } = fit(canvas);
    if (!W) return;
    const k = Math.min(W, H * 1.25) * 0.42;
    for (const s of stars) {
      const x = W / 2 + s.x * k, y = H / 2 + s.y * k, life = lifeYears(s.m);
      if (years < life) {
        const [r, gr, b] = colourOf(s.m), size = 0.9 + 1.5 * Math.log2(1 + s.m);
        const glow = g.createRadialGradient(x, y, 0, x, y, size * 2.6);
        glow.addColorStop(0, `rgba(${r},${gr},${b},.75)`); glow.addColorStop(1, `rgba(${r},${gr},${b},0)`);
        g.fillStyle = glow; dot(g, x, y, size * 2.6);
        g.fillStyle = `rgb(${r},${gr},${b})`; dot(g, x, y, size);
      } else if (years < life * 1.12) {
        // swollen and red at the end of its life
        const size = 2 + 2 * Math.log2(1 + s.m), glow = g.createRadialGradient(x, y, 0, x, y, size * 2.6);
        glow.addColorStop(0, 'rgba(255,130,70,.75)'); glow.addColorStop(1, 'rgba(255,130,70,0)');
        g.fillStyle = glow; dot(g, x, y, size * 2.6);
        g.fillStyle = 'rgb(255,150,90)'; dot(g, x, y, size);
      } else if (s.m < 8) { g.fillStyle = 'rgba(200,215,255,.35)'; dot(g, x, y, 0.8); } // a white dwarf, faint
    }
  };
  addEventListener('resize', paint);
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); paint(); } }).observe(canvas);
  const sig = (n: number) => Number(n.toPrecision(2)).toLocaleString('en-GB');
  const draw = () => {
    years = exact ?? 10 ** Number(slider.value);
    const m = oldestMass(years);
    top.textContent = m > 24.5 ? 'still all there' : `about ${sig(m)} Suns`;
    gone.textContent = m > 15 ? 'blue' : m > 2.5 ? 'blue-white' : m > 1.4 ? 'white' : m > 1.05 ? 'yellow-white' : m > 0.8 ? 'yellow' : 'orange';
    const digits = exact ? 3 : 2, round = (n: number) => Number(n.toPrecision(digits));
    value.textContent = years >= 1e9 ? `${round(years / 1e9)} billion years` : `${round(years / 1e6)} million years`;
    told(years < 1e7 ? 'A newborn cluster, lit by its heavy blue stars.'
      : m > 2.5 ? 'The heaviest have swollen red and died. The bluest star left says how old the cluster is.'
      : m > 1.1 ? 'The blue stars have gone. White stars are now the heaviest still in their prime.'
      : 'Only small, slow stars are left, with red giants among them. Astronomers read a cluster’s age from where this has got to.');
    press((b) => Math.abs(Number(b.dataset.v) - years) < years * 0.001);
    paint();
  };
  slider.addEventListener('input', () => { exact = null; });
  for (const b of presets) b.addEventListener('click', () => { halt(); exact = Number(b.dataset.v); slider.value = Math.log10(exact).toFixed(3); draw(); });
  return { draw, back: () => { halt(); exact = null; } };
}
