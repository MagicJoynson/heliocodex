// Two more controls: a galaxy sliding behind a lens, and the Moon moved nearer or further to change the tides.
import { type Parts, type Control, whileSeen } from './tryit-more';
import { lensed, lensLight, tidePull, SUN_TIDE, MOON_KM, LENS_SOURCE, IN_SUNS, farText, likeOnEarth, NEPTUNES_TO_STAR, edgeKm, stretchAt, breaksAt, EARTH_KM, PER_KM, dwarfKm, dwarfG, teaspoonTonnes, SATURN_KM, ROCHE_ICE, saturnLap, shipTrip, rocket, type Burn } from './tryit';
import { show } from './calc';

const find = <T extends Element>(host: Element, what: string) => host.querySelector<T>(what)!;
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function lens({ host, slider, value, presets, press, told }: Parts): Control {
  const canvas = find<HTMLCanvasElement>(host, '[data-sky]'), ctx = canvas.getContext('2d')!;
  let queued = 0;
  const paint = () => {
    const beta = Number(slider.value);
    const dpr = Math.min(1.5, devicePixelRatio || 1), W = canvas.clientWidth, H = canvas.clientHeight;
    if (!W) return;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    const w = canvas.width, h = canvas.height;
    // one unit is the radius of the ring; the view holds the furthest copy
    const unit = Math.min(w / 5.5, h / 2.9);
    const img = ctx.createImageData(w, h), px = img.data;
    for (let j = 0; j < h; j++) {
      const y = (j + 0.5 - h / 2) / unit;
      for (let i = 0; i < w; i++) {
        const x = (i + 0.5 - w / 2) / unit;
        const v = Math.min(1, lensed(x, y, beta) * 1.35), at = (j * w + i) * 4;
        // the galaxy in front, a warm glow in the middle, added to whatever is behind it
        const front = Math.exp(-(x * x + y * y * 1.7) / 0.035);
        px[at] = 7 + 135 * v + 240 * front; px[at + 1] = 8 + 185 * v + 175 * front; px[at + 2] = 13 + 242 * v + 100 * front; px[at + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    // where the galaxy behind really is, and the two marks' names
    ctx.setLineDash([3 * dpr, 4 * dpr]); ctx.strokeStyle = 'rgba(236,231,220,.6)'; ctx.lineWidth = dpr;
    ctx.beginPath(); ctx.ellipse(w / 2 + beta * unit, h / 2, LENS_SOURCE.a * 1.5 * unit, LENS_SOURCE.b * 1.7 * unit, LENS_SOURCE.turn, 0, 2 * Math.PI); ctx.stroke(); ctx.setLineDash([]);
    ctx.font = `${13 * dpr}px "IBM Plex Mono", monospace`; ctx.fillStyle = 'rgba(236,231,220,.75)'; ctx.textAlign = 'left';
    ctx.fillText('Dashed: where it really is', 2 * dpr, h - 6 * dpr);
  };
  const draw = () => {
    const beta = Number(slider.value), off = Math.abs(beta);
    cancelAnimationFrame(queued); queued = requestAnimationFrame(paint);
    value.textContent = off < 0.005 ? 'In line' : `${off.toFixed(2)} ring ${off.toFixed(2) === '1.00' ? 'radius' : 'radii'} ${beta < 0 ? 'left' : 'right'}`;
    const times = lensLight(beta);
    const light = times < 1.15 ? 'Hardly any more light reaches you than with nothing in the way.' : `Altogether ${times < 10 ? times.toFixed(1) : Math.round(times)} times as much light reaches you as with nothing in the way.`;
    told(`${off < 0.08 ? 'In line: the light comes round every side, and the galaxy behind is drawn out into a ring.'
      : off < 0.3 ? 'Nearly in line: the ring starts to break into two long arcs, one on each side.'
      : off < 1.2 ? 'A little off: you see two copies, a brighter one on the same side as the galaxy behind, and a fainter one opposite.'
      : 'Well to one side: one copy sits near where the galaxy really is, and a very faint one hides close to the middle.'} ${light}`);
    press((b) => Math.abs(Number(b.dataset.v) - beta) < 0.005);
  };
  addEventListener('resize', draw);
  for (const b of presets) b.addEventListener('click', () => { slider.value = b.dataset.v!; draw(); });
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); paint(); } }).observe(canvas);
  return { draw };
}

