/** A trip must end looking exactly as the circling that follows it looks: no jump as one hands over to the other.
 *  Flies each kind of trip with an arrival turned about the line of sight, and compares the camera before and after.
 *  Run: npm run test:handover */
import { createFlight, type Cruise, type Focus } from './flight';
import type { V3 } from './vec';

class El extends EventTarget { clientWidth = 1440; clientHeight = 900; setPointerCapture() {} releasePointerCapture() {} hasPointerCapture() { return false; } getBoundingClientRect() { return { left: 0, top: 0, width: 1440, height: 900 }; } }
const g = globalThis as unknown as Record<string, unknown>;
const bus = new EventTarget();
g.addEventListener = bus.addEventListener.bind(bus);
g.document = Object.assign(new EventTarget(), { hidden: false, activeElement: null, body: { classList: { contains: () => false } } });
g.innerWidth = 1440; g.innerHeight = 900;
let clock = 0;
Object.defineProperty(performance, 'now', { value: () => clock });

const AU = 1.496e11, LY = 9.4607e15;
const deg = (a: { angleTo(b: never): number }, b: unknown) => (a.angleTo(b as never) * 180) / Math.PI;
const norm = (v: V3): V3 => { const n = Math.hypot(...v); return [v[0] / n, v[1] / n, v[2] / n]; };
const far = (centre: V3): Focus => ({ centre: () => centre, radius: 0, floor: LY });

// [name, where you start (distance from what you circle), where you go, what kind of trip it is]
const trips: [string, number, V3, number, Partial<Cruise>][] = [
  ['a long way off', 3 * AU, [4000 * LY, 8000 * LY, -6000 * LY], 30 * LY, { secs: -1 }],
  ['behind where you look', 3 * AU, [-500 * LY, -900 * LY, 300 * LY], 3 * LY, { secs: -1 }],
  ['pulled back to', 3 * AU, [0, 0, 1], 5e4 * LY, { secs: -1, back: true }],
  ['a short hop', 3 * AU, [2 * AU, 0, 0], AU, { secs: -1 }],
  ['a set time', 3 * AU, [200 * LY, 100 * LY, 0], 10 * LY, { secs: 6 }],
];
const rolls = [1.6, -4.7, 3, 0];
let bad = 0;
for (const [name, from, to, endDist, more] of trips) for (const roll of rolls) {
  const f = createFlight(new El() as unknown as HTMLCanvasElement);
  f.setReduced(false);
  const home: Focus = { centre: () => [0, 0, 0], radius: 0, floor: 1e9 };
  f.orbitAt(home, from, norm([0.3, 0.4, 0.8]));
  const frame = () => { clock += 50; f.step(0.05, 0.05, { centre: [0, 0, 0], radius: 1, ground: () => 0 }); };
  frame();
  f.startCruise({ to: far(to), endDist, endDir: norm([-to[0], -to[1] + 1, -to[2]]), roll, ...more } as Cruise);
  let last = f.q.clone(), n = 0;
  while (f.mode === 'cruise' && n++ < 2000) { last = f.q.clone(); frame(); }
  const before = f.q.clone();
  frame();
  const at = Math.max(deg(last, before), deg(before, f.q));
  const ok = f.mode !== 'cruise' && at < 1;
  if (!ok) bad++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name.padEnd(24)} turned ${String(roll).padStart(4)}: ${at.toFixed(2)} degrees at the handover`);
}
if (bad) { console.error(`${bad} trips jump as they arrive`); process.exit(1); }
