// The true shapes of the few small bodies with an openly licensed one, made small by scripts/shape-models.py.
import * as THREE from 'three/webgpu';
import { modelFile } from '../../star-files';

/**
 * `reach` is the furthest point of the shape from its middle, in mean radii: a body is framed and circled by it, so the
 * view never goes inside. `radiusKm` is for a body whose sheet gives none (Arrokoth: the radius of a ball with the
 * volume of Porter's 2024 shape).
 */
export const SHAPE_MODELS: Record<string, { reach: number; map: string; radiusKm?: number; /** how low you may go, in mean radii: lower than this the picture turns soft */ low: number; /** times the lighting is evened out between neighbouring corners */ smooth?: number; /** which way the ground faces at every point of the picture, finer than the shape itself can show: the shape's own x, y and z, 0 to 1 */ relief?: string; /** how far daylight is carried past the edge of day, where rough ground would break that edge into black holes */ wrap?: number }> = {
  bennu: { reach: 1.177, map: '/textures/worlds/bennu.webp', low: 0.4 },
  eros: { reach: 2.091, map: '/textures/worlds/eros.webp', relief: '/textures/worlds/eros-relief.webp', low: 1.6, smooth: 4, wrap: 0.5 },
  arrokoth: { reach: 1.89, map: '/textures/worlds/arrokoth.webp', radiusKm: 9.95, low: 1.4, smooth: 2 },
};

// how far the ground is from the middle in each direction, for the shapes that have arrived: rows of latitude, south first
const COLS = 128, ROWS = 64;
const grids = new Map<string, Float32Array>();

/** every direction of the grid gets the outermost face it passes through */
function survey(pos: Float32Array, index: Uint16Array): Float32Array {
  const grid = new Float32Array(COLS * ROWS), dirs = new Float32Array(COLS * ROWS * 3);
  for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
    const lat = ((j + 0.5) / ROWS - 0.5) * Math.PI, lon = ((i + 0.5) / COLS) * 2 * Math.PI - Math.PI;
    dirs.set([Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon)], (j * COLS + i) * 3);
  }
  for (let f = 0; f < index.length; f += 3) {
    const [a, b, c] = [index[f] * 3, index[f + 1] * 3, index[f + 2] * 3];
    const ax = pos[a], ay = pos[a + 1], az = pos[a + 2];
    const e1x = pos[b] - ax, e1y = pos[b + 1] - ay, e1z = pos[b + 2] - az, e2x = pos[c] - ax, e2y = pos[c + 1] - ay, e2z = pos[c + 2] - az;
    // the face lies within this angle of its middle
    const mx = ax + (e1x + e2x) / 3, my = ay + (e1y + e2y) / 3, mz = az + (e1z + e2z) / 3, m = Math.hypot(mx, my, mz) || 1;
    let near = 1;
    for (const q of [a, b, c]) near = Math.min(near, (pos[q] * mx + pos[q + 1] * my + pos[q + 2] * mz) / (Math.hypot(pos[q], pos[q + 1], pos[q + 2]) * m || 1));
    const spread = Math.acos(Math.max(-1, near)), lat = Math.asin(my / m), lon = Math.atan2(mz, mx);
    const j0 = Math.max(0, Math.floor(((lat - spread) / Math.PI + 0.5) * ROWS)), j1 = Math.min(ROWS - 1, Math.floor(((lat + spread) / Math.PI + 0.5) * ROWS));
    const widest = Math.cos(Math.min(Math.PI / 2, Math.abs(lat) + spread));
    const half = widest > Math.sin(spread) ? Math.asin(Math.sin(spread) / widest) : Math.PI;
    const i0 = Math.floor(((lon - half + Math.PI) / (2 * Math.PI)) * COLS), i1 = Math.min(i0 + COLS - 1, Math.floor(((lon + half + Math.PI) / (2 * Math.PI)) * COLS));
    for (let j = j0; j <= j1; j++) for (let ii = i0; ii <= i1; ii++) {
      const cell = j * COLS + ((ii % COLS) + COLS) % COLS;
      const dx = dirs[cell * 3], dy = dirs[cell * 3 + 1], dz = dirs[cell * 3 + 2];
      // where a ray from the middle crosses the face (Moller and Trumbore)
      const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x;
      const det = e1x * px + e1y * py + e1z * pz;
      if (Math.abs(det) < 1e-12) continue;
      const u = -(ax * px + ay * py + az * pz) / det;
      if (u < -1e-4 || u > 1.0001) continue;
      const qx = -ay * e1z + az * e1y, qy = -az * e1x + ax * e1z, qz = -ax * e1y + ay * e1x;
      const v = (dx * qx + dy * qy + dz * qz) / det;
      if (v < -1e-4 || u + v > 1.0001) continue;
      const far = (e2x * qx + e2y * qy + e2z * qz) / det;
      if (far > grid[cell]) grid[cell] = far;
    }
  }
  return grid;
}

