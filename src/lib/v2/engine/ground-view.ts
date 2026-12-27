/**
 * Standing on a moon (the places are in ground-sites.ts): the eye never moves, it only turns, and the Sun stands still. So the ground is drawn once, when you
 * arrive, into eight flat pictures round the horizon, and after that only those are shown.
 *
 * Measured: where Jupiter, the Sun and the moons are, their sizes, the Sun's height and so the shadows, and the curve of
 * the horizon. Drawn: every ridge, crack, block and stain. Nothing is downloaded.
 */
import * as THREE from 'three/webgpu';
import { attribute, varying, abs, sign, sqrt, pow, texture, uv, uniform, min, mix, vec2, vec3, vec4, float, length, exp, max, smoothstep, select, fwidth, dot, normalize } from 'three/tsl';
import { add, scale, sub, norm, cross, len, dot as vdot, type V3 } from './vec';
import { SITES, ease, rubbleAt, type Site, type Ridge } from './ground-sites';

// (turned to the south pole, Enceladus lies under Saturn's rings' own plane: IAU pole RA 40.589, Dec 83.537)
const SATURN_POLE: V3 = (() => {
  const d = Math.PI / 180, ra = 40.589 * d, dec = 83.537 * d, e = 23.4392911 * d, x = Math.cos(dec) * Math.cos(ra), y = Math.cos(dec) * Math.sin(ra), z = Math.sin(dec);
  return [x, -y * Math.sin(e) + z * Math.cos(e), -(y * Math.cos(e) + z * Math.sin(e))];
})();
const EYE = 17;               // metres above the ground
const SUN = 0.33;             // the sine of the Sun's height, about 19 degrees
const LENS = 48;
const rad = THREE.MathUtils.degToRad;

const warp = (t: number) => 1.1 * Math.sin(t / 47) + 0.35 * Math.sin(t / 17 + 1.7);
const tall = (t: number) => 1 + 0.16 * Math.sin(t / 61 + 4) * Math.sin(t / 23) + 0.12 * Math.sin(t / 13) + 0.07 * Math.sin(t / 5.3 + 2);
// the trough between the crests has a floor
const shape = (k: number) => Math.max(Math.exp(-(((k - 1) / (k > 1 ? 0.8 : 0.48)) ** 2)), k < 1 ? 0.3 : 0);
const height = (site: Site, x: number, y: number) => {
  let h = 0;
  for (const l of site.ridges) {
    const t = (x - l.x) * l.s + (y - l.y) * l.c, k = Math.abs((x - l.x) * l.c - (y - l.y) * l.s + warp(t + l.p) * l.a) / l.w;
    if (k < 4) h += l.h * tall(t + l.p) * shape(k) * (1 - ease(l.long * 0.6, l.long, Math.abs(t)));
  }
  return h + site.lumps(x, y);
};

/** the ground's own directions, fixed when you arrive: `across` points to your left as you face Jupiter */
type Frame = { site: Site; up: V3; ahead: V3; across: V3; sun: V3 };

