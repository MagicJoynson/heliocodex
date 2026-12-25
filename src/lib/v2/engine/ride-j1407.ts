// J1407b's rings crossing a star: first the whole ring system, then round to the way we saw it from Earth, then the
// spring of 2007, about eight weeks in half a minute. Sizes of the rings and the star are true to scale. How far the rings
// reach, their one clear gap and their tilt follow Kenworthy and Mamajek 2015; the star's size is from Mamajek et al. 2012.
// The ring pattern, the colours, the path across and so the graph are our own: an artist's impression.
import * as THREE from 'three/webgpu';
import { texture, vec2, vec3, float, exp, positionLocal, smoothstep, max, log2, fwidth, uniform, screenUV, length, mix } from 'three/tsl';
import { ringProfile, RING_R } from './ring-world';
import type { Ride, RideState } from './ride-80606';

/** everything here is in millions of km */
const R = RING_R / 1e9;
const SUN = 0.6957, STAR = 0.96 * SUN, TIP = (70 * Math.PI) / 180;
const PROFILE = 4096, SPAN = 95;
/** the star's path across the rings as we see them: its slope and how far off their centre it passes */
const TURN = (15 * Math.PI) / 180, OFF = 6;
/** where along that path it goes under the rings and comes out: half that length, and its middle */
const [MID, HALF] = (() => {
  const c = Math.cos(TIP), x = -OFF * Math.sin(TURN), y = OFF * Math.cos(TURN), dx = Math.cos(TURN), dy = Math.sin(TURN);
  const qa = dx * dx + (dy / c) ** 2, qb = 2 * (x * dx + (y * dy) / c ** 2), qc = x * x + (y / c) ** 2 - R * R;
  return [-qb / (2 * qa), Math.sqrt(qb * qb - 4 * qa * qc) / (2 * qa)];
})();
/** it is under the rings for eight weeks; a few days more are shown either side, so it starts and ends in the clear */
const UNDER = 28, DAYS = 31, STEPS = DAYS * 40;
/** the whole flight in seconds: face on, round to our view, then the crossing */
const LENGTH = 33, ROUND = 3, AIM = 8, CROSSED = 30;

/** where the star stands on the sheet of sky, along the rings' long way and their short, so many days from the middle */
const starAt = (day: number) => {
  const s = MID + (day / UNDER) * HALF;
  return { u: s * Math.cos(TURN) - OFF * Math.sin(TURN), v: s * Math.sin(TURN) + OFF * Math.cos(TURN) };
};

