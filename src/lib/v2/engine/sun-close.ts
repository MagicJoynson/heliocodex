/**
 * The Sun close up: simulated granules, dark spots and a glowing edge, on a ball that takes over from the flat disc of the sky
 * as you come down. None of it is a picture of today's Sun, and the view says so.
 *
 * Sizes are the real ones: granules about 1,500 km across with dark lanes between, a penumbra some tens of thousands of
 * kilometres across, limb darkening of about 0.6, redder towards the edge. Real granules change over several minutes; these
 * are sped up so that they can be seen to churn, and stand still with reduced motion.
 */
import * as THREE from 'three/webgpu';
import { uniform, positionLocal, positionWorld, cameraPosition, texture, vec2, vec3, vec4, float, mix, dot, length, cross, normalize, smoothstep, exp, pow, sin, atan, abs, fract, select, fwidth, mx_noise_float } from 'three/tsl';

export const SUN_RADIUS = 695_700_000;
/**
 * The lowest you circle the Sun, metres above the visible surface. From here one pixel of a computer screen covers about 30 km,
 * the finest detail the largest solar telescope (Daniel K. Inouye, 4 m) showed in its first pictures, so there is nothing
 * real to show any closer.
 */
export const SUN_FLOOR = 30_000_000;
export const SUN_NOTE = 'Simulated granules, spots and glow. They churn far faster than on the real Sun';
export const SUN_NOTE_STILL = 'Simulated granules, spots and glow, not a picture of the Sun today';

