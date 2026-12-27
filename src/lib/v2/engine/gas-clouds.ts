/**
 * Made-up cloud detail for Saturn and Jupiter, laid over the measured map as you come down. The map gives the broad colour
 * (it has about 180 km to a pixel, so close up it is one flat tone); everything finer here is simulated, and the view says so.
 * The pattern is one tiling noise picture read at several sizes, stretched along the bands. Far off, its small copies average
 * to plain grey, so detail appears as you come closer and nothing pops in.
 */
import * as THREE from 'three/webgpu';
import { positionLocal, positionView, modelWorldMatrixInverse, texture, vec2, vec3, vec4, float, mix, fract, floor, sin, cos, dot, length, atan, select, fwidth, smoothstep, pow, uniform } from 'three/tsl';

/** mean radius and the lowest you circle it, metres above the drawn cloud tops */
export const GAS = {
  saturn: { radius: 58_232_000, floor: 3_000_000 },
  jupiter: { radius: 69_911_000, floor: 3_000_000 },
  uranus: { radius: 25_362_000, floor: 3_000_000 },
  neptune: { radius: 24_622_000, floor: 3_000_000 },
  // Venus is drawn at the size of the ground, under some 70 km of cloud, and is a small world: you come much lower
  venus: { radius: 6_051_800, floor: 400_000 },
} as const;
export type Gas = keyof typeof GAS;
export const isGas = (id: string): id is Gas => Object.hasOwn(GAS, id);

/** how far the simulated detail has come in, 0 to 1, at a height above the clouds: from about two radii up to an eighth of one */
export function gasNear(id: Gas, height: number) {
  // (the three without rings begin only once you zoom in from where you arrive, so a phone does not pay for them at once)
  const R = GAS[id].radius, from = id === 'saturn' || id === 'jupiter' ? 2.4 : 1.8;
  return 1 - THREE.MathUtils.smoothstep(Math.log(Math.max(height, 1)), Math.log(R * 0.125), Math.log(R * from));
}

/** the haze that thickens towards the horizon: its colour, how sharply it gathers there and how much of it there is */
export const HAZE: Record<Gas, { tone: [number, number, number]; gather: number; most: number }> = {
  // warm and deep over Saturn, thinner and paler over Jupiter
  saturn: { tone: [0.72, 0.58, 0.34], gather: 3, most: 0.88 },
  jupiter: { tone: [0.46, 0.45, 0.45], gather: 5, most: 0.55 },
  uranus: { tone: [0.42, 0.68, 0.72], gather: 2, most: 0.85 },
  neptune: { tone: [0.36, 0.6, 0.74], gather: 3, most: 0.75 },
  venus: { tone: [0.92, 0.85, 0.68], gather: 2, most: 0.82 },
};

/**
 * Venus's map is gold and the planet is a pale cream to the eye, so its light and shade are kept and the colour is set from
 * measurement (brightness in blue, green and red light: Mallama, Krobusek and Pavlov, Icarus 282, 2017). Neptune's picture
 * file has been recoloured the same way (from Voyager 2's deep blue to the pale greenish blue of Irwin and others, Monthly
 * Notices of the Royal Astronomical Society 527, 2024), so that the drawings elsewhere on the site share it.
 * [linear colour, the map's own mean brightness, how much of its light and shade to keep]
 */
const SEEN: Partial<Record<Gas, [number, number, number, number, number]>> = {
  venus: [0.9, 0.82, 0.63, 0.56, 0.5],
};
export function trueColour(id: string, map: any): any {
  const c = SEEN[id as Gas];
  if (!c) return map;
  const [r, g, b, mean, keep] = c;
  return vec3(r, g, b).mul(pow(dot(map, vec3(0.3, 0.59, 0.11)).div(mean).max(0.0001), keep));
}

