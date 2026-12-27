import { tritonAt } from './voyager-pass';
import { positionAU, centuriesSinceJ2000 } from '../../orbit';
import { keplerPosition, eclToEngine } from '../atlas/kepler';
import type { Body, KeplerOrbit } from '../atlas/types';
import { AU, eclToWorld, type V3 } from './vec';

/**
 * Halley on its way round in 1986: JPL Horizons' elements for 1P/Halley at 14 March 1986 (JD 2446503.5). A comet's own
 * jets push it off any one orbit, so the catalogue's 1968 elements are about 7 million km out by then. Used in full for
 * the months either side, and eased into the catalogue orbit beyond them
 */
export const HALLEY_1986: KeplerOrbit = {
  type: 'kepler', frame: 'ecliptic-j2000', epochJd: 2446470.958944, aKm: 2683967213, e: 0.9672762507, iDeg: 162.2422023,
  nodeDeg: 58.86005708, periDeg: 111.8656357, mDeg: 0, periodDays: 27757.23, retrograde: true,
};
function halley(o: KeplerOrbit, at: number, out: V3): void {
  const off = Math.abs(at - 2446503.5), share = off < 150 ? 1 : off > 250 ? 0 : (250 - off) / 100;
  keplerPosition(o, 'sun', at, out);
  if (share === 0) return;
  const near = keplerPosition(HALLEY_1986, 'sun', at);
  for (let k = 0; k < 3; k++) out[k] += (near[k] - out[k]) * share;
}

/**
 * Where everything is, on the engine's clock. Heliocentric, metres, engine frame (y = ecliptic
 * north). The clock follows real time unless set; it can run faster or backwards.
 *
 * Positions are worked out on demand and cached for the current tick, so asking for a moon costs
 * one Kepler solve plus its parent's (already cached) position.
 */
export function createSystem(bodies: Body[]) {
  const byId = new Map(bodies.map((b) => [b.id, b]));
  let simMs = Date.now();
  let rate = 1;
  let following = true;
  let tick = 0;
  const cache = new Map<string, { tick: number; p: V3 }>();
  const ecl: V3 = [0, 0, 0];

  // the planets' elements are JPL's fit for 1800 to 2050 and the moons' are fitted for 2000 to 2040;
  // the clock stays between 1800 and 2200, beyond which nothing here means anything
  const MIN = Date.UTC(1800, 0, 1), MAX = Date.UTC(2200, 0, 1);
  const clamp = (t: number) => Math.min(MAX, Math.max(MIN, t));
  function advance(wallSecs: number) {
    if (following && rate === 1) simMs = Date.now();
    else simMs = clamp(simMs + wallSecs * 1000 * rate);
    tick++;
  }
  const jd = () => simMs / 86_400_000 + 2_440_587.5;

  /** Heliocentric position of a body, metres, or null if it is unknown or cannot be placed. */
  function pos(id: string): V3 | null {
    const c = cache.get(id);
    if (c && c.tick === tick) return c.p;
    const b = byId.get(id);
    // a moon whose orbit is known only in size and shape cannot be placed at all
    if (!b || b.orientationUnknown) return null;
    let p: V3 | null = null;
    const o = b.orbit;
    // round Voyager 2's flyby Triton is where JPL puts it: our fitted orbit is for this century
    const flyby = id === 'triton' ? tritonAt(jd()) : null;
    if (flyby) { const n = pos('neptune')!; p = [n[0] + flyby[0], n[1] + flyby[1], n[2] + flyby[2]]; cache.set(id, { tick, p }); return p; }
    if (o.type === 'fixed') p = [0, 0, 0];
    else if (o.type === 'jpl-approx') {
      const a = eclToWorld(positionAU(o.slug, centuriesSinceJ2000(simMs)));
      p = [a[0] * AU, a[1] * AU, a[2] * AU];
    } else if (o.type === 'kepler' && b.parent) {
      const parent = pos(b.parent);
      if (parent) {
        if (id === 'halley') halley(o as KeplerOrbit, jd(), ecl);
        else keplerPosition(o as KeplerOrbit, b.parent, jd(), ecl);
        const e = eclToEngine(ecl[0], ecl[1], ecl[2]);
        p = [parent[0] + e[0] * 1000, parent[1] + e[1] * 1000, parent[2] + e[2] * 1000];
      }
    }
    if (p) cache.set(id, { tick, p });
    return p;
  }

  return {
    advance, pos, jd,
    body: (id: string) => byId.get(id),
    get timeMs() { return simMs; },
    get rate() { return rate; },
    setTime(iso: string | null) {
      if (iso === null) { following = true; simMs = Date.now(); }
      else { const t = Date.parse(iso); if (!Number.isNaN(t)) { simMs = clamp(t); following = false; } }
      tick++;
    },
    setRate(r: number) { rate = Number.isFinite(r) ? r : 1; if (rate !== 1) following = false; },
  };
}

export type System = ReturnType<typeof createSystem>;
