/**
 * The Sun close up: simulated granules, dark spots and a glowing edge, on a ball that takes over from the flat disc of the sky
 * as you come down. None of it is a picture of today's Sun, and the view says so.
 *
 * Sizes are the real ones: granules about 1,500 km across with dark lanes between, a penumbra some tens of thousands of
 * kilometres across, limb darkening of about 0.6, redder towards the edge. Real granules change over several minutes; these
 * are sped up so that they can be seen to churn, and stand still with reduced motion.
 */
import * as THREE from 'three/webgpu';
import { uniform, positionLocal, positionWorld, cameraPosition, texture, vec2, vec3, vec4, float, mix, dot, length, cross, normalize, smoothstep, exp, pow, sin, abs, fract, fwidth, mx_noise_float } from 'three/tsl';

export const SUN_RADIUS = 695_700_000;
/**
 * The lowest you circle the Sun, metres above the visible surface. From here one pixel of a computer screen covers about 30 km,
 * the finest detail the largest solar telescope (Daniel K. Inouye, 4 m) showed in its first pictures, so there is nothing
 * real to show any closer.
 */
export const SUN_FLOOR = 30_000_000;
export const SUN_NOTE = 'Drawn: the grain, spots and glow are not today’s Sun. They churn far faster than real ones';
export const SUN_NOTE_STILL = 'Drawn: the grain, spots and glow are not today’s Sun';

/** 0 until the picture of the granules has been worked out (which starts only on the way to the Sun), then up to 1 over about half a second. Until then the sky's disc stays */
let ready = 0;

/** how much of the glare round the Sun has passed from the sky's disc to the ball, 0 to 1 */
export function sunHandOver(height: number) {
  return ready * (1 - THREE.MathUtils.smoothstep(Math.log(Math.max(height, 1)), Math.log(SUN_RADIUS * 3.5), Math.log(SUN_RADIUS * 14)));
}

/** how far the ball has taken over from the sky's disc, 0 to 1, at a height above the surface */
export function sunNear(height: number) {
  return ready * sunReach(height);
}

/** how much of the view the Sun has taken at a height above the surface, 0 to 1, whether or not its surface is ready */
export function sunReach(height: number) {
  return 1 - THREE.MathUtils.smoothstep(Math.log(Math.max(height, 1)), Math.log(SUN_RADIUS * 5), Math.log(SUN_RADIUS * 14));
}

const CELLS = 32; // granules across one copy of the picture
const TILE_KM = CELLS * 1500;

/**
 * One tiling picture: two separate fields of granules (to cross from one to the other), fine speckle and slow patches. It takes
 * a second or more to work out, so it stops after every row and is carried on a little in each frame.
 */
function* picture(N: number, data: Uint8Array): Generator<void> {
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
    for (let y = 0; y < N; y++, yield) for (let x = 0; x < N; x++) {
      const u = x / N, v = y / N;
      // the walls are pushed about at two sizes, so granules are uneven and no two are alike
      const gx = u * CELLS + (value(wu, 64, u, v) - 0.5) * 0.6 + (value(wu2, 160, u, v) - 0.5) * 0.09;
      const gy = v * CELLS + (value(wv, 64, u, v) - 0.5) * 0.6 + (value(wv2, 160, u, v) - 0.5) * 0.09;
      const ix = Math.floor(gx), iy = Math.floor(gy);
      let d1 = 9, id = 0, n = 0;
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
        const cx = (((ix + i) % CELLS) + CELLS) % CELLS, cy = (((iy + j) % CELLS) + CELLS) % CELLS, k = cy * CELLS + cx;
        // bigger cells push their walls outwards, which also bends them
        const ax = ix + i + px[k] - gx, ay = iy + j + py[k] - gy, d = Math.sqrt(ax * ax + ay * ay) - 0.45 * size[k];
        reach[n++] = d;
        if (d < d1) { d1 = d; id = k; }
      }
      // the distance in from the walls, taken from all the neighbours at once so that the corners come out round
      let near = -1;
      for (let m = 0; m < n; m++) { const more = reach[m] - d1; if (more < 0.8) near += Math.exp(-11 * more); }
      const edge = Math.max(0, -Math.log(Math.max(near, 1e-6)) / 11);
      // narrow lanes, wider and darker in some places than others, with soft sides
      const wide = 0.04 + 0.2 * value(lanes, 48, u, v) ** 2;
      const inside = smooth(-0.03, wide + 0.22, edge);
      const floor = 0.08 + 0.34 * value(depth, 40, u, v);
      const top = 0.74 + 0.24 * (lum[id] - 0.5) + 0.24 * smooth(0, 0.8, edge) + 0.18 * (value(wu2, 160, v, u) - 0.5);
      data[(y * N + x) * 4 + ch] = Math.max(0, Math.min(255, (floor + (top - floor) * inside) * 255));
    }
  }
  for (let y = 0; y < N; y++, yield) for (let x = 0; x < N; x++) {
    data[(y * N + x) * 4 + 2] = value(fine, 256, x / N, y / N) * 255;
    data[(y * N + x) * 4 + 3] = value(slow, 8, x / N, y / N) * 255;
  }
}