/** the ground's distance from the middle along a direction in the shape's own frame, in mean radii; nothing until it has arrived */
export function shapeRadius(id: string, x: number, y: number, z: number): number | undefined {
  const grid = grids.get(id);
  if (!grid) return undefined;
  const col = ((Math.atan2(z, x) + Math.PI) / (2 * Math.PI)) * COLS - 0.5;
  const row = Math.max(0, Math.min(ROWS - 1, (Math.asin(y / (Math.hypot(x, y, z) || 1)) / Math.PI + 0.5) * ROWS - 0.5));
  const i = Math.floor(col), j = Math.floor(row), fx = col - i, fy = row - j;
  const at = (c: number, r: number) => grid[Math.min(ROWS - 1, r) * COLS + ((c % COLS) + COLS) % COLS];
  return (at(i, j) * (1 - fx) + at(i + 1, j) * fx) * (1 - fy) + (at(i, j + 1) * (1 - fx) + at(i + 1, j + 1) * fx) * fy;
}

/** the shape, with the radius of a sphere of the same volume as 1 */
export async function loadShape(id: string): Promise<THREE.BufferGeometry> {
  const res = await fetch(modelFile(id));
  if (!res.ok) throw new Error(`${res.status}`);
  const data = await res.arrayBuffer(), head = new DataView(data);
  const corners = head.getUint32(4, true), count = head.getUint32(8, true), reach = head.getFloat32(12, true);
  const p = new Int16Array(data, 16, corners * 3), t = new Uint16Array(data, 16 + corners * 6, corners * 2);
  const pos = new Float32Array(corners * 3), uv = new Float32Array(corners * 2);
  for (let i = 0; i < pos.length; i++) pos[i] = (p[i] / 32767) * reach;
  for (let i = 0; i < uv.length; i++) uv[i] = t[i] / 16383;
  grids.set(id, survey(pos, new Uint16Array(data, 16 + corners * 10, count)));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(data, 16 + corners * 10, count), 1));
  g.computeVertexNormals();
  // corners are doubled where the picture is cut: give each pair one normal, or the cut shows as a crease
  const n = g.getAttribute('normal') as THREE.BufferAttribute, sum = new Map<string, number[]>();
  const key = (i: number) => `${p[i * 3]},${p[i * 3 + 1]},${p[i * 3 + 2]}`;
  for (let i = 0; i < corners; i++) {
    const s = sum.get(key(i)) ?? [0, 0, 0];
    s[0] += n.getX(i); s[1] += n.getY(i); s[2] += n.getZ(i);
    sum.set(key(i), s);
  }
  for (let i = 0; i < corners; i++) {
    const [x, y, z] = sum.get(key(i))!, l = Math.hypot(x, y, z) || 1;
    n.setXYZ(i, x / l, y / l, z / l);
  }
  // a long body's faces are drawn out where its ground is steep to the middle, and shade as sharp black slits: each
  // corner then takes its neighbours' lean as well
  const index = g.getIndex()!.array, keys = Array.from({ length: corners }, (_, i) => key(i));
  for (let pass = 0; pass < (SHAPE_MODELS[id].smooth ?? 0); pass++) {
    const next = new Map<string, number[]>();
    for (let f = 0; f < index.length; f += 3) {
      const tri = [index[f], index[f + 1], index[f + 2]];
      let x = 0, y = 0, z = 0;
      for (const i of tri) { x += n.getX(i); y += n.getY(i); z += n.getZ(i); }
      for (const i of tri) {
        const s = next.get(keys[i]) ?? [0, 0, 0];
        s[0] += x; s[1] += y; s[2] += z;
        next.set(keys[i], s);
      }
    }
    for (let i = 0; i < corners; i++) {
      const [x, y, z] = next.get(keys[i]) ?? [n.getX(i), n.getY(i), n.getZ(i)], l = Math.hypot(x, y, z) || 1;
      n.setXYZ(i, x / l, y / l, z / l);
    }
  }
  return g;
}

/** its picture of the ground, ready for the shape above (a place on the map may lie past one edge) */
export async function loadShapeMap(url: string): Promise<THREE.Texture> {
  const t = await new THREE.TextureLoader().loadAsync(url);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** the way its ground faces, ready for the shape above: numbers, not colours */
export async function loadRelief(url: string): Promise<THREE.Texture> {
  const t = await loadShapeMap(url);
  t.colorSpace = THREE.NoColorSpace;
  return t;
}
