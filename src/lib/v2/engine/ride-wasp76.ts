// WASP-76 b: a flight from over its glaring day side, across the evening edge and into the dark, where iron carried
// round as a gas may gather into cloud and fall. Iron vapour on the evening edge, and none seen on the morning one, is
// measured (Ehrenreich et al. 2020); that it rains is their reading, which others dispute (Wardenier et al. 2021, Savel
// et al. 2022). Sizes of planet and star and the distance between them are true to scale. The clouds, the drops and the
// colours are an artist's impression, the drops far larger than any real ones.
import * as THREE from 'three/webgpu';
import { vec2, vec3, float, uniform, positionLocal, normalView, positionViewDirection, smoothstep, mx_fractal_noise_float, mix, pow, atan, asin, exp, uv, attribute, texture3D, screenUV, screenCoordinate, select, sqrt, dot, length, fract, sin } from 'three/tsl';
import { planetSurface } from './planet-surface';
import { noiseVolume, NOISE_CELLS } from './noise-volume';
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
  const scene = new THREE.Scene(), sky = new THREE.Scene(), air2 = new THREE.Scene();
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

  // the air, looked through point by point along each line of sight: thick haze past the evening edge, lit red from
  // below by the planet's own heat, and only a thin soft rim elsewhere. A gas planet has no ground to see
  const TOP = 1.075, STEPS = o.sharp ? 24 : 18;
  const drift = uniform(0), thickness = uniform(30), detail = uniform(1);
  const at = uniform(new THREE.Vector3()), right = uniform(new THREE.Vector3()), upward = uniform(new THREE.Vector3()), forward = uniform(new THREE.Vector3()), half = uniform(new THREE.Vector2(1, 1));
  const haze = new THREE.MeshBasicNodeMaterial({ transparent: true, depthTest: false, depthWrite: false });
  {
    const noise = (q: any) => (texture3D(noiseVolume(), q.div(NOISE_CELLS)) as any).r.mul(2).sub(1);
    const uvw = (screenUV as any).mul(2).sub(1);
    const ray = (forward as any).add((right as any).mul(uvw.x.mul((half as any).x))).sub((upward as any).mul(uvw.y.mul((half as any).y))).normalize();
    const along = dot(at as any, ray), off = dot(at as any, at as any);
    const outer = along.mul(along).sub(off.sub(TOP * TOP)), inner = along.mul(along).sub(off.sub(1));
    const from = along.negate().sub(sqrt(outer.max(0))).max(0);
    // stop at the far side of the air, or where the line meets the planet
    const meets = inner.greaterThan(0).and(along.lessThan(0));
    const to = select(meets, along.negate().sub(sqrt(inner.max(0))), along.negate().add(sqrt(outer.max(0)))).max(from);
    const span = to.sub(from);
    const speck = fract(fract(dot(screenCoordinate.xy, vec2(0.06711056, 0.00583715))).mul(52.9829189));
    let light: any = vec3(0, 0, 0), clear: any = float(1), last: any = from;
    for (let i = 1; i <= STEPS; i++) {
      // short steps near the eye, long ones far off
      const next = from.add(span.mul((i / STEPS) ** 1.6));
      const t = mix(last, next, speck.mul(0.9).add(0.05)), q = (at as any).add(ray.mul(t)), r = length(q), n3 = q.div(r);
      const h = r.sub(1).div(TOP - 1).clamp(0, 1);
      const moved = q.add(vec3((drift as any).mul(-0.0012), 0, (drift as any).mul(0.0012)));
      const big = noise(vec3(moved.x, moved.y.mul(2.2), moved.z).mul(9).add(3));
      // lumps with some depth to them: two sizes, the finer put away where it would only make grain
      // from farther off they are drawn out along the bands
      const stretched = vec3(moved.x, moved.y.mul(mix(float(4), float(1.5), (detail as any).sub(0.25).div(0.75))), moved.z);
      // seen from far off the lumps blend away, and broad bands take their place
      const close = (detail as any).sub(0.25).div(0.75);
      const lump = noise(stretched.mul(24).add(11)).mul(close.mul(0.9).add(0.1)).mul(big.mul(0.9).add(1)).add(noise(stretched.mul(61).add(29)).mul(close).mul(0.3)).add(sin(n3.y.mul(13).add(big.mul(2.5))).mul(float(1).sub(close)).mul(0.34)).add(noise(vec3(moved.x, moved.y.mul(5), moved.z).mul(9).add(47)).mul(float(1).sub(close)).mul(0.45));
      const round = atan(n3.z.negate(), n3.x), past = select(round.lessThan(-0.6), round.add(Math.PI * 2), round).add(big.mul(0.7)).add(lump.mul(0.12));
      const night = smoothstep(1.62, 2.5, past).mul(float(1).sub(smoothstep(2.9, 4.7, past))).mul(float(1).sub(smoothstep(0.6, 1.35, asin(n3.y).abs().add(big.mul(0.3)))));
      // two decks, with thinner air between for the flight to pass along
      const under = float(1).sub(smoothstep(0.05, 0.55, h)), overhead = smoothstep(0.52, 0.8, h).mul(float(1).sub(smoothstep(0.84, 1, h))).mul(smoothstep(2, 2.7, past));
      const cover = smoothstep(-0.3, 0.34, lump.add(big.mul(0.35)));
      const dense = night.mul(under.mul(cover.mul(2).add(0.35)).add(overhead.mul(cover.mul(2.6).add(0.04))).add(0.1)).add(float(0.09).mul(exp(h.mul(-5))));
      // the lower deck glows with the planet's heat through its gaps; the upper one is dark at its thickest
      const low = mix(vec3(0.8, 0.17, 0.035), vec3(0.055, 0.016, 0.014), cover);
      const high = mix(vec3(0.24, 0.12, 0.085), vec3(0.012, 0.008, 0.01), cover);
      const between = mix(vec3(0.13, 0.05, 0.035), vec3(0.07, 0.045, 0.045), smoothstep(0.3, 0.75, h));
      const dark = mix(mix(between, low, under), high, overhead);
      const colour = mix(dark, vec3(0.55, 0.27, 0.13).mul(big.mul(0.25).add(0.9)), smoothstep(-0.4, 0.2, n3.x));
      const stop = float(1).sub(exp(dense.mul(next.sub(last)).mul(thickness).negate()));
      light = light.add(colour.mul(clear).mul(stop));
      clear = clear.mul(float(1).sub(stop));
      last = next;
    }
    const solid = select(outer.greaterThan(0), float(1).sub(clear), float(0));
    haze.colorNode = light.div(solid.max(0.001));
    haze.opacityNode = solid;
  }
  const air = new THREE.QuadMesh(haze);

  /** streaks, each a thin ribbon turned to face the eye, faint at its tail and bright at its head */
  const streaks = (n: number) => {
    const g = new THREE.BufferGeometry(), pos = new Float32Array(n * 12), col = new Float32Array(n * 12);
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3).setUsage(THREE.DynamicDrawUsage));
    const index = new Uint16Array(n * 6);
    for (let i = 0; i < n; i++) index.set([0, 1, 2, 2, 1, 3].map((k) => i * 4 + k), i * 6);
    g.setIndex(new THREE.BufferAttribute(index, 1));
    const across = new Float32Array(n * 8);
    for (let i = 0; i < n * 4; i++) across[i * 2] = i % 2 ? 1 : -1;
    g.setAttribute('uv', new THREE.BufferAttribute(across, 2));
    // a bright thread with a faint glow about it
    const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const x = (uv() as any).x;
    m.colorNode = attribute('color', 'vec3').mul(exp(x.mul(x).mul(-30)).add(exp(x.mul(x).mul(-4)).mul(0.22)));
    const mesh = new THREE.Mesh(g, m);
    mesh.frustumCulled = false;
    mesh.renderOrder = 5;
    air2.add(mesh);
    return { g, pos, col, mesh };
  };
  const WIND = o.sharp ? 2200 : 1100, DROPS = o.sharp ? 2600 : 1200;
  const wind = streaks(WIND), rain = streaks(DROPS);
  const windSeed = Array.from({ length: WIND }, () => [rnd(), (rnd() + rnd() - 1) * 52, rnd(), rnd()]);
  // the drops fall about the eye: how far off to the side and ahead, where in its fall, how bright
  const dropSeed = Array.from({ length: DROPS }, () => [(rnd() - 0.5) * 2, (rnd() - 0.5) * 2, rnd(), rnd()]);
  const A = new THREE.Vector3(), B = new THREE.Vector3(), side = new THREE.Vector3(), eye = new THREE.Vector3();
  /** from A, the tail, to B, the head; `wide` is half its width, never finer than the screen can show */
  const set = (l: ReturnType<typeof streaks>, i: number, wide: number, r: number, g: number, b: number) => {
    eye.subVectors(cam.position, B);
    side.subVectors(B, A).cross(eye).setLength(Math.max(wide, eye.length() * 0.0026));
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
      const flat = eye.subVectors(cam.position, B).normalize().dot(side.copy(B).normalize());
      const seen = k * THREE.MathUtils.smoothstep(flat, 0.2, 0.55);
      set(wind, i, 0, 0.95 * seen, 0.6 * seen, 0.28 * seen);
    });
    // rain only past the evening edge, and only to be seen from in among it
    const there = THREE.MathUtils.smoothstep(round, 100, 118) * (1 - THREE.MathUtils.smoothstep(far, 1.08, 1.5));
    rain.mesh.visible = there > 0.01;
    if (!rain.mesh.visible) return;
    over(round, north, 1, down);
    over(round + 90, 0, 1, east);
    poleward.crossVectors(down, east);
    dropSeed.forEach(([x, z, at, bright], i) => {
      const fall = (at + t * (0.42 + bright * 0.4)) % 1, r = 1.066 - fall * 0.06;
      // more of them ahead than behind, slanted by the wind, each its own length
      // an upright screen is narrow: the rain is gathered in front of it
      const ahead = 0.05 + x * (narrow ? 0.09 : 0.14) + fall * 0.012, over = z * (narrow ? 0.055 : 0.11), long = 0.0018 + ((i * 0.618) % 1) * 0.006;
      A.copy(down).addScaledVector(east, ahead).addScaledVector(poleward, over).normalize().multiplyScalar(r);
      B.copy(down).addScaledVector(east, ahead + long * 0.3).addScaledVector(poleward, over).normalize().multiplyScalar(r - long);
      // the near ones are few and bright, the far ones lost in the haze; each cools from yellow to red as it falls
      const near = 1 - 0.88 * THREE.MathUtils.smoothstep(B.distanceTo(cam.position), 0.015, 0.11);
      const k = there * near * (0.3 + 0.7 * bright * bright) * Math.sin(Math.PI * fall) * (narrow ? 1.6 : 1.15);
      set(rain, i, narrow ? 0.00028 : 0.00022, k, (0.74 - 0.5 * fall) * k, (0.42 - 0.36 * fall) * k);
    });
  };
  const roundAt = curve(1), northAt = curve(2), farAt = curve(3);
  const START = o.still ? 25 : 0;
  const size = new THREE.Vector2();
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
    at.value.copy(cam.position);
    right.value.setFromMatrixColumn(cam.matrixWorld, 0);
    upward.value.setFromMatrixColumn(cam.matrixWorld, 1);
    forward.value.setFromMatrixColumn(cam.matrixWorld, 2).negate();
    const tall = Math.tan((cam.fov / 2) * D2R);
    half.value.set(tall * cam.aspect, tall);
    // thinner as seen from far off, so the globe's own bands still show through
    const far = THREE.MathUtils.smoothstep(d, 1.1, 2.4);
    thickness.value = 55 - 42 * far;
    // fine billows seen from far off would break into grain
    detail.value = 1 - 0.75 * far;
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
      look.prime(renderer);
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
      air.render(renderer);
      renderer.render(air2, cam);
    },
  };
}
