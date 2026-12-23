// The three controls that stand inside a lesson's story, in place of the moving picture that showed the same thing:
// a planet crossing its star, the habitable zone, and the shift of hydrogen's lines. The sums are in tryit.ts.
import { dip, covered, zone, doppler, HYDROGEN, EARTH_IN_SUN } from './tryit';
import { loadMap, sunFace } from './globe';
import { show } from './calc';

export interface Parts {
  host: HTMLElement; slider: HTMLInputElement; value: HTMLElement; presets: HTMLButtonElement[];
  press: (test: (b: HTMLButtonElement) => boolean) => void; told: (text: string) => void;
}
export interface Control { draw: () => void; back?: () => void }

const find = <T extends Element>(host: Element, what: string) => host.querySelector<T>(what)!;
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Runs `frame` with the time in seconds while `el` is on screen; once, with `rest`, for a reader who wants less movement. */
export function whileSeen(el: Element, rest: number, frame: (t: number) => void) {
  let id = 0, seen = false;
  const step = (now: number) => { frame(now / 1000); id = seen && !still() ? requestAnimationFrame(step) : 0; };
  new IntersectionObserver((es) => {
    seen = es[es.length - 1].isIntersecting;
    cancelAnimationFrame(id); id = seen && !still() ? requestAnimationFrame(step) : 0;
  }).observe(el);
  return () => { if (!id) frame(rest); };
}

export function transit({ host, slider, value, presets, press, told }: Parts): Control {
  const planet = find<SVGCircleElement>(host, '[data-planet]'), curve = find<SVGPathElement>(host, '[data-curve]');
  const dot = find<HTMLElement>(host, '[data-at]'), top = find<HTMLElement>(host, '[data-top]'), mid = find<HTMLElement>(host, '[data-mid]'), low = find<HTMLElement>(host, '[data-low]');
  const stretch = find<HTMLButtonElement>(host, '[data-stretch]'), note = find<HTMLElement>(host, '[data-scale]');
  const marker = find<SVGCircleElement>(host, '[data-marker]');
  const sun = find<SVGImageElement>(host, '[data-sun]');
  loadMap('/textures/2k_sun.webp').then((m) => sun.setAttribute('href', sunFace(m)), () => {});
  let stretched = false, depth = 0, r = 0, span = 1;
  // a preset keeps the planet's true width, which the slider's steps would round
  let exact: number | null = 10.97;
  // the planet crosses from one side to the other, a little below the middle, and the chart is the same crossing
  const X = 1.4, Y = 0.3, at = (f: number) => -X + 2 * X * f;
  const put = (f: number) => {
    planet.setAttribute('cx', String(at(f) * 100));
    marker.setAttribute('cx', String(at(f) * 100));
    dot.style.left = `${f * 100}%`; dot.style.top = `${((depth * covered(at(f), Y, r)) / span) * 100}%`;
  };
  const rest = whileSeen(find(host, '.ti-transit'), 0.5, (t) => put(still() ? 0.5 : (t / 7) % 1));
  const pc = (light: number) => `${+light.toFixed(light > 99.9 ? 3 : 1)}%`;
  const draw = () => {
    const earths = exact ?? Number(slider.value);
    depth = dip(earths); r = earths * EARTH_IN_SUN; span = stretched ? depth / 0.75 : 1;
    planet.setAttribute('r', String(r * 100));
    curve.setAttribute('d', `M${Array.from({ length: 301 }, (_, i) => `${i / 3} ${Math.min(100, ((depth * covered(at(i / 300), Y, r)) / span) * 100).toFixed(2)}`).join('L')}`);
    top.textContent = '100%'; mid.textContent = pc(100 - span * 50); low.textContent = pc(100 - span * 100);
    note.textContent = stretched ? `Stretched: the chart now spans only ${show(span * 100, 2)}% of the Sun’s light.` : 'True scale: the chart runs from all of the Sun’s light down to none.';
    const wide = +earths.toFixed(1);
    value.textContent = `${wide} Earth${wide === 1 ? '' : 's'} wide`;
    // a planet as small as this is a speck on a true scale: a ring shows where it is
    marker.style.display = earths < 2 ? '' : 'none';
    const like = presets.find((b) => Math.abs(Number(b.dataset.v) - earths) < 0.006);
    press((b) => b === like);
    const share = depth * 100, parts = Number((1 / depth).toPrecision(2)).toLocaleString('en-GB');
    told(`A planet ${like ? `the width of ${like.dataset.name}` : `${show(earths, 2)} times as wide as the Earth`} blocks ${show(share, 2)}% of the Sun’s light, one part in ${parts}. ${stretched ? `Here the chart is stretched ${Number((1 / span).toPrecision(2)).toLocaleString('en-GB')} times.` : 'On a true scale the dip is hard to see.'}`);
    rest();
  };
  slider.addEventListener('input', () => { exact = null; });
  for (const b of presets) b.addEventListener('click', () => { exact = Number(b.dataset.v); slider.value = b.dataset.v!; draw(); });
  stretch.addEventListener('click', () => { stretched = !stretched; stretch.setAttribute('aria-pressed', String(stretched)); draw(); });
  return { draw, back: () => { exact = 10.97; stretched = false; stretch.setAttribute('aria-pressed', 'false'); } };
}

