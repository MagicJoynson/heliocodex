// WASP-76 b: a flight from over its glaring day side, across the evening edge and into the dark, where iron carried
// round as a gas may gather into cloud and fall. Iron vapour on the evening edge, and none seen on the morning one, is
// measured (Ehrenreich et al. 2020); that it rains is their reading, which others dispute (Wardenier et al. 2021, Savel
// et al. 2022). Sizes of planet and star and the distance between them are true to scale. The clouds, the drops and the
// colours are an artist's impression, the drops far larger than any real ones.
import * as THREE from 'three/webgpu';
import { vec3, float, uniform, positionLocal, normalView, positionViewDirection, smoothstep, mx_fractal_noise_float, mix, pow, atan, asin, exp, uv } from 'three/tsl';
import { planetSurface } from './planet-surface';
import system from '../../../data/systems/wasp-76.json';
import type { Ride, RideState } from './ride-80606';

const D2R = Math.PI / 180, AU = 149597870.7;
const b0 = system.planets[0];
/** in planet radii */
const PLANET_KM = b0.radiusEarth * 6371, STAR = (system.star.radiusSun * 695700) / PLANET_KM, FAR = (b0.aAu * AU) / PLANET_KM;
const LENGTH = 38;
/** the flight: seconds, degrees round from under the star (the way the winds blow), degrees north, distance from the middle */
const KEYS = [[0, -28, 14, 3.9], [4, -5, 14, 3.1], [11, 58, 10, 1.45], [17, 96, 9, 1.12], [22, 122, 8, 1.04], [28, 143, 9, 1.043], [32, 156, 13, 1.9], [LENGTH, 167, 19, 4.3]];

