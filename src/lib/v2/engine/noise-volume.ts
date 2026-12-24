// A small block of noise that repeats in all three directions, made once. Reading it is one look-up, where working
// the noise out in the program made the planets' drawing programs so long that compiling them stopped the screen.
// Red: gradient noise, 16 cells to the block. Green: distance to the nearest of one scattered point to a cell, 8 cells.
import * as THREE from 'three/webgpu';
import { chance } from './planet-seed';

export const NOISE_CELLS = 16, CELL_CELLS = 8;
const SIZE = 64;
let made: THREE.Data3DTexture | null = null;

export function noiseVolume() {
  if (made) return made;
  const random = chance(1761);
  const order = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const points = Array.from({ length: CELL_CELLS ** 3 * 3 }, () => random());
  const slope = [[1, 1, 0], [-1, 1, 0], [1, -1, 0], [-1, -1, 0], [1, 0, 1], [-1, 0, 1], [1, 0, -1], [-1, 0, -1], [0, 1, 1], [0, -1, 1], [0, 1, -1], [0, -1, -1]];
  const corner = (x: number, y: number, z: number, dx: number, dy: number, dz: number) => {
    const g = slope[order[(order[(order[x % NOISE_CELLS] + y % NOISE_CELLS) & 255] + z % NOISE_CELLS) & 255] % 12];
    return g[0] * dx + g[1] * dy + g[2] * dz;
  };
  const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const data = new Uint8Array(SIZE ** 3 * 2);
  let at = 0;
  for (let k = 0; k < SIZE; k++) for (let j = 0; j < SIZE; j++) for (let i = 0; i < SIZE; i++) {
    const x = (i + 0.5) * NOISE_CELLS / SIZE, y = (j + 0.5) * NOISE_CELLS / SIZE, z = (k + 0.5) * NOISE_CELLS / SIZE;
    const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = x - X, v = y - Y, w = z - Z;
    const s = ease(u), t = ease(v), r = ease(w);
    const n = lerp(
      lerp(lerp(corner(X, Y, Z, u, v, w), corner(X + 1, Y, Z, u - 1, v, w), s), lerp(corner(X, Y + 1, Z, u, v - 1, w), corner(X + 1, Y + 1, Z, u - 1, v - 1, w), s), t),
      lerp(lerp(corner(X, Y, Z + 1, u, v, w - 1), corner(X + 1, Y, Z + 1, u - 1, v, w - 1), s), lerp(corner(X, Y + 1, Z + 1, u, v - 1, w - 1), corner(X + 1, Y + 1, Z + 1, u - 1, v - 1, w - 1), s), t), r);
    data[at++] = Math.round((Math.max(-1, Math.min(1, n * 0.982)) * 0.5 + 0.5) * 255);
    const a = x * CELL_CELLS / NOISE_CELLS, b = y * CELL_CELLS / NOISE_CELLS, c = z * CELL_CELLS / NOISE_CELLS;
    let near = 9;
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) {
      const cx = Math.floor(a) + dx, cy = Math.floor(b) + dy, cz = Math.floor(c) + dz;
      const p = ((((cz + CELL_CELLS) % CELL_CELLS) * CELL_CELLS + (cy + CELL_CELLS) % CELL_CELLS) * CELL_CELLS + (cx + CELL_CELLS) % CELL_CELLS) * 3;
      const d = (cx + points[p] - a) ** 2 + (cy + points[p + 1] - b) ** 2 + (cz + points[p + 2] - c) ** 2;
      if (d < near) near = d;
    }
    data[at++] = Math.round(Math.min(1, Math.sqrt(near)) * 255);
  }
  made = new THREE.Data3DTexture(data, SIZE, SIZE, SIZE);
  made.format = THREE.RGFormat;
  made.wrapS = made.wrapT = made.wrapR = THREE.RepeatWrapping;
  made.minFilter = made.magFilter = THREE.LinearFilter;
  made.unpackAlignment = 1;
  made.needsUpdate = true;
  return made;
}