/** what the view says while any of this can be seen */
export const GAS_NOTE: Record<Gas, string> = {
  saturn: 'Simulated cloud detail and haze. Only the broad colours here come from real pictures',
  jupiter: 'Simulated cloud detail and haze. Only the broad colours here come from real pictures',
  uranus: 'Simulated haze and faint bands. Uranus shows almost no detail; only its colour comes from real pictures',
  neptune: 'Simulated haze, bands and thin clouds. The colour as the eye would see it, paler than in Voyager 2’s pictures',
  venus: 'Simulated haze and cloud shading. To the eye Venus is nearly plain, a pale cream',
};

const N = 512;
/** the noise takes a noticeable moment on a phone, so it stops after every row and is carried on a little in each frame */
function* noise(data: Uint8Array): Generator<void> {
  // a fixed table of random numbers, so every visit draws the same clouds
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let ch = 0; ch < 4; ch++) {
    const sum = new Float32Array(N * N);
    for (let o = 0, c = 6, amp = 0.5; o < 6; o++, c *= 2, amp *= 0.6) {
      const g = Float32Array.from({ length: c * c }, rnd);
      for (let y = 0; y < N; y++) {
        const fy = (y * c) / N, j = Math.floor(fy), b = fy - j, sb = b * b * (3 - 2 * b), j0 = j * c, j1 = ((j + 1) % c) * c;
        for (let x = 0; x < N; x++) {
          const fx = (x * c) / N, i = Math.floor(fx), a = fx - i, sa = a * a * (3 - 2 * a), i1 = (i + 1) % c;
          const top = g[j0 + i] + (g[j0 + i1] - g[j0 + i]) * sa, bot = g[j1 + i] + (g[j1 + i1] - g[j1 + i]) * sa;
          sum[y * N + x] += (top + (bot - top) * sb - 0.5) * amp;
        }
        yield;
      }
    }
    for (let k = 0; k < N * N; k++) data[k * 4 + ch] = Math.max(0, Math.min(255, 128 + sum[k] * 300));
  }
}

/** empty until `noise` has filled it */
function noisePicture(sharp: boolean) {
  const t = new THREE.DataTexture(new Uint8Array(N * N * 4), N, N);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = sharp ? 8 : 2;
  return t;
}

