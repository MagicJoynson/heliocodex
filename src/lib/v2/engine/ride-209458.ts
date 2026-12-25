// HD 209458 b crossing its star: beside the planet, round to its night side, then far back to watch it cross as we on
// Earth would if we could see so finely. Sizes of planet, star and orbit are true to scale. The planet's colours and
// the glow of its air are an artist's impression. Figures: exoplanet.eu (CC BY 4.0), as in the system's own file.
import * as THREE from 'three/webgpu';
import { vec3, vec2, uniform, normalView, positionLocal, positionViewDirection, pow, float, smoothstep, mx_fractal_noise_float, mix, exp, fract, sin, dot, length, screenUV, screenCoordinate } from 'three/tsl';
import { planetSurface } from './planet-surface';
import system from '../../../data/systems/hd-209458.json';
import type { Ride, RideState } from './ride-80606';

const D2R = Math.PI / 180, AU = 149597870.7;
const b0 = system.planets[0];
const PLANET_KM = b0.radiusEarth * 6371, STAR_KM = system.star.radiusSun * 695700, APART_KM = b0.aAu * AU;
/** in planet radii: the star, the distance between them, and how far below the star's middle the path runs as we see it */
const S = STAR_KM / PLANET_KM, FAR = APART_KM / PLANET_KM, B = FAR * Math.cos(system.incDeg * D2R);
/** planet radii a minute */
const SPEED = (2 * Math.PI * FAR * 60) / (b0.periodDays * 86400);
/** minutes shown either side of the middle of the crossing */
const SPAN = 112;
/** the whole flight in seconds: beside it, round it, back from it, then the crossing */
const LENGTH = 30, ROUND = 3, BACK = 8, CROSS = 14, CROSSED = 28;

/** the star is dimmer at its edge than at its middle; how much of its light the planet takes when their middles are this far apart */
const taken = (d: number) => {
  const bright = (r2: number) => 1 - 0.55 * (1 - Math.sqrt(Math.max(0, 1 - r2)));
  let inside = 0, all = 0;
  for (let i = -90; i <= 90; i++) for (let j = -90; j <= 90; j++) {
    const x = (i / 90) * S, y = (j / 90) * S, r2 = (x * x + y * y) / (S * S);
    if (r2 <= 1) all += bright(r2);
  }
  // the planet covers little of the star, so it is sampled on its own, finely
  const cell = 1 / 30, weight = cell * cell / ((S / 90) * (S / 90));
  for (let i = -30; i <= 30; i++) for (let j = -30; j <= 30; j++) {
    const x = i * cell, y = j * cell, r2 = ((x + d) ** 2 + y * y) / (S * S);
    if (x * x + y * y <= 1 && r2 <= 1) inside += bright(r2) * weight;
  }
  return inside / all;
};