export function tides({ host, slider, value, presets, press, told }: Parts): Control {
  const sea = find<SVGEllipseElement>(host, '[data-sea]'), moon = find<SVGGElement>(host, '[data-moon]'), pulls = find<SVGPathElement>(host, '[data-pulls]');
  const coast = find<SVGCircleElement>(host, '[data-coast]'), wave = find<SVGPathElement>(host, '[data-now]'), dot = find<HTMLElement>(host, '[data-at]');
  let f = 1, rx = 60, ry = 55;
  const SPAN = 8.6; // the chart runs this many of today's tides above and below the middle
  const put = (t: number) => {
    const a = t * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a);
    // the coast is on the surface of the sea: its distance from the centre is the ellipse's, in that direction
    const r = 1 / Math.hypot(c / rx, s / ry);
    coast.setAttribute('cx', String(r * c)); coast.setAttribute('cy', String(-r * s));
    dot.style.left = `${t * 100}%`; dot.style.top = `${50 - ((f * Math.cos(2 * a)) / SPAN) * 50}%`;
  };
  const rest = whileSeen(find(host, '.ti-tides'), 0, (t) => put(still() ? 0 : (t / 9) % 1));
  const arrow = (x: number, y: number, dx: number, dy: number) => {
    const L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, head = Math.min(5, L * 0.6);
    return `M${x} ${y}l${dx} ${dy}m${-head * (ux + uy * 0.7)} ${-head * (uy - ux * 0.7)}L${x + dx} ${y + dy}l${-head * (ux - uy * 0.7)} ${-head * (uy + ux * 0.7)}`;
  };
  // the Moon's name stays 13 px on screen, however small the drawing is
  const drawing = find<SVGSVGElement>(host, '.ti-sea'), label = find<SVGTextElement>(host, '.ti-sea text');
  const name = () => {
    const box = drawing.viewBox.baseVal, unit = Math.min(drawing.clientWidth / box.width, drawing.clientHeight / box.height);
    if (unit) { label.style.fontSize = `${13 / unit}px`; label.setAttribute('y', String(12 + 14 / unit)); }
  };
  addEventListener('resize', name);
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); name(); } }).observe(drawing);
  const draw = () => {
    const d = 2 ** Number(slider.value);
    f = tidePull(d); rx = 56 + 3.5 * f; ry = 56 - 0.7 * f;
    sea.setAttribute('rx', String(rx)); sea.setAttribute('ry', String(ry));
    moon.setAttribute('transform', `translate(${70 + 100 * d} 0)`);
    name();
    // the pull left over once the Earth's own fall is taken away: outwards at both ends, inwards at top and bottom
    pulls.setAttribute('d', [arrow(rx + 2, 0, 2 * f + 1.5, 0), arrow(-rx - 2, 0, -2 * f - 1.5, 0), arrow(0, -ry - 2 - (f + 1), 0, f + 1), arrow(0, ry + 2 + (f + 1), 0, -f - 1)].join(''));
    wave.setAttribute('d', `M${Array.from({ length: 101 }, (_, i) => `${i} ${(SPAN - f * Math.cos((4 * Math.PI * i) / 100)).toFixed(3)}`).join('L')}`);
    value.textContent = `${(Math.round(Math.round(MOON_KM / 1000) * d) * 1000).toLocaleString('en-GB')} km`;
    const times = d.toFixed(2);
    told(Math.abs(Number(slider.value)) < 0.005 ? 'This is the Moon as it is. The far side bulges almost as much as the near side, so a coast passes through two high tides a day.'
      : d < 1 ? `At ${times === '0.50' ? 'half' : `${times} of`} today’s distance the Moon stretches the Earth ${f < 2 ? `${Math.round((f - 1) * 100)}% harder than now` : `${show(f, 2)} times as hard as now`}. Both bulges grow, the far one too.`
      : `At ${times === '2.00' ? 'twice' : `${times} times`} today’s distance the Moon’s stretching of the Earth is ${Math.round(f * 100)}% of what it is now${f < SUN_TIDE ? ', less than the Sun’s. The Sun would now raise the bigger tide.' : '. Both bulges shrink.'}`);
    press((b) => Math.abs(Number(b.dataset.v) - Number(slider.value)) < 0.005);
    rest();
  };
  for (const b of presets) b.addEventListener('click', () => { slider.value = b.dataset.v!; draw(); });
  return { draw };
}

// Sun and Earth at one scale, then the distance to Neptune as a line, and the distance to the nearest star as that
// line over and over: one dot for each.
export function model({ host, slider, value, presets, press, told }: Parts): Control {
  const field = find<HTMLCanvasElement>(host, '[data-field-of-lines]'), ctx = field.getContext('2d')!;
  // the grid keeps a margin, so that the two marked dots are whole
  const STEP = 4, PAD = 5;
  let shown = 0, cols = 1, id = 0, started = false;
  const at = (i: number) => [PAD + (i % cols) * STEP, PAD + Math.floor(i / cols) * STEP] as const;
  const mark = (i: number, colour: string) => { const [x, y] = at(i); ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(x + 1, y + 1, 4, 0, 2 * Math.PI); ctx.fill(); };
  const upTo = (n: number) => {
    ctx.fillStyle = 'rgba(236,231,220,.42)';
    for (let i = Math.max(1, shown); i < Math.min(n, NEPTUNES_TO_STAR - 1); i++) ctx.fillRect(...at(i), 2, 2);
    shown = n;
    mark(0, '#ffc46b');
    if (n >= NEPTUNES_TO_STAR) mark(NEPTUNES_TO_STAR - 1, '#ff6a48');
  };
  const size = () => {
    const W = field.clientWidth;
    if (!W) return;
    const dpr = Math.min(2, devicePixelRatio || 1), was = shown;
    cols = Math.floor((W - 2 * PAD) / STEP);
    const H = Math.ceil(NEPTUNES_TO_STAR / cols) * STEP + 2 * PAD;
    field.style.height = `${H}px`;
    field.width = Math.round(W * dpr); field.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    shown = 0;
    if (was) upTo(was);
  };
  // once, when the grid comes into view, the dots run from the first to the star
  const fill = () => {
    if (started) return;
    started = true; size();
    if (still()) return upTo(NEPTUNES_TO_STAR);
    let from = 0;
    const step = (now: number) => {
      from ||= now;
      const t = Math.min(1, (now - from) / 2600);
      upTo(Math.max(1, Math.round(NEPTUNES_TO_STAR * t)));
      id = t < 1 ? requestAnimationFrame(step) : 0;
    };
    id = requestAnimationFrame(step);
  };
  addEventListener('resize', size);
  addEventListener('beforeprint', () => { cancelAnimationFrame(id); started = true; size(); upTo(NEPTUNES_TO_STAR); });
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); size(); } }, { rootMargin: '900px' }).observe(field);
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); fill(); } }, { rootMargin: '0px 0px -120px 0px' }).observe(field);
  const each = (name: string) => find<HTMLElement>(host, `[data-is="${name}"]`);
  const kinds = [...host.querySelectorAll<SVGElement>('[data-kind]')];
  const draw = () => {
    const like = presets.find((b) => Math.abs(Number(b.dataset.v) - Number(slider.value)) < 0.006);
    const sun = like ? Number(like.dataset.m) : 10 ** Number(slider.value);
    const size = sun < 1 ? `${Number((sun * 100).toPrecision(2))}\u00a0cm` : `${Number(sun.toPrecision(2))}\u00a0m`;
    value.textContent = size;
    const grain = `${Number((sun * IN_SUNS.earthWidth * 1000).toPrecision(2))}\u00a0mm`;
    const earth = farText(sun * IN_SUNS.earth), neptune = farText(sun * IN_SUNS.neptune), star = farText(sun * IN_SUNS.star);
    each('sun').textContent = `Sun, ${size}`; each('grain').textContent = `Earth, ${grain}`;
    each('earth').textContent = `Earth, ${earth}`; each('neptune').textContent = `Neptune, ${neptune}`;
    each('line').textContent = neptune; each('star').textContent = star;
    for (const k of kinds) k.style.display = like && k.dataset.kind === like.dataset.kindOf ? '' : 'none';
    told(`With the Sun ${like ? `as ${like.dataset.name}` : `${size} across`}, the Earth is a ${sun * IN_SUNS.earthWidth < 0.005 ? 'speck' : 'bead'} ${grain} wide, ${earth} away, and Neptune is ${neptune} off. The nearest star is ${star} away, ${likeOnEarth((sun * IN_SUNS.star) / 1000)}.`);
    press((b) => b === like);
  };
  for (const b of presets) b.addEventListener('click', () => { slider.value = b.dataset.v!; draw(); });
  return { draw };
}

