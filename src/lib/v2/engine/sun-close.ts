/**
 * The Sun close up: simulated granules, dark spots and a glowing edge, on a ball that takes over from the flat disc of the sky
 * as you come down. None of it is a picture of today's Sun, and the view says so.
 *
 * Sizes are the real ones: granules about 1,500 km across with dark lanes between, a penumbra some tens of thousands of
 * kilometres across, limb darkening of about 0.6, redder towards the edge. Real granules change over several minutes; these
 * are sped up so that they can be seen to churn, and stand still with reduced motion.
 */
import * as THREE from 'three/webgpu';
import { uniform, positionLocal, positionWorld, cameraPosition, texture, vec2, vec3, vec4, float, mix, dot, length, cross, normalize, smoothstep, exp, pow, sin, atan, max, abs } from 'three/tsl';

export const SUN_RADIUS = 695_700_000;
/**
 * The lowest you circle the Sun, metres above the visible surface. From here one pixel of a computer screen covers about 30 km,
 * the finest detail the largest solar telescope (Daniel K. Inouye, 4 m) showed in its first pictures, so there is nothing
 * real to show any closer.
 */
export const SUN_FLOOR = 30_000_000;
export const SUN_NOTE = 'Simulated granules, spots and glow. They churn far faster than on the real Sun';
export const SUN_NOTE_STILL = 'Simulated granules, spots and glow, not a picture of the Sun today';

/** how far the ball has taken over from the sky's disc, 0 to 1, at a height above the surface */
export function sunNear(height: number) {
  return 1 - THREE.MathUtils.smoothstep(Math.log(Math.max(height, 1)), Math.log(SUN_RADIUS * 1.5), Math.log(SUN_RADIUS * 6));
}

const CELLS = 32; // granules across one copy of the picture
const TILE_KM = CELLS * 1500;

/** one tiling picture: two separate fields of granules (to cross from one to the other), fine speckle and slow patches */
function picture(sharp: boolean) {
  const N = sharp ? 1024 : 512, data = new Uint8Array(N * N * 4);
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const smooth = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const lattice = (c: number) => Float32Array.from({ length: c * c }, rnd);
  const value = (g: Float32Array, c: number, u: number, v: number) => {
    const fx = u * c, fy = v * c, i = Math.floor(fx), j = Math.floor(fy), a = fx - i, b = fy - j;
    const sa = a * a * (3 - 2 * a), sb = b * b * (3 - 2 * b), at = (x: number, y: number) => g[(((y % c) + c) % c) * c + (((x % c) + c) % c)];
    const top = at(i, j) + (at(i + 1, j) - at(i, j)) * sa, bot = at(i, j + 1) + (at(i + 1, j + 1) - at(i, j + 1)) * sa;
    return top + (bot - top) * sb;
  };
  const wu = lattice(96), wv = lattice(96), fine = lattice(256), slow = lattice(8);
  for (let ch = 0; ch < 2; ch++) {
    const px = new Float32Array(CELLS * CELLS), py = new Float32Array(CELLS * CELLS), lum = new Float32Array(CELLS * CELLS);
    for (let k = 0; k < CELLS * CELLS; k++) { px[k] = 0.1 + 0.8 * rnd(); py[k] = 0.1 + 0.8 * rnd(); lum[k] = rnd(); }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = x / N, v = y / N;
      // the walls are pushed about, so granules are rounded and uneven, not polygons
      const gx = u * CELLS + (value(wu, 96, u, v) - 0.5) * 0.7, gy = v * CELLS + (value(wv, 96, u, v) - 0.5) * 0.7;
      const ix = Math.floor(gx), iy = Math.floor(gy);
      let d1 = 9, d2 = 9, id = 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        const cx = (((ix + i) % CELLS) + CELLS) % CELLS, cy = (((iy + j) % CELLS) + CELLS) % CELLS, k = cy * CELLS + cx;
        const d = Math.hypot(ix + i + px[k] - gx, iy + j + py[k] - gy);
        if (d < d1) { d2 = d1; d1 = d; id = k; } else if (d < d2) d2 = d;
      }
      const edge = d2 - d1;
      // bright rounded tops, narrow dark lanes
      const g = 0.16 + 0.5 * smooth(0.02, 0.3, edge) + 0.18 * smooth(0.1, 0.8, edge) + 0.16 * (lum[id] - 0.5);
      data[(y * N + x) * 4 + ch] = Math.max(0, Math.min(255, g * 255));
    }
  }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    data[(y * N + x) * 4 + 2] = value(fine, 256, x / N, y / N) * 255;
    data[(y * N + x) * 4 + 3] = value(slow, 8, x / N, y / N) * 255;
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

