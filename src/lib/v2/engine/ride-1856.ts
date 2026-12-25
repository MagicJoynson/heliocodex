// The flight by WD 1856+534 b: beside the planet, round behind it, then watching it cross its star from far off. Its own
// small scene, drawn in place of the map while it runs. Sizes seen are true to scale; the planet's colours and bands are
// an artist's impression. Figures: Limbach et al. 2025 (arXiv 2504.16982) for the widths, warmth and the orbit's width.
import * as THREE from 'three/webgpu';
import { vec3, vec2, uniform, normalView, positionViewDirection, positionWorld, pow, float, uv, length, smoothstep, exp, fract, sin, dot, screenCoordinate } from 'three/tsl';
import { planetSurface } from './planet-surface';
import type { Ride, RideState } from './ride-80606';

const D2R = Math.PI / 180, DAY = 1.407939217;
/** how many planet widths across the star, and how far out the planet goes, in planet radii */
const RATIO = 7.86, FAR = (0.02085 * 149597870.7) / (0.946 * 69911), R = 1 / RATIO;
/** the whole flight, in seconds, and where it rests with motion reduced: the middle of the crossing */
const LENGTH = 22, MIDDLE = 15.5, END = 0.05;

// how much of the star the planet covers when their middles are d star radii apart
const covered = (d: number) => {
  let inside = 0, all = 0;
  for (let i = -60; i <= 60; i++) for (let j = -60; j <= 60; j++) {
    const x = i / 60, y = j / 60;
    if (x * x + y * y > 1) continue;
    all++;
    if (x * x + (y + d) ** 2 < RATIO * RATIO) inside++;
  }
  return inside / all;
};