/** `lite` is for phones and small computers: fewer readings of the noise picture and no separate storms' rims */
export function createGasClouds(lite: boolean) {
  let pic: THREE.DataTexture | null = null;
  // the picture is worked out only for someone on the way to a cloudy world
  // Neptune's Great Dark Spot, drawn for the ride past it: the direction of its middle round the planet (radians) and
  // how far it shows. Size and latitude as NASA gave them in 1989 (about 13,000 by 6,600 km, 20 degrees south), with the
  // bright cloud that kept to its southern edge; where it stood in longitude on the day is not taken from any record
  const spot = uniform(new THREE.Vector2(0, 0)) as any;
  let work: Generator<void> | null = null, wanted = false, urgent = false, drawn = false, ready = 0, last = 0;
  /** the colour of the cloud tops: `base` from the measured map, `near` 0 far off to 1 close in */
  function colour(id: Gas, base: any, near: any, /** Jupiter close up, where cloud shows its height: the way to the Sun and how far that look has come in */ low?: { sun: any; amount: any }): any {
    const tex = (pic ??= noisePicture(!lite));
    const circ = (2 * Math.PI * GAS[id].radius) / 1e6; // thousands of kilometres round
    const p = (positionLocal as any).normalize();
    // longitude as a share of a turn, taken whichever of two ways has no jump at this pixel
    const turn = atan(p.z, p.x).div(2 * Math.PI), a = fract(turn), b = fract(turn.add(0.5)).sub(0.5);
    const x = select(fwidth(a).lessThanEqual(fwidth(b).add(1e-6)), a, b).mul(circ);
    const y = p.y.asin().mul(GAS[id].radius / 1e6); // north, thousands of kilometres
    // the picture read at `wide` by `tall` thousand kilometres a tile; a whole number of tiles goes round the world
    const n = (u: any, v: any, wide: number, tall: number, shift = 0) => texture(tex, vec2(u.div(circ / Math.max(1, Math.round(circ / wide))).add(shift), v.div(tall).add(shift * 0.7))) as any;
    const c = id === 'saturn' ? saturn(n, x, y, base, lite) : id === 'jupiter' ? jupiter(n, x, y, base, circ, lite, low && { cast: sunAlong(p, low.sun), amount: low.amount }) : id === 'uranus' ? uranus(n, x, y, base) : id === 'neptune' ? darkSpot(neptune(n, x, y, base), p, spot) : venus(n, x, y, base);
    // (no detail toward Jupiter's poles: nothing we have maps them, and the made-up clouds wind into rings there. The
    // detail goes out over a wide, ragged edge, read off the noise picture flat across the pole so that it has no seam)
    if (id !== 'jupiter') return mix(base, c, near);
    const ragged = (texture(tex, p.xz.mul(1.3)) as any).r.sub(0.5).mul(0.55).add((texture(tex, p.zx.mul(3.7).add(0.3)) as any).g.sub(0.5).mul(0.3));
    return mix(base, c, near.mul(smoothstep(0.72, 1.3, p.y.asin().abs().add(ragged)).oneMinus()));
  }
  return Object.assign(colour, {
    spot,
    /** a cloudy world is being headed for; `now` if its cloud detail should already be showing */
    want(now = false) { wanted = true; urgent ||= now; },
    /** once a frame: carries the picture on, and says how far the detail may show, 0 until it is worked out, then up to 1 over about half a second */
    step(): number {
      if (wanted && !drawn && pic) {
        work ??= noise(pic.image.data as Uint8Array);
        // a share of each frame's time, so that a slow machine is ready about as soon as a fast one
        const now = performance.now(), gap = last ? now - last : 0;
        for (const stop = now + Math.min(40, Math.max(4, gap * (urgent ? 0.6 : 0.25))); !drawn && performance.now() < stop;) drawn = !!work.next().done;
        if (drawn) pic.needsUpdate = true;
      } else if (drawn && ready < 1) ready = Math.min(1, ready + 0.04);
      urgent = false;
      last = performance.now();
      return ready;
    },
  });
}

type Read = (u: any, v: any, wide: number, tall: number, shift?: number) => any;

/** which way the Sun stands along the cloud tops at a point (east, north), longer the lower it is: how far a shadow is thrown */
function sunAlong(p: any, sun: any) {
  const s = (modelWorldMatrixInverse as any).mul(vec4(sun, 0)).xyz.normalize();
  const east = vec3(p.z, 0, p.x.negate()).normalize(), north = p.cross(east).normalize();
  return vec2(dot(s, east), dot(s, north)).div(dot(s, p).max(0.22));
}

/** soft, hazy and calm: long streaks along the bands, low contrast, the warm yellow kept */
function saturn(n: Read, x: any, y: any, base: any, lite: boolean) {
  // slow waves, so the streaks are not ruled lines
  const w = n(x, y, 90, 24).rg.sub(0.5);
  const v = y.add(w.x.mul(2.2));
  const broad = n(x, v, 260, 34, 0.21);
  const mid = n(x.add(w.y.mul(6)), v, 70, 8, 0.43);
  const fine = n(x.add(w.y.mul(3)), v.add(mid.b.sub(0.5).mul(0.5)), 22, 1.9, 0.77);
  let light = broad.r.sub(0.5).mul(0.26).add(mid.g.sub(0.5).mul(0.34)).add(fine.b.sub(0.5).mul(0.27));
  let warm = broad.g.sub(0.5).mul(1.3).add(mid.r.sub(0.5).mul(0.7));
  if (!lite) {
    const hair = n(x.add(w.x.mul(2)), v.add(fine.r.sub(0.5).mul(0.25)), 7, 0.55, 0.13);
    light = light.add(hair.a.sub(0.5).mul(0.2));
  }
  // the map's own colour, a touch richer, then warmer and cooler bands about it
  const grey = dot(base, vec3(0.3, 0.59, 0.11));
  const rich = mix(vec3(grey), base, 1.22);
  const tint = vec3(1, 1, 1).add(vec3(0.1, 0.0, -0.2).mul(warm));
  return rich.mul(tint).mul(light.add(1));
}

