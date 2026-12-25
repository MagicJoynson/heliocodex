// The ride past HD 80606: falling with the planet round the closest point of its orbit. Its own small scene, drawn in
// place of the map while it runs. Sizes seen are true to scale; the planet's markings and glow are an artist's
// impression. The orbit and warmth are in planet-swing.ts.
import * as THREE from 'three/webgpu';
import { vec3, vec2, uniform, normalView, normalWorld, positionLocal, positionViewDirection, pow, float, uv, length, smoothstep, mx_fractal_noise_float, mix, exp, fract, sin, dot, screenCoordinate } from 'three/tsl';
import { planetSurface } from './planet-surface';
import { SWING, swingPlace, swingWarmth, swingMeasured } from './planet-swing';

const KM_AU = 149597870.7, D2R = Math.PI / 180, PLANET_KM = 11.57 * 6371, STAR_KM = 1.066 * 695700;
/** the speeds offered, in days of the planet's time each second */
export const RIDE_RATES = [0.25, 0.5, 5];

/** what the page writes over a ride: a heading, up to three rows of label and figure, and the state of its buttons */
export type RideState = { when: string; rows: [string, string][]; slowed: string; paused: boolean; rate: number | null; /** how strongly the drawing in the corner shows */ map: number; /** a name written by something in the picture, at fractions of the screen */ tags?: { text: string; x: number; y: number; opacity: number }[] };

/** a ride or flight by a world: a scene of its own, drawn in place of the map while it runs */
export interface Ride {
  title: string;
  about: string;
  mapLabel: string;
  state(small: boolean): RideState;
  drawMap(canvas: HTMLCanvasElement): void;
  time: number;
  rate: number;
  paused: boolean;
  restart(): void;
  step(dt: number): void;
  draw(renderer: THREE.WebGPURenderer, width: number, height: number, ms: number): void;
}