/** the ground itself, to be drawn once and thrown away */
function drawn(f: Frame) {
  const { site } = f, { R } = site, broken = !!site.rubble;
  const { up, ahead, across } = f;
  const world = (x: number, h: number, y: number, out: number[] | Float32Array, o: number) => { const hy = h - (x * x + y * y) / (2 * R); for (let k = 0; k < 3; k++) out[o + k] = across[k] * x + up[k] * hy + ahead[k] * y; };
  const sl = [vdot(f.sun, across), vdot(f.sun, up), vdot(f.sun, ahead)], hs = Math.hypot(sl[0], sl[2]), sx = sl[0] / hs, sz = sl[2] / hs, rise = Math.max(0.05, sl[1] / hs);
  const tile = new Uint8Array(128 * 128 * 4);
  for (let i = 0, q = 1; i < tile.length; i++) { q = (q * 48271) % 2147483647; tile[i] = q & 255; }
  const grainMap = new THREE.DataTexture(tile, 128, 128);
  grainMap.wrapS = grainMap.wrapT = THREE.RepeatWrapping; grainMap.magFilter = THREE.LinearFilter; grainMap.minFilter = THREE.LinearMipmapLinearFilter; grainMap.generateMipmaps = true; grainMap.anisotropy = 8; grainMap.needsUpdate = true;

  // light and shadow, worked out for each pixel from the ridges' own shapes
  const p = varying(attribute('gp', 'vec2')) as any, px = p.x, py = p.y, lift = varying(attribute('lift', 'float')) as any;
  // (four independent noises in one look-up; 'size' is the width of one step of it in metres)
  const grain = (size: number) => (texture(grainMap, p.add(vec2(lift.mul(2.3), lift.mul(1.4))).div(size * 128)) as any).mul(2).sub(1);
  const far = length(p), soft = far.mul(0.0007).add(0.03);
  const gs = varying(attribute('gs', 'vec2')) as any; // the slopes of the lumps, carried on the corners of the grid
  let gx: any = gs.x, gy: any = gs.y, shadow: any = float(0), brown: any = float(0);
  const g9 = grain(8), g1 = grain(1.6), g05 = grain(0.55), g02 = grain(0.24), rough = g9.x, rough2 = g1.x;
  for (const l of site.ridges) {
    const t = px.sub(l.x).mul(l.s).add(py.sub(l.y).mul(l.c));
    const d = px.sub(l.x).mul(l.c).sub(py.sub(l.y).mul(l.s)).add(t.add(l.p).div(47).sin().mul(1.1 * l.a)).add(t.add(l.p).div(17).add(1.7).sin().mul(0.35 * l.a));
    const here = float(1).sub(smoothstep(l.long * 0.6, l.long, abs(t)));
    const H = float(1).add(t.add(l.p).div(13).sin().mul(broken ? 0.22 : 0.1)).add(t.add(l.p).div(5.3).add(2).sin().mul(broken ? 0.12 : 0.07)).mul(l.h).mul(here);
    const k = abs(d).div(l.w), wide = select(k.greaterThan(1), float(0.8), float(0.48)), u = k.sub(1).div(wide);
    const h = H.mul(exp(u.mul(u).negate()));
    const slope = h.mul(u).mul(-2).div(wide.mul(l.w)).mul(sign(d));
    gx = gx.add(slope.mul(l.c)); gy = gy.add(slope.mul(-l.s));
    // does either crest stand between this pixel and the Sun?
    const m = sx * l.c - sz * l.s;
    for (const crest of [-l.w, l.w]) {
      const s = float(crest).sub(d).div(m);
      const clear = h.add(s.mul(rise)).sub(H);
      shadow = max(shadow, select(s.greaterThan(0.5).and(H.greaterThan(0.2)), smoothstep(soft.negate(), soft, clear.negate()), float(0)));
    }
    const wide2 = d.div(l.w * 2).mul(d.div(l.w * 2));
    if (!broken) brown = max(brown, exp(wide2.mul(wide2).negate()).mul(here));
  }
  for (const [x, y, r] of site.stains) brown = max(brown, exp(length(p.sub(vec2(x, y))).add(g9.w.mul(r * 0.35)).div(r).pow(4).negate()).mul(0.85));
  let crack: any = float(0);
  for (const [deg, x, y, w] of site.cracks) {
    const sn = Math.sin(rad(deg)), cs = Math.cos(rad(deg));
    const t = px.sub(x).mul(sn).add(py.sub(y).mul(cs));
    const d = abs(px.sub(x).mul(cs).sub(py.sub(y).mul(sn)).add(broken ? t.add(x * 3).div(11 + w * 9).sin().mul(1.3 + w * 3) : t.div(11).sin().mul(1.3)).add(t.div(3.7).sin().mul(0.35)).add(rough2.mul(0.25)));
    const edge = max(fwidth(d), float(0.03));
    crack = max(crack, float(1).sub(smoothstep(float(w), edge.add(w), d)).mul(min(float(1), float(w * 2.5).div(edge))).mul(float(1).sub(smoothstep(140, 260, abs(t)))));
  }
  // the grain of the ice, faded out where it would be finer than a pixel
  const near = float(1).sub(smoothstep(90, 500, far));
  const nx = gx.negate().add((broken ? g9.x.mul(0.12).add(g1.y.mul(0.2)).add(g05.x.mul(0.24)) : g1.y.mul(0.08).add(g05.x.mul(0.13))).mul(near));
  const ny = gy.negate().add((broken ? g9.w.mul(0.12).add(g1.z.mul(0.2)).add(g05.y.mul(0.24)) : g1.z.mul(0.08).add(g05.y.mul(0.13))).mul(near));
  const face = nx.mul(sl[0]).add(sl[1]).add(ny.mul(sl[2])).div(sqrt(nx.mul(nx).add(ny.mul(ny)).add(1)));
  const open = float(1).sub(smoothstep(250, 1100, far).mul(0.6));
  // ice throws light back the way it came: brighter looking away from the Sun than towards it
  const opposed = float(1).add(dot(normalize(p), vec2(-sx, -sz)).mul(0.07));
  const sun = min(float(1.12), pow(max(face, float(0)), 0.85).mul(2.05)).mul(float(1).sub(shadow.mul(open))).mul(opposed);
  const patchy = smoothstep(-0.35, 0.45, g9.z.add(g1.w.mul(0.45)));
  const tint = min(float(1), brown.mul(patchy.mul(0.85).add(0.2)));
  const speck = g02.x.mul(0.1).add(g05.z.mul(0.08)).mul(float(1).sub(smoothstep(90, 260, far)));
  const albedo = mix(broken ? vec3(0.9, 0.925, 0.955) : vec3(0.79, 0.83, 0.88), broken ? vec3(0.55, 0.66, 0.74) : vec3(0.34, 0.245, 0.185), tint).mul(rough.mul(0.07).add(g9.y.mul(0.06)).add(rough2.mul(0.05).mul(near)).add(speck).add(1)).mul(float(1).sub(crack.mul(broken ? 0.2 : 0.34)));
  // light thrown back by the bright ice all round: more on faces turned away from the Sun
  const back = max(nx.mul(-sx).add(ny.mul(-sz)).mul(0.5).add(0.6).div(sqrt(nx.mul(nx).add(ny.mul(ny)).add(1))), float(0.25));
  const ice = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
  ice.colorNode = albedo.mul(sun.mul(0.82).add(vec3(0.062, 0.076, 0.102).mul(back)));

  const group = new THREE.Group();
  // one small grid all round, in eight slices so that each picture draws only what it looks at
  const A = 60, B = 330;
  for (let q = 0; q < 8; q++) {
    const pos = new Float32Array((A + 1) * B * 3), gp = new Float32Array((A + 1) * B * 2), lifts = new Float32Array((A + 1) * B), slopes = new Float32Array((A + 1) * B * 2), idx = new Uint32Array(A * (B - 1) * 6);
    let o = 0;
    for (let j = 0; j < B; j++) {
      const r = 3 * Math.pow(30_000 / 3, j / (B - 1));
      for (let i = 0; i <= A; i++) {
        const t = ((q + i / A) / 8) * Math.PI * 2, x = Math.sin(t) * r, y = Math.cos(t) * r, v = j * (A + 1) + i, h = height(site, x, y);
        world(x, h, y, pos, v * 3);
        gp[v * 2] = x; gp[v * 2 + 1] = y; lifts[v] = h;
        const e = 1 + r * 0.01, l0 = site.lumps(x, y); slopes[v * 2] = (site.lumps(x + e, y) - l0) / e; slopes[v * 2 + 1] = (site.lumps(x, y + e) - l0) / e;
        if (j < B - 1 && i < A) { idx.set([v, v + A + 1, v + 1, v + 1, v + A + 1, v + A + 2], o); o += 6; }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('gp', new THREE.BufferAttribute(gp, 2)); g.setAttribute('lift', new THREE.BufferAttribute(lifts, 1)); g.setAttribute('gs', new THREE.BufferAttribute(slopes, 2)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingSphere();
    group.add(new THREE.Mesh(g, ice));
  }
  // blocks of ice and their shadows: heaped along the foot of the ridges, the plains left nearly bare
  const hash = (i: number, k: number) => { const q = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return q - Math.floor(q); };
  const P: number[] = [], C: number[] = [], v3 = [0, 0, 0];
  const put = (x: number, h: number, y: number) => { world(x, h, y, v3, 0); P.push(v3[0], v3[1], v3[2]); };
  const knob = new THREE.IcosahedronGeometry(1, 1), small = new THREE.IcosahedronGeometry(1, 0);
  const lay = (i: number, x: number, y: number) => {
    const far0 = Math.hypot(x, y), base = height(site, x, y),
      size = !broken ? 0.22 + Math.pow(hash(i, 4), 4) * 1.25 : (0.12 + Math.pow(hash(i, 4), 6) * 1.3 + (hash(i, 8) < 0.006 && far0 > 35 ? 2.4 : 0)) * (1 + Math.max(0, far0 - 90) / 110), turn = hash(i, 5) * 6.28, ct = Math.cos(turn), st = Math.sin(turn);
    const stone = broken && size > 0.55 ? knob : small, pts = stone.getAttribute('position');
    const vert = (v: number) => { const vx = pts.getX(v), vy = pts.getY(v), vz = pts.getZ(v), seed = hash(i, 7 + Math.round((vx * 3 + vy * 5 + vz * 7) * 10)), j = broken ? 0.45 + seed : 0.65 + 0.7 * seed, long = broken ? 0.7 + hash(i, 6) * 0.9 : 1; return [(vx * long * ct - vz * st) * size * j, vy * size * j * (broken ? 0.55 : 0.75), (vx * long * st + vz * ct) * size * j] as const; };
    for (let v = 0; v < pts.count; v += 3) {
      const a = vert(v), b = vert(v + 1), d = vert(v + 2), u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
      const nn = norm([u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]);
      const lit = Math.min(1.1, Math.pow(Math.max(0, vdot(nn, sl as unknown as V3)), 0.7) * 1.5) * 0.82, amb = Math.max(0.25, 0.7 + 0.3 * nn[1]);
      for (const q of [a, b, d]) { put(x + q[0], base + size * (broken ? 0.08 : 0.35) + q[1], y + q[2]); if (broken) C.push(0.9 * (lit + 0.14 * amb), 0.925 * (lit + 0.17 * amb), 0.955 * (lit + 0.21 * amb)); else C.push(0.79 * (lit + 0.12 * amb), 0.83 * (lit + 0.14 * amb), 0.88 * (lit + 0.18 * amb)); }
    }
    const reach = (size * 0.95) / rise, wx = -sz * size * 0.8, wy = sx * size * 0.8, ex = x - sx * reach, ey = y - sz * reach;
    for (const [qx, qy] of [[x + wx, y + wy], [x - wx, y - wy], [ex - wx * 0.45, ey - wy * 0.45], [x + wx, y + wy], [ex - wx * 0.45, ey - wy * 0.45], [ex + wx * 0.45, ey + wy * 0.45]]) { put(qx, height(site, qx, qy) + 0.05, qy); C.push(0.048, 0.062, 0.089); }
  };
  /** the i-th block fallen from a ridge, between `from` and `to` metres along it */
  const fallen = (i: number, l: Ridge, from: number, to: number) => {
    const t = from + Math.pow(hash(i, 1), 1.4) * (to - from), d = (hash(i, 2) < 0.5 ? -1 : 1) * l.w * (1.3 + Math.pow(hash(i, 3), 3) * 1.3) - warp(t);
    lay(i, l.x + l.s * t + l.c * d, l.y + l.c * t - l.s * d);
  };
  let n = 0;
  if (broken) {
    // rubble over everything, thick in some places and nearly none in others
    for (let i = 0; n < 7000 && i < 50000; i++) {
      const r = 9 + Math.pow(hash(i, 1), 1.7) * (hash(i, 6) < 0.9 ? 330 : 1700), t = hash(i, 2) * Math.PI * 2, x = Math.sin(t) * r, y = Math.cos(t) * r;
      if (rubbleAt(x, y) < hash(i, 3) * 1.4 - 0.75) continue;
      lay(n++, x, y);
    }
  } else {
    for (; n < 440; n++) fallen(n, site.ridges[0], 30, 370);
    for (const l of site.ridges.slice(3)) for (let i = 0; i < 55; i++) fallen(n++, l, -l.long * 0.55, l.long * 0.55);
    for (let i = 0; i < 160; i++, n++) { const r = 50 + Math.pow(hash(n, 1), 1.5) * 220, t = hash(n, 2) * Math.PI * 2; lay(n, Math.sin(t) * r, Math.cos(t) * r); }
  }
  knob.dispose(); small.dispose();
  const bg = new THREE.BufferGeometry();
  bg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); bg.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); bg.computeBoundingSphere();
  group.add(new THREE.Mesh(bg, new THREE.MeshBasicNodeMaterial({ vertexColors: true, side: THREE.DoubleSide })));
  const free = () => { const seen = new Set<THREE.Material>(); group.traverse((o) => { const m = o as THREE.Mesh; if (!m.geometry) return; m.geometry.dispose(); seen.add(m.material as THREE.Material); }); for (const m of seen) m.dispose(); grainMap.dispose(); };
  return { group, free };
}

export interface GroundDeps {
  renderer: THREE.WebGPURenderer;
  camera: THREE.PerspectiveCamera;
  local: THREE.Scene;
  stars: { starGain: { value: number }; glowGain: { value: number } };
  /** where a world is at the date on the clock, metres */
  at: (id: string) => V3;
  lensFov: (deg: number) => number;
  setLens: (fov: number) => void;
  calm: () => boolean;
  canvas: HTMLCanvasElement;
}

/** how far round (left is positive) and up the head is turned from the first view, and how far zoomed in (1 to 2) */
export function createGroundView(d: GroundDeps) {
  let frame: Frame | null = null, shown: THREE.Group | null = null;
  let plain: THREE.Mesh | null = null, labels: HTMLElement | null = null;
  let az = 0, el = 0, zoom = 1, spin = false, homing = false, frames = 0, last = 0, gains: [number, number] | null = null;
  const fade = uniform(0), light = uniform(1);
  // time can be run on: Europa keeps one face to Jupiter, so the ground turns with the line to it, and the Sun goes round
  const turned = new THREE.Quaternion(), step = new THREE.Quaternion();
  let lastJ = new THREE.Vector3(), drawnSun: V3 = [0, 0, 0], drawnAt = 0, sun: THREE.Sprite | null = null, ring: THREE.Mesh | null = null;
  const turn = (v: V3): V3 => { const t = new THREE.Vector3(...v).applyQuaternion(turned); return [t.x, t.y, t.z]; };
  const GLARE = 90; // half the width of the Sun's glare, in screen dots
  const keys = new Set<string>();
  const seeing = new THREE.PerspectiveCamera(50, 1, 1, 1e12);
    const phone = () => d.camera.aspect < 1;
  const base = () => d.lensFov(phone() ? frame!.site.phoneLens : LENS);
  /** how far up the first view looks: the horizon sits about a third of the way up */
  const tilt = () => rad(base() * (phone() ? 1 / 6.2 : frame!.site.tilt));
  const clamp = () => {
    // (the ground pictures reach 30 degrees under the horizon)
    const low = Math.max(rad(-30) + rad(base() / zoom) / 2, -rad(8)) - tilt(), high = rad(80) - tilt();
    el = Math.min(high, Math.max(Math.min(0, low), el));
  };

  /** a flat, quiet plain of ice to stand on for the moment the ground takes to draw */
  function quiet(f: Frame) {
    const g = new THREE.SphereGeometry(2e7, 64, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
    const m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
    m.colorNode = vec3(0.3, 0.32, 0.35);
    const mesh = new THREE.Mesh(g, m);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...f.up));
    mesh.frustumCulled = false;
    return mesh;
  }

  /** the Sun from out here: a small hard white point with a tight glare, and the stars close by lost in it */
  function theSun() {
    const m = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
    const r = length((uv() as any).sub(0.5)).mul(2 * GLARE);
    const core = float(1).sub(smoothstep(3.2, 4.6, r));
    const glare = exp(max(r.sub(3.6), float(0)).div(-3.5)).mul(0.8).add(float(0.2).div(r.div(11).pow(2).add(1)).mul(float(1).sub(smoothstep(40, GLARE, r))));
    const cover = max(core, float(1).sub(smoothstep(8, 80, r)).mul(0.9));
    m.colorNode = vec4(vec3(1, 0.97, 0.92).mul(core.mul(1.7).add(glare.mul(float(1).sub(core)))), cover);
    const sprite = new THREE.Sprite(m);
    sprite.renderOrder = -1; sprite.frustumCulled = false; // under the ground pictures, and Jupiter's depth hides it
    return sprite;
  }

  /** draw the ground into its eight pictures, then give the ground itself back */
  function bake(f: Frame) {
    const { renderer, camera } = d, { up, ahead, across } = f;
    const ground = drawn(f);
    ground.group.position.set(-up[0] * EYE * 1000, -up[1] * EYE * 1000, -up[2] * EYE * 1000);
    ground.group.scale.setScalar(1000); // drawn a thousand times larger and farther, which looks the same and clips nothing
    const scene = new THREE.Scene(); scene.add(ground.group);
    const size = new THREE.Vector2(); renderer.getDrawingBufferSize(size);
    // one picture dot to each dot of the screen at this lens, capped
    const perRad = size.y / (2 * Math.tan(rad(base()) / 2));
    const side = Math.tan(Math.PI / 8), tt = Math.tan(rad(4)), tb = Math.tan(rad(32)) / Math.cos(Math.PI / 8);
    const w = Math.min(camera.aspect < 1 ? 1024 : 1408, Math.round(perRad * side * 2)), h = Math.round((w * (tt + tb)) / (side * 2));
    const full = Math.round((w * tb) / side), eye = new THREE.PerspectiveCamera(THREE.MathUtils.radToDeg(2 * Math.atan(tb)), w / full, 100, 1e10);
    eye.setViewOffset(w, full, 0, full - h, w, h);
    const group = new THREE.Group();
    const clear = renderer.getClearColor(new THREE.Color()), alpha = renderer.getClearAlpha(), auto = renderer.autoClear, target = renderer.getRenderTarget();
    renderer.setClearColor(0x000000, 0); renderer.autoClear = true;
    // one depth sheet serves all eight and is given back with the ground
    const sheet = new THREE.RenderTarget(w, h, { depthBuffer: true });
    sheet.texture.colorSpace = THREE.SRGBColorSpace; sheet.texture.generateMipmaps = false;
    try {
      for (let q = 0; q < 8; q++) {
        const a = ((q + 0.5) / 8) * Math.PI * 2, fwd = norm(add(scale(across, Math.sin(a)), scale(ahead, Math.cos(a)))), right = norm(cross(fwd, up));
        eye.up.set(up[0], up[1], up[2]); eye.lookAt(fwd[0], fwd[1], fwd[2]); eye.updateMatrixWorld();
        renderer.setRenderTarget(sheet); renderer.render(scene, eye);
        const picture = new THREE.FramebufferTexture(w, h);
        picture.colorSpace = THREE.SRGBColorSpace; picture.minFilter = picture.magFilter = THREE.LinearFilter; picture.generateMipmaps = false;
        renderer.copyFramebufferToTexture(picture);
        const D = 1e7, P: number[] = [];
        for (const [u, v] of [[-1, -tb], [1, -tb], [-1, tt], [1, tt]]) for (let k = 0; k < 3; k++) P.push(D * (fwd[k] + right[k] * u * side + up[k] * v));
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 0, 0, 1, 0], 2)); g.setIndex([0, 1, 2, 2, 1, 3]); g.computeBoundingSphere();
        const m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false });
        const seen = texture(picture, uv()) as any;
        m.colorNode = seen.rgb.mul(light); m.opacityNode = seen.a.mul(fade);
        const mesh = new THREE.Mesh(g, m); mesh.userData.picture = picture;
        group.add(mesh);
      }
    } finally {
      renderer.setRenderTarget(target); renderer.setClearColor(clear, alpha); renderer.autoClear = auto;
      sheet.dispose(); ground.free();
    }
    return group;
  }

  /** take a set of pictures down and give them back */
  function put(group: THREE.Group | null) {
    if (!group) return;
    d.local.remove(group);
    group.traverse((o) => { const m = o as THREE.Mesh; if (!m.geometry) return; (m.userData.picture as THREE.Texture).dispose(); m.geometry.dispose(); (m.material as THREE.Material).dispose(); });
  }

  /** the rings seen edge-on: from here a few hundredths of a degree to a tenth, so finer than the globe's mesh can hold */
  function theRings(site: Site) {
    const c = d.at(site.id), to = sub(d.at(site.planet), c), dist = len(to), mid = norm(sub(to, scale(SATURN_POLE, vdot(to, SATURN_POLE)))), side = norm(cross(SATURN_POLE, mid));
    const D = 1.9e9, reach = Math.asin(136_775_000 / dist), disc = Math.asin(site.planetR / dist), N = 280;
    const P: number[] = [], A: number[] = [], C: number[] = [], I: number[] = [];
    for (let i = 0; i <= N; i++) {
      const t = -reach + (2 * reach * i) / N, over = 1 - ease(disc * 0.985, disc * 1.005, Math.abs(t)), end = 1 - ease(reach * 0.94, reach, Math.abs(t));
      for (const v of [-1, 0, 1]) {
        const h = v * rad(d.camera.aspect < 1 ? 0.17 : 0.1), dir = add(add(scale(mid, Math.cos(t)), scale(side, Math.sin(t))), scale(SATURN_POLE, h));
        P.push(dir[0] * D, dir[1] * D, dir[2] * D);
        A.push(v ? 0 : end * (over * 0.8 + (1 - over) * 0.62));
        C.push(over > 0.5 ? 0.12 : 0.8, over > 0.5 ? 0.1 : 0.74, over > 0.5 ? 0.08 : 0.62);
      }
      if (i < N) for (const k of [0, 1]) { const a = i * 3 + k; I.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('ra', new THREE.Float32BufferAttribute(A, 1)); g.setAttribute('rc', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I);
    const m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, depthTest: false });
    m.colorNode = varying(attribute('rc', 'vec3')) as any; m.opacityNode = (varying(attribute('ra', 'float')) as any).mul(fade);
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 2;
    return mesh;
  }

  /** the Sun and the other large moons, named where they truly are whenever they are above the horizon */
  function name(up: V3, eye: V3, look: V3) {
    if (!labels) {
      labels = document.createElement('div');
      labels.dataset.groundNames = '';
      Object.assign(labels.style, { position: 'fixed', inset: '0', overflow: 'hidden', pointerEvents: 'none' });
      for (const [, text] of frame!.site.names) {
        const s = document.createElement('span'); s.textContent = text;
        Object.assign(s.style, { position: 'absolute', left: '0', top: '0', font: '15px Spectral, Georgia, serif', color: '#ebe6db', textShadow: '0 0 4px #07080d, 0 0 8px #07080d', whiteSpace: 'nowrap', display: 'none' });
        const dot = document.createElement('i');
        dot.hidden = text === 'Sun'; // the Sun marks itself
        Object.assign(dot.style, { position: 'absolute', left: '-11px', top: '7px', width: '5px', height: '5px', borderRadius: '50%', background: '#ffb347' });
        s.append(dot); labels.append(s);
      }
      d.canvas.after(labels);
    }
    const rect = d.canvas.getBoundingClientRect(), W = rect.width, H = rect.height, v = new THREE.Vector3();
    const { site } = frame!, toJ = sub(d.at(site.planet), eye), dJ = len(toJ), sizeJ = Math.asin(site.planetR / dJ);
    // the camera has not been turned yet for this picture: aim a copy of it the same way, or the names trail a turn
    seeing.fov = d.camera.fov; seeing.aspect = d.camera.aspect; seeing.updateProjectionMatrix();
    seeing.up.set(up[0], up[1], up[2]); seeing.lookAt(look[0], look[1], look[2]); seeing.updateMatrixWorld();
    const placed: [number, number, number][] = []; // left, top and width of the names already set down
    site.names.forEach(([id], i) => {
      const s = labels!.children[i] as HTMLElement, to = sub(d.at(id), eye), far = len(to), dir = scale(to, 1 / far);
      // under the horizon, or behind Jupiter: no name
      const hidden = vdot(dir, up) < 0.01 || (far > dJ && Math.acos(Math.min(1, vdot(dir, scale(toJ, 1 / dJ)))) < sizeJ);
      v.set(dir[0] * 1e6, dir[1] * 1e6, dir[2] * 1e6).project(seeing);
      const off = hidden || v.z > 1 || Math.abs(v.x) > 0.96 || Math.abs(v.y) > 0.9;
      s.style.display = off ? 'none' : 'block';
      if (off) return;
      const x = ((v.x + 1) / 2) * W, y = ((1 - v.y) / 2) * H, wide = s.offsetWidth, out = id === 'sun' ? 20 : 12;
      // a name that would run into Jupiter goes on the other side of its dot
      const j = new THREE.Vector3(toJ[0], toJ[1], toJ[2]).multiplyScalar(1e6 / dJ).project(seeing);
      const jx = ((j.x + 1) / 2) * W, jy = ((1 - j.y) / 2) * H, jr = (Math.tan(sizeJ) / Math.tan(rad(d.camera.fov) / 2)) * (H / 2);
      // (and at the right-hand edge, where the Codex tab stands on a wide screen)
      // (beside rings seen edge-on, a name stands on the far side of its dot from the planet, off the line)
      const outward = !!site.south && x < jx && x - out - wide > 4;
      const flip = outward || x + out + wide > W - (W > 600 ? 56 : 4) || j.z <= 1 && Math.hypot(Math.max(x + out, Math.min(jx, x + out + wide)) - jx, Math.max(y - 10, Math.min(jy, y + 10)) - jy) < jr + 4;
      // ...or above it, where the other side has no room either (a phone)
      const above = flip && x - out - wide < 4;
      const left = above ? Math.max(4, x - wide + 6) : x + (flip ? -out - wide : out);
      const dot = s.firstElementChild as HTMLElement;
      dot.style.left = above ? `${x - left - 2}px` : flip ? `${wide + 6}px` : '-11px';
      let top = y - (above ? 28 : 10);
      // a later name steps under an earlier one, the Sun's first of all
      for (const [l, t, w] of placed) if (left - 14 < l + w && left + wide > l - 14 && Math.abs(top - t) < 19) top = t + 20;
      placed.push([left, top, wide]);
      dot.style.top = `${(above ? 25 : 7) + (y - (above ? 28 : 10) - top)}px`;
      s.style.transform = `translate(${Math.round(rect.left + left)}px, ${Math.round(rect.top + top)}px)`;
    });
  }

  const keyName = (e: KeyboardEvent) => (e.target as HTMLElement)?.closest?.('input, textarea, select, button, a, [role="tab"], [role="dialog"]') ? '' : e.code;
  const onKey = (e: KeyboardEvent) => {
    if (!frame || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = keyName(e);
    if (/^Arrow/.test(k)) { e.preventDefault(); keys.add(k); spin = homing = false; }
    else if (k === 'Home') { e.preventDefault(); face(); }
  };
  const onKeyUp = (e: KeyboardEvent) => keys.delete(e.code);
  const letGo = () => keys.clear();

  /** ease (or with less motion asked for, jump) back to the first view */
  function face() { spin = false; homing = true; if (d.calm()) { az = el = 0; zoom = 1; homing = false; } }

  return {
    get on() { return !!frame; },
    /** whether the Look around button now offers the way back */
    get away() {
      const moved = spin || Math.abs(az) > 0.03 || Math.abs(el) > 0.03 || zoom > 1.02;
      // with less motion it goes on stepping round until the circle is nearly done
      return moved && !(d.calm() && Math.abs(az) < Math.PI * 1.9 && Math.abs(el) <= 0.03 && zoom <= 1.02);
    },
    /** the button: a slow turn all the way round (with less motion, a sixth of the way at each press), or back to Jupiter */
    button() {
      if (this.away) { face(); return; }
      if (d.calm()) az = (az + Math.PI / 3) % (Math.PI * 2 - 0.001); else { spin = true; homing = false; }
    },
    face,
    drag(dx: number, dy: number) {
      spin = homing = false;
      const perPixel = rad(d.camera.fov) / Math.max(1, d.canvas.clientHeight);
      az += dx * perPixel; el += dy * perPixel; clamp();
    },
    zoom(by: number) { spin = homing = false; zoom = Math.min(2, Math.max(1, zoom / by)); clamp(); },
    /** each picture: where the eye is and which way it looks */
    hold(moon: string, now = performance.now()): { eye: V3; look: V3; up: V3 } {
      if (frame && frame.site.id !== moon) this.leave();
      const site = SITES[moon], c = d.at(moon);
      if (!frame) {
        const toJ = norm(sub(d.at(site.planet), c)), toS = norm(sub(d.at('sun'), c));
        const lean = rad(90 - site.up);
        const up = site.south
          // toward the south pole, on the side that faces the planet: its rings then lie level, a fine line across it
          ? norm(add(scale(toJ, Math.cos(lean)), scale(norm(sub(scale(SATURN_POLE, -1), scale(toJ, -vdot(SATURN_POLE, toJ)))), Math.sin(lean))))
          // where the planet stands at its height and the Sun at its own
          : ((p, flat) => {
            const zc = Math.cos(lean), n0 = norm(cross(toJ, flat)), n = n0[1] > 0 ? n0 : scale(n0, -1), a = (SUN - zc * p) / Math.sqrt(1 - p * p);
            return norm(add(add(scale(toJ, zc), scale(flat, a)), scale(n, Math.sqrt(Math.max(0, 1 - zc * zc - a * a)))));
          })(vdot(toS, toJ), norm(sub(toS, scale(toJ, vdot(toS, toJ)))));
        const ahead = norm(sub(toJ, scale(up, vdot(toJ, up))));
        frame = { site, up, ahead, across: norm(cross(up, ahead)), sun: toS };
        turned.identity(); lastJ.set(...toJ); light.value = -1;
        az = el = 0; zoom = 1; spin = homing = false; frames = 0; last = now; fade.value = 0;
        plain = quiet(frame); d.local.add(plain);
        sun = theSun(); d.local.add(sun);
        if (site.south) { ring = theRings(site); d.local.add(ring); }
        gains = [d.stars.starGain.value, d.stars.glowGain.value];
        addEventListener('keydown', onKey); addEventListener('keyup', onKeyUp); addEventListener('blur', letGo);
      }
      const dt = Math.min(0.1, Math.max(0, (now - last) / 1000)); last = now;
      // the quiet plain is on the screen for two pictures before the drawing, which takes a moment
      if (!shown && ++frames === 3) {
        try { drawnSun = frame.sun; drawnAt = now; shown = bake(frame); d.local.add(shown); } catch (e) { console.warn('the ground could not be drawn', e); }
      }
      if (shown && fade.value < 1) {
        fade.value = d.calm() ? 1 : Math.min(1, fade.value + dt / 0.6);
        if (fade.value >= 1 && plain) { d.local.remove(plain); plain.geometry.dispose(); (plain.material as THREE.Material).dispose(); plain = null; }
      }
      // the globe we are standing on is put away, and the ground is in full sunlight, so the stars are turned down
      d.local.traverse((o) => { if (o.name === moon) o.traverse((m) => m.layers.set(5)); });
      d.stars.starGain.value = 0.3; d.stars.glowGain.value = 0.22;
      const toJ = norm(sub(d.at(site.planet), c)), nowJ = new THREE.Vector3(...toJ);
      turned.premultiply(step.setFromUnitVectors(lastJ, nowJ)); lastJ = nowJ;
      const up = turn(frame.up), ahead = turn(frame.ahead), across = turn(frame.across);
      const rate = 1.1 * dt;
      az += ((keys.has('ArrowLeft') ? 1 : 0) - (keys.has('ArrowRight') ? 1 : 0)) * rate;
      el += ((keys.has('ArrowUp') ? 1 : 0) - (keys.has('ArrowDown') ? 1 : 0)) * rate * 0.7;
      if (spin) { az += rad(9) * dt; if (az >= Math.PI * 2) { az = 0; spin = false; } }
      if (homing) {
        az = Math.atan2(Math.sin(az), Math.cos(az));
        const k = 1 - Math.exp(-dt * 5); az -= az * k; el -= el * k; zoom += (1 - zoom) * k;
        if (Math.abs(az) + Math.abs(el) + zoom - 1 < 0.004) { az = el = 0; zoom = 1; homing = false; }
      }
      clamp();
      d.setLens(base() / zoom);
      const up1 = tilt() + el, flat = add(scale(ahead, Math.cos(az)), scale(across, Math.sin(az)));
      const eye = add(c, scale(up, site.R + EYE));
      const toS = sub(d.at('sun'), eye), dS = len(toS), s = scale(toS, 1 / dS), high = vdot(s, up);
      // behind Jupiter or under the horizon there is only Jupiter's faint light on the ice
      const toJe = sub(d.at(site.planet), eye), dJe = len(toJe);
      const eclipsed = Math.acos(Math.min(1, vdot(s, scale(toJe, 1 / dJe)))) < Math.asin(site.planetR / dJe);
      const lit = eclipsed ? 0 : ease(-0.004, 0.012, high);
      const to = 0.1 + 0.9 * lit;
      light.value = light.value < 0 || d.calm() ? to : light.value + (to - light.value) * Math.min(1, dt * 3);
      // once the Sun has moved on, the shadows are drawn again
      const back = new THREE.Vector3(...s).applyQuaternion(step.copy(turned).invert()), from: V3 = [back.x, back.y, back.z];
      if (shown && lit > 0.5 && now - drawnAt > 2000 && vdot(from, norm(drawnSun)) < Math.cos(rad(6))) {
        drawnSun = from; drawnAt = now;
        try { const next = bake({ ...frame, sun: from }); put(shown); shown = next; d.local.add(shown); } catch (e) { console.warn('the ground could not be drawn again', e); }
      }
      for (const g of [shown, plain]) g?.quaternion.copy(turned);
      plain?.quaternion.multiply(step.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...frame.up)));
      if (sun) {
        const D = 2e9, half = (GLARE * Math.tan(rad(d.camera.fov) / 2)) / (Math.max(1, d.canvas.clientHeight) / 2);
        sun.position.set(s[0] * D, s[1] * D, s[2] * D); sun.scale.setScalar(2 * D * half); sun.visible = high > -0.004;
      }
      const look = norm(add(scale(flat, Math.cos(up1)), scale(up, Math.sin(up1))));
      if (shown) name(up, eye, look);
      return { eye, look, up };
    },
    leave() {
      if (!frame) return;
      const { id } = frame.site;
      put(shown);
      if (ring) { d.local.remove(ring); ring.geometry.dispose(); (ring.material as THREE.Material).dispose(); ring = null; }
      if (plain) { d.local.remove(plain); plain.geometry.dispose(); (plain.material as THREE.Material).dispose(); }
      if (sun) { d.local.remove(sun); sun.material.dispose(); sun = null; }
      shown = plain = null; frame = null; keys.clear(); spin = homing = false;
      labels?.remove(); labels = null;
      d.local.traverse((o) => { if (o.name === id) o.traverse((m) => m.layers.set(0)); });
      if (gains) { d.stars.starGain.value = gains[0]; d.stars.glowGain.value = gains[1]; gains = null; }
      removeEventListener('keydown', onKey); removeEventListener('keyup', onKeyUp); removeEventListener('blur', letGo);
    },
  };
}