/** [latitude, longitude in degrees, dark middle and whole spot, km in radius]: a few, the sizes of real large and small ones */
const SPOTS: [number, number, number, number][] = [
  [12, 20, 9_000, 21_000], [15, 30, 3_500, 8_000], [-16, 105, 6_000, 15_000], [-9, 195, 11_000, 24_000],
  [-13, 207, 2_500, 5_500], [18, 285, 7_000, 16_000],
];

export function createSunClose(sharp: boolean) {
  const map = picture(sharp);
  const near = uniform(0) as any, time = uniform(0) as any;
  const toCentre = uniform(new THREE.Vector3()) as any; // the Sun's middle from the camera, metres

  // ---- the surface
  const n = normalize(positionLocal) as any;
  const w0 = pow(abs(n), vec3(10, 10, 10)) as any, w = w0.div(dot(w0, vec3(1, 1, 1)));
  const scale = (SUN_RADIUS / 1000) / TILE_KM;
  const read = (s: number, off: number) => {
    const p = n.mul(scale * s);
    const a = texture(map, p.yz.add(off)) as any, b = texture(map, p.zx.add(off + 0.37)) as any, c = texture(map, p.xy.add(off + 0.71)) as any;
    return a.mul(w.x).add(b.mul(w.y)).add(c.mul(w.z));
  };
  // three readings: the granules (two fields crossed slowly, each patch at its own moment), and much larger slow patches
  const patches = read(0.31, 0.13), large = read(0.047, 0.55);
  const g = read(1, 0), fineRead = read(4.3, 0.29);
  const turn = sin(time.mul(0.21).add(patches.w.mul(19))).mul(0.5).add(0.5);
  const cross01 = smoothstep(0.15, 0.85, turn);
  const gran = mix(g.r, g.g, cross01);
  let light: any = float(1).add(gran.sub(0.62).mul(0.95)).add(fineRead.b.sub(0.5).mul(0.1)).add(patches.w.sub(0.5).mul(0.07)).add(large.w.sub(0.5).mul(0.08));
  // how squarely the surface faces us: 1 in the middle of the disc, 0 at the edge
  const view = normalize(cameraPosition.sub(positionWorld)) as any;
  const out = normalize(positionWorld.sub(toCentre)) as any;
  const mu = dot(out, view).clamp(0, 1);
  // bright flecks (faculae) that show towards the edge
  light = light.add(smoothstep(0.55, 0.75, large.w).mul(float(1).sub(mu)).mul(smoothstep(0.6, 0.9, fineRead.b)).mul(0.35));

  // spots: a dark middle with a streaked grey surround, their outlines a little ragged
  let dark: any = float(1);
  for (const [lat, lon, umbra, whole] of SPOTS) {
    const la = THREE.MathUtils.degToRad(lat), lo = THREE.MathUtils.degToRad(lon);
    const c = new THREE.Vector3(Math.cos(la) * Math.cos(lo), Math.sin(la), -Math.cos(la) * Math.sin(lo));
    const e = new THREE.Vector3().crossVectors(c, new THREE.Vector3(0, 1, 0)).normalize(), f = new THREE.Vector3().crossVectors(c, e);
    const d = n.sub(vec3(c.x, c.y, c.z));
    const x = dot(d, vec3(e.x, e.y, e.z)), y = dot(d, vec3(f.x, f.y, f.z));
    const km = length(d).mul(SUN_RADIUS / 1000);
    const around = atan(y, x);
    const ragged = (texture(map, vec2(around.mul(3 / 6.2832), lon / 360)) as any).b.sub(0.5);
    const r = km.div(whole).add(ragged.mul(0.3));
    // filaments run outwards: the picture read many times round the spot and barely at all along it
    const streak = (texture(map, vec2(around.mul(16 / 6.2832), km.div(whole * 9))) as any).b.sub(0.5);
    const inner = km.div(umbra).add(ragged.mul(0.35));
    const pen = float(0.62).add(streak.mul(0.45)).add(gran.sub(0.62).mul(0.15));
    const body = mix(float(0.16).add(gran.sub(0.62).mul(0.1)), pen, smoothstep(0.82, 1.15, inner));
    dark = dark.mul(mix(float(1), body, smoothstep(1.06, 0.9, r)));
  }
  light = light.mul(dark);
  // the colour of the sky's disc, so one becomes the other without a step: darker and redder towards the edge. Close up the
  // brightness comes down, as an eye would, or the surface is one white glare
  const tint = mix(vec3(1.0, 0.3, 0.06), vec3(1.0, 0.68, 0.26), pow(mu, 0.45));
  const limb = float(1).sub(float(0.6).mul(float(1).sub(mu)));
  // what is darker is redder as well, being cooler
  const warm = vec3(pow(light.max(0), 1.0), pow(light.max(0), 1.35), pow(light.max(0), 1.9));
  const mat = new THREE.MeshBasicNodeMaterial({ transparent: true });
  mat.colorNode = vec4(tint.mul(limb).mul(warm).mul(1.12), near);
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 512, 256), mat);
  mesh.scale.setScalar(SUN_RADIUS);
  mesh.frustumCulled = false;
  mesh.renderOrder = -2;

  // ---- the glowing edge: a thin orange rim just above the surface (the chromosphere is a few thousand kilometres deep)
  // and a soft glow above it
  const top = 1.06;
  const rimMat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide });
  {
    const ray = normalize(positionWorld.sub(cameraPosition)) as any;
    // how high above the surface the line of sight passes, in Sun radii
    const h = length(cross(toCentre.sub(cameraPosition).div(SUN_RADIUS), ray)).sub(1);
    const up = h.max(0);
    const ragged = (read(0.9, 0.83) as any).b.sub(0.5);
    const rim = exp(up.div(float(0.0035).add(ragged.mul(0.002))).negate()).mul(0.75);
    const soft = exp(up.div(0.014).negate()).mul(0.2);
    const col = vec3(1.0, 0.4, 0.14).mul(rim).add(vec3(1.0, 0.62, 0.32).mul(soft));
    const fade = smoothstep((top - 1) * 0.95, (top - 1) * 0.5, up);
    rimMat.colorNode = vec4(col.mul(fade).mul(smoothstep(-0.001, 0.0002, h)).mul(near), 1);
  }
  const rim = new THREE.Mesh(new THREE.SphereGeometry(top, 256, 128), rimMat);
  rim.scale.setScalar(SUN_RADIUS);
  rim.frustumCulled = false;
  rim.renderOrder = -1;

  const group = new THREE.Group();
  group.add(mesh, rim);
  group.visible = false;
  // where the spots are is made up too: the first time the ball shows, it is turned so that the largest one is in
  // view, a little above the point under you. It stays there after that
  let placed = false;
  return {
    group,
    near,
    /** each frame: where the Sun's middle is from the camera, how high you are, and the seconds of churning so far */
    update(rel: [number, number, number], height: number, seconds: number, up: THREE.Vector3) {
      const v = sunNear(height);
      near.value = v;
      group.visible = v > 0.001;
      if (!placed && group.visible) {
        placed = true;
        const [lat, lon] = SPOTS[0].map(THREE.MathUtils.degToRad);
        const spot = new THREE.Vector3(Math.cos(lat) * Math.cos(lon), Math.sin(lat), -Math.cos(lat) * Math.sin(lon));
        // just above the point under you, so that it is still ahead of you low down
        const to = new THREE.Vector3(-rel[0], -rel[1], -rel[2]).normalize().addScaledVector(up, 0.11).normalize();
        group.quaternion.setFromUnitVectors(spot, to);
      }
      group.position.set(rel[0], rel[1], rel[2]);
      toCentre.value.set(rel[0], rel[1], rel[2]);
      time.value = seconds % 3000;
      return v;
    },
  };
}
