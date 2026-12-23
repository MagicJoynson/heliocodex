/**
 * Made-up cloud detail for Saturn and Jupiter, laid over the measured map as you come down. The map gives the broad colour
 * (it has about 180 km to a pixel, so close up it is one flat tone); everything finer here is simulated, and the view says so.
 * The pattern is one tiling noise picture read at several sizes, stretched along the bands. Far off, its small copies average
 * to plain grey, so detail appears as you come closer and nothing pops in.
 */
import * as THREE from 'three/webgpu';
import { positionLocal, texture, vec2, vec3, float, mix, fract, floor, sin, cos, dot, length, atan, select, fwidth, smoothstep } from 'three/tsl';

export const GAS = { saturn: 58_232, jupiter: 69_911 } as const; // mean radius, thousands of metres
export type Gas = keyof typeof GAS;
export const isGas = (id: string): id is Gas => id === 'saturn' || id === 'jupiter';
/** the lowest you circle a gas giant, metres above the cloud tops: about as close as Cassini and Juno came */
export const GAS_FLOOR = 3_000_000;

function noisePicture(sharp: boolean) {
  const N = 512, data = new Uint8Array(N * N * 4);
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
      }
    }
    for (let k = 0; k < N * N; k++) data[k * 4 + ch] = Math.max(0, Math.min(255, 128 + sum[k] * 300));
  }
  const t = new THREE.DataTexture(data, N, N);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = sharp ? 8 : 2;
  t.needsUpdate = true;
  return t;
}

/** `lite` is for phones and small computers: fewer readings of the noise picture and no separate storms' rims */
export function createGasClouds(lite: boolean) {
  let pic: THREE.DataTexture | null = null;
  /** the colour of the cloud tops: `base` from the measured map, `near` 0 far off to 1 close in */
  return function colour(id: Gas, base: any, near: any): any {
    const tex = (pic ??= noisePicture(!lite));
    const circ = (2 * Math.PI * GAS[id]) / 1000; // thousands of kilometres round
    const p = (positionLocal as any).normalize();
    // longitude as a share of a turn, taken whichever of two ways has no jump at this pixel
    const turn = atan(p.z, p.x).div(2 * Math.PI), a = fract(turn), b = fract(turn.add(0.5)).sub(0.5);
    const x = select(fwidth(a).lessThanEqual(fwidth(b).add(1e-6)), a, b).mul(circ);
    const y = p.y.asin().mul(GAS[id] / 1000); // north, thousands of kilometres
    // the picture read at `wide` by `tall` thousand kilometres a tile; a whole number of tiles goes round the world
    const n = (u: any, v: any, wide: number, tall: number, shift = 0) => texture(tex, vec2(u.div(circ / Math.max(1, Math.round(circ / wide))).add(shift), v.div(tall).add(shift * 0.7))) as any;
    const c = id === 'saturn' ? saturn(n, x, y, base, lite) : jupiter(n, x, y, base, circ, lite);
    return mix(base, c, near);
  };
}

type Read = (u: any, v: any, wide: number, tall: number, shift?: number) => any;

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
function jupiter(n: Read, x: any, y: any, base: any, circ: number, lite: boolean) {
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
  if (!lite) {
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
  return col.mul(collar.mul(torn.r).mul(-0.45).add(1));
}