export function createCrossing(o: { sharp: boolean; still: boolean }): Ride {
  const scene = new THREE.Scene(), sky = new THREE.Scene();
  sky.background = new THREE.Color(0x03040a);
  const cam = new THREE.PerspectiveCamera(42, 1, 0.05, 1e6), skyCam = new THREE.PerspectiveCamera(60, 1, 1, 2e5);
  const starsOf: THREE.PointsMaterial[] = [];
  {
    let s = 7;
    const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    for (const [n, size, colour] of [[5200, 1.2, 0x6f7583], [800, 2, 0xb9bfcc], [90, 3, 0xe8e4da]]) {
      const pos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        const y = rnd() * 2 - 1, a = rnd() * 6.283, c = Math.sqrt(1 - y * y);
        pos.set([c * Math.cos(a) * 6e4, y * 6e4, c * Math.sin(a) * 6e4], i * 3);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const m = new THREE.PointsMaterial({ color: colour, size, sizeAttenuation: false, transparent: true });
      starsOf.push(m);
      sky.add(new THREE.Points(g, m));
    }
  }
  const star = new THREE.Group();
  scene.add(star);
  const face = new THREE.MeshBasicNodeMaterial();
  const mu = (normalView as any).dot(positionViewDirection).max(0);
  face.colorNode = vec3(1, 0.8, 0.64).mul(pow(mu, float(0.5)).mul(0.4).add(0.75));
  const disc = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 64), face);
  disc.matrixAutoUpdate = false;
  disc.frustumCulled = false;
  star.add(disc);
  const halo = (colour: number[], strength: number, fall: number) => {
    const m = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const d = length((uv() as any).sub(0.5)).mul(2), grain = fract(sin(dot(screenCoordinate.xy, vec2(12.9898, 78.233))).mul(43758.5453)).sub(0.5), power = uniform(strength);
    m.colorNode = vec3(colour[0], colour[1], colour[2]);
    m.opacityNode = exp(d.mul(-fall)).mul(float(1).sub(d).max(0).pow(2)).mul(power).mul(1.25).add(grain.mul(0.004).mul(smoothstep(1, 0.8, d))).max(0);
    const s = new THREE.Sprite(m);
    star.add(s);
    return { s, power };
  };
  // a star this small and hot is a hard brilliant point: a tight blazing heart, and light that falls off a long way
  const core = halo([1, 0.84, 0.7], 3, 5), mid = halo([1, 0.78, 0.6], 1, 4.2), far = halo([1, 0.74, 0.55], 0.4, 3.6);

  const look = planetSurface({ radiusKm: 0.946 * 69911, tempK: 186, kind: 'banded-ice', seed: 1, starK: 4920, sharp: o.sharp, name: 'WD 1856+534 b', locked: false, still: true });
  const planet = new THREE.Mesh(new THREE.SphereGeometry(1, 192, 128), look.material);
  // starlight bent and scattered through the top of its air: a thin bright edge near the star
  const rim = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const facing = (normalView as any).dot(positionViewDirection).abs(), crossing = uniform(0);
  rim.colorNode = vec3(0.9, 0.74, 0.6);
  rim.opacityNode = pow(smoothstep(0, 0.2, facing), float(2)).mul(smoothstep(0.34, 0.2, facing)).mul(exp(length((positionWorld as any).xy).mul(-3.3)).mul(2.2).add(0.015)).mul(crossing);
  const edge = new THREE.Mesh(new THREE.SphereGeometry(1.018, 192, 128), rim);
  for (const m of [planet, edge]) {
    m.matrixAutoUpdate = false;
    m.frustumCulled = false;
    scene.add(m);
  }

  // where its path passes the star's middle, so that just over half the star is hidden at the deepest
  let b = RATIO;
  for (let lo = RATIO - 1, hi = RATIO + 1, i = 0; i < 24; i++) { b = (lo + hi) / 2; if (covered(b) > 0.56) lo = b; else hi = b; }
  const SPEED = (2 * Math.PI * (0.02085 * 149597870.7)) / (DAY * 86400) / (0.0121 * 695700); // star radii a second
  const light = (min: number) => 1 - covered(Math.hypot(SPEED * min * 60, b));
  const curve: number[] = [];
  for (let m = -7; m <= 7.001; m += 0.2) curve.push(light(m));

  const way = (az: number, el: number) => new THREE.Vector3(Math.tan(az * D2R), Math.tan(el * D2R), -1).normalize();
  const tan = (deg: number) => Math.tan((deg * D2R) / 2);
  const ease = (x: number) => { x = Math.max(0, Math.min(1, x)); return x * x * x * (x * (x * 6 - 15) + 10); };
  const lerpLog = (a: number, c: number, x: number) => Math.exp(Math.log(a) + (Math.log(c) - Math.log(a)) * x);
  const planetAt = (min: number) => new THREE.Vector3((SPEED * min * 60) / RATIO, -b / RATIO, FAR);

  // the flight is framed for the shape of the screen: worked out again only when that changes
  const framing = (narrow: boolean, aspect: number) => {
    const half = narrow ? 2.92 : 1.495, mid2 = new THREE.Vector3(narrow ? 0 : 0.6, narrow ? -1.34 : -0.56, FAR);
    const fov0 = narrow ? 88 : 60, d0 = narrow ? 5.6 : 6, phase = (narrow ? 124 : 97) * D2R;
    const P0 = planetAt(-7), toStar = P0.clone().negate().normalize();
    const side = new THREE.Vector3(-1, 0.1, 0).addScaledVector(toStar, -new THREE.Vector3(-1, 0.1, 0).dot(toStar)).normalize();
    const C0 = P0.clone().addScaledVector(toStar.clone().multiplyScalar(Math.cos(phase)).addScaledVector(side, Math.sin(phase)), d0);
    const basis = (p: THREE.Vector3, q: THREE.Vector3) => { const y = p.clone().cross(q).normalize(), z = p.clone().cross(y); return new THREE.Matrix4().makeBasis(p, y, z); };
    const pView = way(narrow ? 8 : 37, narrow ? -21 : -10), sView = way(narrow ? -15 : -36, narrow ? 24 : 9);
    const q0 = new THREE.Quaternion().setFromRotationMatrix(basis(P0.clone().sub(C0).normalize(), C0.clone().negate().normalize()).multiply(basis(pView, sView).invert()));
    const ndc0 = new THREE.Vector2(pView.x / -pView.z / (tan(fov0) * aspect), pView.y / -pView.z / tan(fov0));
    return { half, mid2, fov0, d0, P0, q0, ndc0 };
  };
  let narrow = false, aspect = 1, tall_ = 900, at = framing(false, 1.6), time = o.still ? MIDDLE : 0, paused = o.still, ready = false;

  /** a wide view draws a ball away from the middle as an oval: squeeze it by the same amount the other way */
  const round = (mesh: THREE.Mesh, p: THREE.Vector3) => {
    const u = p.clone().applyMatrix4(cam.matrixWorldInverse).normalize(), e = new THREE.Vector3(0, 0, 1).addScaledVector(u, -u.z).normalize(), k = -u.z - 1;
    const S = new THREE.Matrix4().set(1 + k * e.x * e.x, k * e.x * e.y, k * e.x * e.z, 0, k * e.x * e.y, 1 + k * e.y * e.y, k * e.y * e.z, 0, k * e.x * e.z, k * e.y * e.z, 1 + k * e.z * e.z, 0, 0, 0, 0, 1);
    const turn = new THREE.Matrix4().makeRotationFromQuaternion(cam.quaternion);
    mesh.matrix.copy(turn).multiply(S).multiply(turn.clone().invert());
    if (mesh !== disc) mesh.matrix.multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.3, 0, -0.15)));
    mesh.matrix.setPosition(mesh === disc ? new THREE.Vector3() : p);
    mesh.matrixWorldNeedsUpdate = true;
  };
  const stage = () => ({ turn: ease((time - 3.5) / 4.5), u: ease((time - 4.5) / 6), min: -7 + 14 * Math.max(0, Math.min(1, (time - 10.5) / 10)) });
  const tagAt = new THREE.Vector3();

  const place = () => {
    const { turn, u, min } = stage(), { half, mid2, fov0, d0, P0, q0, ndc0 } = at;
    const P = planetAt(min), fov = lerpLog(fov0, END, u);
    cam.fov = fov;
    cam.aspect = aspect;
    cam.updateProjectionMatrix();
    cam.quaternion.copy(q0).slerp(new THREE.Quaternion(), turn);
    // hold the planet's place on the screen while the view swings round it
    const ndc1 = new THREE.Vector2((P0.x - mid2.x) / (half * aspect), (P0.y - mid2.y) / half);
    const n = ndc0.clone().lerp(ndc1, turn), dir = new THREE.Vector3(n.x * tan(fov) * aspect, n.y * tan(fov), -1).normalize().applyQuaternion(cam.quaternion);
    // the planet grows smoothly on the screen while the view narrows from far behind it
    const D = 1 / (lerpLog(1 / (d0 * tan(fov0)), 1 / half, u) * tan(fov));
    if (u < 1) cam.position.copy(P0).addScaledVector(dir, -D);
    else cam.position.set(mid2.x, mid2.y, FAR + half / tan(END));
    cam.updateMatrixWorld();
    cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
    skyCam.quaternion.copy(cam.quaternion);
    for (const m of starsOf) m.opacity = 1 - 0.55 * u;
    round(planet, P);
    round(edge, P);
    round(disc, new THREE.Vector3());
    const to = P.clone().negate().normalize();
    look.towardsStar(to.x, to.y, to.z);
    crossing.value = ease((u - 0.6) / 0.4);
    // the glare is large beside the planet, and close about the star when it is being measured
    const keep = 1 - ease((turn - 0.3) / 0.6), lit = light(min);
    core.s.scale.setScalar(R * (5 + 6 * keep));
    core.power.value = (0.6 + 2.4 * keep) * (0.35 + 0.65 * lit);
    mid.s.scale.setScalar(R * (5 + 55 * keep));
    mid.power.value = 0.9 * keep;
    far.s.scale.setScalar(R * (5 + 250 * keep));
    far.power.value = 0.35 * keep;
    tagAt.set(0, 0, 0).project(cam);
  };

  /** the star's light against time, which is what a telescope actually records */
  const drawMap = (canvas: HTMLCanvasElement) => {
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(2, devicePixelRatio);
    if (!w) return;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    const g = canvas.getContext('2d')!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    const { min } = stage(), X = (m: number) => 46 + ((m + 7) / 14) * (w - 58), Y = (v: number) => 30 + (1 - v) * (h - 58);
    g.font = `13px ${getComputedStyle(canvas).fontFamily}`;
    g.fillStyle = '#b8b2a6';
    g.fillText('Light from the star', 10, 18);
    g.fillText('all', 16, Y(1) + 4);
    g.fillText('half', 10, Y(0.5) + 4);
    g.fillText('7 min before', X(-7), h - 8);
    g.textAlign = 'right';
    g.fillText('7 after', X(7), h - 8);
    g.textAlign = 'left';
    g.strokeStyle = '#2f323c';
    g.lineWidth = 1;
    g.beginPath();
    for (const v of [1, 0.5]) { g.moveTo(46, Y(v)); g.lineTo(w - 12, Y(v)); }
    g.stroke();
    g.strokeStyle = '#ebe6db';
    g.lineWidth = 1.5;
    g.beginPath();
    curve.forEach((v, i) => (i ? g.lineTo(X(-7 + i * 0.2), Y(v)) : g.moveTo(X(-7), Y(v))));
    g.stroke();
    g.strokeStyle = '#ffb347';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(X(min), Y(light(min)), 5, 0, 6.3);
    g.stroke();
  };

  return {
    title: 'WD 1856+534 b',
    about: 'A cold giant about as wide as Jupiter, circling the dead core of a star every 34 hours. That fierce point is the star: the planet is nearly eight times wider. From our direction the crossing takes about 8 minutes and hides just over half the star; here it runs about 80 times faster than life. Sizes seen are true to scale, though no telescope sees it this close. The planet’s colours and bands are an artist’s impression.',
    mapLabel: 'A graph of the star’s light during the crossing: it dips to under half and recovers',
    state(small: boolean): RideState {
      const { turn, u, min } = stage(), lit = Math.round(light(min) * 100);
      return {
        when: u < 0.02 ? 'Beside the planet' : u < 0.98 ? 'Round behind it' : lit >= 100 ? (min < 0 ? 'Before the crossing' : 'After the crossing') : 'Crossing its star',
        rows: turn < 0.25
          ? [['From its star', '3.1 million km'], [small ? 'Planet, from Webb' : 'Planet, measured by Webb', '−87 °C'], [small ? 'Its star' : 'Its star, a white dwarf', '4,650 °C']]
          : [['Light from the star', `${lit}%`], ['', ''], ['', '']],
        slowed: '',
        paused,
        rate: null,
        map: ease((u - 0.85) / 0.15),
        tags: [{ text: 'its star', x: (tagAt.x + 1) / 2, y: (1 - tagAt.y) / 2 + 34 / tall_, opacity: 1 - ease(turn * 6) }],
      };
    },
    drawMap,
    get time() { return time; },
    set time(t: number) { time = t; },
    get rate() { return 0; },
    set rate(_: number) {},
    get paused() { return paused; },
    set paused(p: boolean) { paused = p; },
    restart() { time = o.still ? MIDDLE : 0; paused = o.still; },
    step(dt: number) { if (!paused) time = (time + dt) % LENGTH; },
    draw(renderer: THREE.WebGPURenderer, width: number, height: number, ms: number) {
      look.prime(renderer);
      if (look.draw(renderer, ms) && !ready) { ready = true; look.material.needsUpdate = true; }
      const tall = width < 600 && height > width;
      tall_ = height;
      if (tall !== narrow || width / height !== aspect) {
        narrow = tall;
        aspect = width / height;
        at = framing(narrow, aspect);
        skyCam.fov = narrow ? 88 : 60;
        skyCam.aspect = aspect;
        skyCam.updateProjectionMatrix();
      }
      place();
      renderer.setRenderTarget(null);
      renderer.clear();
      renderer.render(sky, skyCam);
      renderer.clearDepth();
      renderer.render(scene, cam);
    },
  };
}