/** sharper and stormier: turbulent belts, calmer zones, more colour between them, and oval storms */
function jupiter(n: Read, x: any, y: any, base: any, circ: number, lite: boolean, low?: { cast: any; amount: any }) {
  const big = n(x, y, 46, 22);
  const belt = n(float(0).add(x.mul(0.02)), y, 400, 46, 0.31).g; // which latitudes are dark belts
  const rough = smoothstep(0.38, 0.62, belt).oneMinus().mul(0.8).add(0.35);
  let u = x.add(big.r.sub(0.5).mul(5).mul(rough)), v = y.add(big.g.sub(0.5).mul(2.6).mul(rough));

  // storms: the world is cut into cells and some hold an oval, of very different sizes. Its middle is calm; the flow is
  // drawn out and torn round its edge
  const cw = circ / Math.round(circ / 16), ch = 7;
  const cell = vec2(floor(x.div(cw)), floor(y.div(ch)));
  const h = (k: number) => fract(sin(dot(cell, vec2(127.1 + k, 311.7 - k))).mul(43758.5453));
  const centre = vec2(cell.x.add(h(1).mul(0.24).add(0.38)).mul(cw), cell.y.add(h(2).mul(0.2).add(0.4)).mul(ch));
  const rad = h(3).mul(h(3)).mul(1.7).add(0.35);
  const off = vec2(x, y).sub(centre);
  const torn = n(u, v, 11, 5, 0.91);
  const d = length(vec2(off.x.div(rad.mul(1.9)), off.y.div(rad))).add(torn.r.sub(0.5).mul(0.75));
  const has = select(h(4).greaterThan(0.45), float(1), float(0));
  const inside = smoothstep(0.55, 1.05, d).oneMinus().mul(has);
  // the winding is all in the rim: none in the middle, none outside
  const rim = smoothstep(0.3, 0.85, d).mul(smoothstep(0.85, 1.35, d).oneMinus()).mul(has);
  const ang = rim.mul(h(5).greaterThan(0.5).select(float(1.5), float(-1.5)));
  const ca = cos(ang), sa = sin(ang);
  const turned = vec2(off.x.mul(ca).sub(off.y.mul(1.9).mul(sa)), off.x.div(1.9).mul(sa).add(off.y.mul(ca)));
  u = u.add(turned.x.sub(off.x)).add(torn.g.sub(0.5).mul(3).mul(rim));
  v = v.add(turned.y.sub(off.y));

  const mid = n(u, v, 24, 7, 0.57);
  const u2 = u.add(mid.r.sub(0.5).mul(2.4).mul(rough)), v2 = v.add(mid.g.sub(0.5).mul(1.1).mul(rough));
  const fine = n(u2, v2, 7, 2.6, 0.19);
  let light = mid.b.sub(0.5).mul(0.85).add(fine.a.sub(0.5).mul(0.9).mul(rough));
  // pale cloud heaped over darker, warmer cloud below: thin bright threads where the flow folds
  const fold = smoothstep(0.035, 0, fine.r.sub(0.5).abs()).mul(rough);
  light = light.add(fold.mul(0.16));
  let warm = mid.a.sub(0.5).mul(2.1).add(big.b.sub(0.5));
  if (!lite && !low) {
    const hair = n(u2.add(fine.r.sub(0.5).mul(0.8)), v2.add(fine.g.sub(0.5).mul(0.4)), 2.1, 0.8, 0.83);
    light = light.add(hair.b.sub(0.5).mul(0.6).mul(rough));
    warm = warm.add(hair.g.sub(0.5).mul(0.5));
  }
  warm = warm.add(smoothstep(0.38, 0.62, belt).oneMinus().sub(0.35).mul(0.7));
  const grey = dot(base, vec3(0.3, 0.59, 0.11));
  const rich = mix(vec3(grey), base, 1.3);
  const tint = vec3(1, 1, 1).add(vec3(0.16, -0.02, -0.26).mul(warm));
  let col = rich.mul(tint).mul(light.add(1));
  // narrow zones and belts inside the map's broad ones: white cloud beside rust, their edges folded by the same flow that moves the fine cloud
  const band = n(float(0).add(u2.mul(0.015)), v2.add(fine.r.sub(0.5).mul(2.2).mul(rough)), 300, 17, 0.64).r;
  const white = smoothstep(0.54, 0.7, band), rust = smoothstep(0.46, 0.3, band);
  col = mix(col, vec3(0.74, 0.72, 0.67).mul(light.mul(0.7).add(1)), white.mul(0.7));
  col = mix(col, col.mul(vec3(0.92, 0.62, 0.4)), rust.mul(0.85));
  // blue-grey gaps where the flow is roughest
  const gap = smoothstep(0.6, 0.74, fine.g).mul(rough).mul(white.oneMinus());
  col = mix(col, vec3(0.2, 0.25, 0.31).mul(light.add(1)), gap.mul(0.6));
  // a storm is a pale oval or a rust one, smooth in the middle, with a darker broken collar
  const pale = h(6).greaterThan(0.45).select(vec3(0.78, 0.76, 0.7), vec3(0.55, 0.3, 0.19));
  col = mix(col, pale.mul(light.mul(0.3).add(1)), inside.mul(0.8));
  const collar = smoothstep(0.75, 1.0, d).mul(smoothstep(1.0, 1.4, d).oneMinus()).mul(has);
  col = col.mul(collar.mul(torn.r).mul(-0.45).add(1));
  if (!low) return redSpot(n, x, y, base, col, circ, lite);
  const storm = { d, has, off, rad };
  return standing(n, redSpot(n, x, y, base, col, circ, lite), { u2, v2, fine, mid, rough, lite, ...low, ...storm });
}

