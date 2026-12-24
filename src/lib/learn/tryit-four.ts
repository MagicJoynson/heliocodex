// Four more controls: a star's core squeezed into a pulsar, how long a star lives by its mass, a near star shifting
// as the Earth goes round, and two black holes closing in. The sums are in ./tryit. No sound starts on its own.
import { type Parts, type Control, whileSeen } from './tryit-more';
import { tint } from '../sky/star';
import { coreKm, coreSpin, FASTEST_HZ, lifeYears, chirpHz, chirpApartKm, CHIRP_SECONDS, coinKm } from './tryit';
import { show } from './calc';

const find = <T extends Element>(host: Element, what: string) => host.querySelector<T>(what)!;
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
/** The same "random" number for the same sample, so noise scrolls with its trace instead of boiling. */
const hiss = (k: number) => { const v = Math.sin(k * 127.1 + 311.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };

/** A "Hear it" button: nothing exists until it is pressed, and it says Stop while it sounds. */
export function hear(button: HTMLButtonElement, samples: (rate: number) => Float32Array, loop: boolean) {
  let ctx: AudioContext | null = null, source: AudioBufferSourceNode | null = null, gain: GainNode | null = null;
  const FADE = 0.03; // seconds up and down, so that starting and stopping never click
  const label = button.textContent!;
  const stop = () => {
    if (source && ctx && gain) {
      const now = ctx.currentTime;
      source.onended = null;
      gain.gain.cancelScheduledValues(now); gain.gain.setValueAtTime(gain.gain.value, now); gain.gain.linearRampToValueAtTime(0, now + FADE);
      source.stop(now + FADE); source = null;
    }
    button.textContent = label; button.setAttribute('aria-pressed', 'false');
  };
  const start = () => {
    ctx ??= new AudioContext();
    void ctx.resume();
    const data = samples(ctx.sampleRate), buffer = ctx.createBuffer(1, data.length, ctx.sampleRate);
    buffer.getChannelData(0).set(data);
    source = ctx.createBufferSource(); source.buffer = buffer; source.loop = loop;
    gain = ctx.createGain(); gain.gain.setValueAtTime(0, ctx.currentTime); gain.gain.linearRampToValueAtTime(1, ctx.currentTime + FADE);
    source.connect(gain).connect(ctx.destination);
    source.onended = stop; source.start();
    button.textContent = 'Stop'; button.setAttribute('aria-pressed', 'true');
  };
  button.addEventListener('click', () => (source ? stop() : start()));
  addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  new IntersectionObserver((es) => { if (!es[es.length - 1].isIntersecting) stop(); }).observe(button.closest('[data-try]')!);
  return { stop, again: () => { if (source) { stop(); start(); } } };
}

export function pulsar({ host, slider, value, presets, press, told }: Parts): Control {
  const core = find<SVGCircleElement>(host, '[data-core]'), glow = find<SVGCircleElement>(host, '[data-glow]');
  const grains = [...host.querySelectorAll<SVGEllipseElement>('[data-grain]')], hot = find<SVGCircleElement>(host, '[data-hot]');
  const warm = find<SVGCircleElement>(host, '[data-warm]'), fade = find<SVGRadialGradientElement>(host, '[data-fade]');
  // where each patch of the surface sits, spread evenly over the ball
  const at3 = grains.map((_, i) => ({ up: Math.asin(-0.9 + (1.8 * (i + 0.5)) / grains.length), round: i * 2.39996, size: 0.26 + 0.2 * ((i * 7) % 5) / 4 }));
  const poles = [...host.querySelectorAll<SVGEllipseElement>('[data-pole]')], clip = find<SVGCircleElement>(host, '[data-clip]');
  const beams = [...host.querySelectorAll<SVGPathElement>('[data-beam]')];
  const dish = find<SVGPathElement>(host, '[data-dish]'), flash = find<SVGCircleElement>(host, '[data-flash]');
  const mate = find<SVGGElement>(host, '[data-mate]');
  const wide = find<HTMLElement>(host, '[data-wide]'), turns = find<HTMLElement>(host, '[data-turns]');
  let spun = false, t = 0;
  const lit = () => spun || t >= 0.98;
  const rate = () => (spun ? FASTEST_HZ : coreSpin(coreKm(t)));
  const sound = hear(find<HTMLButtonElement>(host, '[data-hear]'), (sr) => {
    // one second of the true rate, looped: a short blip for each turn over a little hiss
    const n = Math.round(rate()), data = new Float32Array(sr), width = Math.min(0.0015, 0.12 / n);
    for (let i = 0; i < sr; i++) {
      const since = ((i / sr) * n) % 1, d = Math.min(since, 1 - since) / n;
      data[i] = 0.32 * Math.exp(-((d / width) ** 2)) + 0.012 * hiss(i);
    }
    return data;
  }, true);
  const CX = 150, CY = 122, L = 190, DRAWN = 1.4; // the drawing turns at most once in 1.4 seconds
  const BASE = 306, HIGH = 40, SPAN = 4 * DRAWN;
  // The beams lean away from square to the spin, so only one of the two ever sweeps over the Earth: the other passes above it.
  const LEAN = (14 * Math.PI) / 180, C = Math.cos(LEAN), S = Math.sin(LEAN);
  const aim = (a: number, i: number) => {
    const way = i ? -1 : 1, near = C * Math.sin(a);
    return { x: way * (C * C * Math.cos(a) + S * S), y: way * (C * S * (1 - Math.cos(a)) + 0.22 * near), near: way * near };
  };
  const put = (now: number) => {
    const turn = still() ? 0 : (now / DRAWN) % 1, a = turn * 2 * Math.PI;
    beams.forEach((b, i) => {
      const to = aim(a, i), x = to.x * L, y = to.y * L, w = 7 + 13 * Math.abs(to.x);
      b.setAttribute('d', `M${CX} ${CY}L${CX + x} ${CY + y - w}L${CX + x} ${CY + y + w}Z`);
      b.style.opacity = String(lit() ? 0.6 + 0.4 * to.near : 0);
    });
    fade.setAttribute('r', String(Math.max(1, Math.hypot(aim(a, 0).x, aim(a, 0).y) * L)));
    flash.style.opacity = String(lit() ? Math.max(0, Math.cos(a)) ** 40 : 0);
    // patches on the surface show the turning, quicker as the core shrinks but never more than about once a second
    const slow = still() ? 0.6 : (now / (8 - 6.6 * t)) * 2 * Math.PI, r = Number(core.getAttribute('r'));
    clip.setAttribute('r', String(r));
    grains.forEach((g, i) => {
      const { up, round, size } = at3[i], lon = round - slow, front = Math.cos(up) * Math.cos(lon);
      g.style.display = front > 0 ? '' : 'none';
      g.setAttribute('cx', String(CX + r * Math.cos(up) * Math.sin(lon))); g.setAttribute('cy', String(CY + r * Math.sin(up)));
      g.setAttribute('rx', String(r * size * Math.max(0.3, Math.cos(lon)))); g.setAttribute('ry', String(r * size * 0.75));
      // soft mottling, which smooths away as the core turns into a neutron star
      g.style.opacity = String(front * 0.6 * (1 - 0.9 * clamp01(t * 1.6 - 0.6)));
    });
    // a neutron star is smooth but for the two bright places its beams leave from
    poles.forEach((p, i) => {
      const { x, y, near } = aim(a, i);
      p.setAttribute('cx', String(CX + r * 0.8 * x)); p.setAttribute('cy', String(CY + r * 0.8 * y));
      p.setAttribute('rx', String(r * 0.55 * (0.45 + 0.55 * Math.abs(near)))); p.setAttribute('ry', String(r * 0.55));
      p.style.opacity = String(lit() ? clamp01(0.55 + 0.6 * near) : 0);
    });
    let d = '';
    const clock = still() ? 0 : now;
    for (let i = 0; i <= 168; i++) {
      const at = clock - (168 - i) * (SPAN / 168), k = Math.round(at / (SPAN / 168));
      let y = hiss(k) * 4 + hiss(k * 7 + 3) * 2.5;
      // a pulse as the drawn beam crosses the Earth
      if (lit()) { const ph = (((at / DRAWN) % 1) + 1) % 1, off = Math.min(ph, 1 - ph) * DRAWN; y += HIGH * Math.exp(-((off / 0.05) ** 2)); }
      d += `${i ? 'L' : 'M'}${(12 + i * 2).toFixed(0)} ${(BASE - y).toFixed(1)}`;
    }
    dish.setAttribute('d', d);
  };
  const rest = whileSeen(find(host, '.ti-pulsar'), 0, put);
  const draw = () => {
    t = spun ? 1 : Number(slider.value);
    const km = coreKm(t), r = 86 * (13 / 86) ** t;
    core.setAttribute('r', String(r)); glow.setAttribute('r', String(r * 2.3));
    hot.setAttribute('r', String(r)); hot.style.opacity = String(t);
    warm.setAttribute('r', String(r * 1.45)); warm.style.opacity = String(clamp01(1 - t * 1.4));
    glow.style.opacity = String(clamp01(t * 1.5 - 0.5));
    mate.style.display = spun ? '' : 'none';
    const hz = rate(), period = 1 / hz;
    wide.textContent = `${km >= 100 ? (Math.round(km / 10) * 10).toLocaleString('en-GB') : Math.round(km)} km wide`;
    const spin = hz >= 1.5 ? `${Math.round(hz)} times a second` : hz >= 0.75 ? 'once a second' : period < 90 ? `once in ${Math.round(period)} second${Math.round(period) === 1 ? '' : 's'}` : `once in ${Math.round(period / 60)} minutes`;
    turns.textContent = spin;
    value.textContent = wide.textContent;
    const button = find<HTMLButtonElement>(host, '[data-hear]');
    button.disabled = !lit();
    if (lit()) sound.again(); else sound.stop();
    told(spun ? 'Collapse alone does not do this. Gas falling from a companion star spun it up, over millions of years. The record holder, in the cluster Terzan 5, still has its companion.'
      : t >= 0.98 ? 'A neutron star. Its beam crosses the Earth once a turn. Real young pulsars vary: the Crab’s turns 30 times a second.'
      : t < 0.02 ? 'The core of a big star, just before it gives way. No beam reaches us.'
      : 'Smaller and faster, like a skater pulling in her arms. Half as wide means four times as quick.');
    press((b) => (b.dataset.spun ? spun : !spun && Math.abs(Number(b.dataset.v) - t) < 0.005));
    rest();
  };
  slider.addEventListener('input', () => { spun = false; });
  for (const b of presets) b.addEventListener('click', () => { spun = !!b.dataset.spun; slider.value = b.dataset.v!; draw(); });
  return { draw, back: () => { spun = false; sound.stop(); } };
}

export function life({ host, slider, value, presets, press, told }: Parts): Control {
  const canvas = find<HTMLCanvasElement>(host, '[data-years]'), ctx = canvas.getContext('2d')!;
  const disc = find<HTMLElement>(host, '[data-star]');
  const long = find<HTMLElement>(host, '[data-long]'), burns = find<HTMLElement>(host, '[data-burns]');
  const zoom = find<HTMLElement>(host, '[data-zoom]'), sliver = find<HTMLElement>(host, '[data-sliver]'), zoomText = find<HTMLElement>(host, '[data-zoomtext]');
  let years = 1e10, exact: number | null = null;
  // one square for each billion years; 75 across and 40 down, short enough to sit on one screen with the slider
  const paint = () => {
    const W = canvas.clientWidth;
    if (!W) return;
    const dpr = Math.min(2, devicePixelRatio || 1), COLS = 75, cell = W / COLS, rows = 40;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(rows * cell * dpr);
    canvas.style.height = `${rows * cell}px`;
    ctx.scale(dpr, dpr);
    const n = years / 1e9, side = cell - Math.max(0.8, cell * 0.22);
    const at = (i: number) => [(i % COLS) * cell, Math.floor(i / COLS) * cell] as const;
    ctx.fillStyle = 'rgba(236,231,220,.09)';
    for (let i = 0; i < COLS * rows; i++) ctx.fillRect(...at(i), side, side);
    ctx.fillStyle = '#ffc46b';
    for (let i = 0; i < Math.floor(n); i++) ctx.fillRect(...at(i), side, side);
    const part = n - Math.floor(n);
    if (part > 0) { const [x, y] = at(Math.floor(n)); ctx.fillRect(x, y, Math.max(2, side * part), side); }
    // the age of the universe, ringed
    ctx.strokeStyle = '#8fb0f0'; ctx.lineWidth = 1.5;
    ctx.strokeRect(-0.5 + 0.75, 0.75, 13.8 * cell - 1.5, side);
  };
  const draw = () => {
    const m = exact ?? Number((10 ** Number(slider.value)).toPrecision(2));
    years = lifeYears(m);
    const sig = (n: number) => Number(n.toPrecision(2)).toLocaleString('en-GB');
    const age = years >= 1e12 ? `about ${sig(years / 1e12)} trillion years` : years >= 1e9 ? `about ${sig(years / 1e9)} billion years` : `about ${sig(years / 1e6)} million years`;
    // a life shorter than one square is all but invisible on the grid, so that square is shown large beside it
    const share = years / 1e9;
    zoom.style.visibility = share < 1 ? '' : 'hidden';
    sliver.style.width = `${Math.min(100, share * 100)}%`;
    zoomText.textContent = `The first square, enlarged. This star’s whole life fills ${share < 0.01 ? Number((share * 100).toPrecision(1)) : Number((share * 100).toPrecision(2))}% of it.`;
    const faster = m / (years / 1e10);
    long.textContent = age;
    burns.textContent = Math.abs(m - 1) < 0.005 ? 'as the Sun does' : faster > 1 ? `about ${sig(Number(faster.toPrecision(1)))} times as fast as the Sun` : `about ${sig(Number((1 / faster).toPrecision(1)))} times slower than the Sun`;
    value.textContent = `${m.toLocaleString('en-GB')} Sun${m === 1 ? '' : 's'}`;
    // colour and drawn size by mass: red and small to blue and large
    const k = Math.max(2800, Math.min(36000, 5772 * m ** 0.55));
    const colour = k < 3500 ? 1.6 : k < 5000 ? 1.0 : k < 5900 ? 0.65 : k < 7500 ? 0.35 : k < 10000 ? 0.05 : -0.2;
    const [r, g, b] = tint(colour);
    disc.style.setProperty('--c', `rgb(${r},${g},${b})`);
    disc.style.setProperty('--s', (m ** 0.4).toFixed(3));
    paint();
    told(m < 0.25 ? 'A red dwarf sips its fuel. The universe is not old enough for a single one to have died.'
      : m < 0.8 ? 'Smaller than the Sun, so dimmer, and it lasts longer than the universe has so far.'
      : m < 1.3 ? 'A star like the Sun. Ours is about half way through.'
      : m < 8 ? 'More fuel, but burned far faster. It swells into a giant and leaves a white dwarf.'
      : 'A heavy star has the most fuel and runs out first. It ends as a supernova.');
    press((b2) => Math.abs(Number(b2.dataset.m) - m) < 0.005);
  };
  slider.addEventListener('input', () => { exact = null; });
  for (const b of presets) b.addEventListener('click', () => { exact = Number(b.dataset.m); slider.value = Math.log10(exact).toFixed(3); draw(); });
  addEventListener('resize', paint);
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); paint(); } }).observe(canvas);
  return { draw, back: () => { exact = null; } };
}

