// PDS 70: from the view we have from Earth, down into the gap where two planets are still forming, past c and its small
// disc and on to b. Its own small scene, drawn in place of the map while it runs. The disc's tilt and rings, the gap and
// the planets' places in it follow pictures (Keppler et al. 2019, arXiv 1902.07639; Benisty et al. 2021, arXiv
// 2108.07123); the discs are drawn far brighter than they are, and the planets' clouds, the gas falling on to b and the
// lanes round c are imagined.
import * as THREE from 'three/webgpu';
import { Fn, Loop, float, vec2, vec3, vec4, uniform, uv, atan, texture, exp, pow, log, sqrt, max, min, clamp, smoothstep, length, dot, fract, sin, normalize, attribute, mix, screenCoordinate, normalView, positionView, positionViewDirection, positionLocal, normalWorld, mx_fractal_noise_float } from 'three/tsl';
import type { Ride, RideState } from './ride-80606';

const D2R = Math.PI / 180, LENGTH = 31, ARRIVE = 27.5;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const ease = (x: number) => { x = Math.max(0, Math.min(1, x)); return x * x * x * (x * (x * 6 - 15) + 10); };

export function createGap(o: { sharp: boolean; still: boolean }): Ride {
  // with no graphics card: fewer pixels, fewer steps through the dust
  const soft = (() => { const gl = document.createElement('canvas').getContext('webgl'); return /swiftshader|llvmpipe|software/i.test(String(gl?.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER) ?? '')); })();
  const sky = new THREE.Scene();
  sky.background = new THREE.Color(0x03040a);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(58, 1, 0.0002, 1e5), skyCam = new THREE.PerspectiveCamera(58, 1, 1, 1e5);
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  for (const [n, size, colour] of [[3200, 1.2, 0x5f6573], [500, 1.8, 0xa9afbc], [60, 2.6, 0xd8d4ca]]) {
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const y = rnd() * 2 - 1, a = rnd() * 6.283, c = Math.sqrt(1 - y * y); pos.set([c * Math.cos(a) * 3e4, y * 3e4, c * Math.sin(a) * 3e4], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    sky.add(new THREE.Points(g, new THREE.PointsMaterial({ color: colour, size, sizeAttenuation: false })));
  }

  // ---- the dust. Distances in au; y is up, the belt lies flat, south-west to the right ----
  const TILT = Math.tan(4.5 * D2R);
  const eye = uniform(new THREE.Vector3()), ax = uniform(new THREE.Vector3()), ay = uniform(new THREE.Vector3()), az = uniform(new THREE.Vector3()), gain = uniform(1), lumps = uniform(0), contrast = uniform(1), ringed = uniform(0);
  const STEPS = soft ? 22 : o.sharp ? 140 : 64;
  const dust = Fn(() => {
    const u = uv().mul(2).sub(1);
    const rd = normalize(az.add(ax.mul(u.x)).add(ay.mul(u.y))) as any;
    const b = dot(eye, rd).negate(), disc = max(b.mul(b).sub(dot(eye, eye).sub(900 * 900)), 0), root = sqrt(disc);
    const t0 = max(b.sub(root), 0), t1 = max(b.add(root), 0);
    // most steps close to where the ray passes nearest the star
    // looking down through the disc, they gather where the ray crosses it instead
    const steep = smoothstep(0.08, 0.3, rd.y.abs());
    const cross = eye.y.negate().div(rd.y.abs().max(0.02).mul(rd.y.sign()));
    const tc = clamp(mix(b, cross, steep), t0, t1), K = mix(float(28), float(11), steep);
    const asinh = (x: any) => log(x.add(sqrt(x.mul(x).add(1))));
    const x0 = asinh(t0.sub(tc).div(K)), x1 = asinh(t1.sub(tc).div(K)), dx = x1.sub(x0).div(STEPS);
    const jitter = fract(fract(dot(screenCoordinate.xy, vec2(0.06711056, 0.00583715))).mul(52.9829189));
    const sum = float(0).toVar();
    Loop(STEPS, ({ i }: any) => {
      const x = x0.add(dx.mul(float(i).add(jitter))), ex = exp(x), inv = float(1).div(ex);
      const t = tc.add(K.mul(ex.sub(inv).mul(0.5))), dt = K.mul(ex.add(inv).mul(0.5)).mul(dx);
      const p = eye.add(rd.mul(t)) as any, R = length(vec2(p.x, p.z));
      const bell = (at: number, wide: number) => { const d = R.sub(at).div(wide); return exp(d.mul(d).mul(-0.5)); };
      const step = dt.mul(rd.y).mul(0.7), coarse = step.mul(step);
      const layer = (y: any, h: any) => { const s2 = h.mul(h).add(coarse); return exp(y.mul(y).div(s2).mul(-0.5)).div(sqrt(s2)); };
      // ring at 74 au with a shoulder at 60, inner disc within 18 au, a little dust left in the gap
      const skirt = pow(max(R, 82).div(82), float(-4)).mul(smoothstep(74, 92, R)).mul(float(1).sub(smoothstep(120, 150, R))).mul(0.3);
      const belt = bell(74, 6.5).add(bell(60, 5).mul(0.3)).add(skirt).add(float(1).sub(smoothstep(13, 20, R)).mul(smoothstep(0.6, 3, R)).mul(0.3)).add(float(0.006).mul(float(1).sub(smoothstep(60, 80, R))));
      // gas-rich discs are puffed up, and flare outwards
      const thin = belt.mul(layer(p.y, R.mul(0.035).add(0.12)).mul(0.6)), flat = belt.mul(layer(p.y, R.mul(0.09).add(0.25)).mul(0.4));
      // faint clumps and lanes, ours, so that there is something to move past
      const m = sin(p.x.mul(0.31).add(sin(p.z.mul(0.17)).mul(2.1))).mul(sin(p.z.mul(0.26).add(sin(p.x.mul(0.21)).mul(1.7))));
      const nearby = smoothstep(95, 30, t);
      const d = max(length(p), 12), cos = dot(p, rd).div(max(length(p), 0.001)).negate();
      // dust scatters light mostly onwards, so it is brighter between you and the star
      const phase = float(0.5).div(pow(float(1.2).sub(cos.mul(0.9)), float(1.4))).add(0.35);
      sum.addAssign(flat.add(thin.mul(m.mul(lumps).mul(nearby).add(1))).mul(pow(d.div(60), float(-0.45))).mul(phase).mul(dt));
    });
    const v = pow(float(1).sub(exp(sum.mul(gain).negate())), contrast);
    return vec4(v, 0, 0, 1);
  });
  // the dust is marched into a smaller picture, then smoothed up to the screen
  const scale = soft ? 0.22 : o.sharp ? 0.5 : 0.4;
  const rt = new THREE.RenderTarget(16, 16, { depthBuffer: false, type: THREE.HalfFloatType });
  const march = new THREE.MeshBasicNodeMaterial(); march.colorNode = dust() as any;
  const marchScene = new THREE.Scene(); marchScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), march));
  const flatCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const paint = new THREE.MeshBasicNodeMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending });
  const texel = uniform(new THREE.Vector2(0.01, 0.01));
  {
    // four reads a little apart smooth the speckle of the steps away
    const read = (x: number, y: number) => (texture(rt.texture, vec2((uv() as any).x, float(1).sub((uv() as any).y)).add(texel.mul(vec2(x, y)))) as any).r;
    const v = read(1, 0.4).add(read(-0.4, 1)).add(read(-1, -0.4)).add(read(0.4, -1)).mul(0.25);
    const grain = fract(sin(dot(screenCoordinate.xy, vec2(39.34, 11.13))).mul(24634.63)).sub(0.5).mul(0.004);
    paint.colorNode = vec3(1.0, 0.72, 0.5).mul(v).add(vec3(0.08, 0.1, 0.12).mul(v.mul(v))).add(grain.mul(smoothstep(0, 0.05, v))).max(0);
  }
  const over = new THREE.Scene(); over.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), paint));

  // ---- dust passing the camera, drawn out along its motion to show speed ----
  const streak = uniform(new THREE.Vector3()), motesOn = uniform(1);
  {
    const n = soft ? 600 : 2600, pos = new Float32Array(n * 6), tail = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { const p = [rnd(), rnd(), rnd()]; pos.set([...p, ...p], i * 6); tail[i * 2 + 1] = 1; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('tail', new THREE.BufferAttribute(tail, 1));
    const m = new THREE.LineBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    // a box of motes repeating round the camera; each stays put as the camera passes it
    const BOX = float(30);
    const rel = fract((positionLocal as any).sub((eye as any).div(BOX))).sub(0.5).mul(BOX), at = (eye as any).add(rel);
    const R = length(vec2(at.x, at.z)), up = at.y.div(R.mul(0.07).add(1.5));
    const here = exp(up.mul(up).mul(-0.5)).mul(smoothstep(100, 80, R).mul(smoothstep(48, 62, R)).add(float(1).sub(smoothstep(12, 22, R))).add(0.12));
    m.positionNode = at.sub((streak as any).mul(attribute('tail', 'float')));
    m.colorNode = vec3(1.0, 0.88, 0.72);
    m.opacityNode = here.mul(smoothstep(15, 4, length(rel))).mul(smoothstep(0.6, 3, length(rel))).mul(float(1).sub(attribute('tail', 'float') as any).mul(0.8).add(0.2)).mul(motesOn).mul(0.55);
    const motes = new THREE.LineSegments(g, m); motes.frustumCulled = false; scene.add(motes);
  }

  // ---- the star and planet b ----
  const halo = (colour: number[], strength: number, fall: number) => {
    const m = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const d = length((uv() as any).sub(0.5)).mul(2), grain = fract(sin(dot(screenCoordinate.xy, vec2(12.9898, 78.233))).mul(43758.5453)).sub(0.5);
    m.colorNode = vec3(colour[0], colour[1], colour[2]);
    m.opacityNode = exp(d.mul(-fall)).mul(float(1).sub(d).max(0).pow(2)).mul(strength).add(grain.mul(0.004).mul(smoothstep(1, 0.8, d))).max(0);
    const s = new THREE.Sprite(m); scene.add(s); return s;
  };
  const lit = halo([1, 0.74, 0.54], 2.2, 7), core = halo([1, 0.86, 0.66], 2.6, 6), wide = halo([1, 0.66, 0.4], 0.45, 4.5);
  const RP = 2 * 71492 / 1.496e8, onOrbit = (R: number, deg: number) => new THREE.Vector3(R * Math.sin(deg * D2R), 0, R * Math.cos(deg * D2R));
  const P = onOrbit(22, -28), PC = onOrbit(34, 82);
  const lamp = uniform(P.clone().negate().normalize());
  const body = new THREE.MeshBasicNodeMaterial();
  {
    // cooler than Beta Pictoris b and perhaps wrapped in dust: dim, deep red, hazed over, with only soft bands
    const p = (positionLocal as any).normalize();
    const swirl = mx_fractal_noise_float(p.mul(1.8), soft ? 1 : 3);
    const band = mx_fractal_noise_float(vec3(p.x.mul(0.7), p.y.mul(3.2).add(swirl.mul(0.5)), p.z.mul(0.7)), soft ? 2 : 3);
    const clot = mx_fractal_noise_float(p.mul(2.4).add(swirl), soft ? 2 : 4);
    const mu = (normalView as any).dot(positionViewDirection).max(0);
    const own = mix3(vec3(0.07, 0.008, 0.018), vec3(0.23, 0.045, 0.05), smoothstep(-0.45, 0.5, band.add(clot.mul(0.5))));
    const veiled = mix3(own, vec3(0.16, 0.052, 0.07), pow(float(1).sub(mu), float(1.4))).mul(pow(mu, float(0.5)).mul(0.7).add(0.3));
    const day = smoothstep(-0.3, 0.6, dot(normalWorld, lamp as any));
    // it darkens towards the edge and on the side away from the star, and the edge itself thins into the haze
    const limb = smoothstep(0, 0.7, mu).mul(0.4).add(0.6), side = day.mul(0.35).add(0.65);
    body.colorNode = veiled.add(vec3(0.5, 0.24, 0.2).mul(day).mul(band.mul(0.12).add(0.62))).mul(limb).mul(side);
    body.transparent = true;
    body.opacityNode = smoothstep(0, 0.62, mu);
  }
  function mix3(a: any, b: any, t: any) { return a.add(b.sub(a).mul(t)); }
  lit.position.copy(PC);
  const planet = new THREE.Mesh(new THREE.SphereGeometry(RP, 128, 96), body); planet.position.copy(P); scene.add(planet);
  {
    const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide });
    const mu = (normalView as any).dot(positionViewDirection).abs();
    m.colorNode = vec3(0.55, 0.17, 0.2);
    m.opacityNode = smoothstep(0, 0.85, mu).pow(3).mul(smoothstep(-0.6, 0.7, dot(normalWorld, lamp as any)).mul(0.5).add(0.5)).mul(0.3);
    const veil = new THREE.Mesh(new THREE.SphereGeometry(RP * 1.32, 96, 64), m); veil.position.copy(P); scene.add(veil);
  }
  const twin = new THREE.Mesh(new THREE.SphereGeometry(RP, 64, 48), body); twin.position.copy(PC); scene.add(twin);
  // c's small disc: under 1.2 au in radius (measured); its lanes are ours
  {
    const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
    const q = (uv() as any).sub(0.5).mul(2), d = length(q);
    const arms = sin(atan(q.y, q.x).mul(2).add(log(d.add(0.05)).mul(9))).mul(0.26).mul(smoothstep(0.1, 0.3, d)).add(1);
    const rim = exp(d.sub(0.17).div(0.06).pow(2).negate()).mul(0.45);
    m.colorNode = mix(vec3(1, 0.8, 0.6), vec3(0.9, 0.48, 0.3), d);
    m.opacityNode = smoothstep(1, 0.5, d).mul(smoothstep(0.05, 0.15, d)).mul(exp(d.mul(-2.3)).mul(arms).mul(sin(d.mul(23)).mul(0.07).add(1)).add(rim)).mul(0.9);
    const disc = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); disc.rotation.x = -Math.PI / 2; disc.position.copy(PC); scene.add(disc);
  }
  // gas falling on to b. The fall is measured; its shape is ours
  const flow = uniform(0), gasOn = uniform(0), stream = new THREE.Group();
  {
    stream.position.copy(P); stream.rotation.set(0.12, 0, 0.3); scene.add(stream);
    // two soft streams that wind in: a tube each, densest along its middle
    const along = soft ? 80 : 160, round = soft ? 16 : 24;
    for (const arm of [0, Math.PI]) {
      const pos = new Float32Array((along + 1) * (round + 1) * 3), nor = new Float32Array(pos.length), ws = new Float32Array((along + 1) * (round + 1)), idx: number[] = [];
      const mid = (w: number) => { const R = w * w * 3.8 + 1.02, a = arm + Math.log(R) * 2.6; return new THREE.Vector3(Math.cos(a) * R, 0, Math.sin(a) * R); };
      for (let i = 0; i <= along; i++) {
        const w = i / along, c = mid(w), fwd = mid(Math.min(1, w + 0.004)).sub(mid(Math.max(0, w - 0.004))).normalize();
        const side = new THREE.Vector3(-fwd.z, 0, fwd.x), thick = 0.16 + (w * w * 3.8) * 0.2;
        for (let j = 0; j <= round; j++) {
          const q = j / round * Math.PI * 2, n = side.clone().multiplyScalar(Math.cos(q)).add(new THREE.Vector3(0, Math.sin(q) * 0.55, 0));
          const k = i * (round + 1) + j, v = c.clone().addScaledVector(n, thick);
          pos.set([v.x * RP, v.y * RP, v.z * RP], k * 3); n.normalize(); nor.set([n.x, n.y, n.z], k * 3); ws[k] = w;
          if (i < along && j < round) idx.push(k, k + round + 1, k + 1, k + 1, k + round + 1, k + round + 2);
        }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('wa', new THREE.BufferAttribute(ws, 1)); g.setIndex(idx);
      const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: soft ? THREE.FrontSide : THREE.DoubleSide });
      const w = attribute('wa', 'float') as any, mu = (normalView as any).dot(positionViewDirection).abs(), p = (positionLocal as any).div(RP);
      // the moving grain inside it, drawn out along the fall
      const grain = mx_fractal_noise_float(vec3(w.mul(17).add(flow.mul(1.6)), p.y.mul(3.5), length(p).mul(1.3)), soft ? 1 : 3);
      // fine threads, long along the fall and close together across it
      const threads = soft ? float(0) : mx_fractal_noise_float(vec3(w.mul(9).add(flow.mul(0.9)), p.y.mul(11), length(p).mul(7)), 2);
      m.colorNode = mix(vec3(1, 0.7, 0.55), vec3(0.85, 0.3, 0.24), w);
      m.opacityNode = pow(mu, float(2.6)).mul(float(1).sub(smoothstep(0.25, 0.92, w))).mul(smoothstep(0, 0.04, w)).mul(grain.mul(0.45).add(threads.mul(0.6)).add(0.8).max(0)).mul(gasOn).mul(smoothstep(float(1.6 * RP), float(3.6 * RP), length(positionView))).mul(0.34);
      const tube = new THREE.Mesh(g, m); tube.frustumCulled = false; stream.add(tube);
    }
  }

  const spot = halo([1, 0.5, 0.32], 2.4, 5), spotC = halo([1, 0.5, 0.32], 2.0, 5);

  // the flight is framed for the shape of the screen: worked out again only when that changes
  const framing = (narrow: boolean) => {
    const toStar = P.clone().negate().normalize();
    const sight = toStar.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), (narrow ? 17 : 27) * D2R).add(new THREE.Vector3(0, -0.16, 0)).normalize();
    const END = narrow ? 0.008 : 0.0058;
    const nearPlanet = P.clone().addScaledVector(sight, -END);
    // from Earth the disc is seen tilted 51.7 degrees from face on
    const from = (D: number) => V(0, D * Math.cos(51.7 * D2R), D * Math.sin(51.7 * D2R));
    const byC = PC.clone().add(V(1.1, 1.05, 2.5));
    const KEYS = [
      { s: 0, at: from(narrow ? 620 : 300), look: V(0, 0, 0) },
      { s: 5, at: from(narrow ? 600 : 285), look: V(0, 0, 0) },
      { s: 11, at: V(0, narrow ? 260 : 130, narrow ? 90 : 60), look: V(0, 0, 4) },
      { s: 16, at: byC, look: PC },
      { s: 18.5, at: byC.clone().add(V(-0.5, -0.2, -0.3)), look: PC },
      { s: 22, at: P.clone().add(V(0.55, 0.17, 0.62)), look: P },
    ];
    return { keys: KEYS, toStar, nearPlanet, END };
  };
  let framed = framing(false), tall = false;

  const at = new THREE.Vector3(), look = new THREE.Vector3();
  const place = (s: number) => {
    const { keys, toStar, nearPlanet, END } = framed, last = keys[keys.length - 1];
    if (s < last.s) {
      let i = 0;
      while (s >= keys[i + 1].s) i++;
      const a = keys[i], c = keys[i + 1], w = ease((s - a.s) / (c.s - a.s));
      at.copy(a.at).lerp(c.at, w);
      look.copy(a.look).lerp(c.look, w);
    } else {
      // the last run, slowing evenly as planet b grows
      const w = 1 - Math.pow(1 - ease((s - last.s) / (ARRIVE - last.s)), 1.9), d0 = last.at.distanceTo(P), d = Math.exp(Math.log(d0) + (Math.log(END) - Math.log(d0)) * w);
      const from = last.at.clone().sub(P).normalize(), to = nearPlanet.clone().sub(P).normalize();
      from.lerp(to, ease(w * 1.3)).normalize();
      at.copy(P).addScaledVector(from, d);
      const aim = P.clone().sub(at).normalize().lerp(toStar, 0.42 * ease((w - 0.55) / 0.45)).normalize();
      look.copy(at).add(aim);
    }
  };

  let time = o.still ? 9 : 0, paused = o.still, width = 1, height = 1;
  const stage = () => (time < 6 ? 'As we see it from Earth' : time < 12.5 ? 'Two young planets in the gap' : time < 20 ? (tall ? 'Planet c and its own small disc' : 'Planet c, with a small disc of its own') : 'Planet b, still gathering gas');
  const tags: { text: string; x: number; y: number; opacity: number }[] = [];
  const tag = (i: number, text: string, where: THREE.Vector3 | null, dy: number) => {
    const s = where?.clone().project(cam);
    tags[i] = !s || s.z > 1 ? { text, x: 0, y: 0, opacity: 0 } : { text, x: (s.x + 1) / 2, y: (1 - s.y) / 2 + dy / height, opacity: 1 };
  };

  /** the camera and everything that depends on where it is, for one moment of the flight */
  const set = () => {
    const narrow = width < 600 && height > width;
    if (narrow !== tall) { tall = narrow; framed = framing(narrow); }
    cam.fov = skyCam.fov = narrow ? 78 : 58;
    cam.aspect = skyCam.aspect = width / height;
    cam.updateProjectionMatrix();
    skyCam.updateProjectionMatrix();
    const s = time;
    place(s);
    cam.position.copy(at);
    cam.lookAt(look);
    cam.updateMatrixWorld();
    skyCam.quaternion.copy(cam.quaternion);
    const t = Math.tan((cam.fov * D2R) / 2), m = cam.matrixWorld.elements;
    eye.value.copy(at);
    ax.value.set(m[0], m[1], m[2]).multiplyScalar(t * cam.aspect);
    ay.value.set(m[4], m[5], m[6]).multiplyScalar(t);
    az.value.set(-m[8], -m[9], -m[10]);
    const far = at.length();
    // the eye adjusts: less of the glow when the dust is all around
    const inside = 1 - ease((far - 80) / 120);
    // seen from above the line of sight crosses far less dust, so it is turned up to show the ring
    const above = ease((Math.abs(at.y) / far - 0.22) / 0.3);
    gain.value = 0.03 + 0.03 * above;
    lumps.value = 0.08 + 0.3 * inside;
    contrast.value = 1.2 + 0.4 * above;
    // dust streaming past: the distance covered in the last moment
    {
      const now = at.clone(), aim = look.clone();
      place(Math.max(0, s - 0.06));
      streak.value.copy(now).sub(at).clampLength(0, 2.2);
      at.copy(now);
      look.copy(aim);
    }
    if (streak.value.length() < 0.08) streak.value.set(0.08, 0, 0);
    motesOn.value = Math.max(0, Math.min(1, Math.min(at.distanceTo(P), at.distanceTo(PC)) / 3));
    flow.value = s;
    gasOn.value = Math.max(0, Math.min(1, (0.2 - at.distanceTo(P)) / 0.18));
    stream.visible = gasOn.value > 0;
    const px = (2 * t) / height;
    const close = ease(Math.log(120 / Math.max(far, 22)) / Math.log(120 / 22));
    core.scale.setScalar(far * px * (narrow ? 50 : 64) * (1 + 1.1 * close));
    wide.scale.setScalar(far * px * (narrow ? 170 : 260) * (1 + 0.6 * close));
    const dp = at.distanceTo(P), ap = Math.asin(Math.min(0.9, RP / dp)) / px;
    const dc = at.distanceTo(PC), ac = Math.asin(Math.min(0.9, RP / dc)) / px;
    lit.scale.setScalar(dc * px * 30);
    tag(0, 'the star', s < 20 && !(narrow && s > 6) ? V(0, 0, 0) : null, 18);
    tag(1, 'planet b', (s > 6 && s < 16) || s >= 20 ? P : null, ap + 10);
    tag(2, 'planet c', s > 6 && s < 20 ? PC : null, ac + 10);
    // each planet as a point of light while too small to see
    spot.visible = ap < 2.2;
    spot.position.copy(P);
    spot.scale.setScalar(dp * px * 9);
    spotC.visible = ac < 2.2;
    spotC.position.copy(PC);
    spotC.scale.setScalar(dc * px * 9);
  };

  return {
    title: 'PDS 70',
    about: 'A star only a few million years old, with two planets growing in a gap in its disc of gas and dust. The discs are brightened so you can see them. The ring, the gap, the inner disc and both planets follow pictures from the ALMA radio telescope and the Very Large Telescope. Planet b is 1.8 to 3.6 Jupiters across (studies disagree, and some of that may be dust round it). The shape of the gas falling on to it, the lanes in the small disc of planet c and the look of the clouds are imagined. The faint clumps and passing streaks are ours, to show movement.',
    mapLabel: '',
    state(small: boolean): RideState {
      const far = at.length();
      return {
        when: stage(),
        rows: small ? [['', ''], ['', ''], ['', '']] : [['From the star', far >= 20 ? `${Math.round(far)} au` : `${far.toFixed(1)} au`], ['', '1 au is the Sun to Earth'], ['', '']],
        slowed: '',
        paused,
        rate: null,
        map: 0,
        tags,
      };
    },
    drawMap() {},
    get time() { return time; },
    set time(t: number) { time = t; },
    get rate() { return 0; },
    set rate(_: number) {},
    get paused() { return paused; },
    set paused(p: boolean) { paused = p; },
    restart() { time = o.still ? 9 : 0; paused = o.still; },
    step(dt: number) { if (!paused) time = (time + dt) % LENGTH; },
    draw(renderer: THREE.WebGPURenderer, w: number, h: number) {
      width = w;
      height = h;
      set();
      const dpr = renderer.getPixelRatio() * scale * (soft ? 0.8 : 1);
      const rw = Math.max(8, Math.round(w * dpr)), rh = Math.max(8, Math.round(h * dpr));
      if (rt.width !== rw || rt.height !== rh) rt.setSize(rw, rh);
      texel.value.set((soft ? 1.7 : 1.2) / rw, (soft ? 1.7 : 1.2) / rh);
      renderer.setRenderTarget(rt);
      renderer.clear();
      renderer.render(marchScene, flatCam);
      renderer.setRenderTarget(null);
      renderer.clear();
      renderer.render(sky, skyCam);
      renderer.render(over, flatCam);
      renderer.clearDepth();
      renderer.render(scene, cam);
    },
  };
}