/**
 * Cloud with height, lit by a low Sun. One height is read where you look and again a short way towards the Sun: where the
 * cloud rises that way, this side faces away and is shaded; where it falls, this side catches the light. So every fold
 * and tuft is bright on the same side. Shade stays warm, as the haze scatters light into it, and softens with distance.
 */
function standing(n: Read, col: any, c: any) {
  const { u2, v2, fine, mid, rough, lite, cast, amount, d, has, off, rad } = c;
  // long smooth streams lie between the broken water, so the eye has somewhere to rest
  const stream = lite ? mid.a : n(u2.add(mid.b.sub(0.5).mul(3)), v2, 64, 2.4, 0.38).g;
  const calm = smoothstep(0.5, 0.64, stream);
  const busy = calm.oneMinus().mul(0.85).add(0.15);
  const lowU = u2.add(fine.r.sub(0.5).mul(0.9)), lowV = v2.add(fine.g.sub(0.5).mul(0.45));
  const here = n(lowU, lowV, 1.5, 0.65, 0.83), up = n(lowU.add(cast.x.mul(0.035)), lowV.add(cast.y.mul(0.035)), 1.5, 0.65, 0.83);
  // (a phone leaves out the larger heaps' own light and shade: one reading fewer for each of its pixels)
  const fineUp = lite ? fine : n(u2.add(cast.x.mul(0.14)), v2.add(cast.y.mul(0.14)), 7, 2.6, 0.19);
  // small bright clouds standing above the deck
  const tuft = (t: any) => smoothstep(0.63, 0.77, t.a);
  const clump = smoothstep(0.5, 0.66, mid.g).mul(rough).mul(busy);
  const top = tuft(here).mul(clump);
  // how this point faces the Sun: the small heaps, the larger ones, and the storm's raised rim
  let face: any = here.b.sub(up.b).mul(2.1).mul(busy).add(fine.a.sub(fineUp.a).mul(2).mul(rough)).add(top.sub(tuft(up).mul(clump)).mul(0.45));
  const ridge = d.sub(0.95).div(0.2).pow(2).negate().exp().mul(has);
  const out = vec2(off.x.div(1.9 * 1.9), off.y).div(rad);
  face = face.add(d.sub(0.95).div(0.2).mul(ridge).mul(dot(out.div(length(out).max(0.001)), cast.div(length(cast).max(0.001)))).mul(0.55));
  // shade where something higher stands between this point and the Sun
  const shade = tuft(up).mul(clump).mul(top.oneMinus()).add(fineUp.a.sub(fine.a).sub(0.1).max(0).mul(1.6).mul(rough));
  const soft = smoothstep(4e6, 1.6e7, length(positionView)).oneMinus().mul(0.65).add(0.35); // (in metres: full from 4,000 km, a third by 16,000 km)
  const lit = face.mul(soft).clamp(-0.4, 0.45);
  const dark = lit.negate().max(0).add(shade.mul(0.5).mul(soft)).min(0.45);
  let c2: any = col.mul(here.b.sub(0.5).mul(0.16).mul(busy).add(lit.max(0).mul(0.7)).add(1));
  c2 = c2.add(vec3(0.18, 0.165, 0.135).mul(top)).add(vec3(0.07, 0.065, 0.055).mul(ridge));
  // towards a deep warm brown in the brown belts, blue-grey in the pale zones
  const deep = mix(vec3(0.62, 0.48, 0.4), vec3(0.55, 0.6, 0.7), smoothstep(0.3, 0.6, dot(col, vec3(0.3, 0.59, 0.11))));
  c2 = mix(c2, c2.mul(deep), dark);
  c2 = mix(c2, c2.mul(stream.sub(0.5).mul(0.7).add(1)), calm);
  // and warmer and brighter, so coming down does not feel like the lights going out
  return mix(col, c2.mul(vec3(1.3, 1.2, 1.07)), amount);
}