export function parallax({ host, slider, value, presets, press, told }: Parts): Control {
  const earth = find<SVGCircleElement>(host, '[data-earth-dot]'), sight = find<SVGPathElement>(host, '[data-sight]');
  const near = find<SVGGElement>(host, '[data-near]'), seen = find<SVGCircleElement>(host, '[data-on-sky]');
  const name = find<SVGTextElement>(host, '[data-star-name]'), here = find<SVGTextElement>(host, '[data-earth-name]');
  const real = find<HTMLElement>(host, '[data-coin]'), far = find<HTMLElement>(host, '[data-far]');
  const PROXIMA = 0.768, HALF = 62; // half the shift is drawn this wide for Proxima
  let star = presets[0];
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const draw = () => {
    const month = Number(slider.value), p = Number(star.dataset.p);
    // each star is furthest left, with north up, in its own month; seen from the north the Earth goes round anticlockwise
    const a = ((month - Number(star.dataset.left)) / 12) * 2 * Math.PI;
    const ex = 180 + 58 * Math.cos(a), ey = 262 - 22 * Math.sin(a);
    earth.setAttribute('cx', String(ex)); earth.setAttribute('cy', String(ey));
    here.setAttribute('x', String(ex + (ex < 180 ? -10 : 10))); here.setAttribute('y', String(ey + 4)); here.style.textAnchor = ex < 180 ? 'end' : 'start';
    // the star stands still; the further it is, the higher it is drawn and the less its place on the sky moves
    const sy = 190 - 34 * (PROXIMA / p - 1) * 0.9;
    near.setAttribute('transform', `translate(180 ${sy.toFixed(1)})`);
    const x = 180 - HALF * (p / PROXIMA) * Math.cos(a);
    seen.setAttribute('cx', String(x));
    sight.setAttribute('d', `M${ex} ${ey}L180 ${sy}L${x} 52`);
    name.textContent = star.dataset.name!;
    const ly = 3.2616 / p;
    far.textContent = `${show(ly, 3)} light years`;
    real.textContent = `a £1 coin seen from ${show(coinKm(2 * p), 2)} km away`;
    const m = MONTHS[Math.round(month) % 12];
    value.textContent = m;
    told(`In ${m} the star appears ${Math.abs(Math.cos(a)) < 0.3 ? 'close to the middle of its swing' : Math.cos(a) > 0 ? 'left of the middle' : 'right of the middle'}. The further the star, the smaller the swing, and astronomers turn its size straight into a distance.`);
    press((b) => b === star);
  };
  for (const b of presets) b.addEventListener('click', () => { star = b; draw(); });
  return { draw, back: () => { star = presets[0]; } };
}