export function createFirstCrossing(o: { sharp: boolean; still: boolean }): Ride {
  const scene = new THREE.Scene(), sky = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(50, 1, 0.1, 1e7), skyCam = new THREE.PerspectiveCamera(60, 1, 1, 2e5);
  const starsOf: THREE.PointsMaterial[] = [];
  {
    let s = 23;
    const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    for (const [n, size, colour] of [[5200, 1.2, 0x6f7583], [800, 2, 0xb9bfcc], [90, 3, 0xe8e4da]]) {
      const pos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        const y = rnd() * 2 - 1, a = rnd() * 6.283, q = Math.sqrt(1 - y * y);
        pos.set([q * Math.cos(a) * 6e4, y * 6e4, q * Math.sin(a) * 6e4], i * 3);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const m = new THREE.PointsMaterial({ color: colour, size, sizeAttenuation: false, transparent: true });
      starsOf.push(m);
      sky.add(new THREE.Points(g, m));
    }
  }
  // the glow round the star, painted on the screen from where the star falls on it and measured in the star's own widths:
  // a sky drawn in three dimensions breaks up when the view is as narrow as it gets here
  const starAt = uniform(new THREE.Vector2(0.5, 0.5)), starSize = uniform(0.1), shape = uniform(1.6);
  const paint = new THREE.MeshBasicNodeMaterial({ depthTest: false, depthWrite: false });
  {
    const off = length((screenUV as any).sub(starAt).mul(vec2(shape, 1))).div(starSize).sub(1).max(0);
    const speck = fract(sin(dot(screenCoordinate.xy, vec2(12.9898, 78.233))).mul(43758.5453)).sub(0.5);
    const near = exp(off.mul(-7)).mul(0.42), wide = exp(off.mul(-1.6)).mul(0.016);
    paint.colorNode = vec3(0.0009, 0.0012, 0.003).add(vec3(1, 0.85, 0.62).mul(near.add(wide))).add(speck.mul(0.0015).mul(smoothstep(4, 0, off))).max(0);
  }
  const backdrop = new THREE.QuadMesh(paint);
  const face = new THREE.MeshBasicNodeMaterial();
  const mu = (normalView as any).dot(positionViewDirection).max(0);
  // two fine grains laid across each other, faint: one coarse grain alone shows its squares when the star is large
  const spot3 = (positionLocal as any).mul(1 / S);
  const grain = mx_fractal_noise_float(spot3.mul(34), 3).mul(0.035).add(mx_fractal_noise_float(spot3.zxy.add(spot3.yzx).mul(41), 2).mul(0.025)).add(1);
  face.colorNode = mix(vec3(1, 0.82, 0.56), vec3(1, 0.97, 0.9), pow(mu, float(0.6))).mul(grain).mul(pow(mu, float(0.4)).mul(0.45).add(0.55));
  const disc = new THREE.Mesh(new THREE.SphereGeometry(S, 160, 120), face);

  const look = planetSurface({ radiusKm: PLANET_KM, tempK: b0.drawnAs.tempK, kind: 'puffy', seed: b0.drawnAs.seed, starK: system.star.tempK, sharp: o.sharp, name: 'HD 209458 b', locked: true, still: o.still });
  // its soft see-through edge would let the star shine through the dark side: here it stops the light
  Object.assign(look.material, { transparent: false, depthWrite: true, opacityNode: null });
  const planet = new THREE.Mesh(new THREE.SphereGeometry(1, 192, 128), look.material);
  // starlight coming through the top of its air: a thin warm edge, seen from the night side
  const rim = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const facing = (normalView as any).dot(positionViewDirection).abs(), through = uniform(0);
  rim.colorNode = vec3(1, 0.68, 0.36);
  rim.opacityNode = smoothstep(0, 0.14, facing).mul(smoothstep(0.42, 0.14, facing)).mul(through);
  const edge = new THREE.Mesh(new THREE.SphereGeometry(1.03, 192, 128), rim);
  for (const m of [disc, planet, edge]) {
    m.matrixAutoUpdate = false;
    m.frustumCulled = false;
    scene.add(m);
  }

  const light = (min: number) => 1 - taken(Math.hypot(SPEED * min, B));
  const curve: number[] = [];
  for (let m = -SPAN; m <= SPAN + 0.001; m += 2) curve.push(light(m));
  const lowest = light(0);

  let narrow = false, aspect = 1.6, time = o.still ? (CROSS + CROSSED) / 2 : 0, paused = o.still, ready = false;
  const ease = (x: number) => { x = Math.max(0, Math.min(1, x)); return x * x * x * (x * (x * 6 - 15) + 10); };
  const lerpLog = (a: number, c: number, x: number) => Math.exp(Math.log(a) + (Math.log(c) - Math.log(a)) * x);
  const stage = () => ({
    turn: ease((time - ROUND) / (BACK - ROUND)),
    back: ease((time - BACK) / (CROSS - BACK)),
    min: -SPAN + 2 * SPAN * Math.max(0, Math.min(1, (time - CROSS) / (CROSSED - CROSS))),
  });

  /** a wide view draws a ball away from the middle as an oval: squeeze it by the same amount the other way */
  const round = (mesh: THREE.Mesh, p: THREE.Vector3) => {
    const u = p.clone().applyMatrix4(cam.matrixWorldInverse).normalize(), e = new THREE.Vector3(0, 0, 1).addScaledVector(u, -u.z).normalize(), k = Math.max(0, -u.z) - 1;
    const squeeze = new THREE.Matrix4().set(1 + k * e.x * e.x, k * e.x * e.y, k * e.x * e.z, 0, k * e.x * e.y, 1 + k * e.y * e.y, k * e.y * e.z, 0, k * e.x * e.z, k * e.y * e.z, 1 + k * e.z * e.z, 0, 0, 0, 0, 1);
    const turn = new THREE.Matrix4().makeRotationFromQuaternion(cam.quaternion);
    mesh.matrix.copy(turn).multiply(squeeze).multiply(turn.clone().invert()).setPosition(p);
    mesh.matrixWorldNeedsUpdate = true;
  };

  const P = new THREE.Vector3(), aim = new THREE.Vector3(), origin = new THREE.Vector3();
  const place = () => {
    const { turn, back, min } = stage();
    P.set(SPEED * min, -B, FAR);
    // from beside the planet, lit on one side, round to straight behind it as the star sees it
    const a = (-24 + 114 * turn) * D2R;
    const dir = new THREE.Vector3(-Math.cos(a), 0.12 * (1 - turn), Math.sin(a)).normalize();
    // at the end the star fills the view, set a little aside to leave room for the words and the graph
    const end = new THREE.Vector3(narrow ? 0 : S * 0.42, narrow ? -S * 0.45 : -S * 0.12, FAR);
    aim.copy(P).lerp(end, back);
    const d0 = narrow ? 6.4 : 4.6, d = lerpLog(d0, 30000, back);
    const half0 = d0 * Math.tan(((narrow ? 74 : 50) / 2) * D2R), half1 = narrow ? (S * 1.38) / aspect : S * 1.38;
    cam.fov = (2 * Math.atan(lerpLog(half0, half1, back) / d)) / D2R;
    cam.aspect = aspect;
    cam.near = d * 0.02;
    cam.far = d * 2 + FAR * 3;
    cam.updateProjectionMatrix();
    cam.position.copy(aim).addScaledVector(dir, d);
    // look a little to the star while beside the planet, so that both are in the picture
    const at = aim.clone().addScaledVector(new THREE.Vector3(0, 0, -1), d * (narrow ? 0.1 : 0.3) * (1 - turn));
    cam.lookAt(at);
    cam.updateMatrixWorld();
    cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
    skyCam.quaternion.copy(cam.quaternion);
    for (const m of starsOf) m.opacity = 1 - 0.75 * back;
    const seen = origin.clone().applyMatrix4(cam.matrixWorldInverse), tall = Math.tan((cam.fov / 2) * D2R), far = cam.position.length();
    const ahead = Math.max(-seen.z, far * 0.02);
    starAt.value.set(0.5 + seen.x / ahead / (tall * aspect) / 2, 0.5 - seen.y / ahead / tall / 2);
    starSize.value = Math.tan(Math.asin(Math.min(0.99, S / far))) / tall / 2;
    shape.value = aspect;
    disc.matrix.identity();
    disc.matrixWorldNeedsUpdate = true;
    round(planet, P);
    round(edge, P);
    const to = P.clone().negate().normalize();
    look.towardsStar(to.x, to.y, to.z);
    through.value = 0.75 * ease((turn - 0.55) / 0.45) * (1 - 0.86 * back);
  };

  /** the star's light against time, which is what a telescope records */
  const drawMap = (canvas: HTMLCanvasElement) => {
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(2, devicePixelRatio);
    if (!w) return;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    const g = canvas.getContext('2d')!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    const { min } = stage(), X = (m: number) => 52 + ((m + SPAN) / (2 * SPAN)) * (w - 64), Y = (v: number) => 34 + ((1 - v) / 0.02) * (h - 62);
    g.font = `13px ${getComputedStyle(canvas).fontFamily}`;
    g.fillStyle = '#b8b2a6';
    g.fillText('Light from the star', 10, 18);
    g.fillText('100%', 8, Y(1) + 4);
    g.fillText('98%', 16, Y(0.98) + 4);
    g.fillText('2 hours before', X(-SPAN), h - 8);
    g.textAlign = 'right';
    g.fillText('2 after', X(SPAN), h - 8);
    g.textAlign = 'left';
    g.strokeStyle = '#2f323c';
    g.lineWidth = 1;
    g.beginPath();
    for (const v of [1, 0.98]) { g.moveTo(52, Y(v)); g.lineTo(w - 12, Y(v)); }
    g.stroke();
    g.strokeStyle = '#ebe6db';
    g.lineWidth = 1.5;
    g.beginPath();
    curve.forEach((v, i) => (i ? g.lineTo(X(-SPAN + i * 2), Y(v)) : g.moveTo(X(-SPAN), Y(v))));
    g.stroke();
    g.strokeStyle = '#ffb347';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(X(min), Y(light(min)), 5, 0, 6.3);
    g.stroke();
  };

  return {
    title: 'HD 209458 b',
    about: `The first planet seen crossing its star, in 1999. From our direction the crossing takes about 3 hours and takes away about ${((1 - lowest) * 100).toFixed(1)}% of the star’s light; here it runs about 1,000 times faster than life. Sizes of planet, star and orbit are true to scale, though no telescope sees the planet or the star’s face like this. The planet’s colours and the glow of its air are an artist’s impression.`,
    mapLabel: 'A graph of the star’s light during the crossing: it dips by about one and a half per cent and recovers',
    state(small: boolean): RideState {
      const { turn, back, min } = stage(), lit = light(min);
      return {
        when: turn < 0.3 ? 'Beside the planet' : back < 0.02 ? 'On its night side' : back < 0.98 ? 'Far back from it' : lit < 0.9995 ? 'Crossing its star' : min < 0 ? 'Before the crossing' : 'After the crossing',
        rows: back < 0.5
          ? [['From its star', '7.1 million km'], ['A year', '3.5 days'], [small ? 'Width' : 'Its width', '1.4 Jupiters']]
          : [['Light from the star', `${(lit * 100).toFixed(1)}%`], ['', ''], ['', '']],
        slowed: '',
        paused,
        rate: null,
        map: ease((back - 0.85) / 0.15),
      };
    },
    drawMap,
    get time() { return time; },
    set time(t: number) { time = t; },
    get rate() { return 0; },
    set rate(_: number) {},
    get paused() { return paused; },
    set paused(p: boolean) { paused = p; },
    restart() { time = o.still ? (CROSS + CROSSED) / 2 : 0; paused = o.still; },
    step(dt: number) { if (!paused) time = (time + dt) % LENGTH; },
    draw(renderer: THREE.WebGPURenderer, width: number, height: number, ms: number) {
      look.prime(renderer);
      if (look.draw(renderer, ms) && !ready) { ready = true; look.material.needsUpdate = true; }
      narrow = width < 600 && height > width;
      aspect = width / height;
      const fov = narrow ? 88 : 60;
      if (skyCam.fov !== fov || skyCam.aspect !== aspect) { skyCam.fov = fov; skyCam.aspect = aspect; skyCam.updateProjectionMatrix(); }
      place();
      renderer.setRenderTarget(null);
      renderer.clear();
      // the glow first, then the far stars by an eye that never zooms
      backdrop.render(renderer);
      renderer.render(sky, skyCam);
      renderer.clearDepth();
      renderer.render(scene, cam);
    },
  };
}
