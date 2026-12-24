// The giant rings of J1407b, as an artist's impression. From the published model (Kenworthy and Mamajek 2015): the rings
// reach about 90 million km from the centre, there is one clear gap from 59 to 63 million km, and they are tipped about
// 70 degrees to our line of sight. The ring pattern, the colours, the light and everything seen close up are our own.
import * as THREE from 'three/webgpu';
import { texture, vec2, vec3, vec4, float, exp, positionLocal, positionWorld, normalWorld, smoothstep, mix, uniform, normalView, positionViewDirection, abs, fwidth, log2, max } from 'three/tsl';
import { add, len, norm, scale, sub, cross, dot, type V3 } from './vec';

const M = 1e9; // metres in a million km
export const RING_R = 90 * M;
const GAP = [59 * M, 63 * M];
const PROFILE = 4096, SPAN = 95 * M;

/** how thick with dust the rings are at each distance from the centre, and a tint from brown to cream */
export function ringProfile() {
  let seed = 14;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const noise = (n: number) => { const k = Array.from({ length: n + 1 }, rand); return (i: number) => { const x = (i / PROFILE) * n, j = Math.min(n - 1, Math.floor(x)), f = x - j; return k[j] * (1 - f) + k[j + 1] * f; }; };
  const edges = [28, ...Array.from({ length: 30 }, () => 31 + rand() * 59).sort((a, b) => a - b), 90];
  const fade = (r: number) => { const at = [28, 45, 60, 75, 90], v = [2, 1.4, 0.8, 0.35, 0.18]; let i = 0; while (i < 3 && r > at[i + 1]) i++; return v[i] + ((v[i + 1] - v[i]) * Math.max(0, r - at[i])) / (at[i + 1] - at[i]); };
  const depth = edges.slice(0, -1).map((a) => (0.15 + rand() * 1.35) * fade(a));
  const slits = edges.slice(1, -1).map((a) => (rand() < 0.45 ? [a, 0.08 + rand() * 0.27] : null)).filter((s) => s !== null);
  const coarse = noise(500), fine = noise(1800), inner = noise(200), hue = noise(28);
  const tau = new Float32Array(PROFILE), tint = new Float32Array(PROFILE);
  for (let i = 0; i < PROFILE; i++) {
    const r = ((i + 0.5) / PROFILE) * (SPAN / M);
    let t = 0;
    if (r < 28) t = 0.25 * (0.4 + inner(i)) * Math.min(1, Math.max(0, (r - 6) / 22));
    else if (r <= 90) {
      let k = 0;
      while (k < depth.length - 1 && r >= edges[k + 1]) k++;
      t = depth[k] * (0.55 + 0.9 * coarse(i)) * (0.75 + 0.5 * fine(i));
      for (const [a, w] of slits) if (Math.abs(r - a) < w) t *= 0.08;
    }
    if (r > GAP[0] / M && r < GAP[1] / M) t *= 0.02;
    tau[i] = t;
    tint[i] = hue(i);
  }
  const at = (r: number) => { const i = Math.floor((r / SPAN) * PROFILE); return i < 0 || i >= PROFILE ? 0 : tau[i]; };
  return { tau, tint, at };
}

/** the plane of the rings, from the way to the place: `n` out of it, `a` and `b` across it */
export function ringFrame(los: V3) {
  const toUs = scale(los, -1), up = norm(sub([0, 1, 0], scale(toUs, toUs[1])));
  const tip = THREE.MathUtils.degToRad(70);
  const n = norm(add(scale(toUs, Math.cos(tip)), scale(up, Math.sin(tip))));
  const a = norm(cross(n, toUs)), b = cross(n, a);
  return { n, a, b };
}
export type RingFrame = ReturnType<typeof ringFrame>;
const inPlane = (f: RingFrame, r: number, angle: number, h: number): V3 => add(add(scale(f.a, r * Math.cos(angle)), scale(f.b, r * Math.sin(angle))), scale(f.n, h));

/** the side the rings are first seen from, and how far off: low over them, so they open like a fan */
export const ringView = (f: RingFrame, below = false): V3 => norm(inPlane(f, 1, -1.35, below ? -0.3 : 0.27));