export function chirp({ host, slider, value, presets, press, told }: Parts): Control {
  const [one, two] = [find<SVGCircleElement>(host, '[data-one]'), find<SVGCircleElement>(host, '[data-two]')];
  const merged = find<SVGCircleElement>(host, '[data-merged]'), rings = [...host.querySelectorAll<SVGCircleElement>('[data-ripple]')];
  const wave = find<SVGPathElement>(host, '[data-wave]'), mark = find<SVGLineElement>(host, '[data-now]');
  const apart = find<HTMLElement>(host, '[data-apart]'), rate = find<HTMLElement>(host, '[data-rate]');
  const play = find<HTMLButtonElement>(host, '[data-play]');
  const END = 0.215; // seconds drawn and heard: the last 0.2 s and the ringing after
  /** The wave itself, at `n` even steps through END seconds. */
  const signal = (n: number) => {
    const out = new Float32Array(n), dt = END / n;
    let phase = 0;
    for (let i = 0; i < n; i++) {
      const left = CHIRP_SECONDS - i * dt, f = chirpHz(left);
      phase += 2 * Math.PI * f * dt;
      const size = left > 0 ? (f / 250) ** (2 / 3) : Math.exp(left / 0.004);
      out[i] = size * Math.sin(phase);
    }
    return out;
  };
  const sound = hear(find<HTMLButtonElement>(host, '[data-hear]'), (sr) => {
    const quiet = Math.round(sr * 0.05), tone = signal(Math.round(sr * END)), data = new Float32Array(quiet * 2 + tone.length);
    tone.forEach((v, i) => { data[quiet + i] = 0.35 * v * Math.min(1, i / (sr * 0.01), (tone.length - 1 - i) / (sr * 0.005)); });
    return data;
  }, false);
  wave.setAttribute('d', Array.from(signal(900), (v, i) => `${i ? 'L' : 'M'}${(12 + (i / 899) * 336).toFixed(1)} ${(268 - v * 36).toFixed(1)}`).join(''));
  const CX = 180, CY = 108;
  let angle = 0, last = 0, hz = 35, gone = false, spread = 86, playing = 0;
  const put = (now: number) => {
    const step = Math.min(0.05, now - last); last = now;
    // drawn turning far slower than the real thing, but quickening with it
    if (!still()) angle += step * 2 * Math.PI * (0.18 + (hz - 35) / 340); else angle = 0.5;
    const place = (c: SVGCircleElement, d: number, turn: number) => { c.setAttribute('cx', String(CX + d * Math.cos(turn))); c.setAttribute('cy', String(CY + d * 0.55 * Math.sin(turn))); };
    place(one, spread * 29 / 65, angle); place(two, spread * 36 / 65, angle + Math.PI);
    rings.forEach((r, i) => {
      const u = still() ? (i + 0.5) / rings.length : (now * (0.25 + hz / 600) + i / rings.length) % 1;
      r.setAttribute('rx', String(30 + 165 * u)); r.setAttribute('ry', String((30 + 165 * u) * 0.55));
      r.style.opacity = String((1 - u) * 0.6);
    });
  };
  const rest = whileSeen(find(host, '.ti-chirp'), 0, put);
  const draw = () => {
    const u = Number(slider.value);
    // the slider gives more room to the last moments, where everything happens
    const left = u >= 1 ? 0 : CHIRP_SECONDS * (1 - u) ** 1.6;
    gone = u >= 1; hz = chirpHz(left);
    const km = chirpApartKm(hz);
    spread = 86 * (km / chirpApartKm(35));
    for (const c of [one, two]) c.style.display = gone ? 'none' : '';
    merged.style.display = gone ? '' : 'none';
    const x = 12 + ((CHIRP_SECONDS - left) / END) * 336;
    mark.setAttribute('x1', String(x)); mark.setAttribute('x2', String(x));
    apart.textContent = gone ? 'one black hole of 62 Suns' : `${Math.round(km / 10) * 10} km apart`;
    rate.textContent = gone ? 'ringing, then quiet' : `circling ${Math.round(hz / 2)} times a second`;
    value.textContent = gone ? 'Merged' : `${left >= 0.01 ? left.toFixed(2) : left.toFixed(3)} seconds before`;
    told(gone ? '36 and 29 make 65, but 62 are left. The other 3 Suns’ worth left as gravitational waves.'
      : u < 0.05 ? 'Two black holes, of 36 and 29 Suns, about as far apart as London and Berlin.'
      : u < 0.89 ? 'The waves carry energy away, so the two draw closer, and closer means faster.'
      : 'The last turns: they swing round each other at over half the speed of light, and the note shoots up.');
    press((b) => Math.abs(Number(b.dataset.v) - u) < 0.005);
    rest();
  };
  const halt = () => { cancelAnimationFrame(playing); playing = 0; };
  play.addEventListener('click', () => {
    halt();
    if (still()) { slider.value = '1'; draw(); return; }
    const from = performance.now();
    const step = (now: number) => {
      const s = clamp01((now - from) / 4500);
      // even in time, so the rush at the end is felt
      slider.value = String(s >= 1 ? 1 : 1 - (1 - s) ** (1 / 1.6)); draw();
      playing = s < 1 ? requestAnimationFrame(step) : 0;
    };
    playing = requestAnimationFrame(step);
  });
  slider.addEventListener('input', halt);
  for (const b of presets) b.addEventListener('click', () => { halt(); slider.value = b.dataset.v!; draw(); });
  return { draw, back: () => { halt(); sound.stop(); } };
}
