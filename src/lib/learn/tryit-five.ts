// The last five controls: the turning sky, balance points, moons in step, things that hit the Earth, and the whole
// spectrum. The sums are in ./tryit.
import { type Parts, type Control, whileSeen } from './tryit-more';
import { hear } from './tryit-four';
import { tint } from '../sky/star';
import { starStands, starKind, fly, linePoint, AU_KM, MOON_DAYS, MOON_STARTS, impactMt, impactEveryYears, craterKm } from './tryit';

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
const words = (n: number) => Number(n.toPrecision(2)).toLocaleString('en-GB');
const big = (n: number) => (n >= 1e12 ? `${words(n / 1e12)} million million` : n >= 1e9 ? `${words(n / 1e9)} billion` : n >= 1e6 ? `${words(n / 1e6)} million` : words(n));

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
    g.fillStyle = '#c9c3b6'; g.font = '13px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const [t, az] of [['N', 0], ['E', 90], ['S', 180], ['W', 270]] as const) g.fillText(t, cx - (R + 10) * Math.sin(az * RAD), cy - (R + 10) * Math.cos(az * RAD));
  };
  whenSeen(canvas, () => {
    void fetch('/data/sky/stars.bin').then((r) => r.arrayBuffer()).then((buf) => {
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
    value.textContent = lat === 0 ? '0°, on the equator' : `${Math.abs(Math.round(lat))}° ${lat > 0 ? 'north' : 'south'}`;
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
  const keep = find<HTMLButtonElement>(host, '[data-nudge]');
  const halt = player(find<HTMLButtonElement>(host, '[data-play]'), slider, 12, () => draw());
  const DAY = (2 * Math.PI) / 365.25, DAYS = 400, EVERY = 21, START = 1000 / AU_KM;
  const spots: Record<string, [number, number]> = { '1': [linePoint(1), 0], '2': [linePoint(2), 0], '4': [0.5 - 3.003e-6, Math.sqrt(3) / 2] };
  const paths = new Map<string, { x: number; y: number }[]>();
  let spot = '2', nudging = false;
  /** Where the probe is each day, in km from the spot. */
  const path = () => {
    const key = `${spot}${nudging}`;
    let got = paths.get(key);
    if (!got) {
      const [x0, y0] = spots[spot], begin = () => [x0 + START, y0, 0, 0];
      let s = begin();
      got = [{ x: 1000, y: 0 }];
      for (let d = 1; d <= DAYS; d++) {
        s = fly(s, DAY, 8);
        got.push({ x: (s[0] - x0) * AU_KM, y: (s[1] - y0) * AU_KM });
        if (nudging && d % EVERY === 0) s = begin();
      }
      paths.set(key, got);
    }
    return got;
  };
  const WIDE = 500_000; // km from the spot to the edge of the picture
  const paint = () => {
    const { g, W, H } = fit(canvas);
    if (!W) return;
    const cx = W / 2, cy = H / 2, k = H / 2 / WIDE, day = Math.round(Number(slider.value));
    for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(220,224,236,${0.15 + 0.35 * rnd(i)})`; dot(g, rnd(i + 1) * W, rnd(i + 2) * H, 0.7); }
    g.strokeStyle = 'rgba(236,231,220,.22)'; g.lineWidth = 1; g.setLineDash([3, 4]);
    g.beginPath(); g.moveTo(0, cy); g.lineTo(W, cy); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#c9c3b6'; g.font = '13px sans-serif'; g.textBaseline = 'bottom';
    g.textAlign = 'left'; g.fillText(spot === '4' ? '' : spot === '2' ? '← Sun, and Earth 1.5 million km off' : '← Sun', 6, cy - 4);
    g.textAlign = 'right'; g.fillText(spot === '1' ? 'Earth, 1.5 million km →' : '', W - 6, cy - 4);
    g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText('The balance point', cx, cy + 34);
    // a scale of 100,000 km
    g.strokeStyle = '#c9c3b6'; g.beginPath(); g.moveTo(10, H - 12); g.lineTo(10 + 100_000 * k, H - 12); g.stroke();
    g.textAlign = 'left'; g.textBaseline = 'bottom'; g.fillText('100,000 km', 10, H - 16);
    g.strokeStyle = '#ffb347'; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, 7, 0, 2 * Math.PI); g.stroke();
    const p = path(), at = (i: number) => [cx + p[i].x * k, cy - p[i].y * k] as const;
    g.strokeStyle = 'rgba(160,196,255,.85)'; g.lineWidth = 2; g.beginPath(); g.moveTo(...at(0));
    for (let i = 1; i <= day; i++) g.lineTo(...at(i));
    g.stroke();
    g.fillStyle = '#eef3ff'; dot(g, ...at(day), 5);
  };
  addEventListener('resize', paint);
  whenSeen(canvas, paint);
  const draw = () => {
    const day = Math.round(Number(slider.value)), at = path()[day], far = Math.hypot(at.x, at.y);
    off.textContent = `${far < 1e6 ? (Math.round(far / 100) * 100).toLocaleString('en-GB') : big(far)} km`;
    fired.textContent = String(nudging ? Math.floor(day / EVERY) : 0);
    value.textContent = `${day} days`;
    keep.setAttribute('aria-pressed', String(nudging));
    told(spot === '4' ? 'Here the probe barely stirs. A small push only sets it swinging slowly round the point.'
      : nudging ? 'A small push every three weeks, and it stays. Webb does this, on a wide loop round its point.'
      : far > 100_000 ? 'It has gone. This point is like a pencil on its tip: the further off you are, the harder you are pulled away.'
      : 'It starts 1,000 km off the point. Let time pass.');
    press((b) => b.dataset.v === spot);
    paint();
  };
  keep.addEventListener('click', () => { nudging = !nudging; draw(); });
  for (const b of presets) b.addEventListener('click', () => { halt(); spot = b.dataset.v!; draw(); });
  return { draw, back: () => { halt(); spot = '2'; nudging = false; } };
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
  const RADII = [422, 671, 1070], TINT = ['#e8c45a', '#d9d2c4', '#a89c8a'];
  const paint = () => {
    const { g, W, H } = fit(canvas);
    if (!W) return;
    const cx = W / 2, cy = H / 2, k = (Math.min(W, H) / 2 - 12) / 1070, days = Number(slider.value);
    const body = g.createRadialGradient(cx - 8, cy - 8, 2, cx, cy, 70 * k);
    body.addColorStop(0, '#f0dcc0'); body.addColorStop(1, '#9a7454');
    g.fillStyle = body; dot(g, cx, cy, 70 * k);
    const where = MOON_DAYS.map((p, i) => {
      const a = MOON_STARTS[i] * RAD + (2 * Math.PI * days) / p;
      return [cx + RADII[i] * k * Math.cos(a), cy - RADII[i] * k * Math.sin(a), a] as const;
    });
    g.lineWidth = 1;
    RADII.forEach((r) => { g.strokeStyle = 'rgba(236,231,220,.16)'; g.beginPath(); g.arc(cx, cy, r * k, 0, 2 * Math.PI); g.stroke(); });
    // a line where two of them stand in a row on the same side
    for (const [i, j] of [[0, 1], [1, 2]]) {
      if (Math.cos(where[i][2] - where[j][2]) > 0.97) { g.strokeStyle = '#ffb347'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(where[j][0], where[j][1]); g.stroke(); }
    }
    where.forEach(([x, y], i) => { g.fillStyle = TINT[i]; dot(g, x, y, i === 2 ? 7 : 5.5); });
    g.fillStyle = '#c9c3b6'; g.font = '13px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'bottom';
    ['Io', 'Europa', 'Ganymede'].forEach((n, i) => g.fillText(n, Math.max(32, Math.min(W - 32, where[i][0])), i ? Math.max(14, where[i][1] - 9) : where[i][1] + 23));
  };
  addEventListener('resize', paint);
  whenSeen(canvas, paint);
  const draw = () => {
    const days = Number(slider.value);
    laps.forEach((el, i) => { el.textContent = (days / MOON_DAYS[i]).toFixed(1); });
    value.textContent = `${days.toFixed(1)} days`;
    told('While Ganymede goes round once, Europa goes round twice and Io four times. They never all line up on one side.');
    paint();
  };
  return { draw, back: () => { halt(); sound.stop(); } };
}

export function impact({ host, slider, value, presets, press, told }: Parts): Control {
  const canvas = find<HTMLCanvasElement>(host, '[data-crater]'), made = find<HTMLElement>(host, '[data-made]');
  const force = find<HTMLElement>(host, '[data-force]'), often = find<HTMLElement>(host, '[data-often]');
  let exact: number | null = null;
  const metres = () => exact ?? Number((10 ** Number(slider.value)).toPrecision(2));
  const paint = () => {
    const { g, W, H } = fit(canvas);
    if (!W) return;
    const D = metres(), km = craterKm(D), cx = W / 2, cy = H / 2;
    const speckle = (n: number, seed: number, colour: string, reach: number, r0: number) => {
      for (let i = 0; i < n; i++) {
        const a = rnd(i + seed) * 2 * Math.PI, r = r0 + reach * rnd(i + seed + 1) ** 2;
        g.fillStyle = colour; dot(g, cx + r * Math.cos(a), cy + r * Math.sin(a), 0.6 + 1.6 * rnd(i + seed + 2) ** 3);
      }
    };
    g.fillStyle = '#1b1612'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(160,130,100,${0.05 + 0.12 * rnd(i)})`; dot(g, rnd(i + 40) * W, rnd(i + 80) * H, 1 + 2 * rnd(i + 90)); }
    // the picture is scaled so that what happened fills much of it
    const R = H * 0.3;
    let span: number; // km across the picture's height
    if (km) {
      span = (km * H) / (2 * R);
      speckle(420, 300, 'rgba(216,190,160,.55)', R * 1.3, R * 1.02);
      const bowl = g.createRadialGradient(cx - R * 0.25, cy - R * 0.25, R * 0.1, cx, cy, R);
      bowl.addColorStop(0, '#2a2019'); bowl.addColorStop(0.75, '#43342a'); bowl.addColorStop(1, '#a98d70');
      g.fillStyle = bowl; dot(g, cx, cy, R);
      g.lineWidth = Math.max(2, R * 0.07); g.strokeStyle = 'rgba(222,198,166,.8)'; g.beginPath(); g.arc(cx, cy, R, 0, 2 * Math.PI); g.stroke();
      // wide craters have a ring or a peak inside
      if (km > 20) { g.lineWidth = 3; g.strokeStyle = 'rgba(222,198,166,.45)'; g.beginPath(); g.arc(cx, cy, R * 0.45, 0, 2 * Math.PI); g.stroke(); }
    } else {
      span = 100 * (D / 20); // a burst high up: the ground that hears it
      const flash = g.createRadialGradient(cx, cy, 0, cx, cy, R * 1.4);
      flash.addColorStop(0, 'rgba(255,240,214,.95)'); flash.addColorStop(0.18, 'rgba(255,176,90,.6)'); flash.addColorStop(1, 'rgba(255,140,60,0)');
      g.fillStyle = flash; dot(g, cx, cy, R * 1.4);
      g.strokeStyle = 'rgba(255,214,170,.4)'; g.lineWidth = 1.5;
      for (const r of [0.8, 1.15]) { g.beginPath(); g.arc(cx, cy, R * r, 0, 2 * Math.PI); g.stroke(); }
    }
    const nice = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100].filter((n) => n <= span * 0.3).pop() ?? 0.1;
    g.fillStyle = 'rgba(12,10,9,.75)'; g.fillRect(6, H - 36, Math.max(70, (nice / span) * H) + 12, 30);
    g.strokeStyle = '#ece7dc'; g.lineWidth = 2; g.beginPath(); g.moveTo(12, H - 12); g.lineTo(12 + (nice / span) * H, H - 12); g.stroke();
    g.fillStyle = '#ece7dc'; g.font = '13px sans-serif'; g.textAlign = 'left'; g.textBaseline = 'bottom';
    g.fillText(nice < 1 ? `${nice * 1000} m` : `${nice} km`, 12, H - 17);
  };
  addEventListener('resize', paint);
  whenSeen(canvas, paint);
  const draw = () => {
    const D = metres(), km = craterKm(D), mt = impactMt(D);
    made.textContent = km ? `a crater about ${words(km)} km wide` : 'a burst in the air, no crater';
    force.textContent = mt < 1 ? `${words(mt * 1000)} thousand tonnes of TNT` : `${big(mt * 1e6)} tonnes of TNT`;
    often.textContent = `once in ${big(impactEveryYears(D))} years`;
    value.textContent = D >= 1000 ? `${words(D / 1000)} km` : `${words(D)} m`;
    told(exact === 20 ? 'Chelyabinsk, 2013: about 20 m across. It burst high up with the force of about 440,000 tonnes of TNT and broke windows far around.'
      : exact === 40 ? 'Meteor Crater, Arizona, about 50,000 years ago: a rock of 30 to 50 m dug a hole 1.2 km wide.'
      : exact === 10000 ? 'Chicxulub, Mexico, 66 million years ago: about 10 km across, a crater about 180 km wide, and the end of the big dinosaurs.'
      : km ? 'It arrives so fast that it blasts out a hole many times its own width.' : 'The air stops a rock this small. It breaks up and bursts before it lands.');
    press((b) => Number(b.dataset.v) === exact);
    paint();
  };
  slider.addEventListener('input', () => { exact = null; });
  for (const b of presets) b.addEventListener('click', () => { exact = Number(b.dataset.v); slider.value = Math.log10(exact).toFixed(3); draw(); });
  return { draw, back: () => { exact = null; } };
}

export function spectrum({ host, slider, value, presets, press, told }: Parts): Control {
  const bands = [...host.querySelectorAll<SVGGElement>('[data-band]')], scope = find<HTMLElement>(host, '[data-scope]'), where = find<HTMLElement>(host, '[data-reach]');
  const B = [
    ['Radio', 'Very Large Array, New Mexico', 'the ground', 'Radio passes clean through the air, day and night, cloud or not.'],
    ['Microwaves', 'Planck, in space', 'partly to the ground', 'Water in the air soaks up much of this. The finest work is done from high deserts or from space.'],
    ['Infrared', 'James Webb, in space', 'partly to mountain tops', 'Most infrared is stopped by water and carbon dioxide. It passes through dust in space.'],
    ['Visible light', 'Very Large Telescope, Chile', 'the ground', 'The narrow band our eyes use comes through, which is surely why they use it.'],
    ['Ultraviolet', 'Hubble, in space', 'stopped high up', 'Ozone stops most of it, which is as well for our skin.'],
    ['X-rays', 'Chandra, in space', 'stopped very high up', 'The top of the air takes it all. X-ray telescopes must be in space.'],
    ['Gamma rays', 'Fermi, in space', 'stopped high up', 'Stopped too, though the strongest make flashes in the air that telescopes on the ground can catch.'],
  ] as const;
  const draw = () => {
    const i = Math.round(Number(slider.value)), [name, tel, reach, say] = B[i];
    bands.forEach((g, j) => g.classList.toggle('ti-on', i === j));
    scope.textContent = tel; where.textContent = reach; value.textContent = name;
    told(say);
    press((b) => Number(b.dataset.v) === i);
  };
  for (const b of presets) b.addEventListener('click', () => { slider.value = b.dataset.v!; draw(); });
  return { draw };
}
