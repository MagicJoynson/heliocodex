// A drawn look for a planet nobody has seen. The kind of world is chosen from its size, temperature and what has been
// written about it; every mark on it is invented from a seed, so the same planet looks the same on each visit, and the
// note says it is a drawing. The kinds differ in what they are made of, not only in colour.
//
// Drawing the markings point by point on every frame is far too slow for a phone. Whatever does not depend on where the
// star is gets drawn once, into pictures on the six faces of a cube, and after that a frame only reads those pictures,
// lights them and moves the few things that move. The drawing is spread over many frames (draw()) so that arriving never
// stops the screen: a plain ball in the world's colour first, then a rough picture, then the sharp one tile by tile.
import * as THREE from 'three/webgpu';
import { uniform, positionLocal, normalWorld, normalView, positionViewDirection, positionWorld, cameraPosition, cubeTexture, time, float, vec3, vec4, mix, smoothstep, pow, dot, max, abs, sin, cos, sqrt, reflect, texture3D } from 'three/tsl';
import { glowOf } from './star-size';
import { chance, seedOf } from './planet-seed';
import { noiseVolume, NOISE_CELLS, CELL_CELLS } from './noise-volume';

export type PlanetKind =
  // bare worlds
  | 'baked' | 'rust' | 'rocky' | 'lava' | 'frozen' | 'halfice' | 'eyeball' | 'warm' | 'sulphur'
  // worlds with water or something like it
  | 'temperate' | 'ocean'
  // worlds seen as the top of their air
  | 'banded-ice' | 'gas' | 'hotgiant' | 'neptune' | 'puffy' | 'dark' | 'azure' | 'haze'
  // giants young enough to shine by their own heat
  | 'young';

type N = any; // TSL's own node types do not keep their swizzles and methods through helpers
type C = [number, number, number]; // linear light

// the colour of the plain ball shown until the first picture is ready
const MEAN: Record<PlanetKind, C> = {
  baked: [0.07, 0.052, 0.042], rust: [0.27, 0.1, 0.04], rocky: [0.17, 0.15, 0.13], lava: [0.3, 0.09, 0.02], frozen: [0.55, 0.57, 0.6], halfice: [0.3, 0.33, 0.38],
  eyeball: [0.65, 0.68, 0.72], warm: [0.24, 0.2, 0.15], sulphur: [0.52, 0.42, 0.22], temperate: [0.17, 0.075, 0.04], ocean: [0.17, 0.22, 0.29], 'banded-ice': [0.4, 0.45, 0.53],
  gas: [0.5, 0.36, 0.22], hotgiant: [0.32, 0.15, 0.07], neptune: [0.07, 0.27, 0.37], puffy: [0.68, 0.57, 0.52], dark: [0.02, 0.012, 0.012],
  azure: [0.03, 0.1, 0.32], haze: [0.5, 0.43, 0.3], young: [0.25, 0.04, 0.03],
};

// smaller giants as their page stills draw them: deep colour, pale colour, the glow of the air. The cold ones are blue;
// warmer air holds no methane blue
const NEPTUNES: [C, C, C][] = [
  [[0.025, 0.15, 0.27], [0.11, 0.36, 0.46], [0.12, 0.45, 0.65]], // blue-green
  [[0.012, 0.055, 0.22], [0.06, 0.18, 0.48], [0.1, 0.25, 0.75]], // deep blue
  [[0.08, 0.13, 0.17], [0.3, 0.4, 0.46], [0.3, 0.45, 0.55]], // slate
  [[0.13, 0.1, 0.17], [0.36, 0.3, 0.43], [0.45, 0.35, 0.6]], // violet-grey
  [[0.18, 0.08, 0.07], [0.48, 0.28, 0.23], [0.6, 0.3, 0.22]], // mauve-brown
  [[0.2, 0.15, 0.09], [0.55, 0.45, 0.3], [0.6, 0.48, 0.28]], // sand
];

// only so many worlds keep their pictures: the one looked at least lately gives its own up
type Holder = { seen: number; release(): void };
const holding = new Set<Holder>();
const MOST = 4;

// What has been measured, for the few planets where something has. It goes in front of the note.
const MEASURED: Record<string, string> = {
  'TRAPPIST-1 b': 'The Webb telescope measured about 217 °C on the day side and no warmth from the night side, as dark bare rock with little or no air would give (Gillon and others, 2026).',
  'TRAPPIST-1 c': 'The Webb telescope found no thick atmosphere here, with about 107 °C on the day side: it may be bare rock, or keep a very thin layer of oxygen (Zieba and others, 2023; Gillon and others, 2026).',
};

