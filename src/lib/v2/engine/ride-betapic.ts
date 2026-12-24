// Beta Pictoris: in from far outside its disc of dust, over the ring, down into the belt and on to planet b. Its own small
// scene, drawn in place of the map while it runs. The disc's tilt, width and thickness and the planet's orbit and size
// follow measurements (Matra et al. 2019, arXiv 1902.04081; Golimowski et al. 2006, arXiv astro-ph/0602292; Lacour et al.
// 2021); the disc is drawn far brighter than it is, the clumps and streaks are ours, and the planet's look is imagined.
import * as THREE from 'three/webgpu';
import { Fn, Loop, float, vec2, vec3, vec4, uniform, uv, texture, exp, pow, log, sqrt, max, min, clamp, smoothstep, length, dot, fract, sin, normalize, attribute, mix, screenCoordinate, normalView, positionViewDirection, positionLocal, normalWorld, mx_fractal_noise_float } from 'three/tsl';
import type { Ride, RideState } from './ride-80606';

const D2R = Math.PI / 180, LENGTH = 30, ARRIVE = 26.5, END = 0.0036;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const ease = (x: number) => { x = Math.max(0, Math.min(1, x)); return x * x * x * (x * (x * 6 - 15) + 10); };

export function createDisc(o: { sharp: boolean; still: boolean }): Ride {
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
      // the belt (measured), a fainter inner part, and fine dust blown far outwards
      // seen from above, the inner side of the belt is drawn a little sharper and the tilted disc fainter, so the ring reads
      const inner = exp(R.sub(106).div(float(37).sub(ringed.mul(15))).pow(2).mul(-0.5)), outer = bell(106, 37);
      const belt = mix(inner, outer, smoothstep(100, 112, R)).add(bell(40, 30).mul(mix(float(0.42), float(0.03), ringed))).add(pow(max(R, 130).div(130), float(-3)).mul(smoothstep(105, 175, R)).mul(0.14)).mul(float(1).sub(smoothstep(600, 880, R))).mul(smoothstep(3, 14, R));
      // a thin flat part and a puffed part
      const thin = belt.mul(layer(p.y, R.mul(0.028).add(0.5)).mul(0.6)), flat = belt.mul(layer(p.y, R.mul(0.13).add(0.8)).mul(0.4));
      // the inner disc, tilted: south-west end up
      const tipped = bell(66, 22).mul(float(0.36).sub(ringed.mul(0.23))).mul(layer(p.y.sub(p.x.mul(TILT)), R.mul(0.03).add(0.5)));
      const d = max(length(p), 16), cos = dot(p, rd).div(max(length(p), 0.001)).negate();
      // dust scatters light mostly onwards, so it is brighter between you and the star
      const phase = float(0.5).div(pow(float(1.2).sub(cos.mul(0.9)), float(1.4))).add(0.35);
      // faint clumps and lanes, ours, so that there is something to move past
      const m = sin(p.x.mul(0.19).add(sin(p.z.mul(0.11)).mul(2.1))).mul(sin(p.z.mul(0.16).add(sin(p.x.mul(0.13)).mul(1.7))));
      const nearby = smoothstep(95, 30, t);
      sum.addAssign(flat.add(tipped).add(thin.mul(m.mul(lumps).mul(nearby).add(1))).mul(pow(d.div(60), float(-0.35).mul(float(1).sub(ringed)))).mul(phase).mul(dt));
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
    paint.colorNode = vec3(1.0, 0.82, 0.66).mul(v).add(vec3(0.12, 0.14, 0.18).mul(v.mul(v))).add(grain.mul(smoothstep(0, 0.05, v))).max(0);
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
    const here = exp(up.mul(up).mul(-0.5)).mul(smoothstep(210, 130, R)).mul(smoothstep(4, 20, R));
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
  const core = halo([0.93, 0.95, 1], 2.6, 6), wide = halo([0.75, 0.83, 1], 0.5, 4.5);
  const RP = 1.5 * 71492 / 1.496e8, P = new THREE.Vector3(7, 7 * TILT, 7);
  const lamp = uniform(P.clone().negate().normalize());
  const body = new THREE.MeshBasicNodeMaterial();
  {
    const p = (positionLocal as any).normalize();
    const swirl = mx_fractal_noise_float(p.mul(3), 4);
    const band = mx_fractal_noise_float(vec3(p.x.mul(0.8), p.y.mul(7).add(swirl.mul(0.9)), p.z.mul(0.8)), 4).add(mx_fractal_noise_float(p.mul(vec3(9, 22, 9)).add(swirl), 3).mul(0.35));
    const mu = (normalView as any).dot(positionViewDirection).max(0);
    // its own heat, a dull orange red through the clouds, and the star on one side
    const own = mix3(vec3(0.09, 0.018, 0.014), vec3(0.4, 0.12, 0.05), smoothstep(-0.45, 0.55, band)).mul(pow(mu, float(1.1)).mul(0.85).add(0.15));
    const day = smoothstep(-0.16, 0.35, dot(normalWorld, lamp as any));
    body.colorNode = own.add(vec3(0.9, 0.93, 1).mul(day).mul(band.mul(0.3).add(0.6)));
  }
  function mix3(a: any, b: any, t: any) { return a.add(b.sub(a).mul(t)); }
  const planet = new THREE.Mesh(new THREE.SphereGeometry(RP, 128, 96), body); planet.position.copy(P); scene.add(planet);

  const spot = halo([1, 0.55, 0.35], 2.4, 5);

  // the flight is framed for the shape of the screen: worked out again only when that changes
  const framing = (narrow: boolean) => {
    const toStar = P.clone().negate().normalize();
    const sight = toStar.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), (narrow ? 17 : 27) * D2R);
    const nearPlanet = P.clone().addScaledVector(sight, -END);
    const KEYS = [
      { s: 0, at: V(-20, 14, narrow ? 760 : 560), look: V(0, 0, 0) },
      { s: 4.5, at: V(20, 14, narrow ? 730 : 540), look: V(0, 0, 0) },
      { s: 11, at: V(60, narrow ? 330 : 210, narrow ? 420 : 300), look: V(0, -10, 0) },
      { s: 16, at: V(128, 9, 70), look: V(-10, 0, -25) },
      { s: 20.5, at: V(34, 2.6, 34), look: P },
    ];
    return { keys: KEYS, toStar, nearPlanet };
  };
  let framed = framing(false), tall = false;
  const at = new THREE.Vector3(), look = new THREE.Vector3();
  const place = (s: number) => {
    const { keys, toStar, nearPlanet } = framed, last = keys[keys.length - 1];
    if (s < last.s) {
      let i = 0;
      while (s >= keys[i + 1].s) i++;
      const a = keys[i], c = keys[i + 1], w = ease((s - a.s) / (c.s - a.s));
      at.copy(a.at).lerp(c.at, w);
      look.copy(a.look).lerp(c.look, w);
    } else {
      // the last run, slowing evenly as planet b grows
      const w = ease((s - last.s) / (ARRIVE - last.s)), d0 = last.at.distanceTo(P), d = Math.exp(Math.log(d0) + (Math.log(END) - Math.log(d0)) * w);
      const from = last.at.clone().sub(P).normalize(), to = nearPlanet.clone().sub(P).normalize();
      from.lerp(to, ease(w * 1.3)).normalize();
      at.copy(P).addScaledVector(from, d);
      const aim = P.clone().sub(at).normalize().lerp(toStar, 0.42 * ease((w - 0.55) / 0.45)).normalize();
      look.copy(at).add(aim);
    }
  };

  let time = o.still ? 11 : 0, paused = o.still, width = 1, height = 1;
  const stage = () => (time < 7.5 ? (tall ? 'Edge on. The inner disc is tilted' : 'Edge on, as Hubble sees it. The inner disc is tilted') : time < 14 ? 'From above, a wide belt' : time < 20.5 ? 'Inside the belt' : 'Planet b, a young giant');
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
    const inside = 1 - ease((far - 150) / 200);
    // seen from above the line of sight crosses far less dust, so it is turned up to show the ring
    const above = ease((Math.abs(at.y) / far - 0.22) / 0.3) * (1 - inside);
    gain.value = 0.019 - 0.006 * inside + 0.1 * above;
    lumps.value = 0.08 + 0.3 * inside;
    contrast.value = 1.25 + 0.25 * inside + 1.0 * above;
    ringed.value = above;
    // dust streaming past: the distance covered in the last moment
    {
      const now = at.clone(), aim = look.clone();
      place(Math.max(0, s - 0.06));
      streak.value.copy(now).sub(at).clampLength(0, 2.2);
      at.copy(now);
      look.copy(aim);
    }
    if (streak.value.length() < 0.08) streak.value.set(0.08, 0, 0);
    motesOn.value = Math.max(0, Math.min(1, at.distanceTo(P) / 3));
    const px = (2 * t) / height;
    const close = ease(Math.log(200 / Math.max(far, 9.9)) / Math.log(200 / 9.9));
    core.scale.setScalar(far * px * (narrow ? 50 : 64) * (1 + 1.1 * close));
    wide.scale.setScalar(far * px * (narrow ? 170 : 260) * (1 + 0.6 * close));
    const dp = at.distanceTo(P), ap = Math.asin(Math.min(0.9, RP / dp)) / px;
    tag(0, 'the star', s > 1 && s < 20 ? V(0, 0, 0) : null, 18);
    tag(1, 'planet b', s >= 21.5 ? P : null, ap + 10);
    // planet b as a point of light while too small to see
    spot.visible = ap < 2.2 && s > 13;
    spot.position.copy(P);
    spot.scale.setScalar(dp * px * 9);
  };

  return {
    title: 'Beta Pictoris b',
    about: 'A young star 63 light years away, inside a wide disc of dust with giant planets. The disc is brightened so you can see it. Its tilt, size and thickness follow measurements by the ALMA and Hubble telescopes. Starlight fades with distance; we have evened that out so the ring shows. The faint clumps and the streaks passing you are ours, to show movement. From above, the inner edge of the belt is drawn a little sharper. The look of planet b is imagined.',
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
    restart() { time = o.still ? 11 : 0; paused = o.still; },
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
