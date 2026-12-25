// Once round WASP-12 b: from its glowing day side, past the side where it is pulled out towards its star, to the night
// side with the star behind it. Sizes of planet, star and orbit are true to scale. The colours, the stretch and the
// stream of gas are an artist's impression.
import * as THREE from 'three/webgpu';
import { vec3, vec2, uniform, normalView, positionLocal, positionViewDirection, pow, float, uv, length, smoothstep, mx_fractal_noise_float, mix, exp, fract, sin, dot, screenCoordinate } from 'three/tsl';
import { planetSurface } from './planet-surface';
import type { Ride, RideState } from './ride-80606';

const PLANET_KM = 21.3 * 6371, STAR_KM = 1.657 * 695700, APART_KM = 0.02344 * 149597870.7;
/** seconds for once round, and degrees to radians */
const LOOP = 54, D2R = Math.PI / 180;

export function createOnceRound(o: { sharp: boolean; still: boolean }): Ride {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x03040a);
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
  const grain = mx_fractal_noise_float((positionLocal as any).mul(11 / R), 4).mul(0.14).add(1);
  face.colorNode = mix(vec3(1, 0.8, 0.55), vec3(1, 0.98, 0.92), pow(mu, float(0.6))).mul(grain).mul(pow(mu, float(0.35)).mul(0.4).add(0.6));
  const disc = new THREE.Mesh(new THREE.SphereGeometry(R, 128, 96), face);
  disc.matrixAutoUpdate = false;
  disc.frustumCulled = false;
  star.add(disc);
  const halo = (size: number, colour: number[], strength: number, fall: number) => {
    const m = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const d = length((uv() as any).sub(0.5)).mul(2);
    m.colorNode = vec3(colour[0], colour[1], colour[2]);
    // a grain finer than a shade, so that the long fade does not step into rings
    const speck = fract(sin(dot(screenCoordinate.xy, vec2(12.9898, 78.233))).mul(43758.5453)).sub(0.5);
    m.opacityNode = exp(d.mul(-fall)).mul(smoothstep(1, 0.6, d)).mul(strength).add(speck.mul(0.004).mul(smoothstep(1, 0.8, d))).max(0);
    const sprite = new THREE.Sprite(m);
    sprite.scale.setScalar(size);
    star.add(sprite);
  };
  halo(R * 5, [1, 0.9, 0.7], 0.8, 5);
  halo(R * 11, [0.9, 0.72, 0.45], 0.2, 4.5);

  const look = planetSurface({ radiusKm: PLANET_KM, tempK: 2939, kind: 'dark', seed: 2, starK: 6360, sharp: o.sharp, name: 'WASP-12 b', locked: true, still: o.still });
  const world = new THREE.Group();
  scene.add(world);
  const planet = new THREE.Mesh(new THREE.SphereGeometry(1, 160, 120), look.material);
  planet.matrixAutoUpdate = false;
  planet.frustumCulled = false;
  world.add(planet);

  // gas drawn off the side facing the star, curving ahead of the planet as it falls inwards
  const stream = new THREE.Group();
  stream.matrixAutoUpdate = false;
  scene.add(stream);
  const flow = uniform(0);
  {
    const path = new THREE.CatmullRomCurve3([[1.0, 0, 0], [2.6, 0, -0.25], [5.5, 0, -1.3], [9.5, 0, -3.6], [13.5, 0, -7], [17, 0, -9.5]].map((p) => new THREE.Vector3(...p as [number, number, number])));
    for (const [wide, strength, seed] of [[0.16, 0.5, 0], [0.4, 0.2, 7]]) {
      const g = new THREE.TubeGeometry(path, 160, 1, 24, false), at = g.getAttribute('position'), c = new THREE.Vector3(), v = new THREE.Vector3();
      // thin where it leaves the planet, spreading as it goes
      for (let i = 0; i <= 160; i++) {
        path.getPointAt(i / 160, c);
        for (let j = 0; j <= 24; j++) {
          const n = i * 25 + j;
          v.fromBufferAttribute(at, n).sub(c).multiplyScalar(wide * (0.6 + (i / 160) * 3)).add(c);
          at.setXYZ(n, v.x, v.y * 0.6, v.z);
        }
      }
      const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
      const along = (uv() as any).x;
      // drawn out into long threads, with gaps between them
      const threads = mx_fractal_noise_float(vec3(along.mul(9).sub(flow).add(seed), (uv() as any).y.mul(18), float(seed)), 4);
      const clumps = pow(threads.mul(1.3).add(0.5).clamp(0, 1.4), float(2));
      const soft = pow((normalView as any).dot(positionViewDirection).abs(), float(2));
      m.colorNode = mix(vec3(1, 0.5, 0.14), vec3(0.75, 0.16, 0.03), along);
      m.opacityNode = soft.mul(clumps).mul(smoothstep(0, 0.04, along)).mul(smoothstep(1, 0.25, along)).mul(strength);
      const tube = new THREE.Mesh(g, m);
      tube.frustumCulled = false;
      stream.add(tube);
    }
  }

  // a thin red edge round the night side, so that it is a world and not a hole in the sky
  const rim = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const side = (normalView as any).dot(positionViewDirection).abs();
  rim.colorNode = vec3(0.5, 0.09, 0.02);
  rim.opacityNode = pow(smoothstep(0, 0.4, side), float(2)).mul(smoothstep(0.62, 0.4, side)).mul(0.2);
  const edge = new THREE.Mesh(new THREE.SphereGeometry(1.06, 128, 96), rim);
  edge.matrixAutoUpdate = false;
  edge.frustumCulled = false;
  world.add(edge);

  /** a wide view draws a ball away from the middle as an oval: squeeze it by the same amount the other way */
  const round = (mesh: THREE.Mesh, at: THREE.Vector3, turn: THREE.Matrix4) => {
    const u = at.clone().normalize(), e = new THREE.Vector3(0, 0, 1).addScaledVector(u, -u.z).normalize(), k = Math.max(0, -u.z) - 1;
    mesh.matrix.set(1 + k * e.x * e.x, k * e.x * e.y, k * e.x * e.z, 0, k * e.x * e.y, 1 + k * e.y * e.y, k * e.y * e.z, 0, k * e.x * e.z, k * e.y * e.z, 1 + k * e.z * e.z, 0, 0, 0, 0, 1).multiply(turn);
    mesh.matrixWorldNeedsUpdate = true;
  };

  let t = o.still ? 17 : 0, paused = o.still, narrow = false, ready = false;
  /** how far round from the day side, in degrees: it lingers on the day side and on the night side */
  const angle = () => { const u = t / LOOP; return 30 + 360 * (u - (0.6 * Math.sin(4 * Math.PI * u)) / (4 * Math.PI)); };

  const eye = new THREE.Vector3(), aim = new THREE.Vector3(), toStar = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const view = new THREE.Matrix4(), turn = new THREE.Matrix4(), stretch = new THREE.Matrix4().makeScale(1.14, 0.98, 0.98);
  const place = () => {
    const a = angle() * D2R, night = (1 - Math.cos(a)) / 2;
    const far = (narrow ? 8.6 : 5.4) + night * 0.8, high = (8 - 15 * night) * D2R;
    eye.set(Math.cos(a) * Math.cos(high), Math.sin(high), Math.sin(a) * Math.cos(high)).multiplyScalar(far);
    // look at the planet, turned part of the way to the star, so that both stay in the picture when they can
    aim.copy(eye).negate().normalize();
    toStar.set(A, 0, 0).sub(eye).normalize();
    const between = aim.angleTo(toStar), lean = Math.min(between * 0.5, (narrow ? 6 : 17) * D2R);
    if (between > 1e-3) aim.applyAxisAngle(new THREE.Vector3().crossVectors(aim, toStar).normalize(), lean);
    view.lookAt(eye, eye.clone().add(aim), up).setPosition(eye).invert();
    turn.extractRotation(view);
    world.position.set(0, 0, 0).applyMatrix4(view);
    star.position.set(A, 0, 0).applyMatrix4(view);
    sky.quaternion.setFromRotationMatrix(turn);
    stream.matrix.copy(view);
    stream.matrixWorldNeedsUpdate = true;
    const light = star.position.clone().sub(world.position).normalize();
    look.towardsStar(light.x, light.y, light.z);
    round(planet, world.position, turn.clone().multiply(stretch));
    round(disc, star.position, turn);
    round(edge, world.position, turn.clone().multiply(stretch));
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
    about: 'A giant planet so close to its star that a year lasts 26 hours, and its orbit is measurably shrinking. Here you go once round it. Sizes of planet, star and orbit are true to scale, and the day side’s warmth is measured. The colours, the stretch towards the star and the stream of gas are an artist’s impression.',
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
      flow.value = (flow.value + dt * 1.5) % 1000;
    },
    draw(renderer: THREE.WebGPURenderer, width: number, height: number, ms: number) {
      if (look.draw(renderer, ms) && !ready) { ready = true; look.material.needsUpdate = true; }
      narrow = width < 600 && height > width;
      const fov = narrow ? 62 : 42, aspect = width / height;
      if (camera.fov !== fov || camera.aspect !== aspect) { camera.fov = fov; camera.aspect = aspect; camera.updateProjectionMatrix(); }
      place();
      renderer.setRenderTarget(null);
      renderer.clear();
      renderer.render(scene, camera);
    },
  };
}