/** how much of the glare round the Sun has passed from the sky's disc to the ball, 0 to 1 */
export function sunHandOver(height: number) {
  return 1 - THREE.MathUtils.smoothstep(Math.log(Math.max(height, 1)), Math.log(SUN_RADIUS * 0.9), Math.log(SUN_RADIUS * 6));
}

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
  const wu = lattice(64), wv = lattice(64), wu2 = lattice(160), wv2 = lattice(160), lanes = lattice(48), depth = lattice(40), fine = lattice(256), slow = lattice(8);
  for (let ch = 0; ch < 2; ch++) {
    const K = CELLS * CELLS, px = new Float32Array(K), py = new Float32Array(K), lum = new Float32Array(K), size = new Float32Array(K);
    for (let k = 0; k < K; k++) { px[k] = 0.05 + 0.9 * rnd(); py[k] = 0.05 + 0.9 * rnd(); lum[k] = rnd(); size[k] = rnd(); }
    const reach = new Float64Array(25);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = x / N, v = y / N;
      // the walls are pushed about at two sizes, so granules are uneven and no two are alike
      const gx = u * CELLS + (value(wu, 64, u, v) - 0.5) * 0.6 + (value(wu2, 160, u, v) - 0.5) * 0.09;
      const gy = v * CELLS + (value(wv, 64, u, v) - 0.5) * 0.6 + (value(wv2, 160, u, v) - 0.5) * 0.09;
      const ix = Math.floor(gx), iy = Math.floor(gy);
      let d1 = 9, id = 0, n = 0;
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
        const cx = (((ix + i) % CELLS) + CELLS) % CELLS, cy = (((iy + j) % CELLS) + CELLS) % CELLS, k = cy * CELLS + cx;
        // bigger cells push their walls outwards, which also bends them
        const d = Math.hypot(ix + i + px[k] - gx, iy + j + py[k] - gy) - 0.45 * size[k];
        reach[n++] = d;
        if (d < d1) { d1 = d; id = k; }
      }
      // the distance in from the walls, taken from all the neighbours at once so that the corners come out round
      let near = -1;
      for (let m = 0; m < n; m++) near += Math.exp(-11 * (reach[m] - d1));
      const edge = Math.max(0, -Math.log(Math.max(near, 1e-6)) / 11);
      // narrow lanes, wider and darker in some places than others, with soft sides
      const wide = 0.04 + 0.2 * value(lanes, 48, u, v) ** 2;
      const inside = smooth(-0.03, wide + 0.22, edge);
      const floor = 0.08 + 0.34 * value(depth, 40, u, v);
      const top = 0.74 + 0.24 * (lum[id] - 0.5) + 0.24 * smooth(0, 0.8, edge) + 0.18 * (value(wu2, 160, v, u) - 0.5);
      data[(y * N + x) * 4 + ch] = Math.max(0, Math.min(255, (floor + (top - floor) * inside) * 255));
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
  // 1 high up, 0 once close, changing gradually on the way; and how far the wide glow has taken over from the sky's
  const far = uniform(1) as any, wideGain = uniform(0) as any;

  // ---- the surface
  const n = normalize(positionLocal) as any;
  const w0 = pow(abs(n), vec3(10, 10, 10)) as any, w = w0.div(dot(w0, vec3(1, 1, 1)));
  const scale = (SUN_RADIUS / 1000) / TILE_KM;
  const read = (s: number, off: number) => {
    const p = n.mul(scale * s);
    const a = texture(map, p.yz.add(off)) as any, b = texture(map, p.zx.add(off + 0.37)) as any, c = texture(map, p.xy.add(off + 0.71)) as any;
    return a.mul(w.x).add(b.mul(w.y)).add(c.mul(w.z));
  };
  // the granules (two fields crossed slowly, each patch at its own moment) and fine speckle
  const patches = read(0.31, 0.13);
  const g = read(1, 0), fineRead = read(4.3, 0.29);
  const turn = sin(time.mul(0.21).add(patches.w.mul(19))).mul(0.5).add(0.5);
  const gran = mix(g.r, g.g, smoothstep(0.2, 0.8, turn));
  // wide patches, some 30,000 and 90,000 km across. From noise in space, not from the picture: a picture repeats, and
  // seen whole the repeats line up in stripes
  const mid = mx_noise_float(n.mul(23)) as any, broad = mx_noise_float(n.mul(8).add(vec3(5.1, 1.7, 9.2))) as any;
  // the brightness of the gas, about 0.65 on average: lanes low, the middles of granules high
  let heat: any = gran.add(fineRead.b.sub(0.5).mul(0.12)).add(mid.mul(0.05)).add(broad.mul(0.05));
  // how squarely the surface faces us: 1 in the middle of the disc, 0 at the edge
  const view = normalize(cameraPosition.sub(positionWorld)) as any;
  const out = normalize(positionWorld.sub(toCentre)) as any;
  const mu = dot(out, view).clamp(0, 1);
  // bright flecks (faculae) that show towards the edge
  heat = heat.add(smoothstep(0.1, 0.55, broad).mul(float(1).sub(mu)).mul(smoothstep(0.6, 0.9, fineRead.b)).mul(0.3));

  // spots: an irregular dark middle, and round it a ring of fine bright and dark threads running outwards. The granules stop
  // at its edge
  for (const [lat, lon, umbra, whole] of SPOTS) {
    const la = THREE.MathUtils.degToRad(lat), lo = THREE.MathUtils.degToRad(lon);
    const c = new THREE.Vector3(Math.cos(la) * Math.cos(lo), Math.sin(la), -Math.cos(la) * Math.sin(lo));
    const e = new THREE.Vector3().crossVectors(c, new THREE.Vector3(0, 1, 0)).normalize(), f = new THREE.Vector3().crossVectors(c, e);
    const d = n.sub(vec3(c.x, c.y, c.z));
    const x = dot(d, vec3(e.x, e.y, e.z)), y = dot(d, vec3(f.x, f.y, f.z));
    const km = length(d).mul(SUN_RADIUS / 1000);
    // the angle round the spot as a share of a turn, taken whichever of two ways has no jump at this pixel
    const t = atan(y, x).div(2 * Math.PI), a = fract(t), b = fract(t.add(0.5)).sub(0.5);
    const around = select(fwidth(a).lessThanEqual(fwidth(b).add(1e-6)), a, b);
    const bumps = (texture(map, vec2(around.mul(2), lon / 360)) as any).b.sub(0.5);
    const teeth = (texture(map, vec2(around.mul(9), lon / 97)) as any).b.sub(0.5);
    const r = km.div(whole).add(bumps.mul(0.32)).add(teeth.mul(0.12));
    const inner = km.div(umbra).add(bumps.mul(0.9)).add(teeth.mul(0.45));
    // threads: the speckle read many times round the spot and slowly outwards, so it is drawn out along the radius
    const s1 = (texture(map, vec2(around.mul(14), km.div(whole * 5).add(bumps.mul(0.4)))) as any).b;
    const s2 = (texture(map, vec2(around.mul(31), km.div(whole * 3))) as any).b;
    const thread = smoothstep(0.4, 0.68, s1.mul(0.6).add(s2.mul(0.4)));
    const ring = mix(float(0.12), float(0.62), thread).mul(mix(float(0.8), float(1.1), smoothstep(umbra / whole, 1.0, r)));
    // the umbra is not black: brighter dots of rising gas show in it
    const dots = smoothstep(0.72, 0.95, fineRead.b).mul(0.1);
    const body = mix(float(-0.12).add(dots), ring, smoothstep(0.85, 1.25, inner.add(thread.mul(0.2))));
    heat = mix(heat, body, smoothstep(1.04, 0.93, r.add(thread.mul(0.06))));
  }
  // ---- heat to light: orange in the lanes, gold, nearly white in the middles of the granules
  const h = heat.add(broad.mul(0.11)).add(mid.mul(0.07)).max(-0.15); // the wide patches, warmer and brighter, seen from higher up
  let col: any = mix(vec3(0.2, 0.035, 0.0), vec3(0.98, 0.37, 0.025), smoothstep(-0.1, 0.4, h));
  col = mix(col, vec3(1.2, 0.71, 0.12), smoothstep(0.34, 0.68, h));
  col = mix(col, vec3(1.55, 1.36, 0.9), smoothstep(0.66, 0.98, h));
  // towards the edge it is dimmer and redder, as the real Sun is; less so low down, where nearly all you see is at a slant
  const slant = float(1).sub(mu).mul(mix(float(0.55), float(1), far));
  col = col.mul(vec3(1, 1, 1).sub(vec3(0.3, 0.46, 0.62).mul(slant)));
  // from far off it is one white glare, as the disc of the sky is; the eye's exposure comes down as you near it
  const mottle = mid.mul(0.16).add(broad.mul(0.14)).add((mx_noise_float(n.mul(70)) as any).mul(0.1)).add(1);
  col = mix(col, vec3(1.85, 1.5, 0.82).mul(vec3(1, 1, 1).sub(vec3(0.12, 0.46, 0.78).mul(float(1).sub(mu).pow(1.3)))).mul(mottle), far);
  const mat = new THREE.MeshBasicNodeMaterial({ transparent: true });
  mat.colorNode = vec4(col, near);
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 512, 256), mat);
  mesh.scale.setScalar(SUN_RADIUS);
  mesh.frustumCulled = false;
  mesh.renderOrder = -2;

  // ---- the glowing edge: a bright rim just above the surface (the chromosphere is a few thousand kilometres deep) and a
  // wide soft glow, which takes over from the glare round the disc of the sky as that fades
  const top = 1.9;
  const rimMat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide });
  {
    const ray = normalize(positionWorld.sub(cameraPosition)) as any;
    const c = toCentre.sub(cameraPosition).div(SUN_RADIUS);
    // how high above the surface the line of sight passes, in Sun radii (from here onwards, not behind you)
    const along = dot(c, ray).max(0);
    const hgt = length(c.sub(ray.mul(along))).sub(1);
    const up = hgt.max(0);
    const ragged = (read(0.9, 0.83) as any).b.sub(0.5);
    const rim = exp(up.div(float(0.005).add(ragged.mul(0.003))).negate()).mul(0.9);
    const soft = exp(up.div(0.045).negate()).mul(0.6);
    const wide = exp(up.div(0.26).negate()).mul(0.42).mul(wideGain);
    const glow = vec3(1.0, 0.55, 0.16).mul(rim).add(vec3(1.0, 0.68, 0.24).mul(soft)).add(vec3(1.0, 0.58, 0.16).mul(wide));
    const fade = smoothstep((top - 1) * 0.95, (top - 1) * 0.3, up);
    // a trace of noise, so the slow fade does not show as bands
    const grain = fract(sin(dot(positionWorld.sub(cameraPosition).normalize(), vec3(12989.8, 7823.3, 3771.9))).mul(437.585)).sub(0.5).mul(2.2 / 255);
    rimMat.colorNode = vec4(glow.add(grain).mul(fade).mul(smoothstep(-0.0012, 0.0002, hgt)).mul(near), 1);
  }
  const rim = new THREE.Mesh(new THREE.SphereGeometry(top, 128, 64), rimMat);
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
      const l = Math.log(Math.max(height, 1));
      far.value = THREE.MathUtils.smoothstep(l, Math.log(SUN_RADIUS * 0.4), Math.log(SUN_RADIUS * 7));
      wideGain.value = sunHandOver(height);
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
