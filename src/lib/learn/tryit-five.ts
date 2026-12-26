// The last five controls: the turning sky, balance points, moons in step, things that hit the Earth, and the whole
// spectrum. The sums are in ./tryit.
import { SKY_STARS_FILE } from '../star-files';
import { type Parts, type Control, whileSeen } from './tryit-more';
import { hear } from './tryit-four';
import { tint } from '../sky/star';
import { starStands, starKind, fly, linePoint, AU_KM, MU, MOON_DAYS, MOON_STARTS, impactMt, impactEveryYears, craterKm } from './tryit';

const find = <T extends Element>(host: Element, what: string) => host.querySelector<T>(what)!;
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const RAD = Math.PI / 180, TILT = 23.44 * RAD;
const rnd = (k: number) => { const v = Math.sin(k * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
function fit(canvas: HTMLCanvasElement) {
  const W = canvas.clientWidth, H = canvas.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
  if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
  const g = canvas.getContext('2d')!;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  return { g, W, H };
}
const dot = (g: CanvasRenderingContext2D, x: number, y: number, r: number) => { g.beginPath(); g.arc(x, y, r, 0, 2 * Math.PI); g.fill(); };
const whenSeen = (el: Element, then: () => void) => new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); then(); } }).observe(el);
/** The drawings' own lettering, the same as in the site's other controls. */
const lettering = (el: Element) => `13px ${getComputedStyle(el).getPropertyValue('--mono') || 'monospace'}`;
const words = (n: number) => Number(n.toPrecision(2)).toLocaleString('en-GB');
const big = (n: number) => (n >= 1e12 ? `${words(n / 1e12)} trillion` : n >= 1e9 ? `${words(n / 1e9)} billion` : n >= 1e6 ? `${words(n / 1e6)} million` : words(n));

/** A button that moves the slider along steadily until the end, and says Stop while it does. */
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

const KNOWN = [['Polaris', 37.95, 89.26], ['Sirius', 101.29, -16.72], ['Vega', 279.23, 38.78], ['Betelgeuse', 88.79, 7.41], ['The Plough', 165.93, 61.75], ['Southern Cross', 186.65, -63.1], ['Canopus', 95.99, -52.7], ['Arcturus', 213.92, 19.18], ['Antares', 247.35, -26.43]] as const;