/**
 * The Great Red Spot, where the map shows it (21 degrees south) and at its size there, about 17,000 by 11,000 km. The map has
 * only a smooth oval of colour, so low down it looked flat; the winding lanes inside it are simulated like everything else.
 */
function redSpot(n: Read, x: any, y: any, base: any, col: any, circ: number, lite: boolean) {
  const dx = fract(x.div(circ).sub(0.1313).add(0.5)).sub(0.5).mul(circ), dy = y.add(25.75);
  const rough = n(x, y, 9, 6, 0.37);
  const q = vec2(dx.div(9.1), dy.div(5.6));
  const r = length(q).add(rough.r.sub(0.5).mul(0.22));
  // the angle round the spot, wound tighter towards the middle, taken whichever of two ways has no jump at this pixel
  const t = atan(q.y, q.x).div(2 * Math.PI), a = fract(t), b = fract(t.add(0.5)).sub(0.5);
  const turn = select(fwidth(a).lessThanEqual(fwidth(b).add(1e-6)), a, b).add(r.mul(0.55)).add(rough.g.sub(0.5).mul(0.12));
  const lanes = n(turn.mul(circ), r, circ / 3, 0.9, 0.53), fine = n(turn.mul(circ), r.add(lanes.r.sub(0.5).mul(0.25)), circ / 7, 0.33, 0.71);
  let light = lanes.b.sub(0.5).mul(0.75).add(fine.g.sub(0.5).mul(0.55));
  if (!lite) light = light.add(n(x.add(fine.r.mul(3)), y, 3, 1.6, 0.11).a.sub(0.5).mul(0.3));
  const core = smoothstep(0.85, 0.15, r);
  const red = mix(mix(base, vec3(0.62, 0.3, 0.17), 0.45), vec3(0.45, 0.17, 0.1), core.mul(0.5)).mul(light.add(1));
  const inside = smoothstep(1.12, 0.86, r);
  // a pale hollow hugs the oval, and a thin darker lane marks its edge
  const hollow = smoothstep(0.98, 1.18, r).mul(smoothstep(1.6, 1.2, r));
  const edge = smoothstep(0.82, 0.97, r).mul(smoothstep(1.12, 0.97, r));
  const around = mix(col, vec3(0.74, 0.68, 0.6).mul(light.mul(0.6).add(1)), hollow.mul(0.65));
  return mix(around, red, inside).mul(edge.mul(-0.28).add(1));
}

