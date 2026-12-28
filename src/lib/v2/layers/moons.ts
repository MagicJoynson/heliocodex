import * as THREE from 'three/webgpu';
import { cameraPosition, instancedBufferAttribute, uv, vec4, vec3, float, exp, dot, sub, max, uniform, normalWorld, texture, userData, min, mix, smoothstep, positionLocal, normalView, positionViewDirection, positionWorld, step, modelWorldMatrix, normalize, cross } from 'three/tsl';
import type { Body, Layer } from '../engine/index';
import type { KeplerOrbit } from '../atlas/types';
import { keplerPath, keplerPosition, eclToEngine } from '../atlas/kepler';
import { holdMoon } from '../engine/moon-glow';
import { createIoPlumes, createPlumes } from '../engine/plumes';

/**
 * Every moon in the solar system, where it really is on the engine's clock.
 *
 * Far off, a moon is a point of light, as bright as it would truly look from where the camera is:
 * its size, how far it is from the Sun and from you, and how much of its lit side faces you.
 * Close enough to show a disc, it becomes a plain lit ball (until the engine draws that moon's own
 * ground, when `hide(id)` takes it out of this layer).
 *
 * Two things here are aids, not sights, and the page must say so where it turns them on:
 *   - orbit lines, drawn for the planet you are near (only the moons with a measured size);
 *   - markers: with `setMarkers(true)` the moons of that planet too faint to see are given a
 *     small dim dot and a faint orbit line anyway, so all 292 of Saturn's drawn moons can be found.
 *
 * Sizes that nobody has measured are assumed to be 2 km across for the brightness sum, and those
 * moons are never drawn as discs.
 */

const KM = 1000;
const AU = 149_597_870_700;
const SEGMENTS = 320;
const ASSUMED_RADIUS_KM = 1; // 2 km across, for moons known only as a point of light
/**
 * Global maps for the moons that have one, fetched only when you first come near that moon. Each is a
 * NASA or USGS mosaic of real spacecraft pictures (credited on the sources page), with longitude 0, the
 * middle of the side facing the planet, at the picture's left edge. All of these moons keep one face to
 * their planet, so the map is turned to face it.
 */
const MAPS: Record<string, string> = {
  moon: '/textures/moons/moon.webp', io: '/textures/moons/io.webp', europa: '/textures/moons/europa.webp',
  ganymede: '/textures/moons/ganymede.webp', callisto: '/textures/moons/callisto.webp', titan: '/textures/moons/titan.webp',
  enceladus: '/textures/moons/enceladus.webp', dione: '/textures/moons/dione.webp', rhea: '/textures/moons/rhea.webp',
  mimas: '/textures/moons/mimas.webp', tethys: '/textures/moons/tethys.webp', iapetus: '/textures/moons/iapetus.webp',
  triton: '/textures/moons/triton.webp', phobos: '/textures/moons/phobos.webp', charon: '/textures/moons/charon.webp',
};
/** moons that go round backwards: their north pole, by the IAU's rule for moons, is the far side of the orbit's pole */
const BACKWARDS = new Set(['triton']);
const ALBEDO = 0.2; // a middling grey, for moons with no figure below
/**
 * How much of the light falling on it each large moon throws back (visual geometric albedo), from NASA's
 * planetary and satellite fact sheets (nssdc.gsfc.nasa.gov/planetary/factsheet). It sets how bright the moon's
 * point of light is, and the brightness its map is brought to.
 */
const ALBEDOS: Record<string, number> = {
  moon: 0.12, phobos: 0.07, deimos: 0.08, io: 0.62, europa: 0.68, ganymede: 0.44, callisto: 0.19, mimas: 0.6,
  enceladus: 1.0, tethys: 0.8, dione: 0.7, rhea: 0.7, titan: 0.22, triton: 0.72, charon: 0.42,
};
/**
 * Each map is a mosaic with its own stretch of greys, so as they come Ganymede's is nearly as dark as Callisto's,
 * though Ganymede throws back more than twice as much light. These bring each map to its moon's albedo (the
 * average of the map in plain light times this is 0.85 of the albedo, less for the brightest, whose pale
 * ground would otherwise be cut off flat white). Work them out again if a map changes. The Moon, which is
 * seen beside no other, and Titan's ground, which is seen through haze, are left as they are.
 */
const MAP_GAIN: Record<string, number> = {
  io: 2.0, europa: 1.85, ganymede: 4.9, callisto: 3.3, enceladus: 5.5, mimas: 2.1, tethys: 2.4, dione: 2.2,
  rhea: 2.3, iapetus: 1.2, triton: 1.9, charon: 1.5, phobos: 0.7,
};

type V3 = [number, number, number];