export function sky({ host, slider, value, presets, press, told }: Parts): Control {
  const canvas = find<HTMLCanvasElement>(host, '[data-dome]'), always = find<HTMLElement>(host, '[data-always]'), never = find<HTMLElement>(host, '[data-never]');
  let stars: { ra: number; dec: number; mag: number; rgb: string }[] = [];
  let lat = 51.5, hours = 0, last = 0;
  const paint = () => {
    const { g, W, H } = fit(canvas);
    if (!W) return;
    const cx = W / 2, cy = H / 2, R = Math.min(W, H) / 2 - 18;
    g.fillStyle = '#0a0d18'; dot(g, cx, cy, R);
    g.strokeStyle = '#3a4156'; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, R, 0, 2 * Math.PI); g.stroke();
    // looking up: north at the top, east on the left
    const at = (s: { alt: number; az: number }) => { const r = (R * (90 - s.alt)) / 90; return [cx - r * Math.sin(s.az * RAD), cy - r * Math.cos(s.az * RAD)] as const; };
    for (const s of stars) {
      const kind = starKind(s.dec, lat);
      if (kind === 'never') continue;
      const h = (hours * 15.041) - s.ra, now = starStands(s.dec, h, lat);
      // where it has been in the last two hours
      g.strokeStyle = kind === 'always' ? 'rgba(255,179,71,.55)' : 'rgba(160,176,214,.28)'; g.lineWidth = 1;
      g.beginPath();
      let drawing = false;
      for (let i = 0; i <= 8; i++) {
        const p = starStands(s.dec, h - (30 * (8 - i)) / 8, lat);
        if (p.alt < 0) { drawing = false; continue; }
        const [x, y] = at(p);
        if (drawing) g.lineTo(x, y); else g.moveTo(x, y);
        drawing = true;
      }
      g.stroke();
      if (now.alt > 0) { g.fillStyle = s.rgb; dot(g, ...at(now), Math.max(0.6, 2.9 - 0.55 * s.mag)); }
    }
    // the point the sky turns about
    const pole = { alt: Math.abs(lat), az: lat >= 0 ? 0 : 180 };
    const [px, py] = at(pole);
    g.strokeStyle = '#ffb347'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(px - 7, py); g.lineTo(px + 7, py); g.moveTo(px, py - 7); g.lineTo(px, py + 7); g.stroke();
    g.font = lettering(canvas); g.textBaseline = 'middle'; g.textAlign = 'left';
    // a few that many people know, named while they are up
    const taken: [number, number][] = [];
    for (const [name, ra, dec] of KNOWN) {
      const p = starStands(dec, hours * 15.041 - ra, lat);
      if (p.alt < 4) continue;
      const [x, y] = at(p), w = g.measureText(name).width, tx = x + w + 8 > W ? x - w - 7 : x + 7;
      if (taken.some(([a, b]) => Math.abs(a - tx) < 115 && Math.abs(b - y) < 15)) continue;
      taken.push([tx, y]);
      g.fillStyle = '#fff'; dot(g, x, y, 2.6);
      g.strokeStyle = '#05070f'; g.lineWidth = 3; g.strokeText(name, tx, y); g.fillStyle = '#ece7dc'; g.fillText(name, tx, y);
    }
    g.fillStyle = '#c9c3b6'; g.textAlign = 'center';
    if (Math.abs(lat) > 88) {
      // at a pole every way along the ground leads the same way
      const way = lat > 0 ? 'South' : 'North';
      g.fillText(`Every way is ${way.toLowerCase()}`, cx, cy + R + 10);
    } else for (const [t, az] of [['N', 0], ['E', 90], ['S', 180], ['W', 270]] as const) g.fillText(t, cx - (R + 10) * Math.sin(az * RAD), cy - (R + 10) * Math.cos(az * RAD));
  };
  whenSeen(canvas, () => {
    void fetch(SKY_STARS_FILE).then((r) => r.arrayBuffer()).then((buf) => {
      const f = new Float32Array(buf);
      stars = [];
      for (let i = 0; i < f.length / 5; i++) {
        const [x, y, z, abs, bv] = f.subarray(i * 5, i * 5 + 5), r = Math.hypot(x, y, z);
        const mag = abs + 5 * Math.log10(r / 10);
        if (mag > 4.1) continue;
        // the file's frame is the ecliptic's: tip it to the equator
        const ex = x, ey = -z, ez = y;
        const qy = ey * Math.cos(TILT) - ez * Math.sin(TILT), qz = ey * Math.sin(TILT) + ez * Math.cos(TILT);
        stars.push({ ra: Math.atan2(qy, ex) / RAD, dec: Math.asin(qz / r) / RAD, mag, rgb: `rgb(${tint(bv).join(',')})` });
      }
      draw();
    });
  });
  addEventListener('resize', paint);
  // an hour of the night goes by in two seconds
  whileSeen(canvas, 0, (t) => { hours = (hours + Math.min(0.05, t - last) * 0.5) % 24; last = t; paint(); });
  const draw = () => {
    lat = Number(slider.value);
    const share = (k: string) => (stars.length ? `${Math.round((100 * stars.filter((s) => starKind(s.dec, lat) === k).length) / stars.length)}%` : '');
    always.textContent = share('always'); never.textContent = share('never');
    value.textContent = lat === 0 ? '0°, on the equator' : `${Math.abs(lat)}° ${lat > 0 ? 'north' : 'south'}`;
    told(Math.abs(lat) > 88 ? 'At a pole nothing rises or sets. Every star you can see circles level with the horizon.'
      : Math.abs(lat) < 2 ? 'On the equator the pole lies on the horizon. Every star rises and sets, and in time you see them all.'
      : 'Stars near the pole (amber) circle without setting. The rest rise in the east and set in the west.');
    press((b) => Math.abs(Number(b.dataset.v) - lat) < 0.3);
    paint();
  };
  for (const b of presets) b.addEventListener('click', () => { slider.value = b.dataset.v!; draw(); });
  return { draw };
}

