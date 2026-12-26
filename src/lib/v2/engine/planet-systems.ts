// Other planet systems, each from one data file in src/data/systems: where the star and its planets are on the engine's
// clock, and what is drawn of them. Positions are heliocentric metres, like everything else in the engine.
import * as THREE from 'three/webgpu';
import { uv, uniform, vec4, float, exp, sub as tsub, smoothstep, normalView, positionViewDirection, mix, vec3 } from 'three/tsl';
import { radecToEngine, PC } from './deep';
import { glowOf } from './star-size';
import { planetSurface, type PlanetKind } from './planet-surface';
import { planetTail } from './planet-tail';
import { createPulsar, pulsarNote, PULSAR_STAND } from './pulsar';
import { createRings, createRingSizes, ringFrame, ringRoute, ringView, type RingFrame, RING_R } from './ring-world';
import { AU, add, len, norm, scale, sub, cross, dot, type V3 } from './vec';

export interface SystemFile {
  id: string; name: string; about: string; raDeg: number; decDeg: number; distancePc: number; source: string; sourceUrl: string;
  /** `pulsarPeriodMs`: the star is a pulsar, spinning once in this long (drawn by pulsar.ts) */
  star: { radiusSun: number; tempK: number; pulsarPeriodMs?: number };
  /** how far the orbits are tipped from face on to our line of sight, degrees; left out, they are seen edge-on */
  incDeg?: number;
  /** a second sun circling the first: how far apart, how often, and what share of that the first stands from their centre */
  companion?: { radiusSun: number; tempK: number; aAu: number; periodDays: number; shareA: number };
  planets: { /** its page on the site, under /exoplanets */ page?: string; /** drawn as the still on that page is: the pattern follows from the name, or the seed */ drawnAs?: { name: string; tempK: number; seed: number }; /** arrive with the lit face toward you: degrees round from its star */ arriveLit?: number; letter: string; periodDays: number; transitBjd: number; aAu: number; radiusEarth: number; lightEarth: number; kind: PlanetKind; look: string; radiusEstimated?: boolean; leastMass?: string; line?: string; /** what matters most about it, said before anything else */ lead?: string; /** losing gas into a tail: see planet-tail.ts */ tail?: boolean; /** a stretched orbit: how stretched, where its closest point lies (degrees from the sky plane, as published for the star's wobble) and when it was last there */ e?: number; omegaDeg?: number; periBjd?: number; /** said of it in place of the usual words */ say?: string }[];
  /** something true about the system that the view cannot show */
  aside?: string;
  /** what is worth seeing in this sky: named stars near enough to outshine the rest */
  sights?: { name: string; catalogueNames: string[]; raDeg: number; decDeg: number; distancePc: number }[];
  /** what is and is not known, where it differs from "sizes and orbits are measured" */
  note?: string;
  /** the star's name in our catalogue, whose point of light gives way to this one close up */
  catalogueName?: string;
  /** the name its gold marker goes by, where the catalogue's name for the star differs */
  glint?: string;
  /** planets the marker's catalogue counts that are not drawn, for the reason given in `aside` */
  undrawn?: number;
  /** no planets to show, but rings about the thing itself: see ring-world.ts */
  rings?: boolean;
}

const files = import.meta.glob<SystemFile>('../../../data/systems/*.json', { eager: true, import: 'default' });
export const SYSTEMS: SystemFile[] = Object.values(files);
const SUN_R = 695_700_000, EARTH_R = 6_371_000;
/** a frame looking along `out`, upright against `up` */
const basis = (out: V3, up: V3) => {
  const x = norm(cross(up, out)), y = cross(out, x);
  return new THREE.Matrix4().makeBasis(new THREE.Vector3(...x), new THREE.Vector3(...y), new THREE.Vector3(...out));
};
// the stills were taken along z, of a ball turned 0.28 about x and -0.1 about z
const STILL = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.28, 0, -0.1));
/** how near (metres) you must be for a system to be drawn and named */
const NEAR = 3000 * AU;

export const isSystemId = (id: string) => id.startsWith('sys:');