export function hole({ host, slider, value, presets, press, told }: Parts): Control {
  const fall = find<HTMLInputElement>(host, '[data-fall]'), button = find<HTMLButtonElement>(host, '[data-drop]');
  const faller = find<SVGGElement>(host, '[data-faller]'), man = find<SVGGElement>(host, '[data-man]'), thread = find<SVGPathElement>(host, '[data-thread]');
  const snap = find<SVGPathElement>(host, '[data-snap]'), figure = find<HTMLElement>(host, '[data-pull]'), far = find<HTMLElement>(host, '[data-far]'), mark = find<HTMLElement>(host, '[data-mark]'), feel = find<HTMLElement>(host, '[data-feel]');
  let id = 0;
  // the astronaut's feet: far away on the right (a thousand edge radii), the edge on the left, ten times nearer at each third
  const at = (radii: number) => 117 + (Math.min(3, Math.log10(radii)) / 3) * 193;
  const draw = () => {
    const like = presets.find((b) => Math.abs(Number(b.dataset.v) - Number(slider.value)) < 0.006);
    const suns = like ? Number(like.dataset.m) : Number((10 ** Number(slider.value)).toPrecision(2));
    value.textContent = suns >= 1e9 ? `${Number((suns / 1e9).toPrecision(2))}\u00a0billion Suns` : suns >= 1e6 ? `${Number((suns / 1e6).toPrecision(2))}\u00a0million Suns` : `${suns.toLocaleString('en-GB')}\u00a0Suns`;
    const radii = 10 ** (3 * (1 - Number(fall.value))), now = stretchAt(suns, radii), atEdge = stretchAt(suns), breaks = atEdge >= 100, out = breaks ? breaksAt(suns) : 1;
    const torn = now >= 100;
    // longer and thinner as the pull grows, then a thread
    const long = 1 + 1.6 * Math.max(0, Math.min(1, (Math.log10(now) + 1) / 3));
    faller.setAttribute('transform', `translate(${at(radii)} 100)`);
    man.setAttribute('transform', `scale(${long} ${1 / long ** 0.8})`);
    man.style.display = torn ? 'none' : ''; thread.style.display = torn ? '' : 'none';
    snap.style.display = breaks && out <= 1000 ? '' : 'none';
    snap.setAttribute('transform', `translate(${at(out)} 0)`);
    mark.textContent = breaks ? 'Dashed line: where you break' : 'Where the black begins: the edge';
    figure.textContent = now >= 1e6 ? `${Number((now / 1e6).toPrecision(2)).toLocaleString('en-GB')} million` : now >= 0.0001 ? now.toLocaleString('en-GB', { maximumSignificantDigits: 2 }) : 'under 0.0001';
    far.textContent = radii <= 1.001 ? `You are at the edge, ${farKm(edgeKm(suns))} out` : `You are ${farKm(radii * edgeKm(suns))} from the centre`;
    feel.textContent = now < 0.01 ? 'Far too little to feel.' : now < 1 ? 'A tug you might notice.' : now < 10 ? 'A stretch you would clearly feel.' : now < 100 ? 'A dangerous stretch.' : 'Past the breaking point used here.';
    fall.setAttribute('aria-valuetext', `${far.textContent}. Pull on your feet over your head: ${figure.textContent} times your weight. ${feel.textContent}`);
    const where = farKm(out * edgeKm(suns)), wide = farKm(2 * edgeKm(suns)), there = radii <= 1.02;
    told(torn ? `Torn apart. You broke up ${where} from the centre, before you reached the edge: the pull of this black hole changes that sharply.`
      : breaks ? `Still in one piece, but you will break up ${where} from the centre, outside an edge that is only ${wide} across.`
      : there ? (atEdge >= 1 ? 'You crossed the edge in one piece, though stretched hard. Nothing that crosses it can get back out, not even light.'
        : atEdge >= 0.01 ? 'You crossed the edge in one piece, with no more than a tug. Nothing that crosses it can get back out, not even light. The trouble comes later, inside.'
        : 'You crossed the edge in one piece and felt nothing. Nothing that crosses it can get back out, not even light. The trouble comes later, inside.')
      : atEdge >= 1 ? 'Falling. You will reach the edge in one piece, but stretched hard.'
      : atEdge >= 0.01 ? 'Falling. You will reach the edge in one piece, feeling no more than a tug.'
      : 'Falling, and feeling nothing. This black hole is so wide that its pull hardly differs between your head and your feet.');
    press((b) => b === like);
    if (!id) button.textContent = rest();
  };
  const rest = () => (Number(fall.value) >= 1 ? 'Fall again' : still() ? 'Fall a step' : 'Fall in');
  const stop = () => { cancelAnimationFrame(id); id = 0; button.textContent = rest(); };
  button.addEventListener('click', () => {
    if (id) return stop();
    if (Number(fall.value) >= 1) fall.value = '0';
    else if (still()) fall.value = String(Math.min(1, Number(fall.value) + 1 / 6));
    if (still()) return draw();
    const start = Number(fall.value);
    let from = 0;
    button.textContent = 'Stop';
    const step = (t: number) => {
      from ||= t;
      const p = Math.min(1, start + (t - from) / 7000);
      fall.value = String(p); draw();
      if (p < 1) id = requestAnimationFrame(step); else stop();
    };
    id = requestAnimationFrame(step);
  });
  fall.addEventListener('input', () => { stop(); draw(); });
  for (const b of presets) b.addEventListener('click', () => { stop(); slider.value = b.dataset.v!; fall.value = '0'; draw(); });
  stop();
  return { draw, back: () => { stop(); fall.value = '0'; } };
}
const farKm = (km: number) => (km >= 1e12 ? `${Number((km / 1e12).toPrecision(2))}\u00a0trillion km` : km >= 1e9 ? `${Number((km / 1e9).toPrecision(2))}\u00a0billion km` : km >= 1e6 ? `${Number((km / 1e6).toPrecision(2))}\u00a0million km` : `${Number(km.toPrecision(2)).toLocaleString('en-GB')}\u00a0km`);

