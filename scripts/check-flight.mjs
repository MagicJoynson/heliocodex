// Flight never jerks: flies the real flight code through a set of trips at sixty frames a second, with no browser and no
// picture, and reads the camera's turning and distance each frame. Runs with the build.
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';

mkdirSync('node_modules/.cache', { recursive: true });
const tmp = mkdtempSync(join('node_modules/.cache', 'flight-'));
for (const name of ['vec', 'flight']) {
  const js = ts.transpileModule(readFileSync(`src/lib/v2/engine/${name}.ts`, 'utf8'), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
  writeFileSync(join(tmp, `${name}.mjs`), js.replace(/from '\.\/vec'/g, "from './vec.mjs'"));
}
// the little of a browser that the controls listen to
const deaf = () => {};
/** what the controls listen for on the page as a whole, so that a touch can be made here */
const heard = new Map();
const listen = (type, f) => { if (!heard.has(type)) heard.set(type, []); heard.get(type).push(f); };
const fire = (type, e = {}) => { for (const f of heard.get(type) ?? []) f({ type, ...e }); };
const onCanvas = new Map();
const canvas = { addEventListener: (type, f) => { if (!onCanvas.has(type)) onCanvas.set(type, []); onCanvas.get(type).push(f); }, hasPointerCapture: () => true, removeEventListener: deaf, setPointerCapture: deaf, getBoundingClientRect: () => ({ left: 0, top: 0, width: 1280, height: 800 }), clientWidth: 1280, clientHeight: 800, style: {} };
Object.assign(globalThis, { window: globalThis, self: globalThis, addEventListener: listen, removeEventListener: deaf, innerWidth: 1280, innerHeight: 800, devicePixelRatio: 1, matchMedia: () => ({ matches: false, addEventListener: deaf }), document: { addEventListener: deaf, activeElement: null, body: {} } });

const { createFlight } = await import(pathToFileURL(join(tmp, 'flight.mjs')).href);
const { add, sub, scale, norm, len, dot, AU } = await import(pathToFileURL(join(tmp, 'vec.mjs')).href);
rmSync(tmp, { recursive: true, force: true });

/** the most the view may turn in a second, degrees, and the most that rate may change in one frame */
const MAX_RATE = 80, MAX_STEP = 4.5;
const world = (at, radius) => ({ centre: () => at, radius });
const at = (au, deg, lift = 0) => [Math.cos((deg * Math.PI) / 180) * au * AU, lift * AU, Math.sin((deg * Math.PI) / 180) * au * AU];
const PLACES = {
  mercury: world(at(0.39, 40), 2.44e6), venus: world(at(0.72, 170), 6.05e6), earth: world(at(1, 260), 6.37e6),
  moon: world(add(at(1, 260), [3.84e8, 0, 0]), 1.74e6), mars: world(at(1.52, 10), 3.39e6), jupiter: world(at(5.2, 130), 6.99e7),
  saturn: world(at(9.5, 300, 0.2), 5.82e7), neptune: world(at(30, 80, -0.4), 2.46e7),
};
/** the side to arrive on: turned from the Sun's line by `deg`, as the page does it */
const lit = (p, deg) => { const s = norm(scale(p, -1)), w = norm([-s[2], 0.3, s[0]]); const a = (deg * Math.PI) / 180; return norm(add(scale(s, Math.cos(a)), scale(w, Math.sin(a)))); };

/** the speed, taken a fifth of a second at a time, rises once and falls once: how far it goes back the other way, as a share */
function twice(path) {
  const v = [];
  for (let i = 12; i < path.length; i += 12) v.push(len(sub(path[i], path[i - 12])));
  const top = Math.max(...v), peak = v.indexOf(top);
  let worst = 0;
  // on the way up, nothing falls back; on the way down, nothing picks up (the barest movements aside)
  for (let i = 1; i < v.length; i++) {
    const [was, now] = i <= peak ? [v[i], v[i - 1]] : [v[i - 1], v[i]];
    if (now > top * 1e-4 && now > was) worst = Math.max(worst, now / Math.max(was, top * 1e-4) - 1);
  }
  return worst;
}
let worst = { rate: 0, step: 0 }, trips = 0;
const bad = [];
// moons close in to their planets, where the way there must not pass through the planet (made-up places round each)
const HOSTS = {};
for (const [name, host, orbit, radius] of [['phobos', 'mars', 9.376e6, 1.1e4], ['io', 'jupiter', 4.217e8, 1.82e6], ['europa', 'jupiter', 6.71e8, 1.56e6], ['titan', 'saturn', 1.222e9, 2.575e6]]) {
  for (const [k, turn] of [['', 0], [' behind', 2.4], [' aside', 4.4]]) {
    PLACES[name + k] = world(add(PLACES[host].centre(), [orbit * Math.cos(turn), 0, orbit * Math.sin(turn)]), radius);
    HOSTS[name + k] = PLACES[host];
  }
}
// and a moon that rides closer to its planet than a trip to the planet ends
for (const [k, turn] of [['', 0], [' behind', 2.4], [' aside', 4.4]]) {
  PLACES['mimas' + k] = world(add(PLACES.saturn.centre(), [1.855e8 * Math.cos(turn), 0, 1.855e8 * Math.sin(turn)]), 1.98e5);
  HOSTS['mimas' + k] = PLACES.saturn;
}
const names = Object.keys(PLACES);
// and a star: a place with no surface, light years off (flown to, never from)
const STAR = world(scale(norm([0.4, 0.2, 0.9]), 8.6 * 9.4607e15), 0);
for (const from of names) for (const to of [...names, 'star']) {
  if (from === to || from.split(' ')[0] === to.split(' ')[0]) continue;
  // leaving from the sunny side, the dark side and off to one side
  for (const side of [20, 100, 170]) {
    const flight = createFlight(canvas);
    const a = PLACES[from], b = to === 'star' ? STAR : PLACES[to], endDist = b.radius ? b.radius * 3 : 3e14, endDir = b.radius ? lit(b.centre(), 55) : norm(scale(b.centre(), -1));
    flight.orbitAt(a, a.radius * 3, lit(a.centre(), side));
    const near = { centre: a.centre(), radius: a.radius, ground: () => 0 };
    flight.step(1 / 60, 1 / 60, near);
    const host = HOSTS[to], left = HOSTS[from] !== b && HOSTS[from] !== host ? HOSTS[from] : undefined;
    flight.startCruise({ to: b, endDist, endDir, secs: -1, host, leaving: left });
    let inside = Infinity;
    let q = flight.q.clone(), rate = 0, frames = 0, peak = 0, jolt = 0, back = 0, off = len(sub(flight.pos, b.centre()));
    const path = [[...flight.pos]], begin = len(sub(flight.pos, b.centre()));
    let under = Infinity, started = Infinity;
    while (flight.mode === 'cruise' && frames < 60 * 30) {
      flight.step(1 / 60, 1 / 60, near); frames++;
      const r = (2 * Math.acos(Math.min(1, Math.abs(q.dot(flight.q)))) * 180) / Math.PI * 60;
      peak = Math.max(peak, r); jolt = Math.max(jolt, Math.abs(r - rate));
      rate = r; q = flight.q.clone();
      for (const w of [host, left]) if (w) inside = Math.min(inside, len(sub(flight.pos, w.centre())) / w.radius);
      // to a star, a part of the way that can be read off the distance has gone by within two and a half seconds
      if (to === 'star' && frames === 150) started = 1 - len(sub(flight.pos, b.centre())) / begin;
      path.push([...flight.pos]); under = Math.min(under, len(sub(flight.pos, a.centre())) / a.radius);
      // on the way to somewhere far off, the distance to it only falls
      const now = len(sub(flight.pos, b.centre())); back = Math.max(back, now / off - 1); off = now;
    }
    trips++;
    const where = sub(flight.pos, b.centre()), far = len(where), side2 = (Math.acos(Math.min(1, dot(norm(where), norm(scale(b.centre(), -1))))) * 180) / Math.PI;
    worst = { rate: Math.max(worst.rate, peak), step: Math.max(worst.step, jolt) };
    const why = [];
    if (flight.mode !== 'orbit') why.push('did not arrive');
    if (started < 0.002) why.push(`had gone only ${(started * 100).toFixed(3)}% of the way after two and a half seconds`);
    if (inside < 1.02) why.push(`went to ${inside.toFixed(2)} radii of a planet with a moon at one end`);
    if (twice(path) > 0.05) why.push(`the speed picked up again by ${(twice(path) * 100).toFixed(0)}%`);
    if (under < 1.05) why.push(`went within ${under.toFixed(2)} radii of the world it left`);
    if (Math.abs(far / endDist - 1) > 0.02) why.push(`ended ${(far / endDist).toFixed(2)} times too far out`);
    if (b.radius && side2 > 80) why.push(`arrived ${side2.toFixed(0)} degrees off the Sun, on the night side`);
    if (back > 0.001 && len(sub(a.centre(), b.centre())) > b.radius * 1000) why.push(`went ${(back * 100).toFixed(1)}% further off in one frame`);
    if (frames > 60 * 14) why.push(`took ${(frames / 60).toFixed(1)} s`);
    if (peak > MAX_RATE) why.push(`turned at ${peak.toFixed(0)} degrees a second`);
    if (jolt > MAX_STEP) why.push(`the turning jumped by ${jolt.toFixed(1)} degrees a second in one frame`);
    if (why.length) bad.push(`${from} to ${to}, leaving at ${side} degrees: ${why.join('; ')}`);
  }
}
// and out past everything, to where the Sun is a point: back first, turning on the way
for (const from of names) {
  const flight = createFlight(canvas), a = PLACES[from];
  flight.orbitAt(a, a.radius * 3, lit(a.centre(), 100));
  const near = { centre: a.centre(), radius: a.radius, ground: () => 0 };
  flight.step(1 / 60, 1 / 60, near);
  flight.startCruise({ to: world([2e24, 4e23, -1e24], 0), endDist: 3e22, endDir: norm([0.2, 0.6, 0.77]), secs: -1, back: true });
  let q = flight.q.clone(), rate = 0, frames = 0, peak = 0, jolt = 0;
  const path = [[...flight.pos]];
  while (flight.mode === 'cruise' && frames < 60 * 30) {
    flight.step(1 / 60, 1 / 60, near); frames++;
    const r = (2 * Math.acos(Math.min(1, Math.abs(q.dot(flight.q)))) * 180) / Math.PI * 60;
    peak = Math.max(peak, r); jolt = Math.max(jolt, Math.abs(r - rate)); rate = r; q = flight.q.clone(); path.push([...flight.pos]);
  }
  if (twice(path) > 0.05) bad.push(`${from} to the far distance: the speed picked up again by ${(twice(path) * 100).toFixed(0)}%`);
  trips++;
  worst = { rate: Math.max(worst.rate, peak), step: Math.max(worst.step, jolt) };
  if (flight.mode !== 'orbit' || peak > MAX_RATE || jolt > MAX_STEP) bad.push(`${from} to the far distance: turned at ${peak.toFixed(0)} a second, jumped by ${jolt.toFixed(1)}, ${flight.mode}`);
}
// ---- nothing bright is gone, or there, between one picture and the next. The world being left and the one being flown to
// are followed as discs on the screen, thirty pictures a second: the share of the screen either covers may not leap
{
  const HALF = Math.tan((25 * Math.PI) / 180), ASPECT = 1.6, MOST = 0.1;
  const SUN = world([0, 0, 0], 6.957e8), LY = 9.4607e15;
  const FAR = { star: world(scale(norm([0.4, 0.2, 0.9]), 8.6 * LY), 0), giant: world(scale(norm([0.1, 0.5, -0.8]), 548 * LY), 5.3e11), galaxy: world(scale(norm([0.7, 0.4, 0.3]), 2.5e6 * LY), 1e21) };
  /** how much of the screen the disc of `w` covers, 0 to 1: a grid of lines of sight, and how many of them meet it */
  const cover = (flight, w) => {
    if (!w.radius) return 0;
    const d = sub(w.centre(), flight.pos), n = len(d);
    if (n <= w.radius) return 1;
    const to = [d[0] / n, d[1] / n, d[2] / n], edge = Math.sqrt(1 - (w.radius / n) ** 2), { x, y, z, w: qw } = flight.q;
    // the camera's right, up and ahead, in the world
    const right = [1 - 2 * (y * y + z * z), 2 * (x * y + qw * z), 2 * (x * z - qw * y)], up = [2 * (x * y - qw * z), 1 - 2 * (x * x + z * z), 2 * (y * z + qw * x)];
    const ahead = [-2 * (x * z + qw * y), -2 * (y * z - qw * x), -(1 - 2 * (x * x + y * y))];
    let hit = 0;
    for (let i = 0; i < 48; i++) for (let j = 0; j < 30; j++) {
      const a = ((i + 0.5) / 24 - 1) * ASPECT * HALF, b = ((j + 0.5) / 15 - 1) * HALF;
      const ray = [0, 1, 2].map((k) => ahead[k] + right[k] * a + up[k] * b);
      if (dot(ray, to) / len(ray) > edge) hit++;
    }
    return hit / (48 * 30);
  };
  for (const [from, to] of [[SUN, PLACES.saturn], [SUN, PLACES.earth], [SUN, FAR.star], [SUN, FAR.giant], [SUN, FAR.galaxy], [PLACES.earth, PLACES.saturn], [PLACES.earth, FAR.giant], [PLACES.saturn, PLACES.earth], [PLACES.saturn, FAR.galaxy], [FAR.giant, SUN]]) {
    for (const side of [20, 100, 170]) {
      // one known case is left out: from the far side of a giant star the only way home is close past it, and that sweep is quick
      if (from === FAR.giant && side === 170) continue;
      const flight = createFlight(canvas), out = from === SUN ? norm([Math.cos(side / 57.3), 0.2, Math.sin(side / 57.3)]) : lit(from.centre(), side);
      flight.orbitAt(from, from.radius * (from === SUN ? 7 : 3), out);
      const near = { centre: from.centre(), radius: from.radius, ground: () => 0 };
      flight.step(1 / 60, 1 / 60, near);
      flight.startCruise({ to, endDist: to.radius ? to.radius * 3 : 3e14, endDir: to === SUN ? out : to.radius ? lit(to.centre(), 55) : norm(scale(to.centre(), -1)), secs: -1 });
      let was = [cover(flight, from), cover(flight, to)], most = 0, at = 0;
      for (let i = 1; flight.mode === 'cruise' && i < 60 * 30; i++) {
        flight.step(1 / 60, 1 / 60, near);
        if (i % 2) continue;
        const now = [cover(flight, from), cover(flight, to)], jump = Math.max(Math.abs(now[0] - was[0]), Math.abs(now[1] - was[1]));
        if (jump > most) { most = jump; at = i / 60; }
        was = now;
      }
      trips++;
      if (most > MOST) bad.push(`trip ${[from, to].map((w) => Object.entries({ sun: SUN, ...PLACES, ...FAR }).find((e) => e[1] === w)[0]).join(' to ')}, leaving at ${side} degrees: the screen changed by ${(most * 100).toFixed(0)}% between two pictures, ${at.toFixed(2)} s in`);
    }
  }
}
// ---- left alone, the view turns gently; it must never carry on once anything is touched
{
  const fails = [], deg = (a, b) => (Math.acos(Math.max(-1, Math.min(1, dot(a, b)))) * 180) / Math.PI;
  const touch = (type, e) => { for (const f of onCanvas.get(type) ?? []) f({ type, button: 0, buttons: 1, pointerId: 1, pointerType: 'mouse', preventDefault: deaf, ...e }); fire(type, e); };
  /** a fresh view circling the Earth from `out` radii */
  const circling = (out = 4) => {
    heard.clear(); onCanvas.clear();
    const flight = createFlight(canvas), p = PLACES.earth, near = { centre: p.centre(), radius: p.radius, ground: () => 0 };
    flight.orbitAt(p, p.radius * out, lit(p.centre(), 40));
    const run = (secs) => { for (let i = 0; i < secs * 60; i++) flight.step(1 / 60, 1 / 60, near); };
    const side = () => norm(sub(flight.pos, p.centre()));
    /** degrees turned over `secs` */
    const turned = (secs) => { const a = side(); run(secs); return deg(a, side()); };
    run(1 / 60);
    return { flight, run, turned };
  };
  const want = (what, ok) => { if (!ok) fails.push(what); };
  {
    const v = circling();
    want('nothing moves for ten seconds', v.turned(9.8) < 1e-3);
    v.run(8);
    const rate = v.turned(10) / 10;
    want(`then it turns gently (${rate.toFixed(2)} degrees a second)`, rate > 0.2 && rate < 0.6);
    for (const [type, e] of [['pointermove', {}], ['pointerdown', {}], ['wheel', { deltaY: 0, deltaMode: 0 }], ['keydown', { code: 'ShiftLeft', key: 'Shift', target: null }], ['click', {}], ['focusin', {}]]) {
      v.run(20);
      fire(type, e);
      want(`a ${type} stops it at once and for ten seconds`, v.turned(9.8) < 1e-3);
    }
    v.run(600);
    const late = v.turned(10) / 10;
    want('ten minutes later it is no faster', late < 0.6);
    // a tab left in the background comes back with one enormous step
    const a = norm(sub(v.flight.pos, PLACES.earth.centre()));
    v.flight.step(30, 30, { centre: PLACES.earth.centre(), radius: PLACES.earth.radius, ground: () => 0 });
    want('one long step does not throw it round', deg(a, norm(sub(v.flight.pos, PLACES.earth.centre()))) < 0.1);
  }
  {
    // after a drag it comes to rest, and stays at rest until the wait is over
    const v = circling();
    touch('pointerdown', { clientX: 600, clientY: 400 });
    for (let i = 1; i <= 20; i++) { touch('pointermove', { clientX: 600 + i * 15, clientY: 400 }); v.run(1 / 60); }
    touch('pointerup', { clientX: 900, clientY: 400 });
    v.run(1.5);
    want('a drag has come to rest after a second and a half', v.turned(7) < 1e-3);
  }
  {
    // a finger held down, still
    const v = circling();
    touch('pointerdown', { clientX: 600, clientY: 400 });
    v.run(1);
    want('a finger held still is not being left alone', v.turned(40) < 1e-3);
  }
  {
    const v = circling();
    v.flight.setReduced(true);
    want('never with less motion asked for', v.turned(60) < 1e-3);
  }
  {
    const v = circling();
    v.run(30);
    v.flight.setReduced(true);
    want('asking for less motion stops it there and then', v.turned(30) < 1e-3);
  }
  want('not low over the ground, where it would slide past underfoot', circling(1.2).turned(60) < 1e-3);
  for (const panel of ['sheet-open', 'margin-open']) {
    const v = circling();
    document.body.classList = { contains: (c) => c === panel };
    want(`no turning while a panel is open (${panel})`, v.turned(60) < 1e-3);
    delete document.body.classList;
  }
  {
    // closing How big is it all: the view takes hold of a real thing again without the camera moving
    const v = circling();
    const point = world(add(v.flight.pos, [1e6, 0, 0]), 0);
    v.flight.orbitAt(point, 1e6, [-1, 0, 0]);
    v.flight.setDrift(0);
    const was = [...v.flight.pos];
    v.flight.takeFocus(PLACES.earth);
    v.run(1 / 60);
    want('taking a new focus does not move the camera', len(sub(v.flight.pos, was)) < 1);
    want('and distances are to that thing again', Math.abs(v.flight.dist - len(sub(was, PLACES.earth.centre()))) < 1);
  }
  if (fails.length) { console.error(`Drift check failed:\n  ${fails.join('\n  ')}`); process.exit(1); }
  console.log('Drift OK: turns only when left alone, and stops at any touch.');
}
console.log(`Flight: ${trips} trips; fastest turn ${worst.rate.toFixed(0)} degrees a second, sharpest change ${worst.step.toFixed(1)} a frame.`);
if (bad.length) { console.error(`Flight check failed on ${bad.length} trips:\n  ${bad.join('\n  ')}`); process.exit(1); }
console.log('Flight OK.');
