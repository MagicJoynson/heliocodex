// Once round WASP-12 b: from its glowing day side, past the side where it is pulled out towards its star, to the night
// side with the star behind it. Sizes of planet, star and orbit are true to scale. The colours, the stretch and the
// stream of gas are an artist's impression.
import * as THREE from 'three/webgpu';
import { vec3, vec2, uniform, normalView, positionLocal, positionViewDirection, positionWorldDirection, instancedBufferAttribute, pow, float, uv, length, smoothstep, mx_fractal_noise_float, mix, exp, fract, sin, dot, acos, screenCoordinate, texture } from 'three/tsl';
import { planetSurface } from './planet-surface';
import type { Ride, RideState } from './ride-80606';

const PLANET_KM = 21.3 * 6371, STAR_KM = 1.657 * 695700, APART_KM = 0.02344 * 149597870.7;
/** seconds for once round, and degrees to radians */
const LOOP = 54, D2R = Math.PI / 180;

export function createOnceRound(o: { sharp: boolean; still: boolean }): Ride {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 2e5);
  const sky = new THREE.Group();
  scene.add(sky);
  {
    let s = 11;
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
  }

  // the planet's radius is one unit; the star lies along x
  const R = STAR_KM / PLANET_KM, A = APART_KM / PLANET_KM;
  const star = new THREE.Group();
  scene.add(star);
  const face = new THREE.MeshBasicNodeMaterial();
  const mu = (normalView as any).dot(positionViewDirection).max(0);
  const grain = mx_fractal_noise_float((positionLocal as any).mul(34 / R), 3).mul(0.07).add(1);
  face.colorNode = mix(vec3(1, 0.8, 0.55), vec3(1, 0.98, 0.92), pow(mu, float(0.6))).mul(grain).mul(pow(mu, float(0.35)).mul(0.4).add(0.6));
  const disc = new THREE.Mesh(new THREE.SphereGeometry(R, 128, 96), face);
  disc.matrixAutoUpdate = false;
  disc.frustumCulled = false;
  star.add(disc);
  // the star's glow is painted on the sky round the line to it, so it comes from the star's side and nowhere else
  const starWay = uniform(new THREE.Vector3(0, 0, -1)), starSize = uniform(0.3);
  {
    const off = acos((positionWorldDirection as any).normalize().dot(starWay).clamp(-1, 1)).sub(starSize).max(0);
    // a grain finer than a shade, so that the long fade does not step into rings
    const speck = fract(sin(dot(screenCoordinate.xy, vec2(12.9898, 78.233))).mul(43758.5453)).sub(0.5);
    const near = exp(off.mul(-16)).mul(0.5), wide = exp(off.mul(-4.5)).mul(0.05);
    (scene as any).backgroundNode = vec3(0.0009, 0.0012, 0.003).add(vec3(1, 0.82, 0.55).mul(near.add(wide))).add(speck.mul(0.0015).mul(smoothstep(1.2, 0, off))).max(0);
  }

  const look = planetSurface({ radiusKm: PLANET_KM, tempK: 2939, kind: 'dark', seed: 2, starK: 6360, sharp: o.sharp, name: 'WASP-12 b', locked: true, still: o.still });
  const world = new THREE.Group();
  scene.add(world);
  const planet = new THREE.Mesh(new THREE.SphereGeometry(1, 160, 120), look.material);
  planet.matrixAutoUpdate = false;
  planet.frustumCulled = false;
  world.add(planet);

  // gas leaving the planet at the point nearest its star. It sets off about 27 degrees ahead of the line to the star and
  // curves further forward as it falls (Lai, Helling and van den Heuvel 2010, arxiv.org/abs/1005.4497). The planet
  // moves towards -z here. It is drawn as many soft puffs, thick and bright where they leave and thinning as they go
  const stream = new THREE.Group();
  stream.matrixAutoUpdate = false;
  scene.add(stream);
  const path = new THREE.CatmullRomCurve3([[1.05, 0, 0], [3, 0, -0.95], [6, 0, -2.7], [10, 0, -5.4], [14, 0, -8.4], [18.5, 0, -11], [23, 0, -12.4]].map((p) => new THREE.Vector3(...p as [number, number, number])));
  const CLUMPS = 90, EACH = 16, PUFFS = CLUMPS * EACH;
  const puffAt = new THREE.InstancedBufferAttribute(new Float32Array(PUFFS * 3), 3), puffLook = new THREE.InstancedBufferAttribute(new Float32Array(PUFFS * 4), 4);
  puffAt.setUsage(THREE.DynamicDrawUsage);
  puffLook.setUsage(THREE.DynamicDrawUsage);
  const puffs: { when: number; off: THREE.Vector3; size: number; strength: number; turn: number }[] = [];
  {
    let s = 5;
    const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646, spread = () => rnd() + rnd() - 1;
    for (let c = 0; c < CLUMPS; c++) {
      const when = (c + rnd() * 0.8) / CLUMPS, at = new THREE.Vector3(spread(), spread() * 0.6, spread()), strength = 0.35 + rnd() * rnd() * 1.3;
      for (let i = 0; i < EACH; i++) puffs.push({ when: when + spread() * 0.025, off: new THREE.Vector3(spread(), spread() * 0.6, spread()).multiplyScalar(0.7).add(at), size: 0.6 + rnd() * 0.9, strength, turn: rnd() * 40 });
    }
  }
  {
    const m = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const at = instancedBufferAttribute(puffAt) as any, lk = instancedBufferAttribute(puffLook) as any;
    const p = (uv() as any).sub(0.5).mul(2), d = length(p);
    const lumps = mx_fractal_noise_float(vec3(p.mul(1.8), lk.w), 3).mul(0.8).add(0.75).max(0);
    m.positionNode = at;
    m.scaleNode = lk.x;
    m.colorNode = mix(mix(vec3(1, 0.5, 0.14), vec3(0.8, 0.2, 0.025), smoothstep(0, 0.3, lk.z)), vec3(0.34, 0.04, 0.008), smoothstep(0.3, 0.85, lk.z));
    m.opacityNode = exp(d.mul(d).mul(-3.5)).mul(smoothstep(1, 0.7, d)).mul(lumps).mul(lk.y);
    const cloud = new THREE.Sprite(m);
    (cloud as any).count = PUFFS;
    cloud.frustumCulled = false;
    stream.add(cloud);
  }
  const spot = new THREE.Vector3(), way = new THREE.Vector3(), look0 = new THREE.Vector3();
  const flowTo = (time: number) => {
    for (let i = 0; i < PUFFS; i++) {
      const q = puffs[i], u = (((q.when + (time * 5) / LOOP) % 1) + 1) % 1, along = Math.pow(u, 1.5), wide = 0.14 + along * 1.7;
      path.getPointAt(along, spot).addScaledVector(q.off, wide);
      puffAt.setXYZ(i, spot.x, spot.y, spot.z);
      // nothing in the eye: a puff close to where we look from is left out
      const near = Math.min(1, Math.max(0, (spot.distanceTo(eye) - 2.2) / 5));
      // the far end thins to nothing: seen nearly end on, from the night side, it would otherwise pile up into a knot
      const k = Math.min(1, Math.max(0, (along - 0.3) / 0.6)), ends = Math.min(1, u / 0.03) * Math.pow(1 - u, 1.2) * (1 - k * k * (3 - 2 * k));
      // nor where the stream points nearly at us, so that its whole length would stack into one bright blot
      path.getTangentAt(along, way);
      const side = way.cross(look0.copy(spot).sub(eye).normalize()).length(), thin = 1 - Math.min(1, along / 0.15) * 0.75 * (1 - side * side);
      puffLook.setXYZW(i, (0.24 + along * 2) * q.size, 0.085 * q.strength * ends * near * thin, along, q.turn);
    }
    puffAt.needsUpdate = true;
    puffLook.needsUpdate = true;
  };

  /** a wide view draws a ball away from the middle as an oval: squeeze it by the same amount the other way */
  const round = (mesh: THREE.Mesh, at: THREE.Vector3, turn: THREE.Matrix4) => {
    const u = at.clone().normalize(), e = new THREE.Vector3(0, 0, 1).addScaledVector(u, -u.z).normalize(), k = Math.max(0, -u.z) - 1;
    mesh.matrix.set(1 + k * e.x * e.x, k * e.x * e.y, k * e.x * e.z, 0, k * e.x * e.y, 1 + k * e.y * e.y, k * e.y * e.z, 0, k * e.x * e.z, k * e.y * e.z, 1 + k * e.z * e.z, 0, 0, 0, 0, 1).multiply(turn);
    mesh.matrixWorldNeedsUpdate = true;
  };

  const size = new THREE.Vector2();
  let smooth: THREE.RenderTarget | null = null, lay: THREE.QuadMesh | null = null;
  let t = o.still ? 17 : 0, paused = o.still, narrow = false, ready = false;
  /** how far round from the day side, in degrees: it lingers on the day side and on the night side */
  const angle = () => { const u = t / LOOP; return 30 + 360 * (u - (0.6 * Math.sin(4 * Math.PI * u)) / (4 * Math.PI)); };

  const eye = new THREE.Vector3(), aim = new THREE.Vector3(), toStar = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const view = new THREE.Matrix4(), turn = new THREE.Matrix4(), stretch = new THREE.Matrix4().makeScale(1.14, 0.98, 0.98);
  const place = () => {
    const a = angle() * D2R, night = (1 - Math.cos(a)) / 2;
    const far = (narrow ? 8.6 : 5.4) + night * 0.8, high = (11 + 13 * Math.sin(a) ** 2 - 19 * night) * D2R;
    eye.set(Math.cos(a) * Math.cos(high), Math.sin(high), Math.sin(a) * Math.cos(high)).multiplyScalar(far);
    // look at the planet, turned sideways part of the way to the star, so that both stay in the picture when they can.
    // Never up or down, which would push the planet out of a wide screen; and not at all once the star is behind us
    aim.copy(eye).negate().normalize();
    toStar.set(A, 0, 0).sub(eye);
    let turnBy = Math.atan2(toStar.x, toStar.z) - Math.atan2(aim.x, aim.z);
    turnBy = Math.atan2(Math.sin(turnBy), Math.cos(turnBy));
    const behind = Math.min(1, Math.max(0, (150 * D2R - Math.abs(turnBy)) / (60 * D2R)));
    aim.applyAxisAngle(up, Math.sign(turnBy) * Math.min(Math.abs(turnBy) * 0.5, (narrow ? 6 : 17) * D2R) * behind * behind * (3 - 2 * behind));
    view.lookAt(eye, eye.clone().add(aim), up).setPosition(eye).invert();
    turn.extractRotation(view);
    world.position.set(0, 0, 0).applyMatrix4(view);
    star.position.set(A, 0, 0).applyMatrix4(view);
    sky.quaternion.setFromRotationMatrix(turn);
    stream.matrix.copy(view);
    stream.matrixWorldNeedsUpdate = true;
    flowTo(t);
    starWay.value.copy(star.position).normalize();
    starSize.value = Math.asin(Math.min(0.99, R / star.position.length()));
    const light = star.position.clone().sub(world.position).normalize();
    look.towardsStar(light.x, light.y, light.z);
    round(planet, world.position, turn.clone().multiply(stretch));
    round(disc, star.position, turn);
  };

  const state = (small: boolean): RideState => {
    const a = ((angle() % 360) + 360) % 360;
    return {
      when: a < 55 || a > 305 ? 'Over the day side' : a > 140 && a < 220 ? 'Behind the night side' : 'Side on, pulled towards its star',
      rows: [
        ['From its star', '3.5 million km'],
        [small ? 'A year' : 'A year lasts', '26 hours'],
        [small ? 'Day side, measured' : 'Day side warmth, measured', 'about 2,700 °C'],
      ],
      slowed: '',
      paused,
      rate: null,
      // a phone has no room for the drawing of the orbit: the words say where you are
      map: small ? 0 : 1,
    };
  };

  /** the orbit seen from above, with the planet and the side we are looking from */
  const drawMap = (canvas: HTMLCanvasElement) => {
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(2, devicePixelRatio);
    if (!w) return;
    canvas.dataset.orbit = ''; // only a small circle to show: the panel can be narrower
    if (canvas.width !== Math.round(w * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    const g = canvas.getContext('2d')!, small = w < 200;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    const r = Math.min(h / 2 - 8, w / 4), sx = r + 8, sy = h / 2, px = sx + r, a = angle() * D2R;
    g.strokeStyle = '#5a6072';
    g.lineWidth = 1;
    g.beginPath();
    g.arc(sx, sy, r, 0, 6.3);
    g.stroke();
    // the way the planet goes round
    g.fillStyle = '#8a90a2';
    g.beginPath();
    g.moveTo(px, sy - (small ? 13 : 19) - 9);
    g.lineTo(px - 4, sy - (small ? 13 : 19) - 1);
    g.lineTo(px + 4, sy - (small ? 13 : 19) - 1);
    g.fill();
    g.fillStyle = '#ffe2a8';
    g.beginPath();
    g.arc(sx, sy, (r * R) / A, 0, 6.3);
    g.fill();
    g.fillStyle = '#ff9a3c';
    g.beginPath();
    g.ellipse(px, sy, small ? 4 : 5.5, small ? 3 : 4, 0, 0, 6.3);
    g.fill();
    // where we look from: the star is to the left of the planet, so the day side is seen from that side
    const d = small ? 13 : 19;
    g.strokeStyle = '#ffb347';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(px - Math.cos(a) * d, sy + Math.sin(a) * d, small ? 3 : 4, 0, 6.3);
    g.stroke();
    g.fillStyle = '#b8b2a6';
    g.font = `13px ${getComputedStyle(canvas).fontFamily}`;
    g.textBaseline = 'middle';
    if (!small) g.fillText('you', px + d + 8, sy);
  };

  return {
    title: 'WASP-12 b',
    about: 'A giant planet so close to its star that a year lasts 26 hours, and its orbit is measurably shrinking. Here you go once round it. Sizes of planet, star and orbit are true to scale, and the day side’s warmth is measured. The colours, the stretch towards the star and the look of the gas are an artist’s impression. The gas leaves ahead of the line to the star and curves forward as it falls, as calculated for this planet by Lai, Helling and van den Heuvel (2010).',
    mapLabel: 'The orbit seen from above: the star, the planet on it, and a ring on the side of the planet you are looking from',
    state,
    drawMap,
    get time() { return t; },
    set time(v: number) { t = v; },
    rate: 1,
    get paused() { return paused; },
    set paused(p: boolean) { paused = p; },
    restart() { t = o.still ? 17 : 0; paused = o.still; },
    step(dt: number) {
      if (paused) return;
      t = (t + dt) % LOOP;
    },
    draw(renderer: THREE.WebGPURenderer, width: number, height: number, ms: number) {
      look.prime(renderer);
      if (look.draw(renderer, ms) && !ready) { ready = true; look.material.needsUpdate = true; }
      narrow = width < 600 && height > width;
      const fov = narrow ? 62 : 42, aspect = width / height;
      if (camera.fov !== fov || camera.aspect !== aspect) { camera.fov = fov; camera.aspect = aspect; camera.updateProjectionMatrix(); }
      place();
      if ((renderer as any).samples > 1) {
        renderer.setRenderTarget(null);
        renderer.clear();
        renderer.render(scene, camera);
        return;
      }
      // where the screen is not smoothed (phones, sharp screens) the edges of the two globes would step: draw with
      // four samples to the pixel first, then lay that on the screen
      renderer.getDrawingBufferSize(size);
      if (!smooth) {
        smooth = new THREE.RenderTarget(size.x, size.y, { samples: 4, type: THREE.HalfFloatType });
        const m = new THREE.MeshBasicNodeMaterial({ depthTest: false, depthWrite: false });
        m.colorNode = texture(smooth.texture);
        lay = new THREE.QuadMesh(m);
      } else if (smooth.width !== size.x || smooth.height !== size.y) smooth.setSize(size.x, size.y);
      renderer.setRenderTarget(smooth);
      renderer.clear();
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.clear();
      lay!.render(renderer);
    },
  };
}