export function dwarf({ host, slider, value, presets, press, told }: Parts): Control {
  const ball = find<SVGCircleElement>(host, '[data-dwarf]'), glow = find<SVGCircleElement>(host, '[data-glow]'), gone = find<SVGGElement>(host, '[data-gone]'), tag = find<SVGTextElement>(host, '[data-tag]');
  const figures = find<HTMLElement>(host, '[data-figures]'), spoon = find<HTMLElement>(host, '[data-spoon]');
  const width = find<HTMLElement>(host, '[data-width]'), weight = find<HTMLElement>(host, '[data-g]');
  const draw = () => {
    const suns = Number(slider.value), over = suns >= 1.4;
    value.textContent = `${suns.toFixed(2)} Suns`;
    const km = over ? 0 : dwarfKm(suns), times = km / EARTH_KM;
    ball.setAttribute('r', String(over ? 0 : km * PER_KM / 2));
    glow.setAttribute('r', String(over ? 0 : km * PER_KM * 0.85));
    gone.style.display = over ? '' : 'none';
    tag.textContent = over ? 'No white dwarf' : 'White dwarf';
    if (!over) width.textContent = `${Number(km.toPrecision(2)).toLocaleString('en-GB')} km`;
    const g = over ? 0 : Number(dwarfG(suns).toPrecision(2)), t = over ? 0 : Number(teaspoonTonnes(suns).toPrecision(2));
    if (!over) weight.textContent = g >= 1e6 ? `${g / 1e6} million × Earth’s` : `${g.toLocaleString('en-GB')} × Earth’s`;
    const like = t < 1 ? 'a horse' : t < 3 ? 'a car' : t < 8 ? 'an elephant' : t < 20 ? 'a double-decker bus' : t < 45 ? 'a loaded lorry' : t < 200 ? 'a blue whale' : 'a loaded jumbo jet';
    // two lines at every mass, so the block keeps its height
    if (!over) spoon.textContent = `${t.toLocaleString('en-GB')} tonnes\nlike ${like}`;
    figures.classList.toggle('ti-over', over);
    slider.setAttribute('aria-valuetext', over ? `${value.textContent}: no white dwarf can be this heavy.` : `${value.textContent}: ${width.textContent} wide. A teaspoon of it would weigh ${spoon.textContent}.`);
    const size = Math.abs(times - 1) < 0.05 ? 'about as wide as the Earth' : times > 1 ? `${times.toFixed(1)} times as wide as the Earth` : `${Math.round(times * 100)}% as wide as the Earth`;
    told(over ? 'Too heavy: no white dwarf can hold this up. Feed one towards this weight and it is thought to blow itself apart as a supernova.'
      : suns >= 1.25 ? `Nearly at the limit, and only ${size}. A little more mass now shrinks it fast.`
      : `${suns.toFixed(2)} Suns of matter in a ball ${size}. Add more and it gets smaller, not bigger.`);
    press((b) => Math.abs(Number(b.dataset.v) - suns) < 0.005);
  };
  for (const b of presets) b.addEventListener('click', () => { slider.value = b.dataset.v!; draw(); });
  return { draw };
}

export function expand({ host, slider, value, told }: Parts): Control {
  const dots = [...host.querySelectorAll<SVGGElement>('[data-gx]')], at = dots.map((d) => [Number(d.dataset.x), Number(d.dataset.y)]);
  const grid = find<SVGPathElement>(host, '[data-grid]'), you = find<SVGGElement>(host, '[data-you]'), button = find<HTMLButtonElement>(host, '[data-move]');
  const marks = [...host.querySelectorAll<SVGGElement>('[data-mark-g]')], rows = [...host.querySelectorAll<HTMLElement>('[data-row]')];
  // the first dots are the four places to stand, then each one's galaxy A, then each one's galaxy B
  const HOMES = 4;
  let n = 0, moved = false, id = 0, view = at[0];
  const show = () => {
    const s = Number(slider.value), [cx, cy] = view;
    const to = (x: number, y: number) => `${(180 + (x - cx) * s).toFixed(1)} ${(130 + (y - cy) * s).toFixed(1)}`;
    dots.forEach((d, i) => d.setAttribute('transform', `translate(${to(at[i][0], at[i][1])})`));
    let path = '';
    for (let x = -180; x <= 540; x += 45) path += `M${to(x, -230)}L${to(x, 490)}`;
    for (let y = -185; y <= 490; y += 45) path += `M${to(-180, y)}L${to(540, y)}`;
    grid.setAttribute('d', path);
    you.setAttribute('transform', `translate(${to(at[n][0], at[n][1])})`);
    marks.forEach((m, k) => { m.style.display = id ? 'none' : ''; const [x, y] = at[HOMES * (k + 1) + n]; m.setAttribute('transform', `translate(${to(x, y)})`); });
  };
  const draw = () => {
    const s = Number(slider.value);
    value.textContent = `${s.toFixed(2)} times`;
    show();
    [150, 300].forEach((far, k) => {
      // from A, so that B always reads as exactly twice it
      const now = Math.round(150 * s) * (k + 1);
      rows[k].textContent = `${now} million light years\n${now > far ? `gone ${now - far} million further` : 'no stretching yet'}`;
    });
    slider.setAttribute('aria-valuetext', `${value.textContent}. Galaxy A: ${rows[0].textContent}. Galaxy B: ${rows[1].textContent}.`);
    const stretched = s >= 1.005;
    told(moved ? `From here it looks just the same. There is no centre. ${stretched ? 'Every galaxy is still leaving, and B has still moved twice as much as A.' : 'Stretch space and see.'}`
      : stretched ? 'Every galaxy has moved away from yours. B started twice as far off as A, and has moved twice as much.'
      : 'You are on the galaxy in the middle. Stretch space and watch what all the others do.');
  };
  const stop = () => { cancelAnimationFrame(id); id = 0; };
  button.addEventListener('click', () => {
    stop(); n = (n + 1) % HOMES; moved = true;
    const from = view, goal = at[n];
    if (still()) { view = goal; return draw(); }
    let began = 0;
    // glide across with the stretch kept, so every galaxy is seen to be leaving still
    const step = (t: number) => {
      began ||= t;
      const u = Math.min(1, (t - began) / 1400), e = u * u * (3 - 2 * u);
      view = [from[0] + (goal[0] - from[0]) * e, from[1] + (goal[1] - from[1]) * e];
      if (u < 1) { id = requestAnimationFrame(step); show(); } else { id = 0; show(); }
    };
    id = requestAnimationFrame(step);
    draw();
  });
  return { draw, back: () => { stop(); n = 0; moved = false; view = at[0]; } };
}