/** a smooth line through the keys, never overshooting, level at both ends */
const curve = (col: number) => {
  const t = KEYS.map((k) => k[0]), v = KEYS.map((k) => k[col]), d = v.slice(1).map((x, i) => (x - v[i]) / (t[i + 1] - t[i]));
  const m = v.map((_, i) => (i === 0 || i === v.length - 1 || d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
  return (x: number) => {
    let i = 0;
    while (i < t.length - 2 && x > t[i + 1]) i++;
    const h = t[i + 1] - t[i], s = Math.min(1, Math.max(0, (x - t[i]) / h)), s2 = s * s, s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * v[i] + (s3 - 2 * s2 + s) * h * m[i] + (-2 * s3 + 3 * s2) * v[i + 1] + (s3 - s2) * h * m[i + 1];
  };
};

/** the star is along x; degrees round go the way the hottest air is blown */
const over = (round: number, north: number, r: number, into = new THREE.Vector3()) =>
  into.set(Math.cos(round * D2R) * Math.cos(north * D2R) * r, Math.sin(north * D2R) * r, -Math.sin(round * D2R) * Math.cos(north * D2R) * r);

export function createIronWeather(o: { sharp: boolean; still: boolean }): Ride {
  const scene = new THREE.Scene(), sky = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(52, 1, 0.0008, 400), skyCam = new THREE.PerspectiveCamera(60, 1, 1, 2e5);
  let s = 76;
  const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  for (const [n, size, colour] of [[5200, 1.2, 0x6f7583], [800, 2, 0xb9bfcc], [90, 3, 0xe8e4da]]) {
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const y = rnd() * 2 - 1, a = rnd() * 6.283, q = Math.sqrt(1 - y * y);
      pos.set([q * Math.cos(a) * 6e4, y * 6e4, q * Math.sin(a) * 6e4], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    sky.add(new THREE.Points(g, new THREE.PointsMaterial({ color: colour, size, sizeAttenuation: false })));
  }

  const mu = (normalView as any).dot(positionViewDirection).max(0);
  const face = new THREE.MeshBasicNodeMaterial();
  face.colorNode = mix(vec3(1, 0.84, 0.62), vec3(1, 0.97, 0.92), pow(mu, float(0.6))).mul(mx_fractal_noise_float((positionLocal as any).mul(14 / STAR), 3).mul(0.05).add(1)).mul(pow(mu, float(0.4)).mul(0.45).add(0.55));
  const sun = new THREE.Mesh(new THREE.SphereGeometry(STAR, 128, 96), face);
  sun.position.set(FAR, 0, 0);
  const haloMat = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  {
    // from the star's own edge outwards
    const r = (uv() as any).sub(0.5).length().mul(6);
    haloMat.colorNode = vec3(1, 0.82, 0.55);
    haloMat.opacityNode = exp(r.sub(1).max(0).mul(-2.6)).mul(0.5).mul(smoothstep(3, 2, r));
  }
  const halo = new THREE.Sprite(haloMat);
  halo.scale.setScalar(STAR * 6);
  halo.position.copy(sun.position);
  scene.add(sun, halo);

  const look = planetSurface({ radiusKm: PLANET_KM, tempK: b0.drawnAs.tempK, kind: 'hotgiant', seed: b0.drawnAs.seed, starK: system.star.tempK, sharp: o.sharp, name: 'WASP-76 b', locked: true, still: o.still });
  look.towardsStar(1, 0, 0);
  const planet = new THREE.Mesh(new THREE.SphereGeometry(1, 256, 192), look.material);
  scene.add(planet);

  // two decks of cloud, only past the evening edge
  const drift = uniform(0);
  const deck = (r: number, grain: number, thick: number) => {
    // from either side: the flight passes between the decks
    const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide });
    const p = (positionLocal as any).normalize(), round = atan(p.z.negate(), p.x), north = asin(p.y);
    const q = vec3(p.x.mul(1.0), p.y.mul(2.4), p.z.mul(1.0)).add(vec3(drift.mul(-0.004), 0, drift.mul(0.004)));
    const n = mx_fractal_noise_float(q.mul(grain), o.sharp ? 5 : 3).add(mx_fractal_noise_float(q.mul(grain * 0.28).add(7), 2).mul(0.7));
    const where = smoothstep(1.55, 2.0, round).mul(smoothstep(3.1, 2.75, round)).mul(smoothstep(1.15, 0.65, north.abs()));
    // warmed from below by its own heat, and catching the star's light by the edge of day
    const lit = smoothstep(-0.45, 0.1, p.x);
    m.colorNode = mix(vec3(0.075, 0.05, 0.047), vec3(0.62, 0.36, 0.22), lit).add(vec3(0.1, 0.055, 0.035).mul(smoothstep(0, 0.7, n)));
    m.opacityNode = smoothstep(-0.08, 0.55, n).mul(where).mul(thick);
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 192, 144), m);
    scene.add(mesh);
    return mesh;
  };
  deck(1.022, 16, 0.75);
  deck(1.05, 9, 0.8);

  /** streaks, each a thin ribbon turned to face the eye, faint at its tail and bright at its head */
  const streaks = (n: number) => {
    const g = new THREE.BufferGeometry(), pos = new Float32Array(n * 12), col = new Float32Array(n * 12);
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3).setUsage(THREE.DynamicDrawUsage));
    const index = new Uint16Array(n * 6);
    for (let i = 0; i < n; i++) index.set([0, 1, 2, 2, 1, 3].map((k) => i * 4 + k), i * 6);
    g.setIndex(new THREE.BufferAttribute(index, 1));
    const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    mesh.frustumCulled = false;
    mesh.renderOrder = 5;
    scene.add(mesh);
    return { g, pos, col, mesh };
  };
  const WIND = o.sharp ? 2600 : 1400, DROPS = o.sharp ? 3600 : 1800;
  const wind = streaks(WIND), rain = streaks(DROPS);
  const windSeed = Array.from({ length: WIND }, () => [rnd(), (rnd() + rnd() - 1) * 52, rnd(), rnd()]);
  // the drops fall about the eye: how far off to the side and ahead, where in its fall, how bright
  const dropSeed = Array.from({ length: DROPS }, () => [(rnd() - 0.5) * 2, (rnd() - 0.5) * 2, rnd(), rnd()]);
  const A = new THREE.Vector3(), B = new THREE.Vector3(), side = new THREE.Vector3(), eye = new THREE.Vector3();
  /** from A, the tail, to B, the head; `wide` is a share of how far off it is, so it stays as fine near or far */
  const set = (l: ReturnType<typeof streaks>, i: number, wide: number, r: number, g: number, b: number) => {
    eye.subVectors(cam.position, B);
    side.subVectors(B, A).cross(eye).setLength(eye.length() * wide);
    [A.x - side.x * 0.3, A.y - side.y * 0.3, A.z - side.z * 0.3, A.x + side.x * 0.3, A.y + side.y * 0.3, A.z + side.z * 0.3, B.x - side.x, B.y - side.y, B.z - side.z, B.x + side.x, B.y + side.y, B.z + side.z].forEach((v, k) => (l.pos[i * 12 + k] = v));
    l.col.set([0, 0, 0, 0, 0, 0, r, g, b, r, g, b], i * 12);
  };
  const east = new THREE.Vector3(), poleward = new THREE.Vector3(), down = new THREE.Vector3();
  const blow = (t: number, round: number, north: number, far: number) => {
    const thin = 1 - 0.8 * THREE.MathUtils.smoothstep(far, 1.6, 3.4);
    windSeed.forEach(([at, lat, high, bright], i) => {
      const go = ((at + t * 0.035) % 1) * 135 - 15, r = 1.005 + high * 0.022;
      const k = thin * (0.2 + 0.6 * bright) * THREE.MathUtils.smoothstep(go, -15, 25) * (1 - THREE.MathUtils.smoothstep(go, 92, 120));
      over(go - 2.4, lat, r, A);
      over(go, lat, r, B);
      set(wind, i, 0.0009, 0.95 * k, 0.6 * k, 0.28 * k);
    });
    // rain only past the evening edge, and only to be seen from in among it
    const there = THREE.MathUtils.smoothstep(round, 100, 118) * (1 - THREE.MathUtils.smoothstep(far, 1.08, 1.5));
    rain.mesh.visible = there > 0.01;
    if (!rain.mesh.visible) return;
    over(round, north, 1, down);
    over(round + 90, 0, 1, east);
    poleward.crossVectors(down, east);
    dropSeed.forEach(([x, z, at, bright], i) => {
      const fall = (at + t * (0.5 + bright * 0.3)) % 1, r = 1.066 - fall * 0.06;
      // more of them ahead than behind, and slanted by the wind
      A.copy(down).addScaledVector(east, 0.05 + x * 0.14 + fall * 0.012).addScaledVector(poleward, z * 0.11).normalize().multiplyScalar(r);
      B.copy(down).addScaledVector(east, 0.05 + x * 0.14 + fall * 0.012 + 0.0016).addScaledVector(poleward, z * 0.11).normalize().multiplyScalar(r - 0.0055);
      const k = there * (0.25 + 0.75 * bright) * Math.sin(Math.PI * fall);
      set(rain, i, 0.0011, 0.9 * k, 0.66 * k, 0.48 * k);
    });
  };
  const roundAt = curve(1), northAt = curve(2), farAt = curve(3);
  const START = o.still ? 25 : 0;
  let time = START, paused = o.still, ready = false, blown = -1, narrow = false;
  const ahead = new THREE.Vector3(), up = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  const place = () => {
    const round = roundAt(time), north = northAt(time), d = farAt(time);
    over(round, north, d, cam.position);
    // near by, look ahead along the way with the ground below; from afar, at the middle of the planet
    const near = 1 - THREE.MathUtils.smoothstep(d, 1.2, 2.6);
    over(round + 6 + 22 * near, north * 0.6, near, ahead);
    up.copy(cam.position).normalize().multiplyScalar(near).addScaledVector(Y, 1 - near).normalize();
    cam.up.copy(up);
    cam.lookAt(ahead);
    cam.updateMatrixWorld();
    skyCam.quaternion.copy(cam.quaternion);
  };

  return {
    title: 'WASP-76 b',
    about: 'In 2020 astronomers measured iron vapour on the evening edge of this giant and none on the morning edge, and concluded that it condenses in the dark and may fall as rain. That is not settled: later studies explain the same measurement by a difference in temperature between the two edges, or by thick cloud. Nobody has seen these clouds or drops. Planet and star are true to scale; the clouds, drops and colours are an artist’s impression, the drops drawn far larger than any real ones.',
    mapLabel: '',
    state(): RideState {
      const round = roundAt(time);
      const [when, label, value] = round < 68 ? ['Over the day side', 'About 2,400 °C:', 'iron is a gas']
        : round < 108 ? ['The evening edge', 'Iron vapour', 'measured here']
          : round < 155 ? ['The night side', 'About 1,500 °C:', 'iron may rain']
            : ['Looking back', 'Morning edge:', 'no iron seen'];
      return { when, rows: [[label, value], ['', ''], ['', '']], slowed: '', paused, rate: null, map: 0 };
    },
    drawMap() {},
    get time() { return time; },
    set time(t: number) { time = t; },
    get rate() { return 0; },
    set rate(_: number) {},
    get paused() { return paused; },
    set paused(p: boolean) { paused = p; },
    restart() { time = START; paused = o.still; },
    step(dt: number) { if (!paused) time = (time + dt) % LENGTH; },
    draw(renderer: THREE.WebGPURenderer, width: number, height: number, ms: number) {
      if (look.draw(renderer, ms) && !ready) { ready = true; look.material.needsUpdate = true; }
      narrow = width < 600 && height > width;
      const fov = narrow ? 78 : 52, aspect = width / height;
      if (cam.fov !== fov || cam.aspect !== aspect) {
        cam.fov = fov; cam.aspect = aspect; cam.updateProjectionMatrix();
        skyCam.fov = narrow ? 88 : 60; skyCam.aspect = aspect; skyCam.updateProjectionMatrix();
      }
      place();
      if (time !== blown) {
        blown = time;
        drift.value = o.still ? 0 : time;
        blow(time, roundAt(time), northAt(time), farAt(time));
        for (const l of [wind, rain]) {
          l.g.attributes.position.needsUpdate = true;
          l.g.attributes.color.needsUpdate = true;
        }
      }
      renderer.setRenderTarget(null);
      renderer.clear();
      renderer.render(sky, skyCam);
      renderer.clearDepth();
      renderer.render(scene, cam);
    },
  };
}