export function balance({ host, slider, value, presets, press, told }: Parts): Control {
  const canvas = find<HTMLCanvasElement>(host, '[data-orbit-box]'), off = find<HTMLElement>(host, '[data-off]'), fired = find<HTMLElement>(host, '[data-fired]');
  const keep = find<HTMLButtonElement>(host, '[data-nudge]'), wider = find<HTMLButtonElement>(host, '[data-far-start]');
  const halt = player(find<HTMLButtonElement>(host, '[data-play]'), slider, 12, () => draw());
  const DAY = (2 * Math.PI) / 365.25, DAYS = 400, EVERY = 21;
  const L4: [number, number] = [0.5 - MU, Math.sqrt(3) / 2];
  const spots: Record<string, [number, number]> = { '1': [linePoint(1), 0], '2': [linePoint(2), 0], '4': L4 };
  const paths = new Map<string, { x: number; y: number }[]>();
  let spot = '2', nudging = false, start = 1000;
  /** Where the probe is each day, in km from the spot. */
  const path = () => {
    const key = `${spot}${nudging}${start}`;
    let got = paths.get(key);
    if (!got) {
      const [x0, y0] = spots[spot], begin = () => [x0 + start / AU_KM, y0, 0, 0];
      let s = begin();
      got = [{ x: start, y: 0 }];
      if (spot === '4') {
        // kept every five days, 73 to a year
        for (let i = 1; i <= DAYS * 73; i++) { s = fly(s, DAY * 5, 1); got.push({ x: (s[0] - x0) * AU_KM, y: (s[1] - y0) * AU_KM }); }
      } else for (let d = 1; d <= DAYS; d++) {
        s = fly(s, DAY, 8);
        got.push({ x: (s[0] - x0) * AU_KM, y: (s[1] - y0) * AU_KM });
        if (nudging && d % EVERY === 0) s = begin();
      }
      paths.set(key, got);
    }
    return got;
  };
  /** What the picture spans: km either side of the middle, and where the middle is, in km from the spot. */
  const frame = (W: number, H: number) => {
    // at L4 the picture opens out to hold the whole of the long swing
    const wide = spot === '4' ? path().reduce((m, p) => Math.max(m, Math.abs(p.x) * 1.15, (Math.abs(p.y) * 1.15 * W) / H), 600_000) : 1_150_000;
    const shift = spot === '1' ? 750_000 : spot === '2' ? -750_000 : 0;
    const k = W / 2 / wide;
    return { k, x: (dx: number) => W / 2 + (dx - shift) * k, y: (dy: number) => H / 2 - dy * k };
  };
  const gone = (p: { x: number; y: number }) => {
    const W = canvas.clientWidth, H = canvas.clientHeight, at = frame(W, H);
    return W > 0 && (at.x(p.x) < 0 || at.x(p.x) > W || at.y(p.y) < 0 || at.y(p.y) > H);
  };
  const paint = () => {
    const { g, W, H } = fit(canvas);
    if (!W) return;
    const { k, x: X, y: Y } = frame(W, H), day = Math.round(Number(slider.value)), now = day * (spot === '4' ? 73 : 1), [x0, y0] = spots[spot];
    for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(220,224,236,${0.12 + 0.3 * rnd(i)})`; dot(g, rnd(i + 1) * W, rnd(i + 2) * H, 0.7); }
    // where the pull and the turning together would push something at rest
    g.strokeStyle = 'rgba(236,231,220,.3)'; g.fillStyle = 'rgba(236,231,220,.3)'; g.lineWidth = 1;
    for (let px = 20; px < W; px += 34) for (let py = 18; py < H; py += 34) {
      const dx = (px - X(0)) / k, dy = (Y(0) - py) / k;
      if (Math.hypot(px - X(0), py - Y(0)) < 16) continue;
      const [, , ax, ay] = fly([x0 + dx / AU_KM, y0 + dy / AU_KM, 0, 0], 1e-5, 1).map((v) => v / 1e-5);
      const a = Math.hypot(ax, ay), far = Math.hypot(dx, dy) / AU_KM;
      if (!a) continue;
      // longer where the push is strong for the distance
      const len = 4 + 9 * Math.min(1, a / (far * 8)), ux = ax / a, uy = -ay / a, ex = px + (ux * len) / 2, ey = py + (uy * len) / 2;
      g.beginPath(); g.moveTo(px - (ux * len) / 2, py - (uy * len) / 2); g.lineTo(ex, ey); g.stroke(); dot(g, ex, ey, 1.6);
    }
    g.font = lettering(canvas); g.textBaseline = 'middle';
    if (spot !== '4') {
      const ex = X(spot === '2' ? -(x0 - 1 + MU) * AU_KM : (1 - MU - x0) * AU_KM), ey = Y(0);
      const ball = g.createRadialGradient(ex - 3, ey - 3, 1, ex, ey, 10);
      ball.addColorStop(0, '#bfe0ff'); ball.addColorStop(1, '#2a62b8');
      g.fillStyle = ball; dot(g, ex, ey, 10);
      g.fillStyle = '#ece7dc'; g.textAlign = 'center'; g.fillText('Earth', ex, ey + 22);
      g.textAlign = 'left'; g.fillStyle = '#ffc46b'; g.fillText('← to the Sun', 8, H / 2 - 24);
    } else {
      // the Sun lies down and to the left, the Earth down and to the right
      g.fillStyle = '#ffc46b'; g.textAlign = 'left'; g.fillText('↙ to the Sun', 8, H - 40);
      g.fillStyle = '#9cc4ff'; g.textAlign = 'right'; g.fillText('to the Earth ↘', W - 8, H - 40);
    }
    g.strokeStyle = '#ffb347'; g.lineWidth = 1.5; g.beginPath(); g.arc(X(0), Y(0), 8, 0, 2 * Math.PI); g.stroke();
    const p = path();
    g.save(); g.shadowColor = '#8fc0ff'; g.shadowBlur = 10;
    g.strokeStyle = '#a9ceff'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(X(p[0].x), Y(p[0].y));
    for (let i = 1; i <= now; i++) g.lineTo(X(p[i].x), Y(p[i].y));
    if (spot === '4') { g.lineWidth = 1.2; g.shadowBlur = 0; }
    g.stroke(); g.fillStyle = '#fff'; g.shadowBlur = 10; dot(g, X(p[now].x), Y(p[now].y), 4.5); g.restore();
    // a scale
    const long = [200_000, 1_000_000, 5_000_000, 20_000_000].filter((n) => n * k <= W * 0.3).pop() ?? 200_000, bar = long * k;
    g.strokeStyle = '#c9c3b6'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(8, H - 10); g.lineTo(8 + bar, H - 10); g.stroke();
    g.fillStyle = '#c9c3b6'; g.textAlign = 'left'; g.fillText(long < 1e6 ? '200,000 km' : `${long / 1e6} million km`, 14 + bar, H - 11);
    // all five points, seen from far off: not to scale
    const R = 28, cx = W - R - 34, cy = R + 24;
    g.fillStyle = 'rgba(5,6,11,.85)'; g.fillRect(cx - R - 30, cy - R - 24, 2 * R + 62, 2 * R + 46);
    g.strokeStyle = 'rgba(236,231,220,.3)'; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, R, 0, 2 * Math.PI); g.stroke();
    g.fillStyle = '#ffc46b'; dot(g, cx, cy, 4.5); g.fillStyle = '#5b95e6'; dot(g, cx + R, cy, 3.5);
    g.textAlign = 'center';
    // each point, and where its name goes: off the line
    for (const [n, a, r, dx, dy] of [['1', 0, R - 9, -6, -13], ['2', 0, R + 9, 6, -13], ['3', Math.PI, R, -16, 0], ['4', Math.PI / 3, R, 12, -10], ['5', -Math.PI / 3, R, 12, 10]] as const) {
      const px = cx + r * Math.cos(a), py = cy - r * Math.sin(a);
      g.fillStyle = n === spot ? '#ffb347' : '#8d93a6';
      dot(g, px, py, n === spot ? 3 : 2);
      g.fillText(`L${n}`, px + dx, py + dy);
    }
  };
  addEventListener('resize', paint);
  whenSeen(canvas, paint);
  const draw = () => {
    const day = Math.round(Number(slider.value)), at = path()[day * (spot === '4' ? 73 : 1)], far = Math.hypot(at.x, at.y);
    off.textContent = `${far < 1e6 ? (Math.round(far / 100) * 100).toLocaleString('en-GB') : big(far)} km`;
    fired.textContent = String(nudging && spot !== '4' ? Math.floor(day / EVERY) : 0);
    value.textContent = spot === '4' ? `${day} years` : `${day} days`;
    keep.disabled = spot === '4';
    keep.setAttribute('aria-pressed', String(nudging)); wider.setAttribute('aria-pressed', String(start > 1000));
    told(spot === '4' ? 'Here it takes centuries. It drifts off along the Earth’s path, slows, turns and comes back. The turning holds it in.'
      : nudging ? 'A small push every three weeks, and it stays. Webb does this, on a wide loop round its point.'
      : !day ? `It starts ${start.toLocaleString('en-GB')} km off the point. Let time pass.`
      : gone(at) ? 'It has left the picture, and only its trail shows. The further off it got, the harder it was pushed away.'
      : 'It is drifting off. This point is like a pencil on its tip: the further off you are, the harder you are pushed away.');
    press((b) => b.dataset.v === spot);
    paint();
  };
  keep.addEventListener('click', () => { nudging = !nudging; draw(); });
  wider.addEventListener('click', () => { start = start > 1000 ? 1000 : 100_000; draw(); });
  for (const b of presets) b.addEventListener('click', () => { halt(); spot = b.dataset.v!; draw(); });
  return { draw, back: () => { halt(); spot = '2'; nudging = false; start = 1000; } };
}

export function moons({ host, slider, value, told }: Parts): Control {
  const canvas = find<HTMLCanvasElement>(host, '[data-jupiter]');
  const laps = [...host.querySelectorAll<HTMLElement>('[data-laps]')];
  const halt = player(find<HTMLButtonElement>(host, '[data-play]'), slider, 24, () => draw());
  // one lap of Ganymede in 2.4 seconds: Io ticks four times, Europa twice and Ganymede once
  const LOOP = 2.4;
  const sound = hear(find<HTMLButtonElement>(host, '[data-hear]'), (sr) => {
    const data = new Float32Array(Math.round(sr * LOOP));
    for (const [times, hz, peak] of [[4, 660, 0.14], [2, 440, 0.18], [1, 220, 0.24]] as const) {
      for (let n = 0; n < times; n++) {
        const from = Math.round((sr * LOOP * n) / times) + Math.round(sr * 0.02);
        for (let i = 0; i < sr * 0.16 && from + i < data.length; i++) {
          const t = i / sr;
          data[from + i] += peak * Math.sin(2 * Math.PI * hz * t) * Math.min(1, t / 0.008) * Math.exp(-t / 0.04);
        }
      }
    }
    return data;
  }, true);
  const RADII = [422, 671, 1070], TINT = ['#e3cf63', '#e6ddcb', '#9d9284'];
  const face = new Image();
  face.onload = () => paint();
  // how long from one meeting of Io and Europa to the next
  const MEET = 1 / (1 / MOON_DAYS[0] - 1 / MOON_DAYS[1]);
  const paint = () => {
    const { g, W, H } = fit(canvas);
    if (!W) return;
    const cx = W / 2, cy = H / 2, k = (Math.min(W, H) / 2 - 12) / 1070, days = Number(slider.value);
    // the globe fills the middle of its photograph; drawn larger than to scale
    const J = 26;
    if (face.complete && face.naturalWidth) { const w = face.naturalWidth; g.save(); g.beginPath(); g.arc(cx, cy, J, 0, 2 * Math.PI); g.clip(); g.drawImage(face, w * 0.13, w * 0.135, w * 0.713, w * 0.713, cx - J, cy - J, 2 * J, 2 * J); g.restore(); }
    const where = MOON_DAYS.map((p, i) => {
      const a = MOON_STARTS[i] * RAD + (2 * Math.PI * days) / p;
      return [cx + RADII[i] * k * Math.cos(a), cy - RADII[i] * k * Math.sin(a), a] as const;
    });
    g.lineWidth = 1;
    RADII.forEach((r) => { g.strokeStyle = 'rgba(236,231,220,.16)'; g.beginPath(); g.arc(cx, cy, r * k, 0, 2 * Math.PI); g.stroke(); });
    // every place where Io and Europa have met so far, and a ring of light as they meet
    for (let n = 0; n * MEET <= days + 0.001; n++) {
      const a = (2 * Math.PI * n * MEET) / MOON_DAYS[1], age = days - n * MEET;
      const x = cx + RADII[1] * k * Math.cos(a), y = cy - RADII[1] * k * Math.sin(a);
      g.strokeStyle = 'rgba(255,179,71,.75)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx + RADII[0] * k * Math.cos(a), cy - RADII[0] * k * Math.sin(a)); g.lineTo(x, y); g.stroke();
      if (age < 0.6) { g.strokeStyle = `rgba(255,214,150,${1 - age / 0.6})`; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, 9 + 22 * (age / 0.6), 0, 2 * Math.PI); g.stroke(); }
    }
    where.forEach(([x, y], i) => { g.fillStyle = TINT[i]; dot(g, x, y, i === 2 ? 7 : 5.5); });
  };
  addEventListener('resize', paint);
  whenSeen(canvas, () => { face.src = '/img/learn/jupiter-juno-2019.jpg'; paint(); });
  const draw = () => {
    const days = Number(slider.value);
    laps.forEach((el, i) => { el.textContent = (days / MOON_DAYS[i]).toFixed(1); });
    value.textContent = `${days.toFixed(1)} days`;
    told('Io and Europa meet at almost the same place every time, shown in amber. Meeting there again and again is what keeps their orbits in step.');
    paint();
  };
  return { draw, back: () => { halt(); sound.stop(); } };
}

export function impact({ host, slider, value, presets, press, told }: Parts): Control {
  const canvas = find<HTMLCanvasElement>(host, '[data-crater]'), made = find<HTMLElement>(host, '[data-made]');
  const force = find<HTMLElement>(host, '[data-force]'), often = find<HTMLElement>(host, '[data-often]');
  let exact: number | null = null;
  const metres = () => exact ?? Number((10 ** Number(slider.value)).toPrecision(2));
  /** The crater in km: the measured one for a real event, otherwise the lesson's rough figure. */
  const hole = () => (exact === 40 ? 1.2 : exact === 10_000 ? 180 : craterKm(metres()));
  const paint = () => {
    const { g, W, H } = fit(canvas);
    if (!W) return;
    const D = metres(), km = hole(), cx = W / 2, cy = (H - 46) / 2;
    // how many km the picture is across: it steps out as the hole grows, so sizes can be told apart
    const span = km ? [6, 20, 80, 300, 1200].find((w) => km <= w * 0.45) ?? 1200 : 120;
    const k = W / span;
    g.fillStyle = '#1b1612'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(160,130,100,${0.05 + 0.12 * rnd(i)})`; dot(g, rnd(i + 40) * W, rnd(i + 80) * H, 1 + 2 * rnd(i + 90)); }
    if (km) {
      const R = Math.max(3, (km * k) / 2);
      for (let i = 0; i < 420; i++) {
        const a = rnd(i + 300) * 2 * Math.PI, r = R * (1.02 + 1.2 * rnd(i + 301) ** 2);
        g.fillStyle = 'rgba(216,190,160,.55)'; dot(g, cx + r * Math.cos(a), cy + r * Math.sin(a), Math.min(1.8, R / 25) * (0.4 + rnd(i + 302) ** 3));
      }
      const bowl = g.createRadialGradient(cx - R * 0.25, cy - R * 0.25, R * 0.1, cx, cy, R);
      bowl.addColorStop(0, '#2a2019'); bowl.addColorStop(0.75, '#43342a'); bowl.addColorStop(1, '#a98d70');
      g.fillStyle = bowl; dot(g, cx, cy, R);
      g.lineWidth = Math.max(1.5, R * 0.07); g.strokeStyle = 'rgba(222,198,166,.85)'; g.beginPath(); g.arc(cx, cy, R, 0, 2 * Math.PI); g.stroke();
      // wide craters have a ring or a peak inside
      if (km > 20) { g.lineWidth = 2; g.strokeStyle = 'rgba(222,198,166,.45)'; g.beginPath(); g.arc(cx, cy, R * 0.45, 0, 2 * Math.PI); g.stroke(); }
    } else {
      // the reach of the blast, by the forest flattened in 1908: about 50 km across for a rock of some 50 m
      const R = Math.min(H * 0.4, D * k * 0.5);
      const flash = g.createRadialGradient(cx, cy, 0, cx, cy, R);
      flash.addColorStop(0, 'rgba(255,240,214,.95)'); flash.addColorStop(0.2, 'rgba(255,176,90,.65)'); flash.addColorStop(1, 'rgba(255,140,60,0)');
      g.fillStyle = flash; dot(g, cx, cy, R);
    }
    // something of a known size, to the same scale
    const [what, long] = ([['Great Britain end to end, 970 km', 970], ['London, about 50 km across', 50], ['The Golden Gate Bridge, 2.7 km', 2.7]] as const).find(([, l]) => l <= span * 0.85)!;
    const w = long * k;
    g.fillStyle = 'rgba(12,10,9,.85)'; g.fillRect(0, H - 46, W, 46);
    g.strokeStyle = '#ffb347'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - w / 2, H - 32); g.lineTo(cx + w / 2, H - 32); g.moveTo(cx - w / 2, H - 38); g.lineTo(cx - w / 2, H - 26); g.moveTo(cx + w / 2, H - 38); g.lineTo(cx + w / 2, H - 26); g.stroke();
    g.fillStyle = '#ece7dc'; g.font = lettering(canvas); g.textAlign = 'center'; g.textBaseline = 'bottom'; g.fillText(what, cx, H - 6);
    g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(`This view is ${span.toLocaleString('en-GB')} km across`, 8, 8);
  };
  addEventListener('resize', paint);
  whenSeen(canvas, paint);
  const draw = () => {
    const D = metres(), km = hole(), mt = impactMt(D);
    const published = exact === 20 ? 'about 440 thousand tonnes of TNT' : exact === 40 ? 'at least 2.5 million tonnes of TNT' : exact === 10000 ? 'about 100 trillion tonnes of TNT' : '';
    // NASA says a rock of about 50 m may or may not make a crater
    const unsure = !km && exact === null && D >= 50;
    made.textContent = km ? `a crater about ${words(km)} km wide` : unsure ? 'may or may not leave a crater' : 'a burst in the air, no crater';
    force.textContent = published || (mt < 1 ? `${words(mt * 1000)} thousand tonnes of TNT` : `${big(mt * 1e6)} tonnes of TNT`);
    often.textContent = `once in ${big(Number(impactEveryYears(D).toPrecision(1)))} years`;
    value.textContent = D >= 1000 ? `${words(D / 1000)} km` : `${words(D)} m`;
    told(exact === 20 ? 'Chelyabinsk, 2013: about 20 m across. It burst high up with the force of about 440,000 tonnes of TNT and broke windows far around.'
      : exact === 40 ? 'Meteor Crater, Arizona, about 50,000 years ago: a rock of 30 to 50 m dug a hole 1.2 km wide.'
      : exact === 10000 ? 'Chicxulub, Mexico, 66 million years ago: about 10 km across, a crater about 180 km wide, and the end of the big dinosaurs.'
      : km ? 'It arrives so fast that it blasts out a hole many times its own width.' : D < 30 ? 'The air stops a rock this small. It breaks up and bursts before it lands.'
      : D < 50 ? 'A stony rock this size usually bursts in the air. In 1908 one flattened more than 2,000 square km of Siberian forest.'
      : 'A rock this size may burst in the air or reach the ground. It depends what it is made of, how fast it comes and how steeply.');
    press((b) => Number(b.dataset.v) === exact);
    paint();
  };
  slider.addEventListener('input', () => { exact = null; });
  for (const b of presets) b.addEventListener('click', () => { exact = Number(b.dataset.v); slider.value = Math.log10(exact).toFixed(3); draw(); });
  return { draw, back: () => { exact = null; } };
}