/**
 * How a moon stands at a moment: x towards its planet (longitude 0 of its map), y its north pole, z to match.
 * Every moon with a map here keeps one face to its planet.
 */
export function moonFrame(id: string, orbit: KeplerOrbit, parent: string, jd: number, out: THREE.Quaternion): THREE.Quaternion {
  const now = keplerPosition(orbit, parent, jd, [0, 0, 0]), soon = keplerPosition(orbit, parent, jd + 0.02, [0, 0, 0]);
  const at = eclToEngine(now[0], now[1], now[2], [0, 0, 0]), vel = eclToEngine(soon[0] - now[0], soon[1] - now[1], soon[2] - now[2], [0, 0, 0]);
  const x = new THREE.Vector3(-at[0], -at[1], -at[2]).normalize();
  const y = new THREE.Vector3(...(at as V3)).cross(new THREE.Vector3(...(vel as V3))).normalize();
  if (BACKWARDS.has(id)) y.negate();
  y.addScaledVector(x, -y.dot(x)).normalize();
  return out.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, new THREE.Vector3().crossVectors(x, y)));
}

interface Entry {
  body: Body;
  orbit: KeplerOrbit;
  parent: string;
  radiusM: number;
  measured: boolean;
  line?: THREE.Line;
  lineJd: number;
  hidden: boolean;
  /** False when nobody can say where on its orbit the moon is today: it gets a line and no point. */
  placed: boolean;
}

export interface MoonsLayer extends Layer {
  /** Mark the faint moons of the planet you are near with a dim dot. Off by default. */
  setMarkers(on: boolean): void;
  /** Show or hide the orbit lines. On by default. */
  setOrbits(on: boolean): void;
  /** Fetch a moon's map now: a trip to it has begun. */
  want(id: string): void;
  /** False while a moon's map is still on its way. */
  ready(id: string): boolean;
  /** A composed view from this moon (null when it is over): its ball is drawn finely, and no moon is shown as a glint. */
  composed(from: string | null): void;
  /** Draw unresolved moons as small sharp discs, not points with a glow. */
  crisp(on: boolean): void;
  /** Show Titan's ground in place of its haze, or put the haze back. */
  setGround(on: boolean): void;
  /** Stop drawing one moon here, because the engine is now drawing its real surface. */
  hide(id: string, hidden?: boolean): void;
  /** The texture a moon's map is in, once its usual map has arrived. */
  map(id: string): THREE.Texture | undefined;
  /** Tell the layer how tall the view is in CSS pixels and its vertical field of view, for sizing. */
  resize(heightPx: number, fovDeg: number): void;
  /** How many moons the layer holds. */
  readonly count: number;
}

/** the radius on screen, in CSS pixels, from which a moon's full map is fetched */
const FULL_AT = 20;