function pictureTexture(data: Uint8Array<ArrayBuffer>, N: number, sharp: boolean) {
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
  [12, 20, 9_000, 21_000], [15, 30, 3_500, 8_000], [10, 14, 2_000, 4_500],
  [-16, 62, 7_000, 17_000], [-18, 71, 3_000, 6_500], [-14, 55, 2_500, 5_000],
  [19, -28, 6_000, 14_000], [17, -37, 2_800, 6_000],
  [-11, -5, 3_200, 8_000], [-9, 2, 1_800, 4_000],
  [-9, 195, 11_000, 24_000], [-13, 207, 2_500, 5_500], [18, 285, 7_000, 16_000],
];

/** where each spot is on the ball, and two directions across it */
const PLACED = SPOTS.map(([lat, lon, umbra, whole]) => {
  const la = THREE.MathUtils.degToRad(lat), lo = THREE.MathUtils.degToRad(lon);
  const c = new THREE.Vector3(Math.cos(la) * Math.cos(lo), Math.sin(la), -Math.cos(la) * Math.sin(lo));
  const e = new THREE.Vector3().crossVectors(c, new THREE.Vector3(0, 1, 0)).normalize(), f = new THREE.Vector3().crossVectors(c, e);
  return { c, e, f, at: new THREE.Vector4(umbra, whole, lat, lon) };
});