export function rings({ host, slider, value, presets, press, told }: Parts): Control {
  const moon = find<SVGGElement>(host, '[data-moon-g]'), shape = find<SVGGElement>(host, '[data-moon-shape]'), crack = find<SVGPathElement>(host, '[data-crack]');
  const orbit = find<SVGCircleElement>(host, '[data-orbit]'), ice = [...host.querySelectorAll<SVGPathElement>('[data-ice]')];
  const far = find<HTMLElement>(host, '[data-far]'), tide = find<HTMLElement>(host, '[data-tide]'), who = find<HTMLElement>(host, '[data-who]');
  const R = 48, CX = 180, CY = 180, LASTS = 4.8;
  // the same pieces every time: where each sits in the moon (u outwards, v along the orbit) and how far round it drifts
  const chance = (i: number, k: number) => Math.abs((Math.sin((i + 1) * k) * 43758.5) % 1);
  const pieces = Array.from({ length: 460 }, (_, i) => {
    const r = Math.sqrt(chance(i, 12.9)), a = chance(i, 78.2) * 2 * Math.PI;
    return { u: r * Math.cos(a), v: r * Math.sin(a), turn: chance(i, 39.4), skew: chance(i, 57.3) - 0.5 };
  });
  const smooth = (x: number) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };
  const lap = (radii: number) => 2.6 * radii ** -1.5;
  let torn = false, again = false, since = 0, theta = 0, last = 0;
  const show = () => {
    const d = 3.5 - 2.2 * Number(slider.value);
    const q = Math.max(0, Math.min(1, ((ROCHE_ICE / d) ** 3 - 0.35) / 0.65)), sx = 1 + 0.6 * q, sy = 1 - 0.22 * q;
    // the moon gives way to its own rubble
    const left = torn ? 1 - smooth(since / (LASTS * 0.55)) : 1;
    orbit.setAttribute('r', String(d * R));
    orbit.style.display = torn ? 'none' : '';
    moon.style.display = left > 0.02 ? '' : 'none';
    moon.setAttribute('transform', `translate(${(CX + d * R * Math.cos(theta)).toFixed(1)} ${(CY - d * R * Math.sin(theta)).toFixed(1)}) rotate(${((-theta * 180) / Math.PI).toFixed(1)})`);
    shape.setAttribute('transform', `scale(${(sx * left).toFixed(3)} ${(sy * left).toFixed(3)})`);
    crack.style.display = torn ? '' : 'none';
    const paths = ['', ''];
    if (torn) pieces.forEach((p, i) => {
      // the two ends peel off first; then pieces further in run ahead and those further out fall behind
      const off = 0.06 + 0.4 * (1 - Math.abs(p.u)), k = smooth((since / LASTS - off) / (1 - off));
      const inMoon = d * R + p.u * 10 * sx, out = (d + p.u * 0.11 + p.skew * 0.05) * R;
      const radius = inMoon + (out - inMoon) * k;
      const lead = -Math.sign(p.u) * p.turn * 2 * Math.PI;
      const angle = theta + ((p.v * 10 * sy) / (d * R)) * (1 - k) + lead * k + Math.max(0, since - LASTS) * (lap(d + p.u * 0.11) - lap(d));
      paths[i % 2] += `M${(CX + radius * Math.cos(angle)).toFixed(1)} ${(CY - radius * Math.sin(angle)).toFixed(1)}h.01`;
    });
    ice.forEach((p, k) => p.setAttribute('d', paths[k]));
  };
  // the moon circles, faster the closer it is
  whileSeen(find(host, '.ti-rings'), 0, (t) => {
    const dt = Math.min(0.05, last ? t - last : 0);
    last = t;
    if (still()) return;
    theta += dt * lap(3.5 - 2.2 * Number(slider.value));
    if (torn) since += dt;
    show();
  });
  const draw = () => {
    const d = 3.5 - 2.2 * Number(slider.value), pull = (ROCHE_ICE / d) ** 3, inside = d <= ROCHE_ICE + 0.001;
    if (inside && !torn) { torn = true; again = false; since = still() ? LASTS : 0; }
    else if (!inside && torn) { torn = false; again = true; }
    if (still()) theta = 0;
    value.textContent = `${d.toFixed(2)} Saturn radii`;
    far.textContent = `${(Math.round((d * SATURN_KM) / 1000) * 1000).toLocaleString('en-GB')} km\n${saturnLap(d).toFixed(0)} hours a lap`;
    tide.textContent = inside ? `${pull < 1.05 ? 'just enough' : `${pull.toFixed(1)} times what it takes`}\nto tear the moon apart` : `${Math.round(pull * 100)}% of what it takes\nto tear the moon apart`;
    slider.setAttribute('aria-valuetext', `${value.textContent} from the centre. ${tide.textContent}.`);
    who.textContent = inside ? 'The pieces are' : 'The moon is';
    const whole = pull >= 0.8 ? 'Saturn is stretching it into an egg, nearly at the limit.' : pull > 0.55 ? 'Saturn is stretching it into an egg.' : 'Out here its own gravity wins, and it goes round in one piece.';
    told(inside ? 'Inside the Roche limit. Saturn’s stretching beats the moon’s own gravity, and its pieces spread into a ring.' : again ? `Start again with a whole moon. ${whole}` : `A loose, icy moon. ${whole}`);
    show();
    press((b) => Math.abs(Number(b.dataset.v) - Number(slider.value)) < 0.003);
  };
  // each button starts from a whole moon, so the break-up is seen every time
  for (const b of presets) b.addEventListener('click', () => { torn = false; again = false; slider.value = b.dataset.v!; draw(); });
  return { draw, back: () => { torn = false; again = false; since = 0; theta = 0; } };
}