export function createPlanetSystems(o: { scene: THREE.Scene; sharp: boolean; still?: boolean }) {
  let going = '';
  const list = SYSTEMS.map((f) => {
    const los = radecToEngine(f.raDeg, f.decDeg); // from the Sun to the star
    const centre = scale(los, f.distancePc * PC);
    // the orbits are seen almost edge-on from here, which fixes the plane but not which way round it is turned: we take
    // the one nearest the sky's north
    const north: V3 = [0, 1, 0];
    const n = norm(sub(north, scale(los, dot(north, los))));
    const e2 = cross(n, scale(los, -1));
    // towards us, where a planet is when it crosses the star; tipped towards north where the orbits are not seen edge-on
    const i = ((f.incDeg ?? 90) * Math.PI) / 180;
    const e1 = add(scale(los, -Math.sin(i)), scale(n, Math.cos(i)));
    return { f, centre, n, e1, e2, ringed: f.rings ? ringFrame(los) : (null as RingFrame | null), group: null as null | ReturnType<typeof draw> };
  });
  type Sys = (typeof list)[number];
  const ref = (id: string) => {
    const [sys, letter] = id.slice(4).split('.');
    const s = list.find((x) => x.f.id === sys);
    if (!s) return null;
    const i = letter === undefined ? -1 : s.f.planets.findIndex((p) => p.letter === letter);
    return letter !== undefined && i < 0 ? null : { s, i };
  };
  const planetAt = (s: Sys, i: number, jd: number): V3 => {
    const p = s.f.planets[i];
    if (p.e) return add(s.centre, stretched(s, p, eccentricAt(p.e, (2 * Math.PI * (jd - p.periBjd!)) / p.periodDays)));
    const a = p.aAu * AU, t = 2 * Math.PI * (((jd - p.transitBjd) / p.periodDays) % 1);
    return add(s.centre, add(scale(s.e1, a * Math.cos(t)), scale(s.e2, a * Math.sin(t))));
  };
  /** Kepler's equation: the angle that places a planet on a stretched orbit, from the time since its closest point */
  const eccentricAt = (e: number, mean: number) => {
    const M = mean - 2 * Math.PI * Math.round(mean / (2 * Math.PI));
    let E = e > 0.8 ? Math.PI * Math.sign(M) : M;
    for (let i = 0; i < 30; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    return E;
  };
  /** from the star to a place on a stretched orbit; it crosses the star, seen from here, a quarter turn less omega past its closest point */
  const stretched = (s: { e1: V3; e2: V3 }, p: SystemFile['planets'][number], E: number): V3 => {
    const a = p.aAu * AU, e = p.e!, f = ((90 - p.omegaDeg!) * Math.PI) / 180;
    const near = sub(scale(s.e1, Math.cos(f)), scale(s.e2, Math.sin(f))), on = add(scale(s.e1, Math.sin(f)), scale(s.e2, Math.cos(f)));
    return add(scale(near, a * (Math.cos(E) - e)), scale(on, a * Math.sqrt(1 - e * e) * Math.sin(E)));
  };

  /** where a system's first and second suns stand, from their shared centre */
  const suns = (s: { f: SystemFile; e1: V3; e2: V3 }, jd: number) => {
    const c = s.f.companion!, t = 2 * Math.PI * ((jd / c.periodDays) % 1), way = add(scale(s.e1, Math.cos(t)), scale(s.e2, Math.sin(t))), a = c.aAu * AU;
    return { a: scale(way, -c.shareA * a), b: scale(way, (1 - c.shareA) * a) };
  };

  function draw(s: { f: SystemFile; n: V3; e1: V3; e2: V3; ringed: RingFrame | null }) {
    const holder = new THREE.Group();
    const ball = new THREE.SphereGeometry(1, 96, 64);
    // the star while it is only a few pixels wide: a disc and a glow. Nearer, it is drawn close up, as any star is
    const starMat = new THREE.MeshBasicNodeMaterial();
    // coloured by its heat, darker to the rim: deep orange-red for a cool star, near white for one like the Sun
    const hot = s.f.star.tempK > 4500;
    { const mu = (normalView as any).dot(positionViewDirection).clamp(0, 1); starMat.colorNode = vec4(mix(hot ? vec3(0.9, 0.6, 0.34) : vec3(0.5, 0.08, 0.02), hot ? vec3(1.2, 1.08, 0.92) : vec3(1.2, 0.4, 0.11), mu.pow(0.6)), 1); }
    const star = new THREE.Mesh(ball, starMat);
    star.scale.setScalar(s.f.star.radiusSun * SUN_R);
    const glowMat = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    { const r = tsub(uv(), 0.5).mul(2).length(); glowMat.colorNode = vec4(hot ? vec3(1, 0.86, 0.66) : vec3(1, 0.3, 0.09), exp(r.mul(-5)).mul(0.55).mul(float(1).sub(smoothstep(0.7, 1, r)))); }
    const glow = new THREE.Sprite(glowMat);
    glow.scale.setScalar(s.f.star.radiusSun * SUN_R * 14);
    star.frustumCulled = glow.frustumCulled = false;
    const rings = s.ringed ? createRings(s.ringed, o.sharp) : null;
    const sizes = s.ringed ? createRingSizes(s.ringed) : null;
    const pulsar = s.f.star.pulsarPeriodMs ? createPulsar({ radiusM: s.f.star.radiusSun * SUN_R, axis: s.n, still: o.still }) : null;
    if (rings && sizes) holder.add(rings.holder, sizes.holder);
    else if (pulsar) holder.add(pulsar.group);
    else holder.add(star, glow);
    // (drawn as the glow is, from where each pixel lies across the square: a hard heart in a glare of the star's colour)
    const glint = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const shine = uniform(1);
    {
      const r = tsub(uv(), 0.5).mul(2).length(), heart = float(1).sub(smoothstep(0.1, 0.17, r));
      const [cr, cg, cb] = glowOf(s.f.star.tempK).map((v) => v ** 2.2);
      const glare = exp(r.mul(-6)).mul(1.3).mul(float(1).sub(smoothstep(0.7, 1, r)));
      glint.colorNode = vec4(mix(vec3(cr, cg, cb), vec3(1.15, 1.1, 1.05), heart), heart.add(glare).clamp(0, 1).mul(shine));
    }
    const point = new THREE.Sprite(glint);
    point.frustumCulled = false;
    if (!rings) holder.add(point);
    // the second sun, where there is one: always drawn as itself, since from here it is never near enough to need more
    let second: InstanceType<typeof THREE.Group> | null = null;
    if (s.f.companion) {
      const c = s.f.companion, mat = new THREE.MeshBasicNodeMaterial();
      { const mu = (normalView as any).dot(positionViewDirection).clamp(0, 1); mat.colorNode = vec4(mix(vec3(0.5, 0.08, 0.02), vec3(1.2, 0.4, 0.11), mu.pow(0.6)), 1); }
      const disc = new THREE.Mesh(ball, mat);
      disc.scale.setScalar(c.radiusSun * SUN_R);
      const haze = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
      { const r = tsub(uv(), 0.5).mul(2).length(); haze.colorNode = vec4(vec3(1, 0.3, 0.09), exp(r.mul(-5)).mul(0.55).mul(float(1).sub(smoothstep(0.7, 1, r)))); }
      const halo = new THREE.Sprite(haze);
      halo.scale.setScalar(c.radiusSun * SUN_R * 14);
      disc.frustumCulled = halo.frustumCulled = false;
      second = new THREE.Group();
      second.add(disc, halo);
      holder.add(second);
    }
    const ring = (a: number, colour: number, opacity: number, path?: SystemFile['planets'][number]) => {
      const pts: number[] = [];
      for (let k = 0; k <= 720; k++) {
        const t = (k / 720) * 2 * Math.PI, p = path?.e ? stretched(s, path, t) : add(scale(s.e1, a * Math.cos(t)), scale(s.e2, a * Math.sin(t)));
        pts.push(p[0], p[1], p[2]);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
      const line = new THREE.Line(geo, new THREE.LineBasicNodeMaterial({ color: colour, transparent: true, opacity, depthWrite: false }));
      line.frustumCulled = false;
      holder.add(line);
      return line;
    };
    const orbits = s.f.planets.map((p) => ring(p.aAu * AU, 0xebe6db, 0.22, p));
    const mercury = ring(0.3871 * AU, 0xffb347, 0.6);
    const planets = s.f.planets.map((p, i) => {
      // (its temperature as the Earth’s would be under that much starlight)
      const surface = planetSurface({ kind: p.kind, radiusKm: p.radiusEarth * 6371, tempK: p.drawnAs?.tempK ?? 255 * p.lightEarth ** 0.25, starK: s.f.star.tempK, seed: p.drawnAs?.seed ?? i + 1, sharp: o.sharp, name: p.drawnAs?.name ?? `${s.f.name} ${p.letter}`, tinted: !!p.drawnAs, still: o.still });
      const mesh = new THREE.Mesh(ball, surface.material);
      mesh.scale.setScalar(p.radiusEarth * EARTH_R);
      mesh.frustumCulled = false;
      holder.add(mesh);
      return { mesh, surface, face: null as null | V3 };
    });
    // the gas a planet is losing, about its star: worked in Earth radii, in the plane of the orbit
    const tails = s.f.planets.flatMap((p, i) => {
      if (!p.tail) return [];
      const tail = planetTail({ orbit: (p.aAu * AU) / EARTH_R, planet: p.radiusEarth, star: (s.f.star.radiusSun * SUN_R) / EARTH_R, still: o.still, sharp: o.sharp, unit: EARTH_R });
      tail.group.scale.setScalar(EARTH_R);
      tail.group.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...s.e1), new THREE.Vector3(...scale(s.n, -1)), new THREE.Vector3(...s.e2)));
      holder.add(tail.group);
      return [{ i, tail }];
    });
    // the stars that rule this sky, drawn as bright as that: a hard point in a soft glare, the same size wherever you are
    const sights = (s.f.sights ?? []).map((x) => {
      const mat = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const g = c.getContext('2d')!, fade = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      for (const [at, a] of [[0, 1], [0.1, 1], [0.2, 0.34], [0.4, 0.12], [0.65, 0.04], [1, 0]]) fade.addColorStop(at, `rgba(255, 242, 214, ${a})`);
      g.fillStyle = fade;
      g.fillRect(0, 0, 128, 128);
      mat.map = new THREE.CanvasTexture(c);
      mat.map.colorSpace = THREE.SRGBColorSpace;
      const sprite = new THREE.Sprite(mat);
      sprite.frustumCulled = false;
      holder.add(sprite);
      return { sprite, pos: scale(radecToEngine(x.raDeg, x.decDeg), x.distancePc * PC) };
    });
    o.scene.add(holder);
    if (rings) mercury.visible = false;
    return { holder, star, glow, point, shine, second, orbits, mercury, planets, sights, rings, sizes, tails, pulsar };
  }

  let mercury = false;
  let among = false; // down among the lumps of a ring system
  let gas = true; // the ultraviolet gas of a planet that is losing it, shown or not
  /** the way a planet is moving along its orbit */
  const ahead = (s: Sys, i: number, jd: number): V3 => norm(sub(planetAt(s, i, jd + s.f.planets[i].periodDays * 0.01), planetAt(s, i, jd)));
  // only a close-in planet can be said to keep one face to its star
  const held = (p: SystemFile['planets'][number]) => (p.periodDays < 20 ? '. It probably keeps one face to its star' : '');
  return {
    has: (id: string) => isSystemId(id) && !!ref(id),
    ids: () => list.flatMap((s) => [`sys:${s.f.id}`, ...s.f.planets.map((p) => `sys:${s.f.id}.${p.letter}`)]),
    pos(id: string, jd: number): V3 | null {
      const r = isSystemId(id) ? ref(id) : null;
      return r ? (r.i < 0 ? r.s.centre : planetAt(r.s, r.i, jd)) : null;
    },
    /** where the (first) star of a system stands: its centre, unless it is one of a pair */
    starPlace(id: string, jd: number): V3 | null { const r = ref(id); return !r ? null : r.s.f.companion ? add(r.s.centre, suns(r.s, jd).a) : r.s.centre; },
    radius(id: string): number {
      const r = isSystemId(id) ? ref(id) : null;
      return r ? (r.i < 0 ? r.s.f.star.radiusSun * SUN_R : r.s.f.planets[r.i].radiusEarth * EARTH_R) : 0;
    },
    name(id: string): string | undefined {
      const r = isSystemId(id) ? ref(id) : null;
      return r ? (r.i < 0 ? r.s.f.name : `${r.s.f.name} ${r.s.f.planets[r.i].letter}`) : undefined;
    },
    /** what is said about what is drawn there */
    note(id: string): string | undefined {
      const r = isSystemId(id) ? ref(id) : null;
      if (!r) return undefined;
      if (r.i < 0 && r.s.f.rings) return among ? 'Down among the rings. This close-up is ours: nobody knows what they are made of, and the lumps are drawn far too large' : `${r.s.f.note}`;
      if (r.i < 0 && r.s.f.star.pulsarPeriodMs) return `${pulsarNote(r.s.f.star.pulsarPeriodMs, !!o.still)}. ${r.s.f.note ?? ''}`.trim();
      if (r.i < 0) return `${r.s.f.about}. ${r.s.f.note ?? 'Sizes and orbits are measured. Every look is a guess: nobody has seen these surfaces'}`;
      if (r.s.f.planets[r.i].say) return r.s.f.planets[r.i].say;
      if (r.s.f.planets[r.i].radiusEstimated) return `${r.s.f.planets[r.i].lead ? `${r.s.f.planets[r.i].lead} ` : ''}This look is a guess and the size an estimate. The year is measured, and it ${r.s.f.planets[r.i].leastMass}. ${r.s.f.planets[r.i].look}${held(r.s.f.planets[r.i])}`;
      // where something has been measured, the drawing’s own note says what. It comes second: a phone shows the first
      // sentence, and that one should be short
      const measured = r.s.group?.planets[r.i].surface.note.split('An impression')[0] ?? '';
      return `This look is a guess from its size and starlight. ${measured}${r.s.f.planets[r.i].look}${held(r.s.f.planets[r.i])}`;
    },
    /** from beside a planet, looking past it at home: the side to stand on so that the Sun is just clear of its edge */
    towardsSun(id: string, jd: number, wide: boolean): V3 {
      const { s, i } = ref(id)!;
      const home = norm(scale(planetAt(s, i, jd), -1));
      // the Sun to the right of the planet, or to its left on an upright screen, whose words lie above and buttons below
      const right = norm(cross(home, [0, 1, 0])), up = cross(right, home);
      const d = wide ? add(scale(right, 0.38), scale(up, 0.03)) : add(scale(right, -0.2), scale(up, -0.03)), a = len(d);
      return scale(norm(add(scale(home, Math.cos(a)), scale(d, -Math.sin(a) / a))), -1);
    },
    sights(cam: V3) { const s = list.find((x) => len(sub(x.centre, cam)) < NEAR); return (s?.f.sights ?? []).map((x) => ({ ...x, pos: scale(radecToEngine(x.raDeg, x.decDeg), x.distancePc * PC) })); },
    /** the whole system's outer edge and the side to see it from */
    overview(id: string, jd?: number) {
      const r = ref(id)!;
      // a system with a tail is seen with that planet at the left, clear of the words above it and the height below, and the tail away over the top
      const t = r.s.f.planets.findIndex((p) => p.tail);
      if (t >= 0 && jd !== undefined) {
        const out = norm(sub(planetAt(r.s, t, jd), r.s.centre)), side = norm(cross(r.s.n, out));
        return { reach: mercury ? 0.3871 * AU : r.s.f.planets[t].aAu * 1.12 * AU, dir: norm(add(scale(r.s.n, 0.62), add(scale(out, 0.4), scale(side, 0.68)))) };
      }
      if (r.s.ringed) return { reach: (mercury ? 200 : 62) * 1e9, dir: ringView(r.s.ringed) };
      // with Mercury's orbit drawn round it, stand back far enough to see that too
      return { reach: mercury ? 0.3871 * AU : Math.max(...r.s.f.planets.map((p) => p.aAu * (1 + (p.e ?? 0)) * AU)), dir: norm(add(scale(r.s.n, 0.62), scale(r.s.e1, 0.78))) };
    },
    /**
     * Which side of a planet to arrive on: seventy degrees round from its star, so about two thirds of the face you see is
     * lit, turned about that line to have as many sister worlds in the sky behind it as can be.
     */
    arrival(id: string, jd: number, wide = true, short = false): V3 {
      const { s, i } = ref(id)!;
      const me = planetAt(s, i, jd), toStar = norm(sub(s.centre, me));
      // a planet with a tail is seen from well above the orbit and a little ahead, its lit half across from the tail
      const lit = s.f.planets[i].arriveLit;
      if (lit !== undefined) return norm(add(scale(toStar, Math.cos((lit * Math.PI) / 180)), scale(norm(cross(toStar, s.n)), Math.sin((lit * Math.PI) / 180))));
      if (s.f.planets[i].tail) return norm(add(add(scale(toStar, 0.6), scale(norm(cross(toStar, s.n)), dot(cross(toStar, s.n), ahead(s, i, jd)) > 0 ? 0.12 : -0.12)), scale(s.n, 0.78)));
      const sisters = s.f.planets.map((_, k) => k).filter((k) => k !== i).map((k) => {
        const d = sub(planetAt(s, k, jd), me);
        return { dir: norm(d), size: (s.f.planets[k].radiusEarth * EARTH_R) / len(d) };
      });
      const above = norm(sub(s.n, scale(toStar, dot(s.n, toStar)))), side = norm(cross(toStar, above));
      let best: V3 = above, most = -1;
      // a sky with something in it comes first: then the planet may be seen from further round, to have it behind
      const sights = (s.f.sights ?? []).map((x) => norm(sub(scale(radecToEngine(x.raDeg, x.decDeg), x.distancePc * PC), me)));
      // The brightest thing in that sky is placed exactly, clear of the planet and the words: beside it, or above it where
      // the screen is upright. The day side comes first: only a view that leaves most of the planet lit will do, so that
      // the side facing its star, which the words describe, can be seen
      if (sights.length) {
        const d = sights[0];
        let kept: V3 | null = null, off = Infinity;
        // (a short upright screen has words close above the planet and buttons close below, so there it goes to the left)
        const heights = wide ? [0, 0.07, -0.07, 0.13, -0.13, 0.19, -0.19, 0.25, -0.25] : short ? [0, 0.07, -0.07, 0.12, -0.13, -0.18] : [0.29, 0.32, 0.35];
        for (const beside of wide ? [-0.3, -0.36, -0.43, -0.5, -0.25, 0.3, 0.36, 0.43] : short ? [-0.24, -0.28, -0.32] : [0, 0.05, -0.05, 0.1, -0.1]) {
          for (const above of heights) {
            const turned = norm(add(scale(d, Math.cos(beside)), scale(norm(cross(d, [0, 1, 0])), -Math.sin(beside))));
            const az = Math.atan2(turned[2], turned[0]), el = Math.asin(turned[1]) - above;
            const f: V3 = [Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)];
            const lit = THREE.MathUtils.radToDeg(Math.acos(Math.max(-1, Math.min(1, -dot(f, toStar)))));
            // (on a wide screen the words are on the left, so the right is preferred)
            if (wide && beside < 0 && above > -0.1) continue; // on the left it must pass below the words
            const cost = Math.abs(lit - 50) + (wide && beside < 0 ? 100 : 0);
            if (lit <= 70 && cost < off) { off = cost; kept = scale(f, -1); }
          }
        }
        if (kept) return kept;
      }
      for (const lit of sights.length ? [55, 50, 60, 45, 65] : [70, 60, 80, 50]) for (let deg = sights.length ? -180 : -110; deg <= (sights.length ? 180 : 110); deg += sights.length ? 5 : 10) {
        const t = THREE.MathUtils.degToRad(deg), phase = THREE.MathUtils.degToRad(lit);
        const out = add(scale(toStar, Math.cos(phase)), scale(add(scale(above, Math.cos(t)), scale(side, Math.sin(t))), Math.sin(phase)));
        // in the picture: within the view, and clear of the planet itself (15 degrees across the middle, seen from four radii)
        const seen = sisters.reduce((sum, x) => { const c = -dot(x.dir, out); return c > Math.cos(0.6) && c < Math.cos(0.29) ? sum + x.size : sum; }, 0.0002 * Math.abs(Math.sin(t)) - Math.abs(lit - (sights.length ? 55 : 70)) * 1e-5)
          // beside the planet and clear of the words: to the right of it, or above it where the screen is upright (to the left where it is short too)
          + sights.reduce((n, d) => {
            const f = scale(norm(out), -1), right = norm(cross(f, [0, 1, 0])), up = cross(right, f), ahead = dot(d, f);
            if (ahead <= 0) return n;
            const x = dot(d, right) / ahead, y = dot(d, up) / ahead;
            return (wide ? x > 0.28 && x < 0.46 && Math.abs(y) < 0.16 : short ? x > -0.34 && x < -0.23 && y > -0.19 && y < 0.12 : Math.abs(x) < 0.11 && y > 0.27 && y < 0.36) ? n + 1 : n;
          }, 0);
        if (seen > most) { most = seen; best = out; }
      }
      return norm(best);
    },
    /** the other view of a planet: nearly from behind, its star standing above and, where the screen is wide, to one side */
    towardsStar(id: string, jd: number, wide: boolean): V3 {
      const { s, i } = ref(id)!;
      const toStar = norm(sub(s.centre, planetAt(s, i, jd)));
      // an upright screen has the header and words above and the buttons low on the right: the star goes to the left
      if (!wide) {
        const right = norm(cross(toStar, [0, 1, 0])), up = cross(right, toStar);
        const d = add(scale(right, -0.2), scale(up, -0.03)), a = len(d);
        return scale(norm(add(scale(toStar, Math.cos(a)), scale(d, -Math.sin(a) / a))), -1);
      }
      const above = norm(sub(s.n, scale(toStar, dot(s.n, toStar)))), side = norm(cross(toStar, above));
      const up = norm(add(scale(above, 0.55), scale(side, 0.83)));
      const lean = THREE.MathUtils.degToRad(25);
      return scale(norm(add(scale(toStar, Math.cos(lean)), scale(up, -Math.sin(lean)))), -1);
    },
    /**
     * The way from where you are to a planet of this system: in past the star, close enough for it to fill part of the
     * view, then away to the planet, settling `dist` from it on the side `out`. Set out from another system and it is all one
     * flight (`far`): in across the light years, slowing among the planets so the family is seen going by. `far.solid` is the
     * world being left, so the way out goes round it.
     */
    route(id: string, from: V3, out: V3, dist: number, jd: () => number, far?: { solid?: { c: V3; r: number } }) {
      going = id; // the world you are flying to is never smaller than a few pixels, so the way there is not empty sky
      const { s, i } = ref(id)!;
      const R = s.f.star.radiusSun * SUN_R, S = s.centre;
      const u = norm(sub(planetAt(s, i, jd()), S));
      const a0 = sub(from, S), r0 = len(a0), d0 = norm(a0);
      // a point just past the star from the planet, a little to one side: from there both lie ahead
      const beside = norm(cross(s.n, u));
      // (a pulsar is ten kilometres across: from another system the run in still ends out among its orbits)
      const Rn = far ? Math.max(R, Math.max(...s.f.planets.map((p) => p.aAu * AU)) / 400) : R;
      const toN = sub(scale(beside, Rn * 5), scale(u, Rn * 8)), rN = len(toN), nearer = norm(toN);
      const N = add(S, toN);
      const turn = (p: V3, q: V3, k: number): V3 => {
        const c = Math.max(-1, Math.min(1, dot(p, q))), th = Math.acos(c);
        if (th < 1e-4) return q;
        const axis = norm(sub(q, scale(p, c)));
        return add(scale(p, Math.cos(th * k)), scale(axis, Math.sin(th * k)));
      };
      // The way round and the look are both taken as a bearing and a height, never straight across: straight across can pass
      // overhead or turn towards something right behind you, and either one spins the view in a few frames
      const bearing = (d: V3) => [Math.atan2(d[2], d[0]), Math.asin(Math.max(-1, Math.min(1, d[1])))];
      const along = (az: number, el: number): V3 => [Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)];
      const near = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
      const round = (p: V3, q: V3, k: number): V3 => {
        const a = bearing(p), b = bearing(q);
        return along(a[0] + near(b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k);
      };
      // at first the star, then between it and where the planet lies, so the one goes out of one side as the other comes
      const lastStar = bearing(scale(nearer, -1)), swing = bearing(turn(scale(nearer, -1), u, 0.5));
      const ahead = (p: V3, k: number): V3 => {
        const d = bearing(norm(sub(S, p)));
        return along(d[0] + near(swing[0] - lastStar[0]) * k, d[1] + (swing[1] - lastStar[1]) * k);
      };
      // Neither leg may pass through anything: where one would, it is eased out and over the top, from twice the margin in,
      // so the path bends and never jumps. Where you set off closer than that, the margin shrinks to suit
      const bodies = [{ at: () => S, r: R }, ...s.f.planets.map((p, k) => ({ at: () => planetAt(s, k, jd()), r: p.radiusEarth * EARTH_R }))]
        .map((b) => ({ at: b.at, m: Math.min(b.r * 1.3, len(sub(from, b.at())) / 2) }));
      const clear = (p: V3): V3 => bodies.reduce((q: V3, b) => {
        const c = b.at(), rel = sub(q, c), d = len(rel);
        if (d >= 2 * b.m) return q;
        const lift = add(rel, scale(s.n, (2 * b.m - d) * 0.6));
        return add(c, scale(norm(lift), b.m + (d * d) / (4 * b.m)));
      }, p);
      let across: ((t: number) => { p: V3; look: V3 }) | null = null, secs = 9, SPLIT = 0.45;
      if (far && r0 > rN * 100) {
        // the way is measured by powers of ten at both ends (as other journeys are): u runs from setting out to beside the
        // star, and what is left to go there is (r0 + h) / (1 + e^u)
        const solid = far.solid, h = Math.max(1e5, Math.min(solid ? len(sub(from, solid.c)) : r0 / 4, r0 / 4));
        const u0 = Math.log(h / r0), u1 = Math.log((r0 - rN + h) / rN);
        const reach = Math.max(...s.f.planets.map((p) => p.aAu * AU));
        const uMid = Math.log((r0 + h) / Math.min(reach * 2.5, r0 / 8) - 1); // where the orbits begin to open
        // fast across the gap, then a slow run in among the planets, then easing off beside the star
        const SLOW = 1.3, T = 6 + Math.max(2.5, (u1 - uMid) / SLOW) + 0.4;
        const fast = (t: number) => THREE.MathUtils.smoothstep(t, 0, 1.4) * (1 - THREE.MathUtils.smoothstep(t, 4, 6.4));
        const slow = (t: number) => THREE.MathUtils.smoothstep(t, 4, 6.4) * (1 - 0.9 * THREE.MathUtils.smoothstep(t, T - 1.2, T));
        const N_ = 400, dt = T / N_;
        let a = 0, b = 0;
        for (let k = 0; k < N_; k++) { a += fast((k + 0.5) * dt) * dt; b += slow((k + 0.5) * dt) * dt; }
        const vFast = Math.max(0, (u1 - u0 - SLOW * b) / a);
        const gone = [u0];
        for (let k = 0; k < N_; k++) gone.push(gone[k] + (vFast * fast((k + 0.5) * dt) + SLOW * slow((k + 0.5) * dt)) * dt);
        const scaleTo = (u1 - u0) / (gone[N_] - u0);
        const above = norm(add(scale(s.n, dot(s.n, d0) < 0 ? -0.55 : 0.55), scale(d0, 0.84)));
        // a push to one side, so that the way out never goes through the world being left
        let bow: { n: V3; by: number; at: number } | null = null;
        if (solid) {
          const way = scale(d0, -1), rel = sub(solid.c, from), at = dot(rel, way), side = sub(scale(way, at), rel), miss = len(side);
          if (at > 0 && miss < solid.r * 1.2) bow = { n: miss > solid.r * 1e-3 ? scale(side, 1 / miss) : norm(cross(way, [0, 1, 0])), by: solid.r * 1.4 - miss, at: Math.max(at, solid.r * 0.3) };
        }
        secs = T + 4.6;
        SPLIT = T / secs;
        across = (t) => {
          const x = Math.min(1, t / SPLIT) * N_, k = Math.min(N_ - 1, Math.floor(x));
          const u = u0 + (gone[k] + (gone[k + 1] - gone[k]) * (x - k) - u0) * scaleTo;
          const left = (r0 + h) / (1 + Math.exp(u));
          // in from above the orbits, so that they open out as rings with a world on each, then down past the star. The turns
          // go by the clock, so that they are never hurried where the orbits are small
          const at = t * secs, high = round(d0, above, THREE.MathUtils.smoothstep(at, 0.8, 5.5));
          let p = add(S, scale(round(high, nearer, THREE.MathUtils.smoothstep(at, T - 3.6, T)), left));
          if (bow) { const g = ((r0 - left) / bow.at) ** 2; if (g < 40) p = add(p, scale(bow.n, bow.by * g * Math.exp(1 - g))); }
          p = clear(p);
          return { p, look: ahead(p, THREE.MathUtils.smoothstep(u, uMid - 1, u1)) };
        };
      }
      return {
        secs,
        /** this way crosses the gap between stars: it heads for its end, so the distance left can be told */
        far: !!across,
        at(t: number): { p: V3; look: V3 } {
          if (t < SPLIT && across) return across(t);
          if (t < SPLIT) {
            const e = THREE.MathUtils.smoothstep(t, 0, SPLIT);
            const p = clear(add(S, scale(round(d0, nearer, e), Math.exp(Math.log(r0) + Math.log(rN / r0) * e))));
            return { p, look: ahead(p, e) };
          }
          // away from the star quickly, so the sky between is soon over, then slowly in
          const x = (t - SPLIT) / (1 - SPLIT), y = x < 0.08 ? x * x / 0.16 : x - 0.04, e = 1 - (1 - y / 0.96) ** 3, me = planetAt(s, i, jd());
          const b0 = sub(N, me), rb = len(b0);
          const dir = round(norm(b0), out, THREE.MathUtils.smoothstep(e, 0.35, 1));
          const p = clear(add(me, scale(dir, Math.exp(Math.log(rb) + Math.log(dist / rb) * e))));
          return { p, look: turn(ahead(N, 1), norm(sub(me, p)), THREE.MathUtils.smoothstep(x, 0, 0.2)) };
        },
      };
    },
    /** the flight along a system's rings from where you are, ending `dist` from their centre, underneath */
    rings(id: string, from: V3, dist: number, tall = false) {
      const r = ref(id);
      if (!r?.s.ringed) return null;
      const way = ringRoute(r.s.ringed, sub(from, r.s.centre), dist, tall), c = r.s.centre;
      return { dir: ringView(r.s.ringed, true), path: { secs: way.secs, at: (t: number) => { const x = way.at(t); return { p: add(c, x.p), look: x.look }; } } };
    },
    /** what is named on a ring system when its size is being shown */
    ringMarks(cam: V3, narrow = false) {
      const s = list.find((x) => x.ringed && len(sub(x.centre, cam)) < NEAR);
      const z = s?.group?.sizes;
      return mercury && s && z ? [{ text: narrow ? 'Saturn’s rings: this dot' : 'Saturn’s rings, same scale: this dot', pos: add(s.centre, z.saturn), /* too long to sit beside its dot on a narrow screen */ ...(narrow ? { under: true } : {}) }, { text: narrow ? 'Earth to Sun' : 'Earth to Sun, 150 million km', pos: add(s.centre, z.earth), /* off the circle it names, joined by a short line */ off: [narrow ? -22 : 22, -26] as [number, number], or: [{ pos: add(s.centre, z.near[0]), off: [22, 24] as [number, number] }, { pos: add(s.centre, z.near[1]), off: [-22, 24] as [number, number] }] }] : [];
    },
    get amongRings() { return among; },
    set gas(on: boolean) { gas = on; },
    get gas() { return gas; },
    /** whether this system, or this planet, has a tail of gas */
    hasTail(id: string) { const r = isSystemId(id) ? ref(id) : null; return !!r && (r.i < 0 ? r.s.f.planets.some((p) => p.tail) : !!r.s.f.planets[r.i].tail); },
    /** how far off to arrive at a planet with a tail, to see the head of it; metres */
    standOff(id: string, narrow: boolean): number | null { const r = isSystemId(id) ? ref(id) : null, p = r && r.i >= 0 ? r.s.f.planets[r.i] : null; return p?.tail ? (narrow ? 38 : 34) * (p.radiusEarth / 3.65) * EARTH_R : null; },
    /** where a pulsar is best seen from: close beside it, its beams across the view */
    pulsarView(id: string): { dist: number; dir: V3 } | null {
      const r = isSystemId(id) ? ref(id) : null;
      if (!r || r.i >= 0 || !r.s.f.star.pulsarPeriodMs) return null;
      return { dist: PULSAR_STAND * r.s.f.star.radiusSun * SUN_R, dir: norm(add(norm(cross(r.s.n, [0, 1, 0])), scale(r.s.n, 0.22))) };
    },
    /** draw what has to be drawn before the view itself */
    prepare(renderer: THREE.WebGPURenderer, camera: THREE.Camera) { for (const s of list) if (s.group?.holder.visible) for (const t of s.group.tails) t.tail.prepare(renderer, camera); },
    /** in a system with rings, whether the sheet lies across the way to something far off: its name must not be written over them */
    behindRings(cam: V3) {
      const s = list.find((x) => x.ringed && len(sub(x.centre, cam)) < NEAR);
      if (!s?.ringed) return undefined;
      const n = s.ringed.n, from = sub(cam, s.centre);
      return (dir: V3) => {
        const t = -dot(from, n) / dot(dir, n);
        return t > 0 && len(add(from, scale(dir, t))) < RING_R;
      };
    },
    starOf: (id: string) => { const r = ref(id); return r ? { id: `sys:${r.s.f.id}`, centre: r.s.centre } : null; },
    /** the system whose star is this one of the catalogue, so that it is offered once, with one look */
    ofStar(name: string) { const s = list.find((x) => x.f.catalogueName === name); return s ? `sys:${s.f.id}` : null; },
    /** the system you are in, if any */
    near(cam: V3) { const s = list.find((x) => len(sub(x.centre, cam)) < NEAR); return s ? { id: `sys:${s.f.id}`, name: s.f.name, catalogueName: s.f.catalogueName, centre: s.centre, star: s.f.star, rings: !!s.f.rings } : null; },
    set compare(on: boolean) { mercury = on; },
    get compare() { return mercury; },
    /** how much larger than life a world is drawn: only seen from out over its whole system, so it can be found and tapped */
    boost(id: string, cam: V3, pxPerRad: number, jd: number): number {
      const r = isSystemId(id) ? ref(id) : null;
      if (!r || r.i < 0) return 1;
      const reach = Math.max(...r.s.f.planets.map((p) => p.aAu * (1 + (p.e ?? 0)) * AU));
      const wide = len(sub(r.s.centre, cam)) >= reach * 1.4;
      // a planet drawn larger than life would stick out of its own gas
      if (gas && wide && r.s.f.planets[r.i].tail) return 1;
      if (!wide && id !== going) return 1;
      return Math.max(1, ((wide ? 7 : 5) * len(sub(planetAt(r.s, r.i, jd), cam))) / (pxPerRad * r.s.f.planets[r.i].radiusEarth * EARTH_R));
    },
    /** `renderer` and `frameMs` are for drawing each world's markings, a little each frame, so that arriving never stops the screen */
    update(cam: V3, jd: number, pxPerRad: number, renderer: THREE.WebGPURenderer, frameMs: number) {
      among = false;
      let drawing = false; // one world at a time: the one being flown to first, then any shown large
      for (const s of list) {
        const rel = sub(s.centre, cam), here = len(rel) < NEAR;
        if (!here) {
          if (s.group?.holder.visible) { s.group.holder.visible = false; s.group.planets.forEach((p) => p.surface.release()); }
          continue;
        }
        const g = (s.group ??= draw(s));
        g.holder.visible = true;
        g.holder.position.set(rel[0], rel[1], rel[2]);
        g.mercury.visible = mercury && !s.f.rings;
        if (g.rings) { among = g.rings.update(scale(rel, -1)); g.sizes!.holder.visible = mercury; }
        g.star.visible = g.glow.visible = (s.f.star.radiusSun * SUN_R * pxPerRad) / len(rel) < 2.5;
        // out where the whole system is in view the star is a shining point; nearer, its own disc takes over
        const across = (2 * s.f.star.radiusSun * SUN_R * pxPerRad) / len(rel);
        g.shine.value = 1 - THREE.MathUtils.smoothstep(across, 8, 30);
        g.point.visible = !s.f.companion && !g.pulsar && g.shine.value > 0.01;
        // drawn no further off than this: a square laid out at its true distance comes out torn from across a wide system
        const off = Math.min(len(rel), 1e10), place = sub(scale(norm(rel), off), rel);
        g.point.position.set(place[0], place[1], place[2]);
        g.point.scale.setScalar(off * 0.07);
        g.pulsar?.update(rel, pxPerRad);
        if (s.f.companion) {
          const at = suns(s, jd);
          g.star.position.set(at.a[0], at.a[1], at.a[2]);
          g.glow.position.copy(g.star.position);
          g.second!.position.set(at.b[0], at.b[1], at.b[2]);
          // from out over the whole system it keeps a glow wide enough to be seen as the other sun
          g.second!.children[1].scale.setScalar(Math.max(s.f.companion.radiusSun * SUN_R * 14, (30 / pxPerRad) * len(add(rel, at.b))));
        }
        for (const x of g.sights) {
          // only its direction matters: it is set well outside the planets, which can then pass in front of it
          const to = norm(sub(x.pos, cam)), at = sub(scale(to, 1e9), rel);
          x.sprite.position.set(at[0], at[1], at[2]);
          x.sprite.scale.setScalar(3.4e7);
        }
        const large = (i: number) => (2 * s.f.planets[i].radiusEarth * EARTH_R * pxPerRad) / len(sub(planetAt(s, i, jd), cam)) > 40;
        const wanted = s.f.planets.map((p, i) => ({ i, to: going === `sys:${s.f.id}.${p.letter}` })).filter((x) => x.to || large(x.i)).sort((a, b) => Number(b.to) - Number(a.to));
        for (const { i } of wanted) if (!drawing && !g.planets[i].surface.draw(renderer, frameMs)) drawing = true;
        // no line is drawn across a world that fills the view
        const close = Math.min(...g.planets.map((p, i) => len(sub(planetAt(s, i, jd), cam)) / (s.f.planets[i].radiusEarth * EARTH_R)));
        // nor edge-on, when every path is a stripe across the screen
        const tipped = THREE.MathUtils.smoothstep(Math.abs(dot(norm(scale(rel, -1)), s.n)), 0.05, 0.25);
        g.orbits.forEach((l) => { const o = 0.22 * THREE.MathUtils.smoothstep(close, 30, 300) * tipped; (l.material as THREE.LineBasicNodeMaterial).opacity = o; l.visible = o > 0.004; });
        for (const { i, tail } of g.tails) {
          const p = s.f.planets[i];
          tail.group.visible = gas;
          tail.update(2 * Math.PI * (((jd - p.transitBjd) / p.periodDays) % 1), o.still ? 0 : performance.now() / 1000);
        }
        g.planets.forEach((p, i) => {
          const at = sub(planetAt(s, i, jd), s.centre);
          p.mesh.position.set(at[0], at[1], at[2]);
          const larger = this.boost(`sys:${s.f.id}.${s.f.planets[i].letter}`, cam, pxPerRad, jd);
          p.mesh.scale.setScalar(s.f.planets[i].radiusEarth * EARTH_R * larger);
          const d = norm(scale(at, -1));
          // out over the whole system the discs are markers, so they are lit partly from your side: one passing in front of
          // the star would otherwise show only its night and be lost
          const l = larger > 1 && len(sub(s.centre, cam)) > s.f.planets[s.f.planets.length - 1].aAu * AU * 1.4 ? norm(add(d, scale(norm(add(rel, at)), -0.9))) : d;
          p.surface.towardsStar(l[0], l[1], l[2]);
          // one face to the star
          p.mesh.rotation.y = Math.atan2(-d[2], d[0]);
          // a world with a still on its page turns toward the side you arrive on the face the still shows
          if (s.f.planets[i].drawnAs) {
            const side = norm(cross(d, s.n));
            if (!p.face) { const a = this.arrival(`sys:${s.f.id}.${s.f.planets[i].letter}`, jd); p.face = [dot(a, d), dot(a, s.n), dot(a, side)]; }
            const out = norm(add(scale(d, p.face[0]), add(scale(s.n, p.face[1]), scale(side, p.face[2]))));
            p.mesh.quaternion.setFromRotationMatrix(basis(out, s.n)).multiply(STILL);
          }
        });
      }
    },
  };
}