export function spectrum({ host, slider, value, presets, press, told }: Parts): Control {
  const shots = [...host.querySelectorAll<HTMLElement>('[data-shot]')];
  const bands = [...host.querySelectorAll<SVGGElement>('[data-band]')], scope = find<HTMLElement>(host, '[data-scope]'), where = find<HTMLElement>(host, '[data-reach]');
  const B = [
    ['Radio', 'Very Large Array, New Mexico', 'the ground', 'Radio passes clean through the air, day and night, cloud or not.'],
    ['Microwaves', 'ALMA, high in Chile', 'partly to the ground', 'Water in the air soaks up much of this. The finest work is done from high deserts or from space.'],
    ['Infrared', 'James Webb, in space', 'partly to mountain tops', 'Most infrared is stopped by water and carbon dioxide. It passes through dust in space.'],
    ['Visible light', 'Very Large Telescope, Chile', 'the ground', 'The narrow band our eyes use comes through, which is probably why they use it.'],
    ['Ultraviolet', 'Hubble, in space', 'stopped high up', 'Ozone stops most of it, which is as well for our skin.'],
    ['X-rays', 'Chandra, in space', 'stopped very high up', 'The top of the air takes it all. X-ray telescopes must be in space.'],
    ['Gamma rays', 'Fermi, in space', 'stopped high up', 'Stopped too, though the strongest make flashes in the air that telescopes on the ground can catch.'],
  ] as const;
  const draw = () => {
    const i = Math.round(Number(slider.value)), [name, tel, reach, say] = B[i];
    bands.forEach((g, j) => g.classList.toggle('ti-on', i === j));
    shots.forEach((el) => { el.hidden = Number(el.dataset.shot) !== i; });
    scope.textContent = tel; where.textContent = reach; value.textContent = name;
    told(say);
    press((b) => Number(b.dataset.v) === i);
  };
  for (const b of presets) b.addEventListener('click', () => { slider.value = b.dataset.v!; draw(); });
  return { draw };
}