export function createSunClose(sharp: boolean, ball: THREE.BufferGeometry) {
  const N = sharp ? 1024 : 512, data = new Uint8Array(N * N * 4), work = picture(N, data), map = pictureTexture(data, N, sharp);
  // the picture is worked out only for someone on the way to the Sun: a trip there, or coming within 60 of its radii
  // (inside Mercury's path, ten times further out than the surface first shows)
  let drawn = false, wanted = false, last = 0;
  ready = 0;
  const near = uniform(0) as any, time = uniform(0) as any;
  const toCentre = uniform(new THREE.Vector3()) as any; // the Sun's middle from the camera, metres
  // 1 high up, 0 once close, changing gradually on the way; and how far the wide glow has taken over from the sky's
  const far = uniform(1) as any, wideGain = uniform(0) as any;
  const high = uniform(1) as any; // the same for the glow above the edge: thin when close, so the sky over it is black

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
  const slots = [0, 1, 2].map(() => ({ c: uniform(new THREE.Vector3()) as any, e: uniform(new THREE.Vector3()) as any, f: uniform(new THREE.Vector3()) as any, at: uniform(new THREE.Vector4(1, 1, 0, 0)) as any }));
  for (const slot of slots) {
    const umbra = slot.at.x, whole = slot.at.y, lat = slot.at.z, lon = slot.at.w;
    const d = n.sub(slot.c);
    const x = dot(d, slot.e), y = dot(d, slot.f);
    const km = length(d).mul(SUN_RADIUS / 1000);
    // the way out from the middle, as a direction, so that noise read along it closes on itself all round
    const rho = x.mul(x).add(y.mul(y)).sqrt().max(1e-6), cx = x.div(rho), cy = y.div(rho), out = km.div(whole);
    const ray = (f: number, along: number) => mx_noise_float(vec3(cx.mul(f).add(lon), cy.mul(f).add(lat), out.mul(along))) as any;
    // threads all the way across: fast to change round the spot and slow to change outwards, a little wavy
    const wave = ray(5, 2).mul(0.35), bend = (vec3 as any)(cx.sub(cy.mul(wave).mul(0.12)), cy.add(cx.mul(wave).mul(0.12)), out);
    const strand = (f: number, along: number) => mx_noise_float(bend.mul(vec3(f, f, along)).add(vec3(lon, lat, 0))) as any;
    // too fine to see from far off, they give way to their average and do not shimmer
    const fine = float(1).sub(smoothstep(0.7, 1.8, length(vec2(fwidth(cx), fwidth(cy))).mul(26))); // by how fast they change round the spot, so foreshortening does not wipe them out
    const thread = smoothstep(-0.28, 0.32, strand(26, 2.6).mul(0.75).add(strand(61, 5).mul(0.55)).mul(fine));
    const clumps = mx_noise_float(vec3(x, y, 0).mul(SUN_RADIUS / 1000 / 900)) as any;
    const ring = mix(float(0.06), float(0.74), thread).add(clumps.mul(0.1).mul(fine)).mul(mix(float(0.72), float(1.08), smoothstep(umbra.div(whole), 1.0, out)));
    // the outer edge: threads of different lengths, with the granules breaking in between them
    const edge = out.add(ray(9, 1).mul(0.16)).add(ray(34, 1).mul(0.05)).add(heat.sub(0.62).mul(0.55));
    const inner = km.div(umbra).add(ray(7, 0.5).mul(0.3)).add(strand(26, 1).mul(0.35));
    // the umbra is not black: brighter dots of rising gas show in it
    const dots = smoothstep(0.66, 0.95, fineRead.b).mul(0.18).add(clumps.mul(0.05));
    const body = mix(float(-0.12).add(dots), ring, smoothstep(0.82, 1.2, inner));
    heat = mix(heat, body, smoothstep(1.2, 0.78, edge));
  }
  // From higher up the granules are far too small to see: the wide patches all but go, and what is left is a fine, faint
  // grain. Every spot shows from there, drawn simply, and brighter patches gather towards the edge
  const fine = mx_noise_float(n.mul(210)) as any;
  const facula = smoothstep(0.12, 0.5, mx_noise_float(n.mul(15).add(vec3(2.4, 6.6, 0.8))) as any).mul(smoothstep(0, 0.45, fine))
    .mul(float(1).sub(mu).pow(1.6));
  let wideView: any = float(0.66).add(fine.mul(0.085)).add(mid.mul(0.018)).add(facula.mul(0.75));
  for (const { c, at } of PLACED) {
    const km = length(n.sub(vec3(c.x, c.y, c.z))).mul(SUN_RADIUS / 1000).add(fine.mul(at.y * 0.22));
    wideView = mix(wideView, float(0.27), smoothstep(at.y * 1.15, at.y * 0.8, km));
    wideView = mix(wideView, float(-0.1), smoothstep(at.x * 1.2, at.x * 0.75, km));
  }
  const h = mix(heat.add(broad.mul(0.11)).add(mid.mul(0.07)), wideView, high).max(-0.15);
  let col: any = mix(vec3(0.07, 0.012, 0.0), vec3(0.92, 0.33, 0.025), smoothstep(-0.1, 0.42, h));
  col = mix(col, vec3(1.2, 0.71, 0.12), smoothstep(0.34, 0.68, h));
  col = mix(col, mix(vec3(1.22, 1.05, 0.6), vec3(1.5, 1.2, 0.6), high), smoothstep(0.66, 1.02, h)); // close in, only just past white, or the bloom hazes the sky
  // towards the edge it is dimmer and redder, as the real Sun is; less so low down, where nearly all you see is at a slant
  const slant = float(1).sub(mu).mul(0.55);
  const low = col.mul(vec3(1, 1, 1).sub(vec3(0.3, 0.46, 0.62).mul(slant)));
  // Seen whole, the darkening follows the measured curve for visible light, I(mu) = 1 - a(1 - mu) - b(1 - mu)^2: gradual
  // from half way out, to under half as bright in red and under a third in green at the very edge. The middle is held just
  // under white, or the curve is cut off flat
  const q = float(1).sub(mu);
  const limb = vec3(1, 1, 1).sub(vec3(0.35, 0.47, 0.6).mul(q)).sub(vec3(0.2, 0.23, 0.2).mul(q.mul(q)));
  col = mix(low, col.mul(0.84).mul(limb), high);
  // from far off it is one white glare, as the disc of the sky is; the eye's exposure comes down as you near it
  const mottle = mid.mul(0.16).add(broad.mul(0.14)).add((mx_noise_float(n.mul(70)) as any).mul(0.1)).add(1);
  // a phone holds nothing above 1, so from far off it starts lower there, or the mottling is cut away
  col = mix(col, vec3(1.85, 1.5, 0.82).mul(sharp ? 1 : 0.58).mul(vec3(1, 1, 1).sub(vec3(0.12, 0.46, 0.78).mul(float(1).sub(mu).pow(1.3)))).mul(mottle), far);
  // phones hold no light above 1: cut off there, red goes first and the gold turns green, so all three come down together
  if (!sharp) col = col.div(col.x.max(1));
  const mat = new THREE.MeshBasicNodeMaterial({ transparent: true });
  mat.colorNode = vec4(col, near);
  const mesh = new THREE.Mesh(ball, mat);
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
    const rim = exp(up.div(mix(float(0.0025), float(0.005), high).add(ragged.mul(0.0016))).negate()).mul(mix(float(0.9), float(0.03), high));
    const soft = exp(up.div(mix(float(0.0055), float(0.035), high)).negate()).mul(mix(float(0.6), float(0.09), high));
    const wide = exp(up.div(mix(float(0.014), float(0.13), high)).negate()).mul(mix(float(0.07), float(0.1), high)).mul(wideGain);
    let glow: any = vec3(1.0, 0.55, 0.16).mul(rim).add(vec3(1.0, 0.68, 0.24).mul(soft)).add(vec3(1.0, 0.58, 0.16).mul(wide));
    if (!sharp) glow = glow.div(glow.x.max(1)); // as for the surface
    const fade = smoothstep((top - 1) * 0.95, float((top - 1) * 0.05), up);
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
    /** a trip to the Sun has started */
    want() { wanted = true; },
    /** each frame: where the Sun's middle is from the camera, how high you are, and the seconds of churning so far */
    update(rel: [number, number, number], height: number, seconds: number, up: THREE.Vector3) {
      wanted ||= height < SUN_RADIUS * 60;
      if (!drawn) {
        // a share of each frame's time, so that a slow machine is ready about as soon as a fast one; a bigger share if
        // you have come down fast and the surface is nearly in view
        const now = performance.now(), share = height < SUN_RADIUS * 15 ? 0.6 : 0.25, gap = last ? now - last : 0;
        for (const stop = now + Math.min(40, Math.max(4, gap * share)); wanted && !drawn && performance.now() < stop;) drawn = !!work.next().done;
        if (drawn) map.needsUpdate = true;
      } else if (ready < 1) ready = Math.min(1, ready + 0.04);
      last = performance.now();
      const v = sunNear(height);
      near.value = v;
      const l = Math.log(Math.max(height, 1));
      // (the surface and its spots are there from where one arrives, three radii up; the white glare is for further off)
      far.value = THREE.MathUtils.smoothstep(l, Math.log(SUN_RADIUS * 3.5), Math.log(SUN_RADIUS * 12));
      wideGain.value = sunHandOver(height);
      high.value = THREE.MathUtils.smoothstep(l, Math.log(SUN_RADIUS * 0.06), Math.log(SUN_RADIUS * 1.6));
      group.visible = v > 0.001;
      if (!placed && group.visible) {
        placed = true;
        // Its poles are stood up and down the view, and the point facing you is a few degrees north of its equator, as the
        // real Sun's can be, so that the two bands of spots lie level. The largest spot is a little to one side of the
        // middle: off the middle of the disc from far off, and still ahead of you low down
        const to = new THREE.Vector3(-rel[0], -rel[1], -rel[2]).normalize();
        const frame = (front: THREE.Vector3, high: THREE.Vector3) => {
          const u = high.clone().addScaledVector(front, -high.dot(front)).normalize();
          return new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(u, front), u, front);
        };
        const lat = THREE.MathUtils.degToRad(4), lon = THREE.MathUtils.degToRad(4);
        const facing = new THREE.Vector3(Math.cos(lat) * Math.cos(lon), Math.sin(lat), -Math.cos(lat) * Math.sin(lon));
        group.quaternion.setFromRotationMatrix(frame(to, up).multiply(frame(facing, new THREE.Vector3(0, 1, 0)).transpose()));
      }
      // no more than three spots can be in sight at once: the three nearest the point under you
      if (group.visible) {
        const under = new THREE.Vector3(-rel[0], -rel[1], -rel[2]).normalize().applyQuaternion(group.quaternion.clone().invert());
        [...PLACED].sort((p, q) => q.c.dot(under) - p.c.dot(under)).slice(0, slots.length).forEach((spot, i) => {
          const slot = slots[i];
          slot.c.value.copy(spot.c); slot.e.value.copy(spot.e); slot.f.value.copy(spot.f); slot.at.value.copy(spot.at);
        });
      }
      group.position.set(rel[0], rel[1], rel[2]);
      toCentre.value.set(rel[0], rel[1], rel[2]);
      time.value = seconds % 3000;
      return v;
    },
  };
}