/**
 * The way along the rings and through the gap, about their centre: down to the sheet, a long low run inwards to the gap,
 * through it, and away underneath to look back up.
 */
export function ringRoute(f: RingFrame, from: V3, dist: number, /** an upright screen, whose lower part the trip card covers: look further down, so the sheet and its lumps sit higher */ tall = false) {
  const r0 = Math.hypot(dot(from, f.a), dot(from, f.b)), a0 = Math.atan2(dot(from, f.b), dot(from, f.a)), h0 = dot(from, f.n);
  const out = scale(ringView(f, true), dist);
  const r1 = Math.hypot(dot(out, f.a), dot(out, f.b)), a1 = Math.atan2(dot(out, f.b), dot(out, f.a)), h1 = dot(out, f.n);
  // times as shares of the trip; radius, angle round and height at each. Height is eased in its logarithm while above, so
  // the last of the way down takes its time
  const keys: [number, number, number, number][] = [
    [0, r0, 0, h0], [0.2, 76 * M, 0.55, 1.0 * M], [0.34, 72 * M, 0.72, 0.13 * M], [0.54, 65 * M, 1.0, 0.11 * M],
    [0.66, 61 * M, 1.16, 0.18 * M], [0.76, 61 * M, 1.34, -0.6 * M], [1, r1, 0, h1],
  ];
  const near = (x: number) => Math.atan2(Math.sin(x), Math.cos(x));
  keys[0][2] = a0;
  for (let i = 1; i < 6; i++) keys[i][2] += a0;
  keys[6][2] = keys[5][2] + near(a1 - keys[5][2]);
  const warp = (h: number) => Math.asinh(h / (0.4 * M)), unwarp = (w: number) => Math.sinh(w) * 0.4 * M;
  // a smooth curve through the keys (cubic, with level speeds that never overshoot)
  const curve = (v: number[]) => {
    const t = keys.map((k) => k[0]), d = v.slice(1).map((x, i) => (x - v[i]) / (t[i + 1] - t[i]));
    const m = v.map((_, i) => (i === 0 || i === v.length - 1 || d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
    return (x: number) => {
      let i = 0;
      while (i < t.length - 2 && x > t[i + 1]) i++;
      const h = t[i + 1] - t[i], s = Math.min(1, Math.max(0, (x - t[i]) / h)), s2 = s * s, s3 = s2 * s;
      return (2 * s3 - 3 * s2 + 1) * v[i] + (s3 - 2 * s2 + s) * h * m[i] + (-2 * s3 + 3 * s2) * v[i + 1] + (s3 - s2) * h * m[i + 1];
    };
  };
  const R = curve(keys.map((k) => k[1])), A = curve(keys.map((k) => k[2])), H = curve(keys.map((k) => warp(k[3])));
  const pos = (t: number) => inPlane(f, R(t), A(t), unwarp(H(t)));
  return {
    secs: 34,
    at(t: number): { p: V3; look: V3 } {
      const p = pos(t);
      // near the sheet, look ahead along it and a little inwards, so the rings run away in front; from afar, at the centre
      const ang = A(t), ahead = norm(sub(inPlane(f, R(t) - 6 * M, ang + 0.22, (tall ? -3.6 : -0.4) * M), p));
      const home = norm(scale(p, -1));
      const k = THREE.MathUtils.smoothstep(t, 0.08, 0.3) * (1 - THREE.MathUtils.smoothstep(t, 0.72, 0.94));
      return { p, look: norm(add(scale(home, 1 - k), scale(ahead, k))) };
    },
  };
}

export function createRings(frame: RingFrame, sharp: boolean) {
  const holder = new THREE.Group();
  const prof = ringProfile();
  const data = new Uint8Array(PROFILE * 4);
  for (let i = 0; i < PROFILE; i++) { data[i * 4] = Math.min(255, (prof.tau[i] / 4) * 255); data[i * 4 + 1] = prof.tint[i] * 255; data[i * 4 + 3] = 255; }
  const map = new THREE.DataTexture(data, PROFILE, 1);
  map.generateMipmaps = true;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.magFilter = THREE.LinearFilter;
  map.needsUpdate = true;
  const up = uniform(new THREE.Vector3(...frame.n));
  const light = uniform(new THREE.Vector3(...norm(add(add(scale(frame.a, 0.55), scale(frame.b, 0.75)), scale(frame.n, 0.35)))));

  const mat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const r = positionLocal.xy.length();
  // read the pattern at the fineness the screen can show: from far off the thin bands blend, rather than break into dots and steps
  const s = texture(map, vec2(r.div(SPAN), 0.5)).level(log2(max(fwidth(r).div(SPAN).mul(PROFILE).mul(1.4), 1)));
  const tau = s.r.mul(4);
  const ray = positionWorld.normalize(); // the camera is at the origin
  const slant = abs(ray.dot(up)).max(0.25);
  // close up the sheet thins away, and its lumps take over
  const close = mix(float(0.07), float(1), smoothstep(0.12 * M, 1.1 * M, positionWorld.length()));
  const alpha = float(1).sub(exp(tau.div(slant).mul(-0.5))).mul(close);
  const col = mix(vec3(0.62, 0.45, 0.32), vec3(0.95, 0.86, 0.7), s.g);
  const toward = ray.dot(light).clamp(0, 1).pow(3);
  const warm = vec3(1, 0.42, 0.16).mul(exp(r.div(-16 * M))).mul(0.55);
  // from a little way off the sheet hides all that lies behind it, its thin lanes too (dark there, as before, but not see-through):
  // otherwise stars and their markers show through and read as lying on top
  const solid = smoothstep(20 * M, 28 * M, r).mul(float(1).sub(smoothstep(89.3 * M, RING_R, r))).mul(smoothstep(0.7 * M, 2 * M, positionWorld.length()));
  const cover = max(alpha, solid);
  mat.colorNode = vec4(col.mul(float(0.42).add(toward.mul(0.45)).add(tau.clamp(0, 1.5).mul(0.2))).add(warm).min(1).mul(alpha.div(cover.max(0.001))), cover);
  const sheet = new THREE.Mesh(new THREE.RingGeometry(6 * M, RING_R, 512, 1), mat);
  sheet.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...frame.a), new THREE.Vector3(...frame.b), new THREE.Vector3(...frame.n)));
  sheet.frustumCulled = false;
  sheet.renderOrder = 8; // after the points of light, so that none shows through the rings
  holder.add(sheet);

  // the body at the middle: smaller than a point from anywhere in the rings, so a dim red glow, not a star
  // drawn on a ball, so it is round from every side and distance (a flat card turned to the eye came out sheared from far off)
  const glowMat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending });
  { const mu = (normalView as any).dot(positionViewDirection).clamp(0, 1); glowMat.colorNode = vec4(0.42, 0.045, 0.012, mu.pow(6).mul(0.85)); }
  const glow = new THREE.Mesh(new THREE.SphereGeometry(0.5, 48, 32), glowMat);
  glow.frustumCulled = false;
  glow.renderOrder = 9;
  holder.add(glow);

  // lumps of ice and rock, only about the camera when it is down among them. Far larger than the real grains
  const COUNT = sharp ? 24000 : 8000, BOX = 1.3 * M;
  let seed = 7;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const lumps = Array.from({ length: COUNT }, () => ({ u: rand(), v: rand(), h: (rand() - rand()) * 0.025 * M, size: (0.45 + 4.5 * rand() ** 5) * 1e6, keep: rand(), tone: rand(), turn: [rand() * 6.3, rand() * 6.3, rand() * 6.3], squash: [0.6 + rand() * 0.8, 0.5 + rand() * 0.6, 0.6 + rand() * 0.8] }));
  const rock = new THREE.IcosahedronGeometry(1, 0);
  { // dented, so no two faces of a lump catch the light alike
    const p = rock.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.32 * Math.sin(5.1 * x + 3.3 * y) * Math.cos(4.2 * z - 2.7 * x); p.setXYZ(i, x * k, y * k, z * k); }
    rock.computeVertexNormals();
  }
  // (marked see-through only so that it is drawn after the points of light, which would otherwise shine through it)
  const rockMat = new THREE.MeshBasicNodeMaterial({ transparent: true });
  const facing = normalWorld.dot(light).clamp(0, 1);
  rockMat.colorNode = vec4(vec3(0.95, 0.84, 0.68).mul(facing.mul(0.8).add(0.14)), 1);
  const stones = new THREE.InstancedMesh(rock, rockMat, COUNT);
  stones.frustumCulled = false;
  stones.visible = false;
  stones.renderOrder = 7;
  holder.add(stones);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), at = new THREE.Vector3(), sc = new THREE.Vector3(), shade = new THREE.Color();
  for (let i = 0; i < COUNT; i++) stones.setColorAt(i, shade.setScalar(1)); // there before the first drawing, so the material knows of them

  return {
    holder,
    /** `cam` is measured from the centre of the rings. True when the view is down among the lumps */
    update(cam: V3): boolean {
      const ca = dot(cam, frame.a), cb = dot(cam, frame.b), h = dot(cam, frame.n);
      const d = len(cam);
      glow.scale.setScalar(Math.max(3e8, d * 0.05));
      const among = Math.abs(h) < 2.2 * M && Math.hypot(ca, cb) < RING_R + BOX;
      stones.visible = among;
      if (!among) return false;
      const near = 1 - THREE.MathUtils.smoothstep(Math.abs(h), 1.2 * M, 2.2 * M);
      const wrap = (x: number) => x - BOX * Math.floor(x / BOX + 0.5);
      let n = 0;
      for (const l of lumps) {
        const dx = wrap(l.u * BOX - ca), dy = wrap(l.v * BOX - cb);
        const rr = Math.hypot(ca + dx, cb + dy);
        const thick = prof.at(rr);
        if (l.keep > Math.min(1, thick * 0.9)) continue;
        const fade = 1 - THREE.MathUtils.smoothstep(Math.hypot(dx, dy), BOX * 0.3, BOX * 0.5);
        const size = l.size * fade * near;
        if (size <= 0) continue;
        const rel = add(add(scale(frame.a, dx), scale(frame.b, dy)), scale(frame.n, l.h - h));
        if (len(rel) < size * 6) continue; // never through the eye
        m.compose(at.set(rel[0], rel[1], rel[2]), q.setFromEuler(e.set(l.turn[0], l.turn[1], l.turn[2])), sc.set(size * l.squash[0], size * l.squash[1], size * l.squash[2]));
        stones.setColorAt(n, l.tone > 0.3 ? shade.setRGB(0.55 + 0.45 * l.tone, 0.54 + 0.45 * l.tone, 0.52 + 0.45 * l.tone) : shade.setRGB(0.3 + l.tone, 0.2 + 0.7 * l.tone, 0.14 + 0.5 * l.tone));
        stones.setMatrixAt(n++, m);
      }
      stones.count = n;
      stones.instanceMatrix.needsUpdate = true;
      if (stones.instanceColor) stones.instanceColor.needsUpdate = true;
      // the holder sits at the centre of the rings, and these are measured from the camera
      stones.position.set(cam[0], cam[1], cam[2]);
      return Math.abs(h) < 1.5 * M && Math.hypot(ca, cb) < RING_R;
    },
  };
}