export function ship({ host, slider, value, presets, press, told }: Parts): Control {
  const craft = find<SVGGElement>(host, '[data-ship]'), homeCal = [...host.querySelectorAll<SVGTextElement>('[data-home] text')], myCal = [...host.querySelectorAll<SVGTextElement>('[data-aboard] text')];
  const name = find<SVGTextElement>(host, '[data-there]'), shrunk = find<HTMLElement>(host, '[data-shrunk]'), twin = find<HTMLElement>(host, '[data-twins]');
  const goals = [...host.querySelectorAll<HTMLButtonElement>('[data-goals] button')];
  const looks = [...host.querySelectorAll<SVGGElement>('[data-look]')];
  let goal = goals[0], trip = shipTrip(Number(slider.value), 4.25), began = 0;
  // no more exact than the distances are: two figures from a hundred up
  const about = (n: number) => (n < 10 ? n.toFixed(1).replace(/\.0$/, '') : n < 100 ? String(Math.round(n))
    : n < 1e6 ? `about ${Number(n.toPrecision(2)).toLocaleString('en-GB')}` : `about ${Number((n / 1e6).toPrecision(2))} million`);
  // the number on one line and its unit under it, so that both ends fit on a phone
  const calendar = ([n, unit]: SVGTextElement[], whole: number, done: number) => {
    const v = whole * done;
    const days = whole < 1 / 6;
    n.textContent = days ? String(Math.round(v * 365.25)) : whole < 2 ? String(Math.round(v * 12)) : whole < 10 ? v.toFixed(1) : v < 100 ? String(Math.round(v)) : about(v);
    unit.textContent = `${days ? 'day' : whole < 2 ? 'month' : 'year'}${n.textContent === '1' ? '' : 's'}`;
  };
  const FLIGHT = 6, REST = 3;
  const put = (done: number) => {
    craft.setAttribute('transform', `translate(${72 + 196 * done} 62)`);
    calendar(homeCal, trip.home, done);
    calendar(myCal, trip.aboard, done);
  };
  whileSeen(find(host, '.ti-ship'), 0, (t) => put(still() ? 1 : Math.min(1, ((t - began) % (FLIGHT + REST)) / FLIGHT)));
  const draw = () => {
    const ly = Number(goal.dataset.ly);
    trip = shipTrip(Number(slider.value), ly);
    const percent = trip.beta * 100, places = Math.max(0, Math.round(Number(slider.value)) - 2);
    const share = `${percent.toFixed(trip.beta > 0.985 ? Math.min(4, places || 1) : 0).replace(/\.0$/, '')}%`;
    value.textContent = `${share} of light speed`;
    name.textContent = goal.dataset.name!;
    for (const g of looks) g.style.display = g.dataset.look === goal.dataset.goes ? '' : 'none';
    began = performance.now() / 1000;
    put(still() ? 1 : 0);
    const far = (y: number) => (y < 100 ? String(y) : about(y).replace('about ', ''));
    const less = 100 * (1 - 1 / trip.slow), short = ly / trip.slow;
    // at low speeds the two lengths round to the same figure, and near light speed the short one would round to nothing
    shrunk.textContent = less < 5 ? `Aboard, the way there measures only ${less.toFixed(1)}% shorter.`
      : `Aboard, the way there measures ${short < 0.1 ? Number(short.toPrecision(1)) : about(short)} light years, not ${far(ly)}.`;
    const age = (y: number) => Math.round(30 + y);
    const both = 'You and your twin are both 30 at launch. When you arrive,';
    twin.textContent = trip.aboard >= 70 ? `No one would live to arrive: it takes ${about(trip.aboard)} years even aboard.`
      : trip.home < 70 ? `${both} your twin is ${age(trip.home)} and you are ${age(trip.aboard)}.`
      : `${both} you are ${age(trip.aboard)}. Your twin ${trip.home < 1000 ? 'has not lived to see it' : 'has been dead for thousands of years'}.`;
    const times = trip.slow < 1.1 ? trip.slow.toFixed(3) : trip.slow < 10 ? trip.slow.toFixed(1).replace(/\.0$/, '') : Math.round(trip.slow).toLocaleString('en-GB');
    told(`Seen from home, your clock runs ${times} times slower. Nothing here goes faster than light.`);
    // "Surprise me" is one place and one speed together
    press((b) => Math.abs(Number(b.dataset.v) - Number(slider.value)) < 0.005 && (!b.dataset.surprise || goal === goals[1]));
    for (const b of goals) b.setAttribute('aria-pressed', String(b === goal));
  };
  for (const b of presets.filter((x) => x.dataset.v)) b.addEventListener('click', () => { if (b.dataset.surprise) goal = goals[1]; slider.value = b.dataset.v!; draw(); });
  for (const b of goals) b.addEventListener('click', () => { goal = b; draw(); });
  return { draw, back: () => { goal = goals[0]; } };
}

