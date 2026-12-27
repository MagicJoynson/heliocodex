// The true shapes of the few small bodies with an openly licensed one, made small by scripts/shape-models.py.
import * as THREE from 'three/webgpu';
import { modelFile } from '../../star-files';

/**
 * `reach` is the furthest point of the shape from its middle, in mean radii: a body is framed and circled by it, so the
 * view never goes inside. `radiusKm` is for a body whose sheet gives none (Arrokoth: the radius of a ball with the
 * volume of Porter's 2024 shape).
 */
export const SHAPE_MODELS: Record<string, { reach: number; map: string; radiusKm?: number; /** how low you may go, in mean radii: lower than this the picture turns soft */ low: number; /** times the lighting is evened out between neighbouring corners */ smooth?: number; /** which way the ground faces at every point of the picture, finer than the shape itself can show: the shape's own x, y and z, 0 to 1 */ relief?: string; /** made here from published sizes, with no file to fetch: our own drawing */ made?: () => Promise<{ shape: THREE.BufferGeometry; picture: HTMLCanvasElement; relief: HTMLCanvasElement }>; /** how far daylight is carried past the edge of day, where rough ground would break that edge into black holes */ wrap?: number }> = {
  bennu: { reach: 1.177, map: '/textures/worlds/bennu.webp', low: 0.4 },
  eros: { reach: 2.091, map: '/textures/worlds/eros.webp', relief: '/textures/worlds/eros-relief.webp', low: 1.6, smooth: 4, wrap: 0.5 },
  // Halley's nucleus, about 15 by 8 km and darker than coal (NASA): our own drawing, made below
  halley: { reach: 1.5, map: '', low: 1.6, made: () => halley() },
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
  const made = SHAPE_MODELS[id].made;
  if (made) {
    const g = (await made()).shape;
    grids.set(id, survey(g.getAttribute('position').array as Float32Array, g.getIndex()!.array as Uint16Array));
    return g;
  }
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

/** a repeatable value from 0 to 1 at a whole-number place */
const at = (x: number, y: number, z: number) => { const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return v - Math.floor(v); };
function lumps(x: number, y: number, z: number): number {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), ease = (t: number) => t * t * (3 - 2 * t);
  const u = ease(x - X), v = ease(y - Y), w = ease(z - Z), mix = (a: number, b: number, t: number) => a + (b - a) * t;
  const row = (j: number, k: number) => mix(at(X, Y + j, Z + k), at(X + 1, Y + j, Z + k), u);
  return mix(mix(row(0, 0), row(1, 0), v), mix(row(0, 1), row(1, 1), v), w);
}
const step = (a: number, b: number, t: number) => { const k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
/** a small bowl with a raised lip, in some of the cells of a grid: nothing elsewhere */
function pit(x: number, y: number, z: number, share: number): number {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
  if (at(X + 3, Y + 5, Z + 7) > share) return 0;
  const wide = 0.2 + 0.14 * at(X + 11, Y, Z);
  const t = Math.hypot(x - X - 0.35 - 0.3 * at(X, Y + 13, Z), y - Y - 0.35 - 0.3 * at(X, Y, Z + 17), z - Z - 0.35 - 0.3 * at(X + 19, Y, Z + 2)) / wide;
  return t > 1.3 ? 0 : (t < 1 ? t * t - 1 : 0) * 0.8 + 0.25 * Math.exp(-(((t - 1) / 0.16) ** 2));
}

/**
 * Halley's nucleus, about 15 by 8 km (NASA), in mean radii of 5.5 km: how far its ground is from the middle in a given
 * direction. The waist, the hollows, the ridges and the smooth patches are our invention
 */
const PITS = Array.from({ length: 30 }, (_, i) => {
  const y = 2 * at(i, 1, 2) - 1, a = 2 * Math.PI * at(i, 3, 4), r = Math.sqrt(1 - y * y), wide = 0.1 + 0.32 * at(i, 5, 6) ** 3;
  return { d: [r * Math.cos(a), y, r * Math.sin(a)], wide, deep: wide * 0.26, edge: Math.cos(1.4 * wide) };
});
function ground(x: number, y: number, z: number, fine: boolean): { R: number; smooth: number; dip: number } {
  // an ellipsoid pinched off centre, so one end is the larger
  let R = 1 / Math.hypot(x / 1.364, y / 0.727, z / 0.727);
  const along = x * R;
  R *= 1 - 0.19 * Math.exp(-(((along - 0.25) / 0.3) ** 2)) + 0.05 * Math.exp(-(((along + 0.7) / 0.5) ** 2));
  const smooth = step(0.55, 0.66, lumps(x * 1.9 + 4, y * 1.9 + 1, z * 1.9 + 8)), rough = 1 - 0.88 * smooth;
  const ridge = (f: number, o: number) => (1 - Math.abs(2 * lumps(x * f + o, y * f, z * f + o) - 1)) ** 3;
  let n = (lumps(x * 2.3 + 9, y * 2.3, z * 2.3) - 0.5) * 0.2 + ((lumps(x * 5.5, y * 5.5 + 3, z * 5.5) - 0.5) * 0.08 + (ridge(4.2, 3) - 0.3) * 0.055) * rough;
  let dip = 0;
  for (const p of PITS) {
    const near = x * p.d[0] + y * p.d[1] + z * p.d[2];
    if (near < p.edge) continue; // most of the ground is in no hollow
    const t = Math.acos(Math.min(1, near)) / p.wide;
    dip += p.deep * (t < 1 ? Math.min(0, t * t * t * t - 1) : 0) + p.deep * 0.3 * Math.exp(-(((t - 1) / 0.16) ** 2));
  }
  dip += pit(x * 7, y * 7, z * 7, 0.45) * 0.035 * rough;
  if (fine) {
    n += ((ridge(11, 7) - 0.3) * 0.022 + (lumps(x * 23, y * 23, z * 23) - 0.5) * 0.014 + (lumps(x * 51, y * 51, z * 51) - 0.5) * 0.006) * rough;
    dip += (pit(x * 17, y * 17, z * 17, 0.4) * 0.016 + pit(x * 39, y * 39, z * 39, 0.35) * 0.007) * rough;
  }
  return { R: R * (1 + n + dip), smooth, dip };
}

type Drawn = { shape: THREE.BufferGeometry; picture: HTMLCanvasElement; relief: HTMLCanvasElement };
let drawn: Promise<Drawn> | null = null;
const halley = () => (drawn ??= drawHalley());
/** worked out a little at a time, so the flight there does not stop for it: about half of each moment, however slow the machine */
async function drawHalley(): Promise<Drawn> {
  let since = performance.now(), turn = 12;
  const rest = async () => {
    const t = performance.now();
    if (document.hidden || t - since < turn) return;
    await new Promise((go) => setTimeout(go));
    since = performance.now();
    turn = Math.max(12, Math.min(150, since - t));
  };
  const g = new THREE.SphereGeometry(1, 160, 100), pos = g.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    if (i % 161 === 0) await rest();
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), R = ground(x, y, z, false).R;
    pos.setXYZ(i, x * R, y * R, z * R);
  }
  g.computeVertexNormals();
  // the sphere's seam and poles are doubled corners: give each place one normal
  const nm = g.getAttribute('normal') as THREE.BufferAttribute, sum = new Map<string, number[]>();
  const key = (i: number) => `${pos.getX(i).toFixed(4)},${pos.getY(i).toFixed(4)},${pos.getZ(i).toFixed(4)}`;
  for (let i = 0; i < pos.count; i++) { const s = sum.get(key(i)) ?? [0, 0, 0]; s[0] += nm.getX(i); s[1] += nm.getY(i); s[2] += nm.getZ(i); sum.set(key(i), s); }
  for (let i = 0; i < pos.count; i++) { const [x, y, z] = sum.get(key(i))!, l = Math.hypot(x, y, z) || 1; nm.setXYZ(i, x / l, y / l, z / l); }
  // its picture (near black) and the way its ground faces at every point, finer than the shape itself
  const W = window.innerWidth < 600 ? 512 : 768, H = W / 2;
  const sheet = () => Object.assign(document.createElement('canvas'), { width: W, height: H });
  const picture = sheet(), relief = sheet(), c = picture.getContext('2d')!, r = relief.getContext('2d')!, img = c.createImageData(W, H), faces = r.createImageData(W, H);
  const at3 = (lat: number, lon: number): [number, number, number, number, number] => {
    const x = -Math.cos(lon) * Math.cos(lat), y = Math.sin(lat), z = Math.sin(lon) * Math.cos(lat), s = ground(x, y, z, true);
    return [x * s.R, y * s.R, z * s.R, s.smooth, s.dip];
  };
  const e = 0.004;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    if (i % 128 === 0) await rest();
    const lat = (0.5 - (j + 0.5) / H) * Math.PI, lon = ((i + 0.5) / W) * 2 * Math.PI;
    const p = at3(lat, lon), q = at3(lat, lon + e / Math.max(0.05, Math.cos(lat))), s = at3(lat + e, lon);
    const ax = q[0] - p[0], ay = q[1] - p[1], az = q[2] - p[2], bx = s[0] - p[0], by = s[1] - p[1], bz = s[2] - p[2];
    let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
    const l = (Math.hypot(nx, ny, nz) || 1) * Math.sign(nx * p[0] + ny * p[1] + nz * p[2] || 1);
    nx /= l; ny /= l; nz /= l;
    const o = (j * W + i) * 4;
    faces.data[o] = (nx * 0.5 + 0.5) * 255; faces.data[o + 1] = (ny * 0.5 + 0.5) * 255; faces.data[o + 2] = (nz * 0.5 + 0.5) * 255; faces.data[o + 3] = 255;
    const x = p[0], y = p[1], z = p[2];
    const v = (lumps(x * 7, y * 7, z * 7) - 0.5) * 18 + ((lumps(x * 24, y * 24, z * 24) - 0.5) * 18 + (lumps(x * 70, y * 70, z * 70) - 0.5) * 14) * (1 - 0.8 * p[3]) + p[3] * 7 + p[4] * 90;
    img.data[o] = 66 + v; img.data[o + 1] = 60 + v * 0.95; img.data[o + 2] = 55 + v * 0.9; img.data[o + 3] = 255;
  }
  c.putImageData(img, 0, 0); r.putImageData(faces, 0, 0);
  return { shape: g, picture, relief };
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
