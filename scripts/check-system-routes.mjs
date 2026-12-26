// Every flight between two places in a planet system, sampled: none may pass through a planet or its star.
import { createServer } from 'vite';

const vite = await createServer({ configFile: false, logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' });
const { createPlanetSystems } = await vite.ssrLoadModule('/src/lib/v2/engine/planet-systems.ts');
const s = createPlanetSystems({ scene: null, sharp: true });
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], len = (a) => Math.hypot(...a);
const half = Math.tan((55 * Math.PI) / 360);
let flights = 0;
const turns = [];
const bad = [];
const ids = s.ids(), systems = ids.filter((id) => !id.includes('.'));
// three dates, so the planets are met in different places
for (const jd0 of [2461400, 2461437.3, 2461988.9]) for (const wide of [true, false]) for (const sys of systems) {
  const planets = ids.filter((id) => id.startsWith(`${sys}.`));
  const at = (id) => s.pos(id, jd0), add = (a, d, k) => [a[0] + d[0] * k, a[1] + d[1] * k, a[2] + d[2] * k];
  const view = planets.length ? s.overview(sys, jd0) : null;
  const starts = view ? [['the whole system', add(at(sys), view.dir, (view.reach * 1.12) / (half * (wide ? 1 : 0.46)))]] : [];
  for (const id of planets) starts.push([id, add(at(id), s.arrival(id, jd0, wide), s.radius(id) * 3.6)], [`${id} (from behind)`, add(at(id), s.towardsStar(id, jd0, wide), s.radius(id) * 3.6)]);
  for (const [name, from] of starts) for (const to of planets) {
    if (name.startsWith(`${to} `) || name === to) continue;
    const dist = s.radius(to) * 3.6, path = s.route(to, from, s.arrival(to, jd0, wide), dist, () => jd0);
    flights++;
    // how fast the view turns, frame by frame, over the nine seconds
    let last = null;
    for (let k = 0; k <= 540; k++) {
      const { look } = path.at(k / 540), n = len(look), d = [look[0] / n, look[1] / n, look[2] / n];
      if (last) { const a = (Math.acos(Math.min(1, d[0] * last[0] + d[1] * last[1] + d[2] * last[2])) * 180) / Math.PI; turns.push([a * 60, `${name} -> ${to} ${wide ? 'wide' : 'tall'} ${(k / 540).toFixed(2)}`]); }
      last = d;
    }
    let worst = null;
    for (let k = 1; k <= 3000; k++) {
      const { p } = path.at(k / 3000);
      for (const b of [sys, ...planets]) {
        const d = len(sub(p, s.pos(b, jd0))) / s.radius(b);
        if (d < 1.15 && (!worst || d < worst.d)) worst = { b, d, t: k / 3000 };
      }
    }
    if (worst) bad.push(`${name} -> ${to} (${wide ? 'wide' : 'tall'}, ${jd0}): within ${worst.d.toFixed(2)} radii of ${worst.b} at ${worst.t.toFixed(2)}`);
  }
}
// and from far outside, all in one flight: in from the Sun's side, and in from another system
let far = 0;
for (const jd0 of [2461400, 2461988.9]) for (const to of ids.filter((id) => id.includes('.'))) {
  const other = s.pos(systems.find((x) => !to.startsWith(`${x}.`)), jd0);
  for (const [name, from] of [['the Sun', [1.4e12, 2e11, 3e11]], ['another system', other]]) {
    const dist = s.radius(to) * 3.6, path = s.route(to, from, s.arrival(to, jd0, true), dist, () => jd0, {});
    far++;
    const sys = to.split('.')[0];
    let worst = null;
    for (let k = 1; k <= 6000; k++) {
      const { p, look } = path.at(k / 6000);
      if (!(len(look) > 0) || !p.every(Number.isFinite)) { bad.push(`${name} -> ${to}: no way at ${(k / 6000).toFixed(2)}`); break; }
      for (const b of [sys, ...ids.filter((id) => id.startsWith(`${sys}.`))]) { const d = len(sub(p, s.pos(b, jd0))) / s.radius(b); if (d < 1.15 && (!worst || d < worst.d)) worst = { b, d, t: k / 6000 }; }
    }
    if (worst) bad.push(`${name} -> ${to} (from far, ${jd0}): within ${worst.d.toFixed(2)} radii of ${worst.b} at ${worst.t.toFixed(2)}`);
    if (!path.far || path.secs > 20) bad.push(`${name} -> ${to}: not one flight under 20 s (${path.secs.toFixed(1)} s)`);
  }
}
await vite.close();
turns.sort((a, b) => b[0] - a[0]);
console.log(`Fastest turn ${turns[0][0].toFixed(0)} degrees a second (${turns[0][1]}); ${turns.filter((x) => x[0] > 90).length} frames over 90.`);
console.log(`Routes: ${flights} flights and ${far} from far, ${bad.length} pass through something.`);
for (const b of bad.slice(0, Number(process.env.SHOW ?? 20))) console.log(`  ${b}`);
if (bad.length) process.exit(1);