/** Saturn's rings and the Earth's distance from the Sun, drawn on the same sheet at the same scale */
export function createRingSizes(frame: RingFrame) {
  const holder = new THREE.Group();
  const line = (centre: V3, r: number, colour: number) => {
    const pts: number[] = [];
    for (let k = 0; k <= 720; k++) { const p = add(centre, inPlane(frame, r, (k / 720) * 2 * Math.PI, 0.05 * M)); pts.push(p[0], p[1], p[2]); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const l = new THREE.Line(geo, new THREE.LineBasicNodeMaterial({ color: colour, transparent: true, opacity: 0.9, depthTest: false, depthWrite: false }));
    l.frustumCulled = false;
    l.renderOrder = 10;
    holder.add(l);
  };
  const saturn = inPlane(frame, 195 * M, -1.35, 0);
  line([0, 0, 0], 149.6 * M, 0xffb347);
  line(saturn, 0.1367 * M, 0xebe6db);
  line(saturn, 0.0582 * M, 0xebe6db);
  return { holder, saturn, earth: inPlane(frame, 149.6 * M, 1.62, 0), /** the near side of the same circle, right and left */ near: [inPlane(frame, 149.6 * M, -0.95, 0), inPlane(frame, 149.6 * M, -1.75, 0)] };
}