export function createRingCrossing(o: { sharp: boolean; still: boolean }): Ride {
  const prof = ringProfile();
  /** the share of the star's light that comes through, taken across the width of its disc */
  const through = (day: number) => {
    const { u, v } = starAt(day);
    let sum = 0, n = 0;
    for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
      const x = (i / 4) * STAR, y = (j / 4) * STAR;
      if (x * x + y * y > STAR * STAR) continue;
      sum += Math.exp((-0.5 * prof.at(Math.hypot(u + x, (v + y) / Math.cos(TIP)) * 1e9)) / Math.cos(TIP));
      n++;
    }
    return sum / n;
  };
  const curve: number[] = [];
  for (let i = 0; i <= STEPS; i++) curve.push(through(-DAYS + i / 20));

  const scene = new THREE.Scene(), sky = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 4000), skyCam = new THREE.PerspectiveCamera(60, 1, 1, 2e5);
  {
    let s = 41;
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

  const data = new Uint8Array(PROFILE * 4);
  for (let i = 0; i < PROFILE; i++) { data[i * 4] = Math.min(255, (prof.tau[i] / 4) * 255); data[i * 4 + 1] = prof.tint[i] * 255; data[i * 4 + 3] = 255; }
  const map = new THREE.DataTexture(data, PROFILE, 1);
  map.generateMipmaps = true;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.magFilter = THREE.LinearFilter;
  map.needsUpdate = true;

  const slant = uniform(1), dim = uniform(1);
  const mat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide });
  {
    const r = (positionLocal as any).xy.length();
    const s = texture(map, vec2(r.div(SPAN), 0.5)).level(log2(max(fwidth(r).div(SPAN).mul(PROFILE).mul(1.4), 1)));
    mat.colorNode = mix(vec3(0.34, 0.22, 0.14), vec3(0.8, 0.68, 0.5), s.g).mul(s.r.mul(1.2).add(0.45).min(1)).mul(dim);
    mat.opacityNode = float(1).sub(exp(s.r.mul(4).div(slant).mul(-0.5)));
  }
  const rings = new THREE.Mesh(new THREE.RingGeometry(6, R, 720, 1), mat);
  rings.renderOrder = 2;
  scene.add(rings);

  // the star and the light round it, painted on the screen from where it falls: what comes through the rings is what shows
  const at = uniform(new THREE.Vector2(0.5, 0.5)), size = uniform(0.004), shape = uniform(1.6), lit = uniform(1), shown = uniform(0);
  const paint = new THREE.MeshBasicNodeMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending });
  {
    const d = length((screenUV as any).sub(at).mul(vec2(shape, 1)));
    const off = d.div(size).sub(1).max(0);
    const core = smoothstep(1.35, 0.8, d.div(size));
    const glow = exp(off.mul(-0.75)).mul(0.6).add(exp(off.mul(-0.12)).mul(0.11));
    paint.colorNode = vec3(1, 0.8, 0.55).mul(core.add(glow)).mul(lit).mul(shown);
  }
  const star = new THREE.QuadMesh(paint);

  let narrow = false, aspect = 1.6, time = o.still ? (AIM + CROSSED) / 2 + 3 : 0, paused = o.still;
  const ease = (x: number) => { x = Math.max(0, Math.min(1, x)); return x * x * x * (x * (x * 6 - 15) + 10); };
  const stage = () => ({
    turn: ease((time - ROUND) / (AIM - ROUND)),
    day: -DAYS + 2 * DAYS * Math.max(0, Math.min(1, (time - AIM) / (CROSSED - AIM))),
  });
  const lightAt = (day: number) => curve[Math.max(0, Math.min(STEPS, Math.round((day + DAYS) * 20)))];

  const seen = new THREE.Vector3();
  const place = () => {
    const { turn, day } = stage(), tip = TIP * turn;
    rings.rotation.set(-tip, 0, 0);
    slant.value = Math.max(0.34, Math.cos(tip));
    dim.value = 1 - 0.55 * turn;
    // on an upright screen the long way of the rings stands nearly upright; on a wide one it lies a little aslant
    const roll = narrow ? (-60 * Math.PI) / 180 : (-9 * Math.PI) / 180;
    // a phone keeps the rings and the star above the graph, which takes its lower part
    const halfH = narrow ? R * (2.26 - 0.6 * turn) * Math.max(1, 0.46 / aspect) : Math.max((R * 1.08) / aspect, R * (1.3 - 0.62 * turn));
    cam.left = -halfH * aspect; cam.right = halfH * aspect; cam.top = halfH; cam.bottom = -halfH;
    cam.position.set(0, 0, 1000);
    cam.rotation.set(0, 0, roll);
    cam.position.addScaledVector(new THREE.Vector3(0, 1, 0).applyEuler(cam.rotation), narrow ? -halfH * 0.25 : halfH * (0.07 - 0.17 * turn));
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    const p = starAt(day);
    seen.set(p.u, p.v, 0).project(cam);
    at.value.set(0.5 + seen.x / 2, 0.5 - seen.y / 2);
    size.value = Math.max(STAR / (2 * halfH), 0.0042);
    shape.value = aspect;
    lit.value = turn > 0.98 ? lightAt(day) : 1;
    shown.value = ease((turn - 0.6) / 0.4);
    skyCam.rotation.set(tip * 0.12, 0, roll);
  };

  /** the star's light against the days, as our own ring pattern would cut it */
  const drawMap = (canvas: HTMLCanvasElement) => {
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(2, devicePixelRatio);
    if (!w) return;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    const g = canvas.getContext('2d')!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    const { day } = stage(), X = (d: number) => 52 + ((d + DAYS) / (2 * DAYS)) * (w - 64), Y = (v: number) => 30 + (1 - v) * (h - 56);
    g.font = `13px ${getComputedStyle(canvas).fontFamily}`;
    g.fillStyle = '#b8b2a6';
    g.fillText('Our drawing, not measurements', 10, 18);
    g.fillText('100%', 8, Y(1) + 4);
    g.fillText('0', 34, Y(0) + 4);
    g.fillText('31 days before', X(-DAYS), h - 8);
    g.textAlign = 'right';
    g.fillText('31 after', X(DAYS), h - 8);
    g.textAlign = 'left';
    g.strokeStyle = '#2f323c';
    g.lineWidth = 1;
    g.beginPath();
    for (const v of [1, 0]) { g.moveTo(52, Y(v)); g.lineTo(w - 12, Y(v)); }
    g.stroke();
    const trace = (upTo: number, colour: string, width: number) => {
      g.strokeStyle = colour;
      g.lineWidth = width;
      g.beginPath();
      for (let i = 0; i <= upTo; i++) (i ? g.lineTo : g.moveTo).call(g, X(-DAYS + i / 20), Y(curve[i]));
      g.stroke();
    };
    trace(STEPS, '#55565e', 1);
    trace(Math.round((day + DAYS) * 20), '#ebe6db', 1.3);
    g.strokeStyle = '#ffb347';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(X(day), Y(lightAt(day)), 5, 0, 6.3);
    g.stroke();
  };

  return {
    title: 'J1407b',
    about: 'In spring 2007 a young star, V1400 Centauri, dimmed again and again for about eight weeks, at its deepest by more than 95%. The leading explanation is something with giant rings passing in front of it. It has not been seen since, and it may not circle that star at all. The rings and star are true to scale, the gap and tilt are from the published model, and the eight weeks run about 240,000 times faster than life. We look at their side turned away from the star, which would be dark: they are lit here so you can see them. The ring pattern, colours, path and graph are an artist’s impression.',
    mapLabel: 'A graph of the star’s light as the rings pass: it falls and jumps many times, comes back in the gap, and recovers',
    state(): RideState {
      const { turn, day } = stage(), share = lightAt(day);
      return {
        when: turn < 0.3 ? 'Its rings, face on' : turn < 0.98 ? 'Turning to our view' : day >= DAYS ? 'Past the star' : share > 0.985 ? 'Before the rings reach it' : 'Crossing the star',
        rows: turn < 0.98
          ? [['Across', '180 million km'], ['', ''], ['', '']]
          : [['Light from the star', `${Math.round(share * 100)}%`], ['', ''], ['', '']],
        slowed: '',
        paused,
        rate: null,
        map: ease((turn - 0.7) / 0.3),
      };
    },
    drawMap,
    get time() { return time; },
    set time(t: number) { time = t; },
    get rate() { return 0; },
    set rate(_: number) {},
    get paused() { return paused; },
    set paused(p: boolean) { paused = p; },
    restart() { time = o.still ? (AIM + CROSSED) / 2 + 3 : 0; paused = o.still; },
    step(dt: number) { if (!paused) time = (time + dt) % LENGTH; },
    draw(renderer: THREE.WebGPURenderer, width: number, height: number) {
      narrow = width < 600 && height > width;
      aspect = width / height;
      const fov = narrow ? 88 : 60;
      if (skyCam.fov !== fov || skyCam.aspect !== aspect) { skyCam.fov = fov; skyCam.aspect = aspect; skyCam.updateProjectionMatrix(); }
      place();
      renderer.setRenderTarget(null);
      renderer.clear();
      renderer.render(sky, skyCam);
      renderer.clearDepth();
      renderer.render(scene, cam);
      star.render(renderer);
    },
  };
}