/** nearly blank, as it is: wide, very faint bands and no more */
function uranus(n: Read, x: any, y: any, base: any) {
  const w = n(x, y, 70, 20).r.sub(0.5);
  const v = y.add(w.mul(1.2));
  const broad = n(x, v, 190, 17, 0.37), mid = n(x, v, 60, 5, 0.71);
  const light = broad.r.sub(0.5).mul(0.13).add(mid.g.sub(0.5).mul(0.07));
  // a shade greener in some bands than others
  return base.mul(vec3(1, 1, 1).add(vec3(-0.05, 0.015, -0.015).mul(broad.g.sub(0.5)))).mul(light.add(1));
}

/** pale blue with soft bands, and here and there long thin white cloud standing above them */
function neptune(n: Read, x: any, y: any, base: any) {
  const w = n(x, y, 60, 18).rg.sub(0.5);
  const v = y.add(w.x.mul(1.6));
  const broad = n(x, v, 150, 13, 0.29), mid = n(x.add(w.y.mul(5)), v, 44, 4, 0.53);
  const light = broad.r.sub(0.5).mul(0.3).add(mid.g.sub(0.5).mul(0.22));
  const col = base.mul(light.add(1));
  const where = smoothstep(0.56, 0.72, n(x, y, 75, 26, 0.17).r);
  const streak = smoothstep(0.54, 0.74, n(x.add(w.x.mul(3)), v.add(mid.r.sub(0.5).mul(0.7)), 30, 2.1, 0.83).b);
  return mix(col, vec3(0.74, 0.8, 0.84), streak.mul(where).mul(0.55));
}

/** an oval `ax` by `by` thousand km (half sizes) at `lat` degrees: 1 inside, fading out over its edge */
function oval(p: any, lon: any, lat: number, ax: number, by: number) {
  const R = GAS.neptune.radius / 1e6, la = p.y.asin(), l = atan(p.z.negate(), p.x).sub(lon);
  const east = atan(l.sin(), l.cos()).mul(la.cos()).mul(R / ax), north = la.sub((lat * Math.PI) / 180).mul(R / by);
  return smoothstep(0.55, 1.45, east.mul(east).add(north.mul(north)).sqrt()).oneMinus();
}
function darkSpot(col: any, p: any, spot: any) {
  const dark = mix(col, col.mul(vec3(0.5, 0.62, 0.78)), oval(p, spot.x, -20, 6.5, 3.3).mul(spot.y));
  return mix(dark, vec3(0.8, 0.85, 0.88), oval(p, spot.x.add(0.04), -28.2, 4.2, 0.55).mul(spot.y).mul(0.75));
}

/** an even, cream deck of cloud: in ordinary light only the gentlest shading shows */
function venus(n: Read, x: any, y: any, base: any) {
  const w = n(x, y, 16, 9).rg.sub(0.5);
  const u = x.add(w.x.mul(2.4)), v = y.add(w.y.mul(1.2));
  const broad = n(u, v, 34, 9, 0.41), mid = n(u, v, 9, 2.6, 0.67), fine = n(u, v, 2.6, 0.9, 0.23);
  // and at the size you see from lowest down, a faint grain of small cells
  const small = n(u.add(fine.r.sub(0.5).mul(0.8)), v.add(fine.g.sub(0.5).mul(0.4)), 0.7, 0.28, 0.57);
  const light = broad.r.sub(0.5).mul(0.16).add(mid.g.sub(0.5).mul(0.13)).add(fine.b.sub(0.5).mul(0.1)).add(small.a.sub(0.5).mul(0.07));
  return base.mul(vec3(1, 1, 1).add(vec3(0.03, 0, -0.08).mul(broad.g.sub(0.5)))).mul(light.add(1));
}