export function createRide(o: { sharp: boolean; still: boolean }): Ride {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x03040a);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.3, 2e5);
  // the far sky turns as the view turns with the fall
  const sky = new THREE.Group();
  scene.add(sky);
  {
    let s = 7;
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

  // the star, its true size for how far away it is (the planet's radius is one unit)
  const star = new THREE.Group();
  scene.add(star);
  const R = STAR_KM / PLANET_KM;
  const face = new THREE.MeshBasicNodeMaterial();
  const mu = (normalView as any).dot(positionViewDirection).max(0);
  const grain = mx_fractal_noise_float((positionLocal as any).mul(9.6 / R), 4).mul(0.16).add(1);
  face.colorNode = mix(vec3(1, 0.62, 0.25), vec3(1, 0.95, 0.82), pow(mu, float(0.6))).mul(grain).mul(pow(mu, float(0.35)).mul(0.5).add(0.5));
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
    return sprite;
  };
  halo(R * 8, [1, 0.72, 0.38], 1.1, 5.2);
  halo(R * 22, [0.9, 0.45, 0.18], 0.35, 4.5);
  const spark = halo(1, [1, 0.93, 0.8], 1.6, 4); // keeps it a bright point when it is far

  // the planet
  const look = planetSurface({ radiusKm: PLANET_KM, tempK: 160, kind: 'gas', seed: 5, starK: 5565, sharp: o.sharp, name: 'HD 80606 b', locked: false, still: o.still });
  const world = new THREE.Group();
  scene.add(world);
  const planet = new THREE.Mesh(new THREE.SphereGeometry(1, 160, 120), look.material);
  const sunAt = uniform(new THREE.Vector3(1, 0, 0)), heat = uniform(0);
  const em = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  // the winds carry the hottest air round from the point under the star, here towards the side we see
  const hotAt = uniform(new THREE.Vector3(1, 0, 0));
  const day = smoothstep(-0.25, 0.95, (normalWorld as any).dot(hotAt));
  const bands = mx_fractal_noise_float((positionLocal as any).mul(vec3(2.4, 8, 2.4)), 4).mul(0.7).add(0.85);
  // a hot giant shines dimly all over, and fiercely where the star is cooking it
  em.colorNode = mix(vec3(0.6, 0.05, 0.012), vec3(1.4, 0.72, 0.18), smoothstep(0.1, 0.9, heat.mul(day))).mul(bands);
  em.opacityNode = pow(heat, float(1.4)).mul(day.mul(0.75).add(0.25)).min(1);
  const ember = new THREE.Mesh(new THREE.SphereGeometry(1.002, 160, 120), em);
  const rim = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const facing = (normalView as any).dot(positionViewDirection).abs();
  rim.colorNode = vec3(1.0, 0.46, 0.16);
  rim.opacityNode = pow(smoothstep(0, 0.42, facing), float(3)).mul(smoothstep(0.62, 0.42, facing)).mul(heat.mul(0.8).add(0.2)).mul(smoothstep(-0.2, 0.7, (normalWorld as any).dot(sunAt))).mul(1.3);
  const edge = new THREE.Mesh(new THREE.SphereGeometry(1.09, 128, 96), rim);
  for (const m of [planet, ember, edge]) {
    m.matrixAutoUpdate = false;
    m.frustumCulled = false;
    world.add(m);
  }
  /** a wide view draws a ball away from the middle as an oval: squeeze it by the same amount the other way */
  const round = (mesh: THREE.Mesh, at: THREE.Vector3, spin = 0) => {
    const u = at.clone().normalize(), e = new THREE.Vector3(0, 0, 1).addScaledVector(u, -u.z).normalize(), k = -u.z - 1;
    mesh.matrix.set(1 + k * e.x * e.x, k * e.x * e.y, k * e.x * e.z, 0, k * e.x * e.y, 1 + k * e.y * e.y, k * e.y * e.z, 0, k * e.x * e.z, k * e.y * e.z, 1 + k * e.z * e.z, 0, 0, 0, 0, 1).multiply(new THREE.Matrix4().makeRotationY(spin));
    mesh.matrixWorldNeedsUpdate = true;
  };
  // directions in the view: degrees right of and above the middle
  const way = (az: number, el: number) => new THREE.Vector3(Math.tan(az * D2R), Math.tan(el * D2R), -1).normalize();

  let days = o.still ? 0 : -4, rate = 0.5, paused = o.still, narrow = false, ready = false;
  /** near the closest point time slows by itself, so the pass can be seen */
  const eff = () => {
    const low = Math.min(rate, 0.125), x = Math.max(0, Math.min(1, (Math.abs(days) - 0.2) / 1.3));
    return Math.exp(Math.log(low) + (Math.log(rate) - Math.log(low)) * x * x * (3 - 2 * x));
  };

  const place = () => {
    const q = swingPlace(days), T = swingWarmth(days);
    // round the orbit, -pi far out before, 0 at closest, +pi far out after
    const turn = Math.atan2(q.z, q.x), s = Math.tanh(turn / 1.25), mid = 1 - s * s;
    // the star sweeps across above, as the planet slides the other way beneath it
    const sAz = narrow ? 9 * s : 25 * s, sEl = narrow ? 8 + 4 * mid : 1 + 9.5 * mid;
    const pAz = narrow ? -6 * s : -17 * s, pEl = narrow ? -9.5 : -10 - 1.5 * mid;
    star.position.copy(way(sAz, sEl)).multiplyScalar((q.r * KM_AU) / PLANET_KM);
    world.position.copy(way(pAz, pEl)).multiplyScalar(1 / Math.sin((narrow ? 8 : 8.6) * D2R));
    spark.scale.setScalar(((q.r * KM_AU) / PLANET_KM) * 0.035);
    // the sky turns with the line to the star, which sweeps most of a turn in two days
    sky.rotation.y = -turn - sAz * D2R;
    const toStar = star.position.clone().sub(world.position).normalize();
    look.towardsStar(toStar.x, toStar.y, toStar.z);
    sunAt.value.copy(toStar);
    hotAt.value.copy(toStar).addScaledVector(world.position.clone().negate().normalize(), 0.75).normalize();
    heat.value = Math.max(0, Math.min(1, (T - 450) / (1313 - 450)));
    round(disc, star.position);
    round(planet, world.position, (days * 2 * Math.PI) / 1.7);
    round(ember, world.position);
    round(edge, world.position);
  };

  const words = (v: number) => (v >= 1 ? `${+v.toFixed(v < 3 ? 1 : 0)} days` : `${Math.round(v * 24)} hours`);
  const state = (small: boolean): RideState => {
    const q = swingPlace(days), a = swingPlace(days - 0.005), b = swingPlace(days + 0.005);
    const v = (Math.hypot(b.x - a.x, b.z - a.z) * KM_AU) / (0.01 * 86400), hours = Math.round(Math.abs(days) * 24), side = days < 0 ? 'before' : 'after', now = eff();
    const warmth = `${(Math.round((swingWarmth(days) - 273) / 10) * 10).toLocaleString('en-GB')} °C`, measured = swingMeasured(days);
    return {
      when: hours === 0 ? 'Closest to its star' : hours >= 48 ? `${Math.round(Math.abs(days))} days ${side} closest` : `${hours} ${hours === 1 ? 'hour' : 'hours'} ${side} closest`,
      rows: [
        ['From its star', `${Math.round(q.r * 149.5979)} million km`],
        ['Speed', small ? '' : `${Math.round(v)} km a second`],
        [small ? (measured ? 'Day side, from Webb' : 'Day side, worked out') : measured ? 'Day side warmth, measured by Webb' : 'Day side warmth, worked out', warmth],
      ],
      slowed: !paused && now < rate * 0.97 ? (small ? `Slowed: ${words(now)}` : `Slowed near the closest point: ${words(now)} a second`) : '',
      paused,
      rate,
      map: 1,
    };
  };

  /** the whole orbit seen from above, a dot for each day, and where we are on it */
  const drawMap = (canvas: HTMLCanvasElement) => {
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(2, devicePixelRatio);
    if (!w) return;
    if (canvas.width !== Math.round(w * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    const g = canvas.getContext('2d')!, small = w < 200;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    const room = small ? 44 : 92, k = (w - 12 - room) / (SWING.far + SWING.near), sx = 8 + SWING.far * k, sy = h / 2;
    const at = (d: number) => { const q = swingPlace(d); return [sx + q.x * k, sy - q.z * k]; };
    g.strokeStyle = '#5a6072';
    g.lineWidth = 1;
    g.beginPath();
    for (let t = -SWING.period / 2; t <= SWING.period / 2; t += Math.abs(t) < 4 ? 0.02 : 0.25) { const [x, y] = at(t); if (t === -SWING.period / 2) g.moveTo(x, y); else g.lineTo(x, y); }
    g.stroke();
    g.fillStyle = '#ebe6db';
    for (let t = -55; t <= 55; t++) { const [x, y] = at(t); g.beginPath(); g.arc(x, y, small ? 0.9 : 1.4, 0, 6.3); g.fill(); }
    g.fillStyle = '#ffe2a8';
    g.beginPath();
    g.arc(sx, sy, small ? 3 : 4.5, 0, 6.3);
    g.fill();
    g.fillStyle = '#b8b2a6';
    g.font = `13px ${getComputedStyle(canvas).fontFamily}`;
    g.textBaseline = 'middle';
    g.fillText(small ? 'star' : 'its star', sx + SWING.near * k + (small ? 10 : 14), sy);
    const [x, y] = at(days);
    g.strokeStyle = '#ffb347';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(x, y, small ? 4 : 6, 0, 6.3);
    g.stroke();
  };

  return {
    title: 'HD 80606 b',
    about: 'A giant on an orbit stretched like a comet’s, 111 days round. Here you fall with it past its star. The Webb telescope measured the day side’s warmth from 11 hours before the closest point to 7 hours after, in November 2022; the rest is worked out. Sizes seen are true to scale. The planet’s markings and glow are an artist’s impression, with the hottest glow turned part way towards you.',
    mapLabel: 'The whole orbit seen from above, with a dot for each day near the star and a ring where the planet is now',
    state,
    drawMap,
    get time() { return days; },
    set time(d: number) { days = d; },
    get rate() { return rate; },
    set rate(r: number) { rate = r; },
    get paused() { return paused; },
    set paused(p: boolean) { paused = p; },
    /** from the start again, as when first stepped aboard */
    restart() { days = o.still ? 0 : -4; rate = 0.5; paused = o.still; },
    step(dt: number) {
      if (paused) return;
      days += eff() * dt;
      if (days > 3.5) days = -4;
    },
    draw(renderer: THREE.WebGPURenderer, width: number, height: number, ms: number) {
      // the planet's surface is painted a part at a time; until then it is a plain lit ball
      look.prime(renderer);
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