export function planetSurface(p: { radiusKm: number; tempK: number; kind: PlanetKind; seed: number; /** false on phones: fewer layers of detail */ sharp?: boolean; /** the temperature of its star, for the colour of the light */ starK?: number; /** the planet's name: it fixes the pattern, and lets the note say what was measured */ name?: string; /** one face always to its star (taken to be so for lava worlds unless told otherwise) */ locked?: boolean; /** nothing moves of itself, for Reduce motion */ still?: boolean; /** for the families that come up often, what sets this one apart */ marking?: 'patches' | 'smooth' | 'knots' | 'storms'; /** a smaller giant takes the colour its page's still has, chosen by warmth and name */ tinted?: boolean }) {
  const sharp = p.sharp !== false;
  const light = uniform(new THREE.Vector3(1, 0, 0));
  const mat = new THREE.MeshBasicNodeMaterial();
  const at: N = (positionLocal as N).normalize();
  const locked = p.locked ?? p.kind === 'lava';
  const clock: N = p.still ? float(0) : time;
  // giants come up often: these set their belts apart, not only their colours
  const its = chance(seedOf(p.name, p.seed) + 1);
  const vary = [its(), its(), its(), its()];
  const hotSpot = uniform(new THREE.Vector3(1, 0, 0));
  const tones = p.tempK < 400 ? [0, 1] : p.tempK < 700 ? [0, 2, 3] : [3, 4, 5];
  const [deepTone, paleTone, airTone] = NEPTUNES[p.tinted ? tones[Math.floor(vary[3] * tones.length)] : 0];
  const [r, g, b] = glowOf(p.starK ?? 5772).map((v) => v ** 2.2 * 0.75 + 0.25);

  // `paint` collects what can be drawn beforehand. Given the pictures, `build` reads them in place of drawing
  const build = (pictures: THREE.CubeTexture[] | null, paint: (() => N)[], reads: { node: N; i: number }[] = []) => {
  const random = chance(seedOf(p.name, p.seed));
  // a uniform, not a constant: two planets of one kind share a shader and must still differ
  const shift: N = uniform(new THREE.Vector3(random() * 90, random() * 90, random() * 90));
  /** a colour or three numbers from nought to about one that do not change; `from` reads them from another direction */
  const still = (draw: () => N, from: N = at): N => {
    // one picture to each drawing, however many times it is read
    const i = paint.includes(draw) ? paint.indexOf(draw) : paint.push(draw) - 1;
    if (!pictures) return float(0) as N; // collecting what to draw: the result is not used
    const node: N = cubeTexture(pictures[i], from);
    reads.push({ node, i });
    const c: N = node.rgb;
    return c.mul(c).div(0.7);
  };
  /** the same for a single number that may be below nought */
  const signed = (draw: () => N): N => draw().mul(0.5).add(0.5).clamp(0, 1);
  const onSphere = () => {
    const y = random() * 2 - 1, a = random() * Math.PI * 2, r = Math.sqrt(1 - y * y);
    return new THREE.Vector3(r * Math.cos(a), y, r * Math.sin(a));
  };
  /** long, sweeping, nearly straight cracks: pieces of circles round the globe, crossing one another */
  const arcs = (count: number, width: number, q: N): N => {
    let out: N = float(0);
    for (let i = 0; i < (sharp ? count : Math.ceil(count * 0.6)); i++) {
      const axis = uniform(onSphere()), middle = uniform(onSphere()), off = uniform((random() - 0.5) * 0.7);
      const w = width * (0.5 + random());
      const near = abs(dot(q, axis as N).sub(off));
      const length = smoothstep(random() * 0.7 - 0.25, 0.75, dot(q, middle as N));
      out = max(out, float(1).sub(smoothstep(w * 0.35, w, near)).mul(length));
    }
    return out;
  };
  const noise = (scale: number, q: N = at): N => (texture3D(noiseVolume(), (q.mul(scale) as N).add(shift).div(NOISE_CELLS)) as N).r.mul(2).sub(1);
  /** how far to the nearest of a scattering of points */
  const scattered = (q: N): N => (texture3D(noiseVolume(), q.add(shift).div(CELL_CELLS)) as N).g;
  const layers = (scale: number, n: number, q: N = at): N => {
    let sum: N = float(0), a = 0.5, s = scale;
    for (let i = 0; i < (sharp ? n : Math.max(2, n - 2)); i++, a *= 0.55, s *= 2.1) sum = sum.add(noise(s, q).mul(a));
    return sum;
  };
  /** the surface pushed about by noise, so that bands and coasts swirl */
  const swirled = (scale: number, much: number): N => at.add(vec3(noise(scale), noise(scale, at.zxy), noise(scale, at.yzx)).mul(much));
  const colour = (c: C) => vec3(...c);
  /** thin lines along the zeros of noise: cracks, or glowing seams */
  const seams = (scale: number, width: number, q: N = at): N => float(1).sub(smoothstep(0, width, abs(layers(scale, 3, q))));
  const craters = (scale: number): N => {
    const d: N = scattered(at.mul(scale));
    const floor = float(1).sub(smoothstep(0.16, 0.3, d));
    const rim = smoothstep(0.24, 0.31, d).mul(float(1).sub(smoothstep(0.31, 0.42, d)));
    return rim.mul(0.7).sub(floor.mul(0.35)).mul(smoothstep(0, 0.3, noise(scale * 0.7)));
  };

  const sun: N = dot(normalWorld as N, light); // 1 where the star is overhead, below nought at night
  const rimness = float(1).sub(abs((normalView as N).z));
  const view: N = (cameraPosition as N).sub(positionWorld).normalize();
  const facing: N = max(dot(normalWorld as N, view), float(0));
  let surface: N, glow: N = vec3(0, 0, 0), shine: N = float(0), shines = false, haze: C = [0, 0, 0], soft = 0.25, edge = 0;

  switch (p.kind) {
    case 'baked': { // airless, cratered, and bleached where its star has stood overhead for ages
      const rock = still(() => mix(colour([0.025, 0.02, 0.018]), colour([0.11, 0.085, 0.07]), smoothstep(-0.25, 0.3, layers(1.9, 6))).mul(float(1).add(craters(5).add(craters(13).mul(0.7))).add(layers(11, 3).mul(0.4))));
      const patchy: N = still(() => vec3(signed(() => layers(4, 3)))).x.mul(2).sub(1);
      const scorch = smoothstep(0.45, 0.95, sun.add(patchy.mul(0.5)));
      surface = mix(rock, colour([0.16, 0.125, 0.095]), scorch.mul(0.8));
      soft = 0.05;
      break;
    }
    case 'rust':
    case 'rocky': { // old rock split by long canyons
      const red = p.kind === 'rust';
      surface = still(() => {
        let c: N = mix(colour(red ? [0.11, 0.035, 0.018] : [0.07, 0.065, 0.06]), colour(red ? [0.46, 0.18, 0.07] : [0.3, 0.27, 0.23]), smoothstep(-0.25, 0.3, layers(1.6, 6)));
        c = c.mul(float(1).add(layers(9, 3).mul(0.5)).add(craters(7).mul(0.6)));
        // rifts wander, and come and go along their length
        const rifts = arcs(7, 0.02, swirled(3.2, 0.2)).mul(smoothstep(-0.05, 0.3, layers(2.3, 4)));
        return mix(c, colour(red ? [0.035, 0.008, 0.004] : [0.02, 0.018, 0.016]), rifts);
      });
      soft = 0.08;
      break;
    }
    case 'sulphur': { // bare pale rock streaked with sulphur from old vents: no clouds
      surface = still(() => {
        let c: N = mix(colour([0.3, 0.27, 0.22]), colour([0.68, 0.62, 0.48]), smoothstep(-0.25, 0.3, layers(2.1, 6)));
        const flows = smoothstep(0.02, 0.3, layers(1.7, 6, swirled(2.2, 0.55)));
        c = mix(c, colour([0.72, 0.5, 0.05]), flows.mul(0.8));
        c = mix(c, colour([0.3, 0.13, 0.02]), seams(2.2, 0.07, swirled(3, 0.3)).mul(flows));
        c = c.mul(float(1).add(craters(7).mul(0.6)).add(layers(12, 3).mul(0.35)));
        for (let i = 0; i < 10; i++) {
          const vent = uniform(onSphere());
          const to: N = swirled(4, 0.1).sub(vent as N);
          const far: N = to.length();
          const fan = smoothstep(-0.1, 0.45, noise(5, to.normalize() as N).add(layers(8, 3).mul(0.5)));
          const spread = float(1).sub(smoothstep(0.08, 0.25 + random() * 0.3, far));
          c = mix(c, colour([0.85, 0.66, 0.12]), fan.mul(spread).mul(0.9));
          c = mix(c, colour([0.11, 0.06, 0.03]), float(1).sub(smoothstep(0.025, 0.06, far)));
        }
        return c;
      });
      soft = 0.07;
      break;
    }
    case 'lava': { // a black crust broken by seas and seams of molten rock that shine by their own heat
      const q = () => swirled(2.2, 0.22);
      // ashy rock (so that day can be told from night), the great seas and the broad seams; then the fine seams and the heat
      const one: N = still(() => vec3(float(1).add(layers(8, 4).mul(1.1)).add(layers(2.5, 4).mul(0.8)).mul(0.45), smoothstep(locked ? -0.09 : 0.02, locked ? 0.07 : 0.16, layers(1.5, 5, q())), seams(2.6, locked ? 0.032 : 0.05, q())));
      const two: N = still(() => vec3(seams(6.5, 0.04, q()), smoothstep(-0.2, 0.4, layers(7, 4, q())), signed(() => layers(5, 3))));
      const crust = colour([0.29, 0.233, 0.21]).mul(one.x);
      // where one face is always to the star, that face is a sea of melt and the other a dark crust with thin cracks
      const dayness: N = locked ? smoothstep(-0.2, 0.55, sun) : float(1);
      const seam = max(one.z, two.x.mul(0.65).mul(smoothstep(0.3, 0.75, facing)).mul(dayness));
      const molten = max(one.y.mul(dayness), seam.mul(smoothstep(0.05, 0.45, facing)));
      surface = mix(crust, colour([0.05, 0.01, 0.004]), molten);
      const breathing = sin(clock.mul(0.6).add(two.y.mul(9))).mul(0.12).add(0.95);
      glow = mix(colour([0.55, 0.045, 0.002]), colour([1.5, 0.5, 0.06]), two.y.mul(molten).mul(dayness.mul(0.6).add(0.4))).mul(molten).mul(breathing)
        .add(colour([0.014, 0.002, 0.001]).mul(two.z.mul(2.8).sub(0.4))); // the crust itself is warm enough to be seen at night
      haze = [0.35, 0.08, 0.02]; soft = 0.1;
      break;
    }
    case 'frozen': { // an ice shell, cracked all over, with rusty stains along the cracks
      surface = still(() => {
        let c: N = mix(colour([0.36, 0.42, 0.5]), colour([0.72, 0.74, 0.76]), smoothstep(-0.2, 0.25, layers(2.2, 5)));
        const q = swirled(1.8, 0.035);
        const wide = arcs(9, 0.045, q), fine = arcs(26, 0.011, q);
        // each great crack is a pair of dark ridges with paler ice between, as on Europa
        c = mix(c, colour([0.23, 0.11, 0.075]), wide.mul(float(1).sub(smoothstep(0.85, 1, wide).mul(0.55))));
        c = mix(c, colour([0.27, 0.16, 0.12]), fine.mul(0.75));
        return c.mul(float(1).add(layers(14, 3).mul(0.2)));
      });
      shine = float(0.25);
      shines = true;
      break;
    }
    case 'halfice': { // one face always to its star: open dark water there, ice everywhere the light is thin
      const ice = still(() => mix(colour([0.45, 0.5, 0.57]), colour([0.75, 0.77, 0.8]), smoothstep(-0.2, 0.2, layers(3, 5))).mul(float(1).sub(arcs(14, 0.008, swirled(2, 0.03)).mul(0.45))));
      const ragged: N = still(() => vec3(signed(() => layers(2.6, 6, swirled(2, 0.3))))).x.mul(2).sub(1);
      const thawed = smoothstep(0.42, 0.52, sun.add(ragged.mul(0.9)));
      surface = mix(ice, colour([0.008, 0.016, 0.028]), thawed);
      shine = thawed.mul(0.9);
      shines = true;
      haze = [0.2, 0.25, 0.32]; soft = 0.18;
      break;
    }
    case 'eyeball': { // frozen all over but for one round pool where its star never leaves the zenith
      // ice pushed outwards from the pool in long ridges
      const ice = still(() => mix(colour([0.55, 0.6, 0.66]), colour([0.82, 0.83, 0.85]), smoothstep(-0.2, 0.2, layers(3.4, 5))).mul(float(1).sub(arcs(14, 0.012, swirled(2, 0.03)).mul(0.3))));
      const marks: N = still(() => vec3(signed(() => layers(5, 5, swirled(3, 0.2))), smoothstep(0.2, 0.5, layers(3, 5, swirled(1.7, 0.6))), 0));
      const ragged = sun.add(marks.x.mul(2).sub(1).mul(0.07));
      const water = smoothstep(0.855, 0.87, ragged);
      const slush = smoothstep(0.7, 0.86, ragged);
      surface = mix(mix(ice, colour([0.16, 0.2, 0.26]), slush.mul(0.75)), colour([0.006, 0.014, 0.024]), water);
      surface = mix(surface, colour([0.9, 0.9, 0.9]), marks.y.mul(slush).mul(0.7)); // cloud over the pool
      shine = water.mul(0.7);
      shines = true;
      haze = [0.18, 0.22, 0.3]; soft = 0.12;
      break;
    }
    case 'warm': { // a small warm rock: ashy, with old dark lava plains and young craters throwing bright rays
      surface = still(() => {
        let c: N = mix(colour([0.2, 0.17, 0.13]), colour([0.42, 0.37, 0.28]), smoothstep(-0.25, 0.3, layers(2.6, 6)));
        c = mix(c, colour([0.085, 0.07, 0.062]), smoothstep(0.02, 0.1, layers(1.2, 5, swirled(2, 0.2))));
        c = c.mul(float(1).add(craters(6)).add(craters(15).mul(0.6)));
        for (const [x, y, z] of [[-0.35, 0.4, 0.85], [0.7, -0.35, 0.6]] as C[]) {
          const to: N = at.sub(vec3(x, y, z).normalize());
          const far: N = to.length();
          const spokes = smoothstep(0.12, 0.6, noise(13, to.normalize() as N)).mul(smoothstep(-0.25, 0.25, layers(11, 3)));
          const rays = spokes.mul(float(1).sub(smoothstep(0.06, 0.6, far)));
          const rim = smoothstep(0.02, 0.055, far).mul(float(1).sub(smoothstep(0.055, 0.11, far)));
          c = mix(c, colour([0.6, 0.55, 0.45]), max(rays.mul(0.3), rim.mul(0.7)));
          c = c.mul(float(1).sub(float(1).sub(smoothstep(0.02, 0.05, far)).mul(0.35)));
        }
        return c;
      });
      soft = 0.06;
      break;
    }
    case 'temperate': { // plum-dark seas and rust land. Deliberately nothing like the Earth: no blue, no green, no white caps
      const land = () => smoothstep(-0.02, 0.04, layers(1.5, 6, swirled(1.6, 0.25)));
      surface = still(() => {
        const rock = mix(colour([0.16, 0.05, 0.022]), colour([0.5, 0.27, 0.11]), smoothstep(-0.25, 0.25, layers(4, 5)));
        const c: N = mix(colour([0.035, 0.008, 0.042]), rock, land());
        return mix(c, colour([0.42, 0.26, 0.27]), smoothstep(0.1, 0.45, layers(2.4, 5, swirled(1.4, 0.55))).mul(0.55)); // thin mauve cloud
      });
      shine = float(1).sub(still(() => vec3(land())).x).mul(0.6);
      shines = true;
      haze = [0.34, 0.16, 0.22];
      break;
    }
    case 'ocean': { // water from pole to pole under heavy, swirling cloud
      const cloud = () => smoothstep(-0.06, 0.32, layers(2.3, 6, swirled(1.8, 0.6)));
      surface = still(() => mix(colour([0.004, 0.035, 0.1]).mul(float(1).add(layers(3, 4).mul(0.5))), colour([0.72, 0.75, 0.78]), cloud()));
      shine = float(1).sub(still(() => vec3(cloud())).x).mul(1.3);
      shines = true;
      haze = [0.16, 0.36, 0.7]; soft = 0.2;
      break;
    }
    case 'banded-ice': if (p.radiusKm < 3 * 6371) { // too small for a giant's belts: dark rock showing through ice, under thin broken haze
      surface = still(() => {
        let c: N = mix(colour([0.55, 0.6, 0.68]), colour([0.78, 0.8, 0.83]), smoothstep(-0.2, 0.25, layers(4, 5)));
        c = mix(c, colour([0.13, 0.1, 0.095]), smoothstep(-0.03, 0.09, layers(1.4, 6, swirled(2, 0.25))));
        c = c.mul(float(1).add(craters(7).mul(0.6)).add(craters(17).mul(0.35)));
        const wisps = smoothstep(0.08, 0.42, layers(2, 5, swirled(1.5, 0.6)));
        return mix(c, colour([0.62, 0.68, 0.78]), wisps.mul(0.6));
      });
      shine = float(0.15);
      shines = true;
      haze = [0.22, 0.3, 0.45]; soft = 0.14;
      break;
    } else { // cold cloud belts of unequal width, torn where they meet, under a pale polar cap
      surface = still(() => {
        const q = swirled(2.2, 0.13);
        const belts = noise(1, vec3(q.x.mul(0.5), q.y.mul(6.5), q.z.mul(0.5)) as N).add(noise(1, vec3(q.x.mul(1.3), q.y.mul(19), q.z.mul(1.3)) as N).mul(0.45));
        const c: N = mix(colour([0.14, 0.21, 0.32]), colour([0.66, 0.7, 0.75]), smoothstep(-0.3, 0.35, belts));
        const eddies = smoothstep(0.12, 0.45, layers(5, 4, swirled(3, 0.3)));
        return mix(c, colour([0.84, 0.86, 0.88]), max(eddies.mul(0.55), smoothstep(0.7, 0.9, abs(at.y).add(layers(3, 4).mul(0.25)))));
      });
      haze = [0.25, 0.35, 0.5]; soft = 0.4;
      break;
    }
    case 'gas': {
      surface = still(() => {
        const q = swirled(2.4, 0.12);
        const band = (sin(q.y.mul(9 + vary[0] * 14).add(layers(2.5, 4, q).mul(2.5))) as N).mul(0.5).add(0.5);
        const fine = (sin(q.y.mul(24 + vary[1] * 30).add(layers(6, 4, q).mul(4))) as N).mul(0.5).add(0.5);
        let c: N = mix(...[[[0.27, 0.13, 0.06], [0.74, 0.6, 0.4]], [[0.2, 0.17, 0.13], [0.66, 0.6, 0.48]], [[0.16, 0.09, 0.1], [0.6, 0.42, 0.34]]][Math.floor(vary[2] * 3)].map((c) => colour(c as C)) as [N, N], band.mul(0.72).add(fine.mul(0.28)));
        const storm = smoothstep(p.marking === 'storms' ? 0.62 : 0.34, 0.14, scattered(vec3(q.x, q.y.mul(2.4), q.z).mul(2.4) as N)).mul(smoothstep(0.05, 0.3, noise(1.4)));
        c = mix(c, colour([0.55, 0.2, 0.09]), storm);
        return c;
      });
      haze = [0.45, 0.33, 0.2]; soft = 0.3;
      break;
    }
    case 'hotgiant': { // a few broad belts, a fierce jet round the middle, and the hottest air blown past the point under its star
      const drawn = () => {
        const q = swirled(2, 0.05);
        const streaks = noise(1, vec3(q.x.mul(2.2), q.y.mul(16), q.z.mul(2.2)) as N);
        const y = q.y.add(layers(3, 4, q).mul(0.045));
        const belts = (sin(y.mul(7 + vary[0] * 8).add(vary[1] * 6)) as N).mul(0.5).add(0.5);
        const jet = float(1).sub(smoothstep(0.05 + vary[2] * 0.1, 0.18 + vary[2] * 0.2, abs(y)));
        const torn = noise(1, vec3(q.x.mul(5), q.y.mul(22), q.z.mul(5)) as N).add(layers(5, 4, swirled(4, 0.2)).mul(0.7));
        return { streaks, belts, jet, torn };
      };
      const mild = p.tempK < 1500;
      const colours = () => {
        const d = drawn();
                const c: N = mix(colour(mild ? [0.075, 0.065, 0.085] : [0.07, 0.028, 0.03]), colour(mild ? [0.42, 0.33, 0.27] : [0.36, 0.17, 0.09]), smoothstep(0.25, 0.75, d.belts.add(d.streaks.mul(0.4))));
        return mix(c, mix(colour(mild ? [0.2, 0.15, 0.14] : [0.45, 0.2, 0.08]), colour(mild ? [0.66, 0.56, 0.45] : [0.85, 0.55, 0.28]), smoothstep(-0.3, 0.4, d.torn)), d.jet);
      };
      // the jet runs round ahead of the rest
      const run: N = clock.mul(0.045);
      const ahead = vec3(at.x.mul(cos(run)).sub(at.z.mul(sin(run))), at.y, at.x.mul(sin(run)).add(at.z.mul(cos(run))));
      const stream: N = float(1).sub(smoothstep(0.05 + vary[2] * 0.1, 0.18 + vary[2] * 0.2, abs(at.y)));
      surface = mix(still(colours), still(colours, ahead as N), stream);
      // the belts' own light and shade serve for the glow by night and for the ragged edge of the hot spot
      const near: N = dot(normalWorld as N, hotSpot as N).add(surface.x.sub(0.3).mul(0.14).mul(stream));
      const spot = smoothstep(0.35, 1, near);
      glow = colour([0.035, 0.003, 0.002]).mul(surface.x.mul(4).add(0.15)).add(colour(p.tempK < 1500 ? [0.22, 0.04, 0.012] : [0.95, 0.27, 0.03]).mul(pow(spot, float(1.7))).mul(stream.mul(0.7).add(0.5)));
      haze = [0.55, 0.14, 0.09]; soft = 0.3;
      if (p.tempK > 3000) { // hotter than many stars: white-hot under its sun, orange still where night falls
        const noon = smoothstep(-0.5, 0.95, near);
        const detail = surface.x.mul(1.7).clamp(0, 1); // the belts and torn clouds, from nought to one
        surface = surface.mul(0.05);
        const hot = mix(mix(colour([0.1, 0.016, 0.002]), colour([0.62, 0.26, 0.04]), smoothstep(0, 0.55, noon)), colour([0.93, 0.86, 0.74]), smoothstep(0.5, 0.95, noon));
        glow = hot.mul(detail.mul(mix(float(1.5), float(0.55), noon)).add(mix(float(0.35), float(0.58), noon)));
        haze = [0.3, 0.2, 0.11];
      }
      break;
    }
    case 'azure': { // deep cobalt under glassy haze, with thin white clouds drawn out by the wind
      surface = still(() => {
        const q = swirled(1.7, 0.16);
        const bands = noise(1, vec3(q.x.mul(0.6), q.y.mul(5.5), q.z.mul(0.6)) as N);
        const c: N = mix(colour([0.006, 0.022, 0.13]), colour([0.04, 0.15, 0.46]), smoothstep(-0.4, 0.4, bands.add(layers(3, 4, q).mul(0.4))));
        const threads = smoothstep(0.2, 0.55, layers(2.4, 5, vec3(q.x.mul(1.2), q.y.mul(8), q.z.mul(1.2)) as N));
        return mix(c, colour([0.5, 0.64, 0.85]), threads.mul(0.75));
      });
      haze = [0.12, 0.3, 0.85]; soft = 0.35;
      break;
    }
    case 'haze': { // a small world smothered in smog: smooth, with a darker hood over each pole
      surface = still(() => {
        const q = swirled(1.3, 0.2);
        const c: N = mix(colour([0.6, 0.5, 0.33]), colour([0.45, 0.4, 0.33]), smoothstep(-0.3, 0.3, layers(1.5, 4, q)));
        const hood = smoothstep(0.55, 0.9, abs(q.y).add(layers(3, 4, q).mul(0.12)));
        return mix(c, colour([0.2, 0.13, 0.1]), hood);
      });
      haze = [0.6, 0.45, 0.25]; soft = 0.5; edge = 0.25;
      break;
    }
    case 'young': { // still hot from being made: it shines by itself, through gaps in belts of dark cloud
      const marks: N = still(() => {
        const q = swirled(2.2, p.marking === 'patches' ? 0.45 : 0.2);
        const fine = smoothstep(-0.2, 0.3, layers(9, 4, q));
        // cloud in belts; or torn into great patches; or all but smooth with a few dark ovals; or bright knots where gas is still falling in
        const open = p.marking === 'patches' ? smoothstep(-0.12, 0.2, layers(1.6, 6, q))
          : p.marking === 'smooth' ? float(0.62).add(layers(1.3, 4, q).mul(0.35)).sub(smoothstep(0.45, 0.14, scattered(vec3(q.x.mul(0.6), q.y.mul(2.2), q.z.mul(0.6)).mul(2.6) as N)).mul(0.2)).add(noise(1, vec3(q.x, q.y.mul(4), q.z) as N).mul(0.12))
          : p.marking === 'knots' ? float(0.28).add(layers(2, 5, swirled(1.4, 0.7)).mul(0.5)).add(smoothstep(0.3, 0.06, scattered(q.mul(3.5) as N)).mul(0.9))
          : smoothstep(-0.45, 0.5, noise(1, vec3(q.x, q.y.mul(5 + vary[0] * 6), q.z) as N).add(layers(2.5 + vary[1] * 2, 5, q).mul(0.9)));
        return vec3(open.clamp(0, 1), p.marking === 'smooth' ? float(0.8) : fine, 0);
      });
      const warm = Math.min(1, Math.max(0, (p.tempK - 900) / 900)); // dull red to orange
      const open = marks.x.mul(marks.y.mul(0.5).add(0.6));
      glow = mix(colour([0.035, 0.004, 0.012 * (1 - warm)]), colour([0.55 + 0.6 * warm, 0.06 + 0.4 * warm, 0.05]), open.mul(open)).mul(facing.mul(0.6).add(0.45));
      surface = colour([0.02, 0.008, 0.01]);
      haze = [0.2, 0.03, 0.05]; soft = 0.2;
      if (p.marking === 'knots') { haze = [0.55, 0.2, 0.12]; edge = 0.5; } // still wrapped in what it is made from
      break;
    }
    case 'neptune': { // smooth blue-green, a few bright drawn-out clouds and a dark oval
      surface = still(() => {
        const q = swirled(1.2, 0.1);
        let c: N = mix(colour(deepTone), colour(paleTone), smoothstep(-0.3, 0.3, noise(1, vec3(q.x, q.y.mul(5), q.z) as N)));
        const wisp = smoothstep(0.18, 0.42, layers(2, 5, vec3(q.x.mul(1.4), q.y.mul(6), q.z.mul(1.4)) as N));
        c = mix(c, colour([0.75, 0.82, 0.86]), wisp.mul(0.9));
        const oval = smoothstep(0.26, 0.2, (at.sub(vec3(0.55, -0.3, 0.78).normalize()).mul(vec3(1, 2.3, 1)) as N).length());
        c = mix(c, colour(deepTone).mul(0.35), oval);
        return c;
      });
      haze = airTone; soft = 0.45;
      break;
    }
    case 'puffy': { // huge for its weight: layer on layer of thin haze, soft to the very edge
      surface = still(() => {
        const q = swirled(1.1, 0.12);
        const deep = noise(1, vec3(q.x.mul(0.7), q.y.mul(3.2), q.z.mul(0.7)) as N).add(noise(1, vec3(q.x, q.y.mul(8), q.z) as N).mul(0.35));
        return mix(colour([0.55, 0.42, 0.42]), colour([0.82, 0.72, 0.6]), smoothstep(-0.55, 0.55, deep));
      });
      surface = mix(surface, colour([0.6, 0.5, 0.66]), smoothstep(0.1, 0.9, rimness));
      haze = [0.95, 0.72, 0.8]; soft = 0.8; edge = 0.6;
      break;
    }
    case 'dark': { // reflects almost no light: the body is black, and its own heat glows up through gaps in the soot
      surface = still(() => mix(colour([0.001, 0.001, 0.002]), colour([0.01, 0.008, 0.012]), smoothstep(-0.2, 0.3, layers(2.2, 6, swirled(1.7, 0.55)))));
      const marks: N = still(() => vec3(smoothstep(-0.05, 0.5, layers(1.8, 5, swirled(2.6, 0.4))), smoothstep(-0.15, 0.45, layers(5, 4, swirled(1.7, 0.55))), 0));
      const deep: N = marks.x, gaps: N = marks.y;
      glow = mix(colour([0.09, 0.006, 0.002]), colour([0.55, 0.09, 0.012]), gaps.mul(deep)).mul(deep).mul(gaps.mul(0.8).add(0.2)).mul(smoothstep(0, 0.5, facing));
      haze = [0.035, 0.045, 0.09]; soft = 0.15;
      // Hot enough and the whole day side shines by itself, reflecting next to nothing: hottest under the star, through
      // orange into deep red at the edge of day, and dark beyond. The temperature is measured, the swirls are ours
      if (p.tempK > 2500) {
        // the colour follows the heat, and the edge of the disc is cooler and redder, as on anything that glows itself
        const hot = smoothstep(-0.2, 1, sun).mul(facing.mul(0.3).add(0.7)).add(gaps.mul(0.05)).add(deep.mul(0.06));
        // one unbroken fade: each colour rises by its own power of the heat, so red comes first and yellow last
        const h = hot.clamp(0, 1.04);
        const fire: N = (vec3 as any)(pow(h, float(1.7)).mul(1.3), pow(h, float(3.6)).mul(0.78), pow(h, float(6)).mul(0.33));
        glow = fire.mul(smoothstep(-0.3, 0.3, sun));
        surface = colour([0.0005, 0.0003, 0.0003]);
        haze = [0, 0, 0];
      }
      break;
    }
  }

  // lit by its own star: the colour of that light, softened, since the eye would grow used to it
  const tint = vec3(r, g, b);
  const day = smoothstep(-soft * 0.4, soft, sun).mul(max(sun, float(0)).mul(0.85).add(0.15));
  let lit: N = surface.mul(day.mul(1.25).add(0.012));
  // only worlds that have the thing pay for it
  if (shines) lit = lit.add(vec3(0.9, 0.85, 0.8).mul(pow(max(dot(reflect((light as N).negate(), normalWorld as N), view), float(0)), float(38)).mul(shine).mul(smoothstep(0, 0.15, sun))));
  if (haze.some((v) => v > 0)) lit = lit.add(vec3(...haze).mul(pow(rimness, float(2.4))).mul(smoothstep(-0.25, 0.35, sun)));
  if (edge) lit = lit.add(vec3(...haze).mul(pow(rimness, float(1.5))).mul(edge * 0.8).mul(smoothstep(-0.6, 0.5, sun)));
  lit = lit.mul(tint).add(glow);
  return { colour: vec4(lit, 1), opacity: edge ? smoothstep(0, edge, (normalView as N).dot(positionViewDirection)) : null };
  };

  const paint: (() => N)[] = [];
  const first = build(null, paint);
  if (first.opacity) {
    mat.transparent = true;
    mat.depthWrite = false;
    mat.opacityNode = first.opacity;
  }
  const sunward: N = dot(normalWorld as N, light);
  const plain = vec4(vec3(...(p.kind === 'neptune' ? (deepTone.map((v, k) => (v + paleTone[k]) / 2) as C) : MEAN[p.kind === 'banded-ice' && p.radiusKm < 3 * 6371 ? 'halfice' : p.kind])).mul(vec3(r, g, b)).mul(smoothstep(-0.1, 0.25, sunward).mul(max(sunward, float(0)).mul(1.05).add(0.19)).add(0.012)), 1);
  mat.colorNode = plain;

  // the brushes are made once and serve both passes: making them again would draw the marks somewhere else
  let work: {
    scene: THREE.Scene; ball: THREE.SphereGeometry; sheet: THREE.Mesh; brushes: THREE.MeshBasicNodeMaterial[]; camera: THREE.CubeCamera;
    rough: THREE.CubeRenderTarget[]; sharp: THREE.CubeRenderTarget[]; reads: { node: N; i: number }[]; at: number; pace: number; timed: number[]; judged: boolean;
  } | null = null;
  let stage: 'none' | 'rough' | 'sharp' | 'done' = 'none';
  const ROUGH = 96, TILE = 128, PATIENCE = 8; // seconds

  const picture = (face: number) => {
    const t = new THREE.CubeRenderTarget(face, { generateMipmaps: true, minFilter: THREE.LinearMipmapNearestFilter, depthBuffer: false } as THREE.RenderTargetOptions);
    t.texture.mipmapsAutoUpdate = false;
    return t;
  };
  /** draws one tile of one face of one picture */
  const stroke = (renderer: THREE.WebGPURenderer, target: THREE.CubeRenderTarget, i: number, face: number, x: number, y: number, tile: number, last: boolean) => {
    const w = work!;
    const was = renderer.getRenderTarget(), wasFace = renderer.getActiveCubeFace(), wasMip = renderer.getActiveMipmapLevel(), clear = renderer.autoClear;
    w.sheet.material = w.brushes[i];
    renderer.autoClear = false;
    target.scissorTest = true;
    target.scissor.set(x, y, tile, tile);
    target.texture.mipmapsAutoUpdate = last;
    renderer.setRenderTarget(target as never, face);
    renderer.render(w.scene, w.camera.children[face] as THREE.Camera);
    renderer.setRenderTarget(was, wasFace, wasMip);
    renderer.autoClear = clear;
    // the card can be left clipping to this tile, and the next view is then only partly wiped: half a planet goes
    // black. Switch the clipping off again here, where it was switched on
    target.scissorTest = false;
    renderer.setScissorTest(false);
  };
  const clearAway = () => {
    if (!work) return;
    for (const m of work.brushes) m.dispose();
    work.ball.dispose();
    work.brushes = [];
  };
  const release = () => {
    if (!work) return;
    clearAway();
    for (const t of [...work.rough, ...work.sharp]) t.dispose();
    work = null;
    stage = 'none';
    holding.delete(holder);
    mat.colorNode = plain;
    mat.needsUpdate = true;
  };
  const holder: Holder = { seen: 0, release };

  const start = (renderer: THREE.WebGPURenderer, size?: number) => {
    const now = performance.now();
    if (holding.size >= MOST) {
      const oldest = [...holding].sort((a, b) => a.seen - b.seen)[0];
      if (now - oldest.seen < 2000) return; // all of them are in view: this one stays plain for now
      oldest.release();
    }
    const buffer = renderer.getDrawingBufferSize(new THREE.Vector2());
    const face = size ?? Math.round(Math.min(768, Math.max(256, Math.min(buffer.x, buffer.y) * 0.65)) / TILE) * TILE;
    const ball = new THREE.SphereGeometry(1, 64, 48), scene = new THREE.Scene();
    const brushes = paint.map((draw) => {
      const m = new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide, depthTest: false, depthWrite: false });
      m.colorNode = vec4(sqrt((draw() as N).mul(0.7).clamp(0, 1)) as N, 1);
      return m;
    });
    const sheet = new THREE.Mesh(ball, brushes[0]);
    sheet.frustumCulled = false;
    scene.add(sheet);
    const camera = new THREE.CubeCamera(0.1, 10, null as never);
    camera.coordinateSystem = renderer.coordinateSystem;
    camera.updateCoordinateSystem();
    camera.updateMatrixWorld(true);
    work = { scene, ball, sheet, brushes, camera, rough: paint.map(() => picture(ROUGH)), sharp: paint.map(() => picture(face)), reads: [], at: 0, pace: 1, timed: [], judged: false };
    holding.add(holder);
    stage = 'rough';
  };

  return {
    material: mat,
    note: `${p.name && MEASURED[p.name] ? MEASURED[p.name] + ' ' : ''}An impression: nobody has seen this world. Its colours and markings are drawn to suit its size and temperature`,
    towardsStar(x: number, y: number, z: number) {
      light.value.set(x, y, z).normalize();
      // the hot giant's winds carry its hottest air a little way east of the point under the star
      hotSpot.value.copy(light.value).applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.6);
    },
    /**
     * Call once a frame from the moment the flight here begins, until it returns true. Each call does a little:
     * `frameMs` is how long the last frame took, and sets how much. `size` is the width of one face of the picture.
     */
    /** paints the rough picture at once, so that the first frame shown is never a plain ball */
    prime(renderer: THREE.WebGPURenderer, size?: number) {
      while (stage === 'none' || stage === 'rough') this.draw(renderer, 16, size);
    },
    draw(renderer: THREE.WebGPURenderer, frameMs = 16, size?: number) {
      holder.seen = performance.now();
      if (stage === 'done') return true;
      if (stage === 'none') { start(renderer, size); return false; }
      const w = work!;
      if (stage === 'rough') {
        // one face a call: the first face of each drawing also has its program made, which is the one longer pause
        const i = Math.floor(w.at / 6), face = w.at % 6;
        stroke(renderer, w.rough[i], i, face, 0, 0, ROUGH, face === 5);
        if (++w.at === w.brushes.length * 6) {
          const baked = build(w.rough.map((t) => t.texture), [], w.reads);
          mat.colorNode = baked.colour;
          mat.needsUpdate = true;
          stage = 'sharp';
          w.at = 0;
        }
        return false;
      }
      // How long the first few tiles take says how long the rest will. Where that is too long (no graphics chip, say),
      // draw at a smaller size, or leave the rough picture as it is: the machine is not to be kept busy for half a minute
      if (!w.judged && w.at > 0 && w.timed.push(frameMs) === 4) {
        w.judged = true;
        const took = (size: number) => (Math.ceil(size / TILE) ** 2 * 6 * w.sharp.length * w.timed.reduce((a, b) => a + b, 0)) / w.timed.length / 1000;
        const full = w.sharp[0].width;
        if (took(full) > PATIENCE) {
          const smaller = [Math.round(full / 2 / TILE) * TILE, 2 * TILE].find((size) => size >= TILE && size < full && took(size) <= PATIENCE);
          for (const t of w.sharp) t.dispose();
          w.sharp = smaller ? paint.map(() => picture(smaller)) : [];
          w.at = 0;
          w.pace = 1;
          if (!smaller) {
            clearAway();
            stage = 'done';
            return true;
          }
        }
      }
      // more tiles a frame while frames stay quick, fewer as soon as they slow
      w.pace = frameMs < 20 ? Math.min(6, w.pace + 1) : frameMs > 34 ? 1 : w.pace;
      const face = w.sharp[0].width, across = Math.ceil(face / TILE), each = across * across * 6;
      for (let n = 0; n < w.pace; n++) {
        const i = Math.floor(w.at / each), k = w.at % each, f = Math.floor(k / (across * across)), t = k % (across * across);
        stroke(renderer, w.sharp[i], i, f, (t % across) * TILE, Math.floor(t / across) * TILE, TILE, k === each - 1);
        if (++w.at === each * w.brushes.length) {
          for (const read of w.reads) read.node.value = w.sharp[read.i].texture;
          for (const rough of w.rough) rough.dispose();
          w.rough = [];
          clearAway();
          stage = 'done';
          return true;
        }
      }
      return false;
    },
    /** gives the pictures back, once the visitor is far away. draw() makes them again */
    release,
    dispose() {
      release();
      mat.dispose();
    },
  };
}