export function fuel({ host, slider, value, presets, press, told }: Parts): Control {
  const stack = find<SVGGElement>(host, '[data-stack]'), nose = find<SVGGElement>(host, '[data-nose]');
  const [tFuel, tTank, tCargo] = [...host.querySelectorAll<SVGTextElement>('[data-part]')];
  const big = find<HTMLElement>(host, '[data-big]'), after = find<HTMLElement>(host, '[data-after]'), real = find<HTMLElement>(host, '[data-real-one]');
  const button = find<HTMLButtonElement>(host, '[data-launch]');
  const AS: Record<string, { v: string; f: Burn; n: number }> = { falcon: { v: '9.4', f: 'k', n: 2 }, saturn: { v: '12.5', f: 'm', n: 3 } };
  const picked: { burn: Burn; stages: number } = { burn: 'h', stages: 1 };
  const NS = 'http://www.w3.org/2000/svg';
  const make = (tag: string, at: Record<string, string | number>, into: Element) => {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(at)) e.setAttribute(k, String(v));
    into.append(e);
    return e as SVGElement;
  };
  const pc = (x: number) => (x * 100 < 10 ? (x * 100).toFixed(1) : String(Math.round(x * 100))) + '%';
  const rocketG = find<SVGGElement>(host, '[data-rocket]'), sky = find<SVGRectElement>(host, '[data-sky]'), ground = find<SVGGElement>(host, '[data-ground]');
  const earth = find<SVGCircleElement>(host, '[data-curve]'), stars = find<SVGPathElement>(host, '[data-stars]'), moon = find<SVGGElement>(host, '[data-moon]');
  const legend = find<SVGGElement>(host, '[data-legend]'), [sFar, sWhat] = [...host.querySelectorAll<SVGTextElement>('[data-flight]')];
  let stages: { g: SVGElement; tank: SVGElement; full: number; bottom: number }[] = [];
  let flame: SVGElement, queued = 0, tall = 100;
  let flight = { speed: 9.4, reached: 9.4, ok: true };
  const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
  const mix = (a: number[], b: number[], t: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(' ')})`;
  // `done` counts stages burned; anything past the last one is what happens afterwards
  const fly = (done: number) => {
    const n = stages.length, last = n - 1, going = done > 0;
    const climb = clamp01(done / n), after = clamp01((done - n) / 1.6);
    const up = flight.ok && flight.speed < 9.3, stays = flight.ok && !up, falls = !stays;
    stages.forEach((q, i) => {
      const used = clamp01(done - i), gone = i < last ? clamp01((done - i - 1) * 1.6) : 0;
      q.tank.setAttribute('y', String(q.bottom - q.full * (1 - used)));
      q.tank.setAttribute('height', String(q.full * (1 - used)));
      // an emptied stage takes its own engine with it
      q.g.setAttribute('transform', gone ? `translate(${-gone * 22} ${gone * 130}) rotate(${-gone * 40} 0 ${q.bottom})` : '');
      q.g.style.opacity = gone ? String(1 - gone * gone) : '';
    });
    const now = Math.min(last, Math.floor(done)), lit = going && done < n;
    flame.style.display = lit ? '' : 'none';
    if (lit) flame.setAttribute('transform', `translate(0 ${stages[now].bottom + 8}) scale(1 ${0.85 + 0.3 * Math.random()})`);
    // off the pad, then leaning over towards level; a rocket too slow to stay up tips on over and comes back
    const off = clamp01(done / 1.2), lean = up || (stays && flight.speed < 9.3) ? 0 : clamp01((done - 0.4) / (n - 0.4));
    const x = 70 + 90 * lean + (falls && !up ? 90 * after : 0);
    let y = 232 - 40 * off * (tall < 140 ? 1 : 0.3);
    let turn = up ? 180 * clamp01((after - 0.3) / 0.5) : 75 * lean;
    if (flight.speed < 9.3 && !up) turn = 75 * lean;
    if (falls) { turn += up ? 0 : 90 * after; y += after * after * 90; }
    rocketG.setAttribute('transform', `translate(${x} ${y}) rotate(${turn} 0 ${-tall / 2}) scale(${1 - 0.3 * climb})`);
    sky.setAttribute('fill', mix([35, 64, 107], [5, 5, 9], clamp01(climb * 1.3) * (falls ? 1 - after : 1)));
    stars.style.opacity = String(going ? clamp01(climb * 1.6 - 0.4) * (falls ? 1 - after * 0.7 : 1) : 0);
    ground.setAttribute('transform', `translate(0 ${done * 220})`);
    earth.setAttribute('cy', String(900 - 75 * clamp01((done - 0.3) / (n * 0.7)) + (falls ? 110 * after : 0))); // the curve sinks as the blue comes back
    moon.style.opacity = String(stays && flight.speed >= 12.4 ? after : 0);
    legend.style.display = going ? 'none' : '';
    const speedNow = flight.reached * climb;
    sFar.textContent = going ? `${speedNow.toFixed(!flight.ok && flight.speed - flight.reached < 0.095 ? 2 : 1)} of ${flight.speed.toFixed(1)} km/s` : '';
    sWhat.textContent = !going ? '' : done < n ? (n > 1 ? `Stage ${now + 1} of ${n}` : 'Climbing')
      : !flight.ok ? 'Tanks dry. Falls back' : up ? 'Up, then back down' : flight.speed >= 12.4 ? 'Off to the Moon' : 'In orbit';
  };
  const draw = () => {
    cancelAnimationFrame(queued);
    const speed = Number(slider.value), r = rocket(speed, picked.burn, picked.stages), tonnes = r.cargo ? 1 / r.cargo : 0, vast = tonnes > 200;
    value.textContent = `${speed.toFixed(1)} km a second`;
    flight = { speed, reached: r.reached, ok: r.cargo > 0 };
    stack.textContent = '';
    // the cargo stays one tonne, so the rocket is drawn bigger the more it takes to lift it
    const size = r.cargo ? clamp01((Math.log10(tonnes) - 1) / 2) : 1;
    tall = 80 + 110 * size;
    const width = 30 + 28 * size, x = -width / 2;
    let y = 0;
    const body = r.each.reduce((n, q) => n + q.share, 0), heights = r.each.map((q) => (q.share / body) * tall);
    const groups: SVGElement[] = [];
    // drawn from the top down, so each stage hides the engine of the one above until it falls away
    const tops = heights.map((_, i) => -heights.slice(0, i + 1).reduce((a, b) => a + b, 0));
    stages = [];
    for (let i = r.each.length - 1; i >= 0; i--) {
      const h = heights[i], bottom = tops[i] + h, g = make('g', {}, stack);
      const bells = i ? 1 : Math.max(2, Math.min(5, Math.round(2 + 3 * size)));
      for (let k = 0; k < bells; k++) {
        const cx = x + ((k + 0.5) * width) / bells, half = Math.min(6, (width / bells) * 0.45);
        make('path', { d: `M${cx - half * 0.5} ${bottom}L${cx - half} ${bottom + 9}h${half * 2}L${cx + half * 0.5} ${bottom}z`, class: 'ti-bell' }, g);
      }
      if (!i) make('path', { d: `M${x} ${-Math.min(h, 34)}L${x - 13} 4H${x}zM${-x} ${-Math.min(h, 34)}L${-x + 13} 4H${-x}z`, class: 'ti-fins' }, g);
      make('rect', { x, y: tops[i], width, height: h, rx: 2, class: 'ti-hull' }, g);
      // a window cut in the side, to see what is left in the tank
      const inset = Math.min(6, width * 0.16), room = Math.max(0, h - 5), full = room * (1 - r.each[i].dry * 2);
      make('rect', { x: x + inset, y: tops[i] + 2.5, width: width - 2 * inset, height: room, rx: 3, class: 'ti-window' }, g);
      const tank = make('rect', { x: x + inset, y: bottom - 2.5 - full, width: width - 2 * inset, height: full, class: r.cargo ? 'ti-fuelpart' : 'ti-nogo' }, g);
      stages[i] = { g, tank, full, bottom: bottom - 2.5 };
      groups.push(g);
    }
    y = tops[tops.length - 1];
    nose.setAttribute('transform', `translate(0 ${y})`);
    flame = make('path', { d: `M${-width / 2.4} 0Q0 ${44} ${width / 2.4} 0z`, class: 'ti-flame' }, stack);
    fly(0);
    tFuel.textContent = r.cargo ? `Fuel and oxygen ${pc(r.fuel)}` : 'No room left';
    tTank.textContent = r.cargo ? `Tanks, engines ${pc(1 - r.fuel - r.cargo)}` : 'for any cargo';
    tCargo.textContent = !r.cargo ? '' : vast ? 'Cargo under 1%' : `Cargo ${pc(r.cargo)}`;
    for (const k of host.querySelectorAll<SVGElement>('[data-key]')) k.style.display = r.cargo ? '' : 'none';
    big.textContent = !r.cargo ? 'Not quite' : vast ? 'Barely' : `${tonnes < 10 ? tonnes.toFixed(1) : tonnes < 100 ? Math.round(tonnes) : Number(tonnes.toPrecision(2))} tonnes`;
    after.textContent = !r.cargo ? `With tanks we can build today it gains only ${r.reached.toFixed(speed - r.reached < 0.095 ? 2 : 1)} of the ${speed.toFixed(1)} km a second, even carrying nothing.`
      : vast ? 'Hundreds of tonnes must leave the ground for each tonne of cargo.' : 'must leave the ground for every tonne of cargo that arrives.';
    const one = picked.stages === 1;
    told(!r.cargo ? 'Change the fuel, or drop the empty tanks on the way by building it in stages.'
      : vast ? 'Almost all of it is fuel and tank, so a slightly better engine would change the sum a great deal.'
      : one ? `In one piece, ${pc(r.fuel)} of it is fuel and oxygen, and the empty tanks go all the way.${picked.burn === 'm' ? ' One piece burns one fuel: this one burns kerosene.' : ''}`
      : `In ${picked.stages === 2 ? 'two' : 'three'} stages, each drops its empty tanks, so there is less dead weight to push.`);
    const is = (k: string) => Math.abs(Number(AS[k].v) - speed) < 0.05 && AS[k].f === picked.burn && AS[k].n === picked.stages;
    real.textContent = is('saturn') ? 'The real Saturn V: about 65 tonnes on the pad for each tonne sent towards the Moon.'
      : is('falcon') ? 'The real Falcon 9, thrown away after one flight: about 24 tonnes on the pad for each tonne put in low orbit.' : '';
    // its room is kept, so the buttons under it stay under the finger
    const box = real.parentElement as HTMLDetailsElement;
    box.style.visibility = real.textContent ? '' : 'hidden';
    if (!real.textContent) box.open = false;
    press((b) => (b.dataset.as ? is(b.dataset.as) : b.dataset.v ? Math.abs(Number(b.dataset.v) - speed) < 0.05 : b.dataset.f ? b.dataset.f === picked.burn : Number(b.dataset.n) === picked.stages));
    button.textContent = 'Launch';
  };
  button.addEventListener('click', () => {
    draw();
    const all = stages.length, end = all + 1.8;
    button.textContent = 'Launch again';
    if (still()) { fly(end); return; }
    const from = performance.now();
    const step = (now: number) => {
      const done = Math.min(end, (now - from) / 1500);
      fly(done);
      if (done < end) queued = requestAnimationFrame(step);
    };
    queued = requestAnimationFrame(step);
  });
  for (const b of presets) b.addEventListener('click', () => {
    const as = AS[b.dataset.as ?? ''];
    if (as) { slider.value = as.v; picked.burn = as.f; picked.stages = as.n; }
    if (b.dataset.v) slider.value = b.dataset.v;
    if (b.dataset.f) picked.burn = b.dataset.f as Burn;
    if (b.dataset.n) picked.stages = Number(b.dataset.n);
    draw();
  });
  return { draw, back: () => { picked.burn = 'h'; picked.stages = 1; } };
}