// name, distance in Earth distances, colour
const STARS = {
  sun: { name: 'the Sun', teff: 5772, light: 1, view: 2.05, disc: '#ffd27a', start: 1, worlds: [['Venus', 0.723, '#e8dcc0'], ['the Earth', 1, '#5a9bff'], ['Mars', 1.524, '#d9774a']] },
  trappist: { name: 'TRAPPIST-1', teff: 2566, light: 0.000553, view: 0.068, disc: '#e0563a', start: 0.02925, worlds: ([['b', 0.01154], ['c', 0.0158], ['d', 0.02227], ['e', 0.02925], ['f', 0.03849], ['g', 0.04683], ['h', 0.06189]] as const).map(([n, a]) => [`planet ${n}`, a, '#b9b6ae'] as const) },
} as const;
type StarId = keyof typeof STARS;

export function habitable({ host, slider, value, presets, press, told }: Parts): Control {
  const svg = find<SVGSVGElement>(host, '[data-plan]'), worlds = find<SVGGElement>(host, '[data-worlds]');
  const band = find<SVGPathElement>(host, '[data-band]'), star = find<SVGCircleElement>(host, '[data-star]');
  const orbit = find<SVGCircleElement>(host, '[data-orbit]'), planet = find<SVGCircleElement>(host, '[data-planet]');
  const strip = find<HTMLElement>(host, '[data-strip]'), zoneBar = find<HTMLElement>(host, '[data-zone]'), mine = find<HTMLElement>(host, '[data-mine]'), marks = find<HTMLElement>(host, '[data-marks]');
  let id: StarId = 'sun';
  // the strip runs by the light received, ten times the Earth's on the left to a tenth of it on the right
  const along = (light: number) => Math.max(0, Math.min(100, (50 * (1 - Math.log10(light)))));
  const ring = (r: number) => `M${-r} 0a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const draw = () => {
    const s = STARS[id], z = zone(s.teff, s.light), k = 100 / s.view;
    let a = Number(slider.value) * s.view;
    const on = s.worlds.find((w) => Math.abs(w[1] - a) < s.view * 0.0027);
    if (on) a = on[1];
    const unit = 200 / Math.max(1, Math.min(svg.clientWidth, svg.clientHeight) - 8) * 1.04;
    band.setAttribute('d', ring(z.outer * k) + ring(z.inner * k));
    star.setAttribute('r', String(id === 'sun' ? 7 : 4)); star.setAttribute('fill', s.disc);
    const turn = (i: number) => (id === 'sun' ? -2.4 + i * 1.15 : -2.6 + i * 0.8);
    worlds.innerHTML = s.worlds.map(([name, d, c], i) => {
      const angle = turn(i);
      const x = Math.cos(angle) * d * k, y = Math.sin(angle) * d * k, label = id === 'sun' ? name.replace('the ', '') : name.slice(7);
      return `<circle class="ti-ring" r="${d * k}"/><circle cx="${x}" cy="${y}" r="${4 * unit}" fill="${c}"/><text x="${x + 6 * unit}" y="${y - 4 * unit}" font-size="${13 * unit}">${label}</text>`;
    }).join('');
    orbit.setAttribute('r', String(a * k));
    // on a real planet the marker rings the planet itself, not another point on its orbit
    const to = on ? turn(s.worlds.indexOf(on as never)) : 0.55;
    planet.setAttribute('cx', String(a * k * Math.cos(to))); planet.setAttribute('cy', String(a * k * Math.sin(to))); planet.setAttribute('r', String(7 * unit));
    planet.classList.toggle('ti-on', !!on); mine.classList.toggle('ti-on', !!on);
    const gets = s.light / (a * a);
    zoneBar.style.left = `${along(z.hot)}%`; zoneBar.style.width = `${along(z.cold) - along(z.hot)}%`;
    mine.style.left = `${along(gets)}%`;
    marks.innerHTML = s.worlds.map(([, d, c]) => `<i style="left:${along(s.light / (d * d)).toFixed(1)}%;background:${c}"></i>`).join('');
    strip.dataset.star = id;
    const far = id === 'sun' ? a.toFixed(2) : a.toFixed(4);
    value.textContent = `${far} × the Earth’s distance`;
    const who = on ? `${on[0][0].toUpperCase()}${on[0].slice(1)}` : 'A planet here';
    const inside = gets <= z.hot && gets >= z.cold;
    // the zone's inner edge is where, in the study's model, a planet's water escapes to space over time
    const verdict = inside ? 'inside the zone. With the right sort of air it could keep seas, though that alone does not make it habitable.'
      : gets < z.hot ? 'too little for the zone. Seas would freeze.'
      : gets < 1.5 * z.hot ? 'a little too much. In the model its water would slowly escape to space.'
      : 'far too much for the zone. It could not hold on to seas.';
    told(on?.[0] === 'the Earth' ? 'The Earth, at its own distance, is inside the zone, close to its inner edge. It has seas, and life.'
      : `${who} gets ${show(gets, 2)} times the light the Earth gets from the Sun: ${verdict}`);
    press((b) => b.dataset.star === id);
  };
  const choose = (next: StarId) => { id = next; slider.value = String(STARS[id].start / STARS[id].view); draw(); };
  for (const b of presets) b.addEventListener('click', () => choose(b.dataset.star as StarId));
  addEventListener('resize', draw);
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); draw(); } }).observe(svg);
  return { draw, back: () => { id = 'sun'; } };
}

export function shift({ host, slider, value, presets, press, told }: Parts): Control {
  const moved = [...host.querySelectorAll<HTMLElement>('[data-shifted]')], near = find<HTMLElement>(host, '[data-near]');
  const arrow = find<HTMLElement>(host, '[data-way]'), source = find<HTMLElement>(host, '[data-source]'), note = find<HTMLElement>(host, '[data-scale]');
  const ticks = [...host.querySelectorAll<HTMLElement>('[data-nm]')];
  // each step of the slider is about a tenth faster, from 1 km a second to a tenth of light speed
  const TOP = 30000, DECADES = Math.log10(TOP);
  let exact: number | null = 0;
  const draw = () => {
    const s = Number(slider.value);
    const v = exact ?? (s === 0 ? 0 : Math.sign(s) * Number((10 ** (Math.abs(s) * DECADES)).toPrecision(2)));
    moved.forEach((el, i) => { el.style.left = `${((doppler(HYDROGEN[i], v) - 380) / 320) * 100}%`; });
    const rest = HYDROGEN[3], now = doppler(rest, v), by = now - rest;
    const half = Math.max(1, Math.abs(by) * 1.25);
    near.style.left = `${50 + (by / half) * 50}%`;
    ticks.forEach((t, i) => { t.textContent = `${(rest + (i - 1) * half).toFixed(half < 5 ? 1 : 0)} nm`; });
    note.textContent = `Close-up of the red line, stretched ${Math.round(160 / half).toLocaleString('en-GB')} times. The dashed mark is where it is in a laboratory.`;
    const speed = `${Math.abs(v).toLocaleString('en-GB')}\u00a0km a second`;
    source.textContent = v === -300 ? 'From the Andromeda galaxy' : 'From the star';
    const short = `${Math.abs(v).toLocaleString('en-GB')} km/s`;
    arrow.textContent = v === 0 ? 'Standing still' : v > 0 ? `Away, ${short} →` : `← Towards us, ${short}`;
    value.textContent = v === 0 ? '0 km/s' : `${speed.replace(' a second', '/s').replace('km/s', 'km/s')} ${v > 0 ? 'away' : 'towards us'}`;
    const size = Math.abs(by) < 0.1 ? Math.abs(by).toFixed(3) : Math.abs(by).toFixed(Math.abs(by) < 10 ? 2 : 1);
    told(v === 0 ? 'A star standing still: its red hydrogen line is where a laboratory finds it, at 656.28 nm.'
      : `${v > 0 ? 'Moving away' : 'Coming towards us'} at ${speed}, the red hydrogen line is at ${now.toFixed(2)} nm, ${v > 0 ? 'redder' : 'bluer'} by ${size} nm.${now > 700 ? ' That is past the red end, out of sight. Nearly all stars move far more slowly.' : Math.abs(v) > 5000 ? ' Nearly all stars in our Galaxy move far more slowly.' : ''}`);
    press((b) => Number(b.dataset.v) === v);
  };
  slider.addEventListener('input', () => { exact = null; });
  for (const b of presets) b.addEventListener('click', () => { exact = Number(b.dataset.v); slider.value = String((Math.sign(exact) * Math.log10(Math.abs(exact))) / DECADES); draw(); });
  return { draw, back: () => { exact = 0; } };
}