export function createMoonsLayer(bodies: Body[]): MoonsLayer {
  const moons: Entry[] = bodies
    .filter((b) => b.kind === 'moon' && b.parent && b.orbit.type === 'kepler')
    .map((b) => ({
      body: b, orbit: b.orbit as KeplerOrbit, parent: b.parent!, measured: b.meanRadiusKm !== undefined,
      radiusM: (b.meanRadiusKm ?? ASSUMED_RADIUS_KM) * KM, lineJd: NaN, hidden: false, placed: !!(b.orbit as KeplerOrbit).fit,
    }));
  const n = moons.length;
  const parents = [...new Set(moons.map((m) => m.parent))];
  // how far out each planet's moons reach, to decide which planet you are "near"
  const reach = new Map(parents.map((p) => [p, Math.max(...moons.filter((m) => m.parent === p).map((m) => m.orbit.aKm * (1 + m.orbit.e))) * KM]));

  // each planet's radius, for its shadow: a moon that passes behind its planet goes dark, as the real ones do
  const parentR = new Map(parents.map((p) => [p, (bodies.find((b) => b.id === p)?.meanRadiusKm ?? 0) * KM]));
  const SUN_R = 695_700_000;

  const group = new THREE.Group();
  group.name = 'moons';
  let markers = false, orbits = true, viewH = 900, fov = 55;

  // ---- points of light: one instanced sprite, as the engine's stars are drawn
  const pos = new Float32Array(n * 3);
  const look = new Float32Array(n * 4); // rgb premultiplied by brightness, and size in CSS px
  const posAttr = new THREE.InstancedBufferAttribute(pos, 3);
  const lookAttr = new THREE.InstancedBufferAttribute(look, 4);
  posAttr.setUsage(THREE.DynamicDrawUsage);
  lookAttr.setUsage(THREE.DynamicDrawUsage);
  const pmat = new THREE.PointsNodeMaterial({ transparent: true, depthTest: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: false });
  pmat.positionNode = instancedBufferAttribute(posAttr);
  const c = instancedBufferAttribute(lookAttr) as unknown as ReturnType<typeof vec4>;
  pmat.sizeNode = c.w.abs(); // (a size below nought asks for the small flat disc of a moon that is crossing its planet)
  const d = sub(uv(), 0.5);
  const r2 = dot(d, d).mul(4);
  const fall = exp(r2.mul(-5)).add(exp(r2.mul(-1.2)).mul(0.25)).mul(max(float(0), float(1).sub(r2)));
  // beside a great planet seen large, soft points read as blurred stars: there they are drawn as small sharp discs
  const crisp = uniform(0);
  const disc = max(float(0), float(1).sub(r2)).mul(3).min(1);
  pmat.colorNode = vec4(c.xyz.mul(mix(fall, disc, max(crisp, step(c.w, 0)))), 1);
  const points = new THREE.Sprite(pmat);
  points.count = n;
  points.frustumCulled = false;
  points.renderOrder = 3;
  group.add(points);

  // ---- discs: plain lit balls for moons with a measured size, once they are more than a dot
  const sunDir = uniform(new THREE.Vector3(1, 0, 0));
  // for Enceladus, seen against the Sun: the way to Saturn, how much of its light falls there, and how far round we are
  const saturnDir = uniform(new THREE.Vector3(1, 0, 0)), saturnShine = uniform(0), against = uniform(0);
  // Io's night side by the light of Jupiter: Jupiter fills about 19 degrees of its sky and sends back about half the
  // light that falls on it, so when full it gives about a seventieth of what the Sun does
  const jupiterDir = uniform(new THREE.Vector3(1, 0, 0)), jupiterShine = uniform(0);
  const enceladusSkin = (ground: any) => {
    const facingUs = (normalView as any).dot(positionViewDirection as any).abs();
    // (drawn: a hairline of light along the edge nearest the Sun, as ice grains and a bright limb show when backlit)
    const sunward = max(float(0), dot(normalWorld, sunDir).add(0.35));
    const hair = smoothstep(float(0.72), float(1), float(1).sub(facingUs)).mul(sunward).mul(against).mul(0.9);
    const shine = max(float(0), dot(normalWorld, saturnDir)).mul(saturnShine);
    // as white as it is: the brightest ground rolls off softly rather than cutting to flat white
    const day = ground.mul(MAP_GAIN.enceladus).mul(lit.pow(0.8)).mul(0.97), over = max(vec3(0), day.sub(0.7));
    const soft = min(day, vec3(0.7)).add(vec3(1).sub(exp(over.div(-0.3))).mul(0.3));
    return soft.add(ground.mul(shine.add(0.004))).add(vec3(0.75, 0.8, 0.86).mul(hair).mul(userData('shade', 'float') as unknown as ReturnType<typeof float>));
  };
  // A world with no air darkens steadily towards the edge of day, as the Sun gets lower. Its brightest ground rolls off
  // softly: cut flat at white it stayed bright almost to that edge, which then looked like a ruled line. `dim` is the light
  // its night side still has
  const airless = (ground: any, dim: any) => {
    const day = ground.mul(lit.mul(smoothstep(float(0), float(0.55), lit).mul(0.85).add(0.15))).mul(0.97), over = max(vec3(0), day.sub(0.6));
    return min(day, vec3(0.6)).add(vec3(1).sub(exp(over.div(-0.4))).mul(0.4)).add(ground.mul(dim));
  };
  const bmat = new THREE.MeshBasicNodeMaterial();
  // each ball carries how much sunlight reaches it (1, or less while it is inside its planet's shadow)
  const lit = max(float(0), dot(normalWorld, sunDir)).mul(userData('shade', 'float') as unknown as ReturnType<typeof float>);
  // a soft edge to the lit side, and the faintest glow on the night side so the ball has a shape
  bmat.colorNode = vec3(0.56, 0.55, 0.53).mul(lit.mul(0.97).add(0.012));
  // Our own Moon as the eye has it: the dusty ground sends light back so that the face is nearly as bright at its
  // edge as in the middle, and the fresh craters come near white. A soft shoulder keeps the brightest from burning out.
  // The same at every height: handing over to a plainer shading on the way in turned the sunlit ground dark grey just
  // as it filled the screen. Only a view from the Moon's own ground keeps the plain shading, which leaves the thing
  // in its sky the brightest.
  const eye = uniform(1);
  let fromOurMoon = false;
  // our Moon's ground turns the light by its measured slopes (NASA LOLA): red is the rise to the east, green to the north.
  // The ragged edge of day that this gives needs none of the easing that hides a ruled line on a smooth ball
  let slopes: THREE.Texture | null = null;
  const slopesIn = uniform(0);
  const roughLit = () => {
    slopes ??= new THREE.TextureLoader().load('/textures/moons/moon-slopes.jpg', () => { slopesIn.value = 1; });
    slopes.wrapS = THREE.RepeatWrapping;
    const n = normalWorld as any, pole = normalize((modelWorldMatrix as any).mul(vec4(0, 1, 0, 0)).xyz);
    const east = normalize((cross as any)(pole, n).add(vec3(1e-5, 0, 0))), north = (cross as any)(n, east);
    const s = (texture(slopes, uv()) as any).rg.mul(255 / 180).sub(128 / 180).mul(slopesIn)
      // (the flat map is pinched to a point at each pole, where slopes would draw a starburst: they fade out there)
      .mul(smoothstep(float(0.966), float(0.993), (dot(n, pole) as any).abs()).oneMinus());
    const tilted = normalize(n.sub(east.mul(s.x)).sub(north.mul(s.y)));
    // (a peak past the edge of day can catch the Sun, but not far past it)
    return max(float(0), dot(tilted, sunDir)).mul(smoothstep(float(-0.03), float(0.05), dot(n, sunDir))).mul(userData('shade', 'float') as any);
  };
  // (off for a view from the Moon's own ground, which stays as it was)
  const relief = uniform(1);
  const shadeMoon = (ground: any, l: any, rough: boolean) => {
    // (eased over the last of the lit side, as for the other moons: straight, this ends in a ruled line. With the
    // relief the night side keeps only a trace of earthshine, well below the day, as in photographs)
    const c = ground.mul(l.pow(0.55).mul(smoothstep(float(0), float(rough ? 0.16 : 0.45), l)).mul(0.97).add(rough ? 0.006 : 0.012)).mul(2.3), over = max(vec3(0), c.sub(0.7));
    const whole = min(c, vec3(0.7)).add(vec3(1).sub(exp(over.div(-0.3))).mul(0.3));
    return mix(ground.mul(l.mul(smoothstep(float(0), float(rough ? 0.3 : 0.55), l).mul(rough ? 0.6 : 0.85).add(rough ? 0.4 : 0.15)).mul(0.97).add(0.012)), whole, eye);
  };
  const asTheEyeSeesIt = (ground: any) => mix(shadeMoon(ground, lit, false), shadeMoon(ground, roughLit(), true), relief);
  // a ball drawn in latitude and longitude, turned so the map's left edge sits on +x, towards the planet
  const ballGeo = new THREE.SphereGeometry(1, 128, 64).rotateY(Math.PI);
  const balls = new Map<string, THREE.Mesh>();
  let fineBall: THREE.SphereGeometry | null = null, plain = false;
  // a moon's map comes in two goes. A copy a few KB long is fetched the first time it shows as a disc, so that there is
  // always a surface to see. The full map waits until the disc is FULL_AT pixels in radius, about half the size at which
  // the small copy looks soft, or until the moon is where you are going: opening on Saturn, its moons are dots
  const mapped = new Map<string, { mat: THREE.MeshBasicNodeMaterial; state: 'idle' | 'loading' | 'done'; tex?: THREE.Texture; small?: boolean; full?: boolean }>();
  const wear = (id: string, t: THREE.Texture) => {
    const e = mapped.get(id)!;
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = THREE.RepeatWrapping;
    e.tex?.dispose();
    e.tex = t; e.mat.colorNode = id === 'enceladus' ? enceladusSkin(texture(t, uv()).rgb) : id === 'moon' ? asTheEyeSeesIt(texture(t, uv()).rgb) : airless(texture(t, uv()).rgb.mul(MAP_GAIN[id] ?? 1), id === 'io' ? max(float(0), dot(normalWorld, jupiterDir)).mul(jupiterShine).add(0.0015) : float(0.012)); e.mat.needsUpdate = true;
  };
  function wantSmall(id: string) {
    const e = mapped.get(id);
    if (!e || e.small || e.full) return;
    e.small = true;
    new THREE.TextureLoader().load(MAPS[id].replace('/moons/', '/moons/tiny/'), (t) => { if (e.full) t.dispose(); else wear(id, t); });
  }
  function wantMap(id: string) {
    const e = mapped.get(id);
    if (!e || e.state !== 'idle') return;
    wantSmall(id);
    e.state = 'loading';
    new THREE.TextureLoader().load(MAPS[id], (t) => { e.full = true; wear(id, t); e.state = 'done'; }, undefined, () => { e.state = 'done'; });
  }
  for (const m of moons) {
    if (!m.measured) continue;
    let material: THREE.MeshBasicNodeMaterial = bmat;
    if (MAPS[m.body.id]) { material = new THREE.MeshBasicNodeMaterial(); material.colorNode = bmat.colorNode; mapped.set(m.body.id, { mat: material, state: 'idle' }); }
    const mesh = new THREE.Mesh(ballGeo, material);
    mesh.scale.setScalar(m.radiusM);
    mesh.visible = false;
    mesh.frustumCulled = false;
    mesh.name = m.body.id;
    mesh.userData.shade = 1;
    balls.set(m.body.id, mesh);
    group.add(mesh);
    if (m.body.id === 'enceladus') {
      const jets = createPlumes(sunDir, userData('shade', 'float'));
      jets.traverse((o) => (o.userData = mesh.userData)); // (one shadow for the moon, its jets and their haze)
      mesh.add(jets);
    }
    if (m.body.id === 'io') {
      const plumes = createIoPlumes(sunDir, userData('shade', 'float'));
      plumes.traverse((o) => (o.userData = mesh.userData));
      mesh.add(plumes);
    }
  }

  // ---- Titan's air. Its haze hides the ground from every eye, so what you arrive at is a soft orange globe with a thin blue
  // layer at its edge: our drawing, coloured after Cassini's natural-colour photograph. The map stays for those who ask
  const HAZE_R = 1.05; // the top of the thick haze, about 130 km above the ground
  let ground = false;
  const facing = (normalView as any).dot(positionViewDirection as any).abs();
  const shadeHere = userData('shade', 'float') as unknown as ReturnType<typeof float>;
  // (the haze thins away at the edge rather than ending, so the material is see-through there)
  const hazeMat = new THREE.MeshBasicNodeMaterial({ transparent: true });
  {
    const north = (positionLocal as any).normalize().y;
    // yellow in the south and middle, warmer across the northern half, with the darker hood over the pole. The edge
    // only darkens and turns a little brown, as in Cassini's picture
    const warm = smoothstep(-0.4, 0.45, north);
    const tone = mix(mix(vec3(0.95, 0.57, 0.12), vec3(1.05, 0.47, 0.09), warm), vec3(0.6, 0.3, 0.08), smoothstep(0.8, 0.99, north));
    const brown = mix(vec3(0.82, 0.72, 0.68), vec3(1, 1, 1), smoothstep(0.15, 0.75, facing));
    // the thick air carries the light a little way past the line between day and night, fading slowly into it
    const day = smoothstep(-0.3, 0.8, dot(normalWorld, sunDir)).mul(shadeHere);
    const limb = smoothstep(0, 0.85, facing).mul(0.6).add(0.4);
    // (seen from the night side the sliver of day scatters the light forward: a clear crescent, not a dim one)
    const forward = smoothstep(0.35, 0.75, dot((positionWorld as any).sub(cameraPosition).normalize(), sunDir)).mul(smoothstep(-0.12, 0.3, dot(normalWorld, sunDir))).mul(shadeHere);
    hazeMat.colorNode = tone.mul(brown).mul(day.mul(limb).add(forward.mul(0.8)).add(0.003)) as any;
    hazeMat.opacityNode = smoothstep(0, 0.52, facing);
  }
  // the blue layer: a thin, faint line just outside the haze wherever sunlight reaches, fading to black on the outside
  const rimMat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const RIM = 1.028;
  {
    // how far from the middle of the globe this line of sight passes, in radii of the haze
    const out = float(1).sub(facing.mul(facing)).max(0).sqrt().mul(RIM);
    const beyond = float(1).sub(smoothstep(0.992, RIM, out));
    const veil = smoothstep(0.95, 0.992, out).mul(beyond.mul(beyond));
    const day = smoothstep(-0.35, 0.45, (normalWorld as any).dot(sunDir)).mul(shadeHere);
    // from behind, the haze throws the sunlight forward and the whole edge lights up, as Cassini saw it
    const behind = smoothstep(0.45, 0.82, dot((positionWorld as any).sub(cameraPosition).normalize(), sunDir));
    const glow = mix(vec3(0.9, 0.42, 0.1), vec3(0.45, 0.62, 0.85), smoothstep(0.975, 1.01, out)).mul(smoothstep(0.93, 0.975, out).mul(beyond)).mul(behind).mul(shadeHere);
    rimMat.colorNode = vec4(vec3(0.013, 0.034, 0.068).mul(veil).mul(day).add(glow.mul(0.85)), 1);
  }
  const titan = balls.get('titan');
  const rim = new THREE.Mesh(ballGeo, rimMat);
  rim.scale.setScalar(RIM);
  rim.frustumCulled = false;
  rim.userData.shade = 1;
  const mapMat = titan?.material as THREE.Material | undefined;
  const titanR = moons.find((m) => m.body.id === 'titan')?.radiusM ?? 0;
  function dress() {
    if (!titan || !mapMat) return;
    titan.material = ground ? mapMat : hazeMat;
    titan.scale.setScalar(titanR * (ground ? 1 : HAZE_R));
    rim.visible = !ground;
  }
  titan?.add(rim);
  if (titan) titan.renderOrder = 1;
  rim.renderOrder = 2;
  dress();

  // ---- orbit lines, made for one planet at a time
  const lineGroup = new THREE.Group();
  group.add(lineGroup);
  const lineOpacity = uniform(0);
  const mkLine = (strong: boolean) => {
    const m = new THREE.LineBasicNodeMaterial({ transparent: true, depthTest: true, depthWrite: false });
    m.colorNode = vec3(0.62, 0.64, 0.72);
    m.opacityNode = lineOpacity.mul(strong ? 0.15 : 0.03);
    return m;
  };
  const strongLine = mkLine(true), faintLine = mkLine(false);
  let lineParent = '';

  function buildLines(parent: string, jd: number) {
    for (const m of moons) {
      if (m.parent !== parent) continue;
      // an orbit turns slowly; redraw it when the clock has moved a month (sooner for the fastest moons)
      // (Earth's Moon is drawn from its real track, which is only true near the date: every three days)
      const stale = !(Math.abs(jd - m.lineJd) < (m.orbit.theory ? 3 : Math.min(30, Math.max(0.5, m.orbit.periodDays * 20))));
      if (m.line && !stale) continue;
      const path = keplerPath(m.orbit, parent, jd, SEGMENTS);
      // one extra point, back at the start, closes the ring (this renderer has no line loop)
      const arr = new Float32Array((SEGMENTS + 1) * 3);
      const p: V3 = [0, 0, 0];
      for (let k = 0; k <= SEGMENTS; k++) {
        const s = (k % SEGMENTS) * 3;
        eclToEngine(path[s], path[s + 1], path[s + 2], p);
        arr[k * 3] = p[0] * KM; arr[k * 3 + 1] = p[1] * KM; arr[k * 3 + 2] = p[2] * KM;
      }
      if (!m.line) {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
        m.line = new THREE.Line(g, m.measured ? strongLine : faintLine);
        m.line.frustumCulled = false;
        m.line.renderOrder = 2;
        lineGroup.add(m.line);
      } else {
        (m.line.geometry.getAttribute('position') as THREE.BufferAttribute).set(arr).needsUpdate = true;
      }
      m.lineJd = jd;
    }
    // the hundreds of small outer moons would bury everything: their orbits show only with the markers
    for (const m of moons) if (m.line && !m.measured) m.line.visible = markers;
  }
  function dropLines() {
    for (const m of moons) {
      if (!m.line) continue;
      lineGroup.remove(m.line);
      m.line.geometry.dispose();
      m.line = undefined; m.lineJd = NaN;
    }
  }

  const ecl: V3 = [0, 0, 0], off: V3 = [0, 0, 0];

  function update(rel: (id: string) => V3 | null, timeJd: number, at?: string): boolean {
    // (seen from Juno the big moons would outshine Jupiter, a small disc beside them, so their glow is turned down there)
    const hush = at === 'craft:juno';
    // how far off our Moon is: plain shading up to about a third of its radius above the ground, the whole-Moon shading from two radii
    const sun = rel('sun');
    if (sun) { const l = Math.hypot(sun[0], sun[1], sun[2]) || 1; sunDir.value.set(sun[0] / l, sun[1] / l, sun[2] / l); }
    const pxPerRad = viewH / (2 * Math.tan((fov * Math.PI) / 360));

    // which planet are we near? the closest one, counted in units of how far its moons reach
    let near = '', nearScore = Infinity;
    const prel = new Map<string, V3 | null>();
    for (const p of parents) {
      const r = rel(p);
      prel.set(p, r);
      if (!r) continue;
      const score = Math.hypot(r[0], r[1], r[2]) / reach.get(p)!;
      if (score < nearScore) { nearScore = score; near = p; }
    }
    // lines and markers fade in as you come within a few system-widths of the planet
    const focus = near ? 1 - Math.min(1, Math.max(0, (nearScore - 6) / 14)) : 0;

    if (orbits && focus > 0 && near) {
      if (lineParent !== near) { dropLines(); lineParent = near; }
      buildLines(near, timeJd);
      const r = prel.get(near)!;
      lineGroup.position.set(r[0], r[1], r[2]);
      lineGroup.visible = true;
      lineOpacity.value = focus;
    } else {
      lineGroup.visible = false;
    }

    const px = Math.min(globalThis.devicePixelRatio || 1, 2);
    for (let k = 0; k < n; k++) {
      const m = moons[k];
      const pr = prel.get(m.parent);
      const o = k * 3, q = k * 4;
      const ball = balls.get(m.body.id);
      if (!pr || m.hidden || !m.placed) { look[q] = look[q + 1] = look[q + 2] = 0; look[q + 3] = 0; if (ball) ball.visible = false; continue; }
      keplerPosition(m.orbit, m.parent, timeJd, ecl);
      eclToEngine(ecl[0], ecl[1], ecl[2], off);
      const x = pr[0] + off[0] * KM, y = pr[1] + off[1] * KM, z = pr[2] + off[2] * KM;
      pos[o] = x; pos[o + 1] = y; pos[o + 2] = z;
      const dist = Math.hypot(x, y, z) || 1;
      const discPx = (m.radiusM / dist) * pxPerRad; // radius of the disc on screen

      // how bright: sunlight falling on it, the share of the lit side facing us, and distance
      let phase = 1, dSun = AU, shade = 1;
      if (sun) {
        const sx = sun[0] - x, sy = sun[1] - y, sz = sun[2] - z; // moon to Sun
        dSun = Math.hypot(sx, sy, sz) || 1;
        // in the planet's shadow? The planet lies towards the Sun and the line to the Sun passes through it.
        // The edge is as soft as the Sun's width makes it at this distance behind the planet.
        const Rp = parentR.get(m.parent) ?? 0;
        if (Rp > 0) {
          const vx = pr[0] - x, vy = pr[1] - y, vz = pr[2] - z;
          const along = (vx * sx + vy * sy + vz * sz) / dSun;
          if (along > 0) {
            const miss = Math.hypot(vx - (sx / dSun) * along, vy - (sy / dSun) * along, vz - (sz / dSun) * along);
            const w = Math.max(1, (along * SUN_R) / dSun);
            const t = Math.min(1, Math.max(0, (miss - (Rp - w)) / (2 * w)));
            shade = t * t * (3 - 2 * t);
          }
        }
        const cosA = (sx * -x + sy * -y + sz * -z) / (dSun * dist); // angle Sun-moon-camera
        const a = Math.acos(Math.max(-1, Math.min(1, cosA)));
        phase = (Math.sin(a) + (Math.PI - a) * Math.cos(a)) / Math.PI; // a matt ball
      }
      const flux = ((ALBEDOS[m.body.id] ?? ALBEDO) * phase * shade * m.radiusM * m.radiusM) / ((dSun / AU) ** 2 * dist * dist);
      // the full Moon seen from Earth (flux about 2.45e-6 in these units) is magnitude -12.7
      const mag = -12.7 - 2.5 * Math.log10(Math.max(1e-30, flux / 2.45e-6));
      let b = Math.pow(10, -0.4 * (mag - 0.5));
      let alpha = Math.min(1, b * 1.4);
      if (alpha < 0.04) alpha = 0; // below what the eye would pick out among the stars
      if (markers && m.parent === near) alpha = Math.max(alpha, 0.16 * focus);
      // hand over to the ball as the disc grows past a pixel or so
      // (with no glints, a moon too small for a disc by the usual rule is still drawn as one: it may be crossing its planet)
      const asBall = ball ? Math.min(1, Math.max(0, (discPx - (plain ? 0.3 : 0.8)) / 1.2)) : 0;
      alpha *= 1 - asBall;
      const tint = m.measured ? 1 : 0.85;
      look[q] = alpha * tint; look[q + 1] = alpha * tint; look[q + 2] = alpha;
      b = Math.min(b, 40);
      look[q + 3] = (Math.min(8, Math.max(1.6, 1.6 + Math.sqrt(b) * 2.6)) * 2.2) / px;
      if (crisp.value) look[q + 3] = Math.min(6, Math.max(3, 3 + Math.sqrt(b))) / px;
      // one passing in front of its planet is a small lit body against it, not a star shining through
      const off2 = Math.hypot(pr[0], pr[1], pr[2]);
      if (dist < off2 && Math.acos(Math.min(1, (x * pr[0] + y * pr[1] + z * pr[2]) / (dist * off2))) < Math.asin(Math.min(1, (parentR.get(m.parent) ?? 0) / off2))) {
        const dim = Math.min(1, 0.5 / Math.max(alpha, 1e-6));
        look[q] *= dim; look[q + 1] *= dim; look[q + 2] *= dim; look[q + 3] = -4 / px;
      }
      if (hush) { look[q] *= 0.5; look[q + 1] *= 0.5; look[q + 2] *= 0.5; look[q + 3] *= 0.55; }
      // and never brighter or bigger than its planet shows beside it (the planet's disc, in screen pixels)
      const planetDist = Math.hypot(pr[0], pr[1], pr[2]) || 1;
      const [held, wide] = holdMoon(look[q + 2], look[q + 3], ((parentR.get(m.parent) ?? 0) / planetDist) * pxPerRad);
      const keep = look[q + 2] > 0 ? held / look[q + 2] : 1;
      look[q] *= keep; look[q + 1] *= keep; look[q + 2] = held; look[q + 3] = wide;
      if (ball) {
        ball.visible = asBall > 0;
        ball.userData.shade = shade;
        if (ball === titan) rim.userData.shade = shade;
        if (ball.visible) {
          ball.position.set(x, y, z);
          if (mapped.has(m.body.id)) {
            if (ball !== titan || ground) (discPx > FULL_AT ? wantMap : wantSmall)(m.body.id);
            // longitude 0 faces the planet, north is the orbit's pole
            moonFrame(m.body.id, m.orbit, m.parent, timeJd, ball.quaternion);
          }
          if (m.body.id === 'io' && sun) {
            const p = [pr[0] - x, pr[1] - y, pr[2] - z], dp = Math.hypot(p[0], p[1], p[2]) || 1;
            jupiterDir.value.set(p[0] / dp, p[1] / dp, p[2] / dp);
            const s = [sun[0] - pr[0], sun[1] - pr[1], sun[2] - pr[2]];
            jupiterShine.value = 0.5 * (71_492_000 / dp) ** 2 * (1 - (s[0] * p[0] + s[1] * p[1] + s[2] * p[2]) / ((Math.hypot(s[0], s[1], s[2]) || 1) * dp)) / 2;
          }
          if (m.body.id === 'enceladus' && sun) {
            const to = (v: number[]) => Math.hypot(v[0], v[1], v[2]) || 1;
            const p = [pr[0] - x, pr[1] - y, pr[2] - z], dp = to(p);
            saturnDir.value.set(p[0] / dp, p[1] / dp, p[2] / dp);
            // Saturn fills about 30 degrees of the sky there and sends back about half the light that falls on it
            const s = [sun[0] - pr[0], sun[1] - pr[1], sun[2] - pr[2]];
            const full = (1 - (s[0] * p[0] + s[1] * p[1] + s[2] * p[2]) / (to(s) * dp)) / 2;
            saturnShine.value = 0.5 * (60_268_000 / dp) ** 2 * full;
            const cosA = ((sun[0] - x) * -x + (sun[1] - y) * -y + (sun[2] - z) * -z) / (to([sun[0] - x, sun[1] - y, sun[2] - z]) * to([x, y, z]));
            against.value = Math.min(1, Math.max(0, (-cosA - 0.4) / 0.4));
          }
        }
      }
    }
    posAttr.needsUpdate = true;
    lookAttr.needsUpdate = true;
    return true;
  }

  return {
    want: wantMap,
    map: (id) => { const e = mapped.get(id); return e?.state === 'done' ? e.tex : undefined; },
    ready: (id) => mapped.get(id)?.state !== 'loading',
    crisp(on) { crisp.value = on ? 1 : 0; },
    composed(from) {
      fromOurMoon = from === 'moon';
      eye.value = fromOurMoon ? 0 : 1;
      relief.value = fromOurMoon ? 0 : 1;
      points.visible = !from;
      plain = !!from;
      for (const [id, mesh] of balls) mesh.geometry = id === from ? (fineBall ??= new THREE.SphereGeometry(1, 512, 256).rotateY(Math.PI)) : ballGeo;
    },
    name: 'moons',
    count: n,
    attach(parent: unknown) { (parent as THREE.Object3D).add(group); },
    update,
    detach() {
      group.removeFromParent();
      dropLines();
      for (const e of mapped.values()) { e.tex?.dispose(); e.mat.dispose(); }
      ballGeo.dispose(); hazeMat.dispose(); rimMat.dispose(); pmat.dispose(); bmat.dispose(); strongLine.dispose(); faintLine.dispose();
    },
    /** the planet whose shadow this moon stands in just now, if it does */
    shadow(id: string) {
      const ball = balls.get(id);
      return ball?.visible && ball.userData.shade < 0.5 ? moons.find((m) => m.body.id === id)?.parent : undefined;
    },
    setMarkers(on) { markers = on; },
    setGround(on) { ground = on; if (on) wantMap('titan'); dress(); },
    setOrbits(on) { orbits = on; },
    hide(id, hidden = true) { const m = moons.find((x) => x.body.id === id); if (m) m.hidden = hidden; },
    resize(heightPx, fovDeg) { viewH = heightPx; fov = fovDeg; },
  };
}
