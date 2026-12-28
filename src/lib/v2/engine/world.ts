import { VIEWS, standAt, phaseOf, lightsSpot, type View as Composed } from './views';
import { GALAXY_NAMES } from '../search-names';
import { createFrameAverage } from './governor';
import { createGroundView } from './ground-view';
import { frameAt, sAt, FROM, TO, type Way, onward, RINGS } from './pull-back';
import { SHAPE_MODELS, loadShape, loadShapeMap, loadRelief, shapeRadius } from './shape-models';
import * as THREE from 'three/webgpu';
import { uniform, positionLocal, positionWorld, normalWorld, normalView, positionViewDirection, pow, cameraPosition, texture, uv, min, mix, vec2, vec3, vec4, float, dot, length, exp, max, smoothstep, select, modelWorldMatrix, normalize, fwidth, cross as crossNode } from 'three/tsl';
import { createComet, tailLength } from './comet';
import { createSky, GLINT, TINT, FAR as SKY_FAR } from './sky';
import { createStarClose } from './star-close';
import { createExo } from './exo';
import { starLook, starLookOf, starRoom } from './star-size';
import { createGasClouds, isGas, trueColour, gasNear, GAS, HAZE, GAS_NOTE } from './gas-clouds';
import { createSunClose, sunReach, SUN_FLOOR, SUN_NOTE, SUN_NOTE_STILL } from './sun-close';
import { createEarth, EARTH_FROM_PX } from './earth';
import { createDeep, PC, radecToEngine, GAL_CENTRE, GAL_X, GAL_Z, SUPERGAL_POLE, pcFromLy, CMB_PC } from './deep';
import { createTerrain, marsTone } from './terrain';
import { createHiMaps, texelPx } from './hi-maps';
import { loadDemSpec } from './dem';
import type { SourceSpec } from './tilebuild';
import { createFlight, type Focus } from './flight';
import { createPost, type Post } from './post';
import { createSystem } from './system';
import { createPlanetSystems, isSystemId } from './planet-systems';
import { createCraft, isCraftId, cassiniAt, JUNO_ROLL } from './craft';
import { viewNote } from '../view-note';
import { diveDate, diveShot, DIVE_SECONDS } from './craft-dive';
import { passDate, passRate, passShot, PASS_SECONDS, PASS_STILLS, type Looking } from './juno-pass';
import * as voyager2 from './voyager-pass';
import { ridePace } from './ride-pace';
import { moonFrame } from '../layers/moons';
import type { KeplerOrbit } from '../atlas/types';
import { POLES, keplerPosition, eclToEngine } from '../atlas/kepler';
import { positionAU, centuriesSinceJ2000 } from '../../orbit';
import { ellipsoidRadius, ellipsoidAhead, type Ellipsoid } from './ellipsoid';
import { ownDistance } from '../phone-line';
import { AU, add, len, norm, scale, sub, cross, smooth, slerp, dot as vdot, type V3 } from './vec';
import { canPick } from './pick';
import type { Context, Engine, Layer, View } from './index';
import { NEBULAE_3D, nebula, nebulaNote } from '../../../data/nebulae-3d';

/**
 * Phase 1 engine core: one true-scale solar system with a single walkable test world in Mars's
 * place. The renderer prefers WebGPU and falls back to WebGL 2; depth is reversed-z where the
 * device supports it, logarithmic where not. The camera always sits at the origin and the world
 * is placed around it from double-precision positions in metres.
 */

export interface Readout {
  /** "How big is it all", while it is up: how far out, whether it is moving, and how wide the picture is at what is looked at */
  pull?: { s: number; playing: boolean; metres: number; waiting: boolean; rings?: { x: number; y: number; r: number; a: number; name: string }[] };
  alt: number; // metres above the ground
  speed: number; // m/s
  /** in a warp gear with the keys let go: still gliding (X stops) */
  coasting?: boolean;
  mode: 'idle' | 'orbit' | 'cruise' | 'free';
  arriving: number; // 0..1 through the cruise
  secsLeft: number; // seconds of the cruise still to go
  closing?: number; // metres a second towards where you are heading; below zero going backwards
  target: string;
  dist: number; // height above the surface of what you are circling, or would circle, metres
  of?: string; // flying yourself: the name of that
  solid?: boolean; // it has a surface
  away?: boolean; // it has one, but is more than a few of its own widths off
  /** the name of the place you came to, once you have gone so far from it that it is all but lost: Back leads there */
  strayed?: string;
  /** beside a catalogue star drawn as a disc: whether its size is measured or worked out */
  starDisc?: 'measured' | 'estimated';
  starMottled?: boolean; // and it carries a drawn mottling
  starBy?: string; // who measured its size
  tech: string; // renderer, depth mode, tiles
  /** what on screen is generated rather than measured, when anything is */
  note?: string;
  /** a saved view's own line, without the rest of the note */
  why?: string;
  /** the ground in view is generated, not measured, and close enough to be mistaken for the real thing: say so loudly */
  illustrative?: boolean; viewing?: boolean; viewLine?: string; viewRun?: 'on' | 'again'; head?: 'turn' | 'back';
  marks?: { name: string; x: number; y: number }[];
  /** out beyond the planets, where the distance that matters is from the Sun */
  far?: boolean;
  /** metres from the Sun to the star, galaxy or nebula you are at, which is not the same as how far you are from it */
  own?: number;
  /** free flight speed: 0 is local (about your height a second), 1 and up are fixed speeds */
  gear: number;
  /** on a trip: still turning on the spot to face the way, so not yet moving */
  turning?: boolean;
  /** on a trip: metres to the point where it ends, metres come so far, and how far from the Sun it ends */
  toGo?: number;
  /** on a trip: the route winds, and no distance left is given */
  winding?: boolean;
  gone?: number;
  endFromSun?: number;
}

export interface Quality { tier: 0 | 1 | 2 | 3; scale: number; split: number; maxTiles: number; antialias: boolean; target: number; maxPx: number }

export function pickQuality(): Quality {
  const coarse = matchMedia('(pointer: coarse)').matches;
  const small = Math.min(screen.width, screen.height) < 900;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  // Safari has no deviceMemory, so iPhones all land on tier 1, which is the safe choice
  // split stays at 2 or more on every tier: below about 1.42 the morph cannot finish before a
  // tile splits, and the ground visibly snaps. Phones save their effort elsewhere.
  if (coarse && small) return { tier: mem <= 3 ? 0 : 1, scale: mem <= 3 ? 0.55 : 0.7, split: 2.0, maxTiles: mem <= 3 ? 320 : 420, antialias: false, target: 33, maxPx: 1.6e6 };
  if (coarse || mem <= 4) return { tier: 2, scale: 0.85, split: 2.2, maxTiles: 520, antialias: false, target: 17, maxPx: 2.5e6 };
  return { tier: 3, scale: 1, split: 2.5, maxTiles: 680, antialias: devicePixelRatio <= 1.25, target: 17, maxPx: 5e6 };
}

/** metres above Mars below which the generated ground is drawn; above it the smooth globe stands in */
const GENERATED_FROM = 1.5e6;

export async function createWorld(o: { canvas: HTMLCanvasElement; onReadout?: (r: Readout) => void; onArrive?: () => void; onLost?: () => void; onJump?: () => void; /** with this set, a tap on a world selects it (the page shows a card with Fly here) instead of flying at once; null is a tap on empty sky */ onSelect?: (a: { id: string; name: string; metres: number } | null) => void; onFocus?: (id: string, name: string) => void; /** a trip has ended, by arriving, a jump or Stop */ onTripEnd?: () => void; /** the view was let go of */ onViewLeft?: () => void; /** Cassini's last dive has started or ended */ onDive?: (on: boolean) => void; forceWebGL?: boolean; quality?: Quality }) {
  const quality = o.quality ?? pickQuality();
  // Reversed-z only gains precision with a float depth buffer, which three.js gives us on WebGPU.
  // On WebGL 2 the canvas depth is 24-bit integer, so there a logarithmic buffer is the better choice.
  const renderer = new THREE.WebGPURenderer({ canvas: o.canvas, antialias: quality.antialias, forceWebGL: o.forceWebGL, reversedDepthBuffer: true });
  // a graphics system that never answers must not leave the page on its still picture for ever
  let silent = 0;
  await Promise.race([renderer.init(), new Promise<never>((_, no) => { silent = window.setTimeout(() => no(new Error('graphics-silent')), 12_000); })]);
  clearTimeout(silent);
  if (!(renderer.backend as { isWebGPUBackend?: boolean }).isWebGPUBackend) {
    // WebGL 2: switch reversed-z back off before anything is drawn and use log depth instead
    const r = renderer as unknown as { reversedDepthBuffer: boolean; logarithmicDepthBuffer: boolean; backend: { state?: { setReversedDepth?(v: boolean): void } } };
    r.reversedDepthBuffer = false;
    r.backend.state?.setReversedDepth?.(false);
    r.logarithmicDepthBuffer = true;
  }
  // phones drop the GPU when a page sits in the background; say so rather than freeze
  (renderer as unknown as { onDeviceLost: (i: unknown) => void }).onDeviceLost = (info) => { console.warn('GPU lost', info); o.onLost?.(); };
  o.canvas.addEventListener('webglcontextlost', () => o.onLost?.());
  renderer.autoClear = false;
  // the ride past HD 80606, drawn in place of the map while it runs; made when first asked for
  const rides: Record<string, import('./ride-80606').Ride> = {};
  let ride: import('./ride-80606').Ride | null = null, riding = false;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  const backend = (renderer.backend as { isWebGPUBackend?: boolean }).isWebGPUBackend ? 'WebGPU' : 'WebGL 2';
  const depthMode = renderer.reversedDepthBuffer ? 'reversed-z' : 'log depth';
  // the finishing pass (exposure, bloom, edge smoothing); off with ?post=0, and dropped if it ever fails
  let post: Post | null = null;
  if (new URLSearchParams(location.search).get('post') !== '0') {
    try { post = createPost(renderer, { bloom: quality.tier >= 2, msaa: quality.tier >= 3, hdr: quality.tier >= 2 }); } catch (e) { console.warn('the finishing pass could not start', e); post = null; }
  }
  let exposureNow = 1;
  // room for heavy effects (heavy.ts). Nothing uses it yet but the test address, and nothing of it is loaded without that
  let heavyTest: ReturnType<typeof import('./heavy-test').createHeavyTest> | null = null;
  const wantsHeavy = new URLSearchParams(location.search).get('heavy') === 'test';
  /** how far the eye has got used to the dark on a trip, 0 to 1: the stars and the Milky Way come up while nothing bright fills the view */
  let darkNow = 0;
  let lastSpeed = 0; // m/s, for tests
  let lastCoasting = false;

  // ---- where everything is, on the engine's clock (heliocentric, metres, engine frame).
  // The body list holds every moon, so it is loaded after the first paint, not with the page.
  const { allBodies } = await import('../../../data/bodies/index');
  const system = createSystem(allBodies);
  const sunPos: V3 = [0, 0, 0];
  const PLANETS = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
  const RADII: Record<string, number> = { mercury: 2_439_700, venus: 6_051_800, earth: 6_371_000, mars: 3_389_500, jupiter: 69_911_000, saturn: 58_232_000, uranus: 25_362_000, neptune: 24_622_000 };
  // live positions, updated in place every frame so references stay valid
  const planetPos = Object.fromEntries(PLANETS.map((p) => [p, [...system.pos(p)!] as V3])) as Record<string, V3>;
  const radiusOf = (id: string): number => RADII[id] ?? (isCraftId(id) ? craft.radius(id) : isSystemId(id) ? systems.radius(id) : (system.body(id)?.meanRadiusKm ?? SHAPE_MODELS[id]?.radiusKm ?? 0) * 1000);

  // ---- the test world sits where Mars is
  const bodySlug = 'mars';
  const bodyPos = planetPos[bodySlug];
  // testing real ground: ?dem=<tile base url>&body=moon|mars puts that body's measured heights in Mars's place
  const params = new URLSearchParams(location.search);
  // only our own tiles: a path on this site, or the tile host. Anything else in the address is ignored.
  const demBase = params.get('dem') ?? '';
  const demOk = /^\/(?!\/)[\w\-./]*$/.test(demBase) || /^https:\/\/tiles\.heliocodex\.com(\/[\w\-./]*)?$/.test(demBase);
  const demBody = /^[a-z0-9-]{1,40}$/.test(params.get('body') ?? '') ? params.get('body')! : 'moon';
  const spec: SourceSpec = demOk
    ? await loadDemSpec(demBase, demBody)
    : { kind: 'test', radius: RADII.mars, seed: 7 };
  // Mars wears its real colours (Viking and MGS mosaics); its shape here is still generated. The frame is filled in below.
  const bodyFrame = new THREE.Matrix3();
  let bodyMap: THREE.Texture | undefined;
  let marsMapLoader: (() => void) | null = null;
  if (!demOk) {
    bodyMap = new THREE.Texture();
    bodyMap.colorSpace = THREE.SRGBColorSpace;
    bodyMap.anisotropy = 8;
    const mars4k = bodyMap;
    marsMapLoader = () => { new THREE.TextureLoader().loadAsync('/textures/4k_mars.webp').then((t) => { mars4k.image = t.image; mars4k.needsUpdate = true; }).catch((e) => console.error('the map of Mars did not load', e)); };
  }
  const terrain = createTerrain({ spec, split: quality.split, maxTiles: quality.maxTiles, map: bodyMap, toBody: bodyFrame });
  await terrain.ready;

  // ---- scenes: the space layer first, then the local scene with depth
  const sky = createSky({ catalogue: false });
  // beyond the Solar System: stars at their real distances, our galaxy, its neighbours, the cosmic web
  const deep = createDeep({ scene: sky.scene, far: SKY_FAR, particles: [40_000, 70_000, 110_000, 150_000][quality.tier], labelsAfter: o.canvas, pxRatio: Math.min(devicePixelRatio, 2), onPick: (id, name) => {
    if (flight.mode === 'cruise' || !canFlyTo(id)) return;
    // one rule for everything you can touch: where a tap on a world shows the card with Fly here, so does a tap on a name
    if (o.onSelect) o.onSelect({ id, name, metres: len(sub(starOf(id) ?? (galaxyOf(id) ? scale(galaxyOf(id)!.p, PC) : PLACES[id]?.centre() ?? posOf(id)), flight.pos)) });
    else engine.flyTo({ target: id }).catch(() => {});
  } });
  const exo = createExo({ scene: sky.scene, far: SKY_FAR, canvas: o.canvas, labels: deep.labels, reserve: deep.reserve });
  for (const p of PLANETS) if (p !== bodySlug) sky.glint(p, GLINT[p]);
  sky.glint(bodySlug, GLINT[bodySlug]);
  const starClose = createStarClose(sky.scene, SKY_FAR, o.canvas);

  const local = new THREE.Scene();
  const systems = createPlanetSystems({ scene: local, sharp: quality.tier >= 2, still: matchMedia('(prefers-reduced-motion: reduce)').matches });
  const craft = createCraft({ scene: local, earth: () => planetPos.earth, jupiter: () => planetPos.jupiter, saturn: () => planetPos.saturn, neptune: () => planetPos.neptune });
  local.add(terrain.group);
  const sunLight = new THREE.DirectionalLight(0xfff3e6, 2.6);
  local.add(sunLight, sunLight.target);
  local.add(new THREE.AmbientLight(0x8890a0, 0.015));

  // ---- the other planets, as plain lit globes until each gets its own ground
  const TEX: Record<string, string> = { mercury: '2k_mercury.webp', venus: '2k_venus_atmosphere.jpg', earth: '2k_earth_day.webp', mars: '2k_mars.webp', jupiter: '2k_jupiter.webp', saturn: '2k_saturn.webp', uranus: '2k_uranus.jpg', neptune: '2k_neptune.jpg' };
  const globeGeo = new THREE.SphereGeometry(1, 96, 48);
  // the very fine ball for the worlds that are looked at from just above their cloud or surface: the cloudy five, their
  // hazes and the Sun. One is built and shared, since each takes a noticeable share of start-up on a phone
  const fineGeo = new THREE.SphereGeometry(1, 512, 256);
  const loader = new THREE.TextureLoader();
  const globes = new Map<string, THREE.Group>();
  // POLES gives Uranus the end of its axis that its moons are measured from; its map and its turning are measured from the
  // other end, the one the IAU calls north
  // Arrokoth's spin pole is from the New Horizons team (Spencer et al. 2020): it lies flat to its orbit, so you meet it face on. Bennu's is from OSIRIS-REx (Lauretta et al. 2019), Eros's from the IAU
  const GLOBE_POLES: typeof POLES = { ...POLES, uranus: { raDeg: 257.311, decDeg: -15.175 }, ceres: { raDeg: 291.418, decDeg: 66.764 }, vesta: { raDeg: 309.031, decDeg: 42.235 }, arrokoth: { raDeg: 317.488, decDeg: -24.888 }, bennu: { raDeg: 85.65, decDeg: -60.17 }, eros: { raDeg: 11.35, decDeg: 17.22 } };
  /** the spin pole (IAU) in the engine frame, so each globe and its rings lean the right way */
  const poleOf = (id: string) => {
    const P = GLOBE_POLES[id];
    if (!P) return new THREE.Vector3(0, 1, 0);
    const ra = THREE.MathUtils.degToRad(P.raDeg), dec = THREE.MathUtils.degToRad(P.decDeg), e = THREE.MathUtils.degToRad(23.4392911);
    const x = Math.cos(dec) * Math.cos(ra), y = Math.cos(dec) * Math.sin(ra), z = Math.sin(dec);
    const ye = y * Math.cos(e) + z * Math.sin(e), ze = -y * Math.sin(e) + z * Math.cos(e); // to the ecliptic
    return new THREE.Vector3(x, ze, -ye).normalize(); // to the engine frame
  };
  /** where the equator crosses the Earth's equator (the IAU node), in the engine frame: longitudes are counted from here */
  const nodeOf = (id: string) => {
    const P = GLOBE_POLES[id];
    if (!P) return new THREE.Vector3(1, 0, 0);
    const ra = THREE.MathUtils.degToRad(P.raDeg), e = THREE.MathUtils.degToRad(23.4392911);
    const x = -Math.sin(ra), y = Math.cos(ra), z = 0;
    const ye = y * Math.cos(e) + z * Math.sin(e), ze = -y * Math.sin(e) + z * Math.cos(e);
    return new THREE.Vector3(x, ze, -ye).normalize();
  };
  // equatorial and polar radii (NASA planetary fact sheets) and, for Haumea, its three axes (Ortiz et al. 2017), in km
  const SHAPE: Record<string, [number, number, number]> = {
    mercury: [2440.5, 2438.3, 2440.5], venus: [6051.8, 6051.8, 6051.8], earth: [6378.137, 6356.752, 6378.137], mars: [3396.2, 3376.2, 3396.2],
    jupiter: [71_492, 66_854, 71_492], saturn: [60_268, 54_364, 60_268], uranus: [25_559, 24_973, 25_559], neptune: [24_764, 24_341, 24_764],
    haumea: [1161, 513, 852],
  };
  // the prime meridian, W = W0 + rate × days from J2000 (IAU WGCCRE 2015, Archinal et al. 2018): how far round each globe has turned
  const SPIN: Record<string, [number, number]> = {
    mercury: [329.5988, 6.1385108], venus: [160.2, -1.4813688], earth: [190.147, 360.9856235], mars: [176.049863, 350.891982443297],
    jupiter: [284.95, 870.536], saturn: [38.9, 810.7939024], uranus: [203.81, -501.1600928], neptune: [249.978, 541.1397757], pluto: [302.695, 56.3625225], ceres: [170.65, 952.1532], vesta: [285.39, 1617.3329428],
  };
  const spinning: { id: string; mesh: THREE.Mesh }[] = [];
  // the drawn surface of a flattened world: semi-axes along the globe's own x (towards the node), y (the pole) and z, in the engine frame.
  // Brakes, floors and orbit limits all use this, so what you stop above is what is drawn, not a mean sphere.
  const ellipsoids = new Map<string, Ellipsoid | null>();
  const ellipsoidOf = (id: string): Ellipsoid | null => {
    let e = ellipsoids.get(id);
    if (e !== undefined) return e;
    const sh = SHAPE[id];
    if (!sh) { ellipsoids.set(id, null); return null; }
    const Yv = poleOf(id), X0 = nodeOf(id);
    const Xv = X0.sub(Yv.clone().multiplyScalar(X0.dot(Yv))).normalize();
    const Zv = new THREE.Vector3().crossVectors(Xv, Yv);
    e = { X: Xv.toArray() as V3, Y: Yv.toArray() as V3, Z: Zv.toArray() as V3, a: sh[0] * 1000, b: sh[1] * 1000, c: sh[2] * 1000 };
    ellipsoids.set(id, e);
    return e;
  };
  const surfaceAlong = (id: string, u: V3, mean: number): number => { const e = ellipsoidOf(id); return e ? ellipsoidRadius(e, u) : mean; };
  /**
   * How a globe is lit: by the Sun, from where the Sun really is as seen from that body (not from the camera), so each
   * world has its own day side, terminator and night side. A world with a thick atmosphere fades evenly to the terminator
   * and a little past it (twilight); an airless one is flatter across its face, as the Moon is (half Lambert, half
   * Lommel-Seeliger, the usual "lunar-Lambert" mix). The night side is all but black. Up to four of its largest moons cast
   * their shadows on it: each is a sphere between the point and the Sun, with a soft edge as wide as the Sun's disc makes it.
   */
  const AIRY = new Set(['venus', 'earth', 'jupiter', 'saturn', 'uranus', 'neptune']);
  // Saturn and Jupiter close in: simulated cloud detail and haze, as a second material used only once you are near
  const simNear = uniform(0) as any;
  const goldHex = uniform(0) as any; // 1 for 2016 and 2017, when Saturn's hexagon was golden
  const gasClouds = createGasClouds(quality.tier <= 2);
  /** how far Jupiter's cloud has risen into relief, 0 to 1: only low down, and not while the view is holding its quality back */
  const cloudLow = uniform(0);
  // the camera's exposure for Jupiter during the ride past it: opened up over the dim clouds, the night left dark
  const shutter = uniform(1);
  // the ride past Neptune: its edge is darkened as a ball's is, and the haze on its face thinned to leave the one fine line
  const ridden = uniform(0);
  const exposed = (id: string, c: any): any => (id === 'jupiter' ? c.mul(shutter).div(c.mul(shutter.sub(1)).add(1)) : c);
  let cloudSpared = false;
  let simOn = '';
  interface Lit { sun: { value: THREE.Vector3 }; centre: { value: THREE.Vector3 }; sunTan: { value: number }; casters: { value: THREE.Vector4 }[]; dim: { value: number }; mat: THREE.MeshBasicNodeMaterial; close?: THREE.MeshBasicNodeMaterial; /** Jupiter's from low down, where its cloud shows height */ low?: THREE.MeshBasicNodeMaterial; paint: (extra?: unknown, glow?: (mu: unknown) => unknown) => void }
  const lits = new Map<string, Lit>();
  // the finer ground of a true shape: which way it faces, and whether that has arrived
  const reliefs = new Map<string, { map: THREE.Texture; on: { value: number } }>();
  let earth: ReturnType<typeof createEarth> | null = null;
  const dayIn = new Map<string, () => void>(); // told when a sharper day picture lands from somewhere else (the Earth's)
  // Mercury's and Mars's ground turns the light by its measured slopes (NASA MESSENGER and MOLA), as our Moon's does:
  // red is the rise to the east, green to the north. Fetched when you first come near
  // It fades in over a second and a half, and is not fetched at all when you have asked to save data. A download that
  // fails leaves the smooth world as it was
  const slopes = new Map(['mercury', 'mars'].map((id) => [id, { map: new THREE.Texture(), on: uniform(0) as any, asked: false, since: 0 }]));
  const askSlopes = (id: string) => {
    const k = slopes.get(id);
    if (!k || k.asked || saveData) return;
    k.asked = true;
    new THREE.TextureLoader().loadAsync(`/textures/${id}-slopes.jpg`).then(async (t) => {
      await (t.image as HTMLImageElement).decode();
      k.map.image = t.image; k.map.wrapS = THREE.RepeatWrapping; k.map.needsUpdate = true; k.since = performance.now(); stillUntil = k.since + 1500;
    }).catch(() => { /* the smooth world stays */ });
  };
  function sunlit(id: string, map?: THREE.Texture, soft?: THREE.Texture, sharp?: { value: number }) {
    const sun = uniform(new THREE.Vector3(0, 1, 0)) as any, centre = uniform(new THREE.Vector3()) as any, sunTan = uniform(0.005) as any, dim = uniform(1) as any;
    const casters = [0, 1, 2, 3].map(() => uniform(new THREE.Vector4(0, 0, 0, 0)) as any);
    const mat = new THREE.MeshBasicNodeMaterial();
    const close = isGas(id) ? new THREE.MeshBasicNodeMaterial() : undefined;
    const low = id === 'jupiter' ? new THREE.MeshBasicNodeMaterial() : undefined;
    const fine = reliefs.get(id);
    const paint = (extra?: unknown, glow?: (mu: unknown) => unknown) => {
      const facing: any = fine ? normalize(mix(normalWorld as any, normalize((modelWorldMatrix as any).mul(vec4((texture(fine.map) as any).rgb.mul(2).sub(1), 0)).xyz), fine.on as any)) : normalWorld;
      const rough = slopes.get(id);
      let ground: any = facing;
      if (rough) {
        const n = facing, pole = normalize((modelWorldMatrix as any).mul(vec4(0, 1, 0, 0)).xyz);
        const east = normalize((crossNode as any)(pole, n).add(vec3(1e-5, 0, 0))), north = (crossNode as any)(n, east);
        const t = (texture(rough.map) as any).rg.mul(255 / 180).sub(128 / 180).mul(rough.on)
          // (the flat map is pinched to a point at each pole, where slopes would draw a starburst: they fade out there)
          .mul(smoothstep(float(0.966), float(0.993), (dot(n, pole) as any).abs()).oneMinus());
        ground = normalize((n as any).sub(east.mul(t.x)).sub(north.mul(t.y)));
      }
      const mu0 = dot(ground, sun);
      const mu = (normalView as any).dot(positionViewDirection as any).max(0);
      // (Earth's air carries the light a good way past the edge of day: about 7 degrees of dusk)
      const tw = id === 'mars' ? 0.02 : id === 'earth' || id === 'neptune' ? 0.12 : AIRY.has(id) ? 0.045 : 0.004;
      // Venus has a deep hazy cloud: in real pictures its day side fades into the night over a wide soft band, and darkens towards
      // the edge
      const plain = mu0.add(tw).div(1 + tw).max(0), lambert = id === 'venus' ? pow(plain, 0.65).mul(smoothstep(0, 0.3, plain)).mul(pow(mu, 0.5).mul(0.38).add(0.77)) : id === 'neptune' ? plain.mul(smoothstep(0, 0.55, plain)).mul(1.15) : plain; // (and Neptune's deep air softens its edge of night too)
      const m0 = mu0.max(0);
      const seeliger = m0.mul(2).div(m0.add(mu).add(0.001)).min(1.15);
      let lit: any = AIRY.has(id) ? lambert : mix(lambert, seeliger.mul(smoothstep(0, 0.02, mu0)), id === 'mars' ? 0.25 : 0.5);
      // (Mercury's dust sends light back as our Moon's does, so the ground stays bright much nearer the edge of day than a
      // smooth ball would)
      if (id === 'mercury') lit = pow(m0, 0.55).mul(0.97);
      // (on the Earth the dusk eases to nothing: a straight fall ends in a hard line on screen)
      if (id === 'earth') lit = lit.mul(smoothstep(-tw, 0.2, mu0));
      // on a world with no air the light dies away steadily towards the edge of day, as the Sun gets lower. Shown straight,
      // that fall ends in what looks like a ruled line on screen, so it is eased
      // (the ragged edge that measured ground gives needs less of that easing)
      else if (!AIRY.has(id)) lit = lit.mul(smoothstep(float(-tw), rough ? mix(float(0.3), float(0.16), rough.on) : float(0.3), mu0));
      // (a peak past the edge of day can catch the Sun, but not far past it)
      if (rough) lit = lit.mul(mix(float(1), smoothstep(-0.03, 0.05, dot(facing, sun)), rough.on));
      // Eros's saddle lies along the edge of day as you arrive: a hard edge there breaks into black holes and pale drips
      // that look like a fault, so its light falls away gently and the hollow reads as a hollow
      const wrap = SHAPE_MODELS[id]?.wrap;
      if (wrap) lit = pow(mu0.add(wrap).div(1 + wrap).max(0), 1.6).mul(1.35);
      const P = (positionWorld as any).sub(centre);
      let eclipsed: any = float(1);
      for (const c of casters) {
        const v = c.xyz.sub(P);
        const along = dot(v, sun);
        const miss = length(v.sub(sun.mul(along)));
        const w = along.mul(sunTan).max(1);
        // how much of the Sun the moon can cover from here, at most (a small moon far off only dents the light)
        const depth = c.w.div(w).pow(2).min(1);
        // On the Earth the edge of the shadow is as wide as two discs sliding over each other make it: a dark middle where
        // the Sun is all but gone, then a long fade. (Fitted to the overlap of two discs of one size, within 0.01.)
        const covered = id === 'earth' ? pow(float(1).sub(miss.sub(c.w.sub(w)).div(w.mul(2)).clamp(0, 1)), 1.35) : float(1).sub(smoothstep(c.w.sub(w), c.w.add(w), miss));
        const light = float(1).sub(depth.mul(covered));
        // (on the Earth, set a little harder than the light alone: the bright ground otherwise swallows the long fade)
        eclipsed = eclipsed.mul(select(along.greaterThan(0).and(c.w.greaterThan(0)), id === 'earth' ? pow(light.max(0), 1.7) : light, float(1)));
      }
      lit = lit.mul(eclipsed);
      if (extra) lit = lit.mul(extra as any);
      // where there is a small copy of the map too, one crosses into the other as `sharp` goes from 0 to 1
      const pic: any = !map ? null : soft ? mix((texture(soft) as any).rgb, (texture(map) as any).rgb, sharp as any) : (texture(map) as any).rgb;
      let base: any = map ? (id === 'mars' ? marsTone(trueColour(id, pic)) : trueColour(id, pic)) : vec3(0.54, 0.52, 0.5);
      // (a small body's steep walls would otherwise read as holes where they face away from the Sun: they are given a
      // little of the light its own ground would throw back at them)
      // Saturn's north polar hexagon turned from bluish to golden between 2012 and 2016 (NASA, PIA21049). The map we hold
      // shows it blue-grey, so for the dates around Cassini's last orbits it is warmed
      if (id === 'saturn' && map) base = mix(base, base.mul(vec3(1.3, 1.04, 0.62)), smoothstep(0.93, 0.955, (positionLocal as any).normalize().y).mul(goldHex));
      if (id === 'neptune') lit = lit.mul(mix(float(1), pow(mu, 0.5).mul(0.62).add(0.34), ridden));
      let seen: any = base.mul(lit.mul(0.9).add(SHAPE_MODELS[id] ? 0.035 : 0.004));
      if (id === 'earth' && map) {
        earth = createEarth({ day: map, big: quality.tier >= 2, geometry: globeGeo, loader, pole: poleOf(id), sun, eclipsed, onDay: () => dayIn.get(id)?.() });
        seen = earth.surface(base, lit);
      }
      mat.colorNode = vec4(glow ? seen.mul(dim).add(glow(mu) as any) : exposed(id, seen).mul(dim), 1);
      mat.needsUpdate = true;
      if (close && isGas(id)) {
        const H = HAZE[id];
        const haze = vec3(...H.tone);
        const thick = pow(float(1).sub(mu), H.gather).mul(id === 'neptune' ? mix(float(H.most), float(0.12), ridden) : float(H.most));
        const col = mix(gasClouds(id, base, simNear), haze, thick.mul(simNear)).mul(lit.mul(0.9).add(0.004));
        close.colorNode = vec4(exposed(id, col).mul(dim), 1);
        close.needsUpdate = true;
        if (low) {
          low.colorNode = vec4(exposed(id, mix(gasClouds(id, base, simNear, { sun, amount: cloudLow }), haze, thick.mul(simNear)).mul(lit.mul(0.9).add(0.004))).mul(dim), 1);
          low.needsUpdate = true;
        }
      }
    };
    paint();
    lits.set(id, { sun, centre, sunTan, casters, dim, mat, close, low, paint });
    return mat;
  }
  function makeGlobe(id: string, radius: number, map?: THREE.Texture, soft?: THREE.Texture, sharp?: { value: number }) {
    const holder = new THREE.Group();
    // y along the spin pole and x towards the node, so turning about y by W puts longitude 0 where the IAU says
    const Y = poleOf(id), X0 = nodeOf(id);
    const X = X0.sub(Y.clone().multiplyScalar(X0.dot(Y))).normalize();
    holder.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, new THREE.Vector3().crossVectors(X, Y)));
    const g = new THREE.Mesh(isGas(id) ? fineGeo : globeGeo, sunlit(id, map, soft, sharp));
    const sh = SHAPE[id];
    if (sh) g.scale.set(sh[0] * 1000, sh[1] * 1000, sh[2] * 1000);
    else g.scale.setScalar(radius);
    if (SPIN[id]) spinning.push({ id, mesh: g });
    g.frustumCulled = false;
    // the clouds turn with the ground, a little above it
    if (id === 'earth' && earth) g.add(earth.shell, earth.aurora);
    holder.add(g);
    holder.visible = false;
    local.add(holder);
    globes.set(id, holder);
    return holder;
  }
  // the walkable Mars does not turn: it keeps the face it had when the page opened
  {
    const Y = poleOf(bodySlug), X0 = nodeOf(bodySlug);
    const X = X0.sub(Y.clone().multiplyScalar(X0.dot(Y))).normalize();
    const H = new THREE.Matrix4().makeBasis(X, Y, new THREE.Vector3().crossVectors(X, Y));
    const [w0, rate] = SPIN[bodySlug];
    const W = THREE.MathUtils.degToRad((w0 + rate * (system.jd() - 2451545)) % 360);
    bodyFrame.setFromMatrix4(new THREE.Matrix4().makeRotationY(-W).multiply(H.transpose()));
  }
  // the globes' maps are about 3 MB between them and only matter once you are on your way, so they are
  // fetched when you go in (after the first view has its bandwidth), not before
  const lazyMaps = new Map<string, () => void>(), smallMaps = new Map<string, () => void>();
  const MAP_DIM = 0.54;
  const PLAIN: Record<string, string> = { mercury: '#a39d96', venus: '#f0dcb0', jupiter: '#e0c9a8', saturn: '#f2dcab', uranus: '#c4e8ee', neptune: '#7fa6f0' };
  // 4096 maps the site already has, for a close look on a computer
  const hiMaps = createHiMaps({ mercury: '/textures/4k_mercury.webp', moon: '/textures/moons/hi/moon.webp' }, quality.tier === 3, (url) => loader.loadAsync(url), () => { stillUntil = performance.now() + 1500; });
  const usualMaps = new Map<string, THREE.Texture>();
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mapFades: { id: string; t0: number }[] = [];
  const sharpFades: { sharp: { value: number }; t0: number }[] = [];
  const setDim = (id: string, v: number) => { const l = lits.get(id); if (l) l.dim.value = v; };
  for (const p of PLANETS) {
    // two pictures: a 1k copy, which is enough while the world is small on screen, and the 2k map, which comes when it
    // grows or is flown to
    const [map, soft] = [0, 1].map(() => { const t = new THREE.Texture(); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; });
    // until a map is in, a plain ball in the planet's own colour: never a black hole among its rings
    const paint = PLAIN[p];
    if (paint) { const c = document.createElement('canvas'); c.width = c.height = 1; const x = c.getContext('2d')!; x.fillStyle = paint; x.fillRect(0, 0, 1, 1); for (const t of [map, soft]) { t.image = c; t.needsUpdate = true; } }
    const sharp = uniform(0) as any;
    const globe = makeGlobe(p, RADII[p], map, soft, sharp);
    // until a picture arrives the ball is plain grey; when it does, the colour comes up over about a second instead of popping in
    void globe;
    usualMaps.set(p, map);
    setDim(p, MAP_DIM);
    let shown = false, full = false;
    const still = () => reducedMotion || saveData;
    const comeUp = () => { if (shown) return; shown = true; if (still()) setDim(p, 1); else mapFades.push({ id: p, t0: performance.now() }); };
    // over a picture already showing, the larger one crosses in; on a grey ball it is simply the picture
    const crossIn = () => {
      if (!full) { full = true; if (!shown || still()) sharp.value = 1; else sharpFades.push({ sharp, t0: performance.now() }); }
      comeUp();
    };
    // once the Earth's sharper day picture is in, the smaller ones are not wanted
    dayIn.set(p, () => { lazyMaps.delete(p); smallMaps.delete(p); crossIn(); });
    const take = (url: string, big: boolean) => { loader.loadAsync(url).then((t) => {
      const into = big ? map : soft;
      if (!big && full) return;
      // (the Earth's sharper day picture, from earth.ts, may land first and is not put back to this one)
      if (!(big && (into.image as { width?: number } | null)?.width! > t.image.width)) { into.dispose(); into.image = t.image; into.needsUpdate = true; }
      stillUntil = performance.now() + 1500;
      if (big) crossIn(); else comeUp();
    }).catch((e) => { if (!shown) setDim(p, 1); console.error(`the map of ${p} did not load`, e); }); };
    smallMaps.set(p, () => take(`/textures/1k_${p}.webp`, false));
    lazyMaps.set(p, () => take(`/textures/${TEX[p]}`, true));
  }
  // the dwarf planets and asteroids that spacecraft have mapped, longitude 0 in the middle of each picture
  const WORLD_MAPS: Record<string, string> = { pluto: '/textures/worlds/pluto.webp', ceres: '/textures/worlds/ceres.webp', vesta: '/textures/worlds/vesta.webp' };
  /** a globe for a dwarf planet, asteroid or comet, made the first time you go there */
  function makeSmallGlobe(id: string) {
    const model = SHAPE_MODELS[id], src = model?.map ?? WORLD_MAPS[id];
    if (!src && !model?.made) { makeGlobe(id, radOf(id)); return; }
    const map = new THREE.Texture();
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    if (model) map.wrapS = map.wrapT = THREE.RepeatWrapping;
    if (model?.relief || model?.made) {
      const relief = new THREE.Texture();
      relief.anisotropy = 4; relief.wrapS = relief.wrapT = THREE.RepeatWrapping;
      reliefs.set(id, { map: relief, on: uniform(0) as unknown as { value: number } });
    }
    makeGlobe(id, radOf(id), map);
    setDim(id, MAP_DIM);
    // a body with a true shape takes its shape and its picture together: the picture only fits that shape
    const picture = () => (model
      ? Promise.all([loadShape(id), model.made ? model.made().then((m) => Object.assign(new THREE.CanvasTexture(m.picture), { colorSpace: THREE.SRGBColorSpace })) : loadShapeMap(src), model.made ? model.made().then((m) => ({ image: m.relief })) : model.relief ? loadRelief(model.relief) : null]).then(([shape, t, ground]) => {
        (globes.get(id)!.children[0] as THREE.Mesh).geometry = shape;
        const fine = reliefs.get(id);
        if (ground && fine) { fine.map.image = ground.image; fine.map.needsUpdate = true; fine.on.value = 1; }
        return t;
      })
      : loader.loadAsync(src));
    let shown = false;
    const show = () => { map.needsUpdate = true; if (shown) return; shown = true; if (reducedMotion || saveData) setDim(id, 1); else mapFades.push({ id, t0: performance.now() }); };
    lazyMaps.set(id, () => {
      let full = false;
      // a copy a few KB long comes first, drawn at the full map's size, so that there is always a surface to see
      if (!model) loader.loadAsync(src.replace('/worlds/', '/worlds/tiny/')).then((t) => {
        if (full) return;
        const soft = Object.assign(document.createElement('canvas'), { width: 2048, height: 1024 });
        soft.getContext('2d')!.drawImage(t.image, 0, 0, soft.width, soft.height);
        map.image = soft; show();
      }).catch(() => {});
      picture().then((t) => { full = true; map.image = t.image; show(); }).catch((e) => { setDim(id, 1); console.error(`the map of ${id} did not load`, e); });
    });
  }
  /**
   * The face each of these worlds is known for, as [latitude, longitude east]: Pluto's pale heart, Charon's side towards
   * Pluto, Triton's southern cap on the side Voyager saw sharpest, Herschel on Mimas, Odysseus on Tethys, the edge of
   * Iapetus's dark half, Stickney on Phobos and the bright spots in Occator on Ceres. You arrive over it where the Sun
   * allows; the Sun and the clock stay where they are.
   */
  const FACE: Record<string, [number, number]> = { pluto: [24, 178], charon: [22, 0], triton: [-28, -8], mimas: [2, 248], tethys: [24, 231], iapetus: [8, 232], phobos: [4, 311], ceres: [20, 239] };
  /** the way out from a world's centre through that face, now, or null for a world with none */
  function faceOf(id: string): V3 | null {
    // Arrokoth: over its southern side, the one New Horizons pictured
    if (id === 'arrokoth') return poleOf(id).multiplyScalar(-1).toArray() as V3;
    // Eros: from over a pole, where its long outline and the saddle in it show
    if (id === 'eros') { const at = system.pos(id), pole = poleOf(id); return (at && vdot(pole.toArray() as V3, at) > 0 ? pole.negate() : pole).toArray() as V3; }
    // Titan's map is pieced from passes that do not match: of the sides where few joins show, the one the Sun lights best now
    if (id === 'titan') {
      const at = system.pos(id);
      if (!at) return null;
      const toS = norm(scale(at, -1));
      return ([[-25, 90], [-35, 278], [-35, 320], [-30, 40]] as const).map(([la, lo]) => onGround(id, la, lo)).reduce((a, b) => (vdot(b, toS) > vdot(a, toS) ? b : a));
    }
    // Halley has no measured turning to follow (it tumbles), so its drawing is held still. Arrive with the Sun well to one
    // side, over a broad side of it; near the Sun, square on to the line of the tails so that their whole length shows
    if (id === 'halley') {
      const at = system.pos(id);
      if (!at) return null;
      const toS = norm(sub(sunPos, at));
      if (halleyNearSun()) { const flat = norm([toS[0], 0, toS[2]]); return norm(add(norm([-flat[2] * 0.6, 0.8, flat[0] * 0.6]), scale(toS, 0.55))); }
      let side = norm(cross(toS, [1, 0, 0]));
      if (side[1] < 0) side = scale(side, -1);
      const a = THREE.MathUtils.degToRad(78);
      return norm(add(scale(toS, Math.cos(a)), scale(side, Math.sin(a))));
    }
    const f = FACE[id];
    return f ? onGround(id, f[0], f[1]) : null;
  }
  /**
   * The best side of a world, for arriving: where to stand (the way out from its centre) and how far, in its radii. Only the
   * camera moves: the worlds turn and the Sun stands as they do now, so where the best feature is in the dark the next is used.
   */
  function portraitOf(id: string, toS: V3, tall: boolean): { dir: V3; far: number } | null {
    /** the way out that is `deg` from the Sun's line, towards `f` */
    const towards = (f: V3, deg: number): V3 => {
      let w = sub(f, scale(toS, vdot(f, toS)));
      if (len(w) < 1e-3) w = cross(toS, north);
      const a = THREE.MathUtils.degToRad(deg);
      return norm(add(scale(toS, Math.cos(a)), scale(norm(w), Math.sin(a))));
    };
    const angle = (f: V3) => THREE.MathUtils.radToDeg(Math.acos(Math.max(-1, Math.min(1, vdot(f, toS)))));
    /** a way out that has the world in front and that moon beyond it, a little to one side (above, on an upright screen) */
    const beyond = (moon: string, apart: number, lit: number): V3 | null => {
      const at = system.pos(id), m = system.pos(moon);
      if (!at || !m) return null;
      const away = norm(sub(at, m)), a = THREE.MathUtils.degToRad(apart);
      const up = norm(sub(north, scale(away, vdot(north, away)))), side = norm(cross(away, up));
      const ways = (tall ? [up, scale(up, -1)] : [side, scale(side, -1)]).map((w) => norm(add(scale(away, Math.cos(a)), scale(w, Math.sin(a)))));
      const best = ways.reduce((x, y) => (Math.abs(vdot(y, toS) - lit) < Math.abs(vdot(x, toS) - lit) ? y : x));
      return vdot(best, toS) > -0.35 ? best : null;
    };
    if (id === 'mars') {
      // the great canyons; in their night, whichever polar cap the Sun is on; and failing that the dark plain of Syrtis Major
      const canyon = onGround(id, -10, 290), north1 = onGround(id, 82, 0), south = onGround(id, -82, 0);
      const cap = vdot(north1, toS) > vdot(south, toS) ? north1 : south;
      const f = vdot(canyon, toS) > 0.35 ? canyon : vdot(cap, toS) > 0.2 ? cap : onGround(id, 8, 70);
      return { dir: towards(f, THREE.MathUtils.clamp(angle(f), 25, 55)), far: tall ? 2.9 : 3.1 };
    }
    if (id === 'earth') {
      // low over the line between day and night, along whichever stretch of it has the most town lights in view just now:
      // the great clusters of lights, each with a rough weight
      const towns = ([[40, -77, 3], [41, -88, 2], [35, -119, 1], [20, -99, 1], [-23, -46, 1.5], [-35, -58, 0.7], [50, 6, 3], [52, -1, 1.5], [43, 12, 1.5], [55, 38, 1.5], [30, 31, 1.5], [25, 50, 1], [7, 4, 0.7], [-27, 28, 0.7], [28, 77, 3], [15, 78, 2], [31, 73, 1.5], [32, 118, 3], [38, 115, 2], [23, 113, 2], [36, 138, 2.5], [37, 127, 1.5], [-7, 110, 1.5], [14, 101, 1], [-34, 150, 0.7]] as const).map(([la, lo, w]) => ({ at: onGround(id, la, lo), w }));
      const dark = towns.map((t) => ({ ...t, w: t.w * THREE.MathUtils.smoothstep(-vdot(t.at, toS), 0, 0.15) }));
      const start = towards(north, 102), seen = (d: V3) => dark.reduce((sum, t) => sum + t.w * Math.max(0, vdot(t.at, d) - 0.55) ** 2, 0);
      let best = start;
      for (let deg = 5; deg < 360; deg += 5) { const c = turnedAbout(start, toS, deg); if (seen(c) > seen(best)) best = c; }
      return { dir: best, far: tall ? 2.9 : 1.9 };
    }
    if (id === 'uranus') {
      // the rings open and the tilt plain: a third of the way up from their plane, lit from over the shoulder
      const pole = poleOf(id).toArray() as V3, start = towards(north, 45);
      const short = (d: V3) => Math.abs(Math.abs(vdot(d, pole)) - 0.5);
      let best = start;
      for (let deg = 5; deg < 360; deg += 5) { const c = turnedAbout(start, toS, deg); if (short(c) < short(best)) best = c; }
      return { dir: best, far: tall ? 5.6 : 5.2 };
    }
    if (id === 'jupiter') {
      // the Great Red Spot, when it is in daylight
      const f = where.spot();
      if (vdot(f, toS) > 0.35) return { dir: towards(f, THREE.MathUtils.clamp(angle(f), 25, 55)), far: tall ? 3.6 : 3.15 };
      // in its night: one of the four big moons beyond the planet instead, the nearest that leaves the planet well lit
      for (const [moon, apart] of [['io', 38], ['europa', 31], ['ganymede', 28], ['callisto', 26]] as const) {
        const d = beyond(moon, apart, 0.55);
        if (d && vdot(d, toS) > 0.25) return { dir: d, far: tall ? 5 : 3.4 };
      }
      return null;
    }
    if (id === 'moon') {
      // close along the line of dawn, on the side turned to the Earth and towards the crowded southern highlands
      const e = norm(sub(posOf('earth'), posOf('moon')));
      return { dir: towards(add(e, scale(north, -0.8)), 80), far: tall ? 3 : 2.9 };
    }
    // a thin crescent, the cloud tops lit round the edge
    if (id === 'venus') return { dir: towards(cross(north, toS), 132), far: tall ? 3.6 : 3 };
    if (id === 'mercury') {
      // north up, with the edge of night running from top to bottom; turned towards the side the great Caloris basin is on
      const across = norm(cross(north, toS)), side = vdot(onGround(id, 31, 163), across) < 0 ? scale(across, -1) : across;
      return { dir: towards(side, 80), far: tall ? 3 : 2.9 };
    }
    if (id === 'io') {
      // Tvashtar on the very edge of the disc, its plume standing upright against the sky, and the face below it in
      // daylight. North of Tvashtar is kept up, or nearly
      const n = onGround(id, 62.76, 236.47), north = onGround(id, 90, 0);
      // (from this near, the edge of the disc is well short of a quarter turn round: the vent is put just inside it)
      const far = tall ? 2.4 : 2.2, e1 = norm(cross(n, toS)), e2 = cross(n, e1), lean = Math.acos(1 / far) - THREE.MathUtils.degToRad(2.5);
      let dir: V3 = e1, best = Infinity;
      for (let k = 0; k < 360; k += 2) {
        const a = THREE.MathUtils.degToRad(k);
        const d = add(scale(n, Math.cos(lean)), scale(add(scale(e1, Math.cos(a)), scale(e2, Math.sin(a))), Math.sin(lean)));
        // how far Tvashtar would lean from upright on the screen
        const right = norm(cross(scale(d, -1), north)), up = cross(right, scale(d, -1));
        const tip = Math.abs(THREE.MathUtils.radToDeg(Math.atan2(vdot(n, right), vdot(n, up))));
        const cost = tip + Math.abs(angle(d) - 25) * 0.9 + Math.max(0, angle(d) - 60) * 2;
        if (cost < best) { best = cost; dir = d; }
      }
      return { dir, far };
    }
    if (id === 'pluto') {
      // the pale heart, with Charon beyond (the heart is on the side that never sees it)
      const d = beyond('charon', 24, 0.5);
      return d && { dir: d, far: tall ? 5 : 4 };
    }
    if (id === 'neptune') {
      const d = beyond('triton', 24, 0.1);
      return d && { dir: d, far: tall ? 5 : 4 };
    }
    // nearly against the Sun, as Cassini saw its jets: a thin crescent, the ice standing bright over the south pole
    if (id === 'enceladus') return { dir: towards(add(scale(cross(north, toS), 0.8), scale(north, -0.25)), tall ? 162 : 156), far: tall ? 3.9 : 6.5 };
    // from the night side, a thin crescent of orange and the haze lit all round the edge, as it is when the Sun is almost behind
    if (id === 'titan' && !titanBare) return { dir: towards(cross(north, toS), 136), far: tall ? 3.8 : 3.3 };
    return null;
  }
  /** the way out from a world's centre through that latitude and longitude, now */
  function onGround(id: string, latDeg: number, lonDeg: number, jd = system.jd()): V3 {
    const lat = THREE.MathUtils.degToRad(latDeg), lon = THREE.MathUtils.degToRad(lonDeg);
    const v = new THREE.Vector3(Math.cos(lat) * Math.cos(lon), Math.sin(lat), -Math.cos(lat) * Math.sin(lon));
    const b = system.body(id);
    if (b?.kind === 'moon' && b.parent && b.orbit.type === 'kepler') v.applyQuaternion(moonFrame(id, b.orbit as KeplerOrbit, b.parent, system.jd(), new THREE.Quaternion()));
    else {
      const [w0, rate] = SPIN[id];
      const Y = poleOf(id), X0 = nodeOf(id), X = X0.sub(Y.clone().multiplyScalar(X0.dot(Y))).normalize();
      v.applyAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad((w0 + rate * (jd - 2451545)) % 360));
      v.applyMatrix4(new THREE.Matrix4().makeBasis(X, Y, new THREE.Vector3().crossVectors(X, Y)));
    }
    return [v.x, v.y, v.z];
  }
  // the four largest moons of each world, which are the ones whose shadows can be seen crossing it
  const casterLists = new Map<string, { id: string; r: number }[]>();
  const shadowCasters = (id: string) => {
    let l = casterLists.get(id);
    if (!l) { l = allBodies.filter((b) => b.kind === 'moon' && b.parent === id && (b.meanRadiusKm ?? 0) > 5).sort((a, b) => b.meanRadiusKm! - a.meanRadiusKm!).slice(0, 4).map((b) => ({ id: b.id, r: b.meanRadiusKm! * 1000 })); casterLists.set(id, l); }
    return l;
  };
  let farLoaded = false;
  const loadFar = () => { if (farLoaded) return; farLoaded = true; deep.load(); };
  let saturnShadows: { holder: THREE.Group; ball: THREE.Mesh; sunH: { value: THREE.Vector3 }; sunL: { value: THREE.Vector3 }; face: { value: number }; behind: (on: boolean) => void; lit: (amount: number) => void } | null = null;
  // Saturn's rings, from the inner C ring to the F ring, mapped by distance from the centre
  {
    const IN = 74_500_000, OUT = 140_220_000;
    const geo = new THREE.RingGeometry(IN, OUT, 256, 1);
    const uvs = geo.attributes.uv as THREE.BufferAttribute, ps = geo.attributes.position as THREE.BufferAttribute;
    for (let k = 0; k < ps.count; k++) uvs.setXY(k, (Math.hypot(ps.getX(k), ps.getY(k)) - IN) / (OUT - IN), 0.5);
    const tex = loader.load('/textures/4k_saturn_ring.webp');
    tex.colorSpace = THREE.SRGBColorSpace;
    const ringMat = new THREE.MeshBasicNodeMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false });
    const ring = new THREE.Mesh(geo, ringMat);
    ring.rotation.x = -Math.PI / 2; // into the equator plane
    ring.frustumCulled = false;
    const holder = globes.get('saturn');
    const ball = holder?.children[0] as THREE.Mesh | undefined;
    if (holder && ball) {
      holder.add(ring);
      // ---- the shadows: the planet's on the rings, and the rings' on the planet
      const [A, C] = [SHAPE.saturn[0] * 1000, SHAPE.saturn[1] * 1000];
      // the way to the Sun, in the holder's frame (y the pole) and in the globe's own unit-sphere frame
      const sunH = uniform(new THREE.Vector3(0, 1, 0)) as any;
      const sunL = uniform(new THREE.Vector3(0, 1, 0)) as any;
      // 1 when you look at the face of the rings the Sun shines on; down to 0.3 from the other side, where they are seen by the light that comes through
      const face = uniform(1) as any;
      // ---- with the Sun hidden right behind the planet (one saved view): the thin parts of the rings light up with what
      // comes through them, the thick parts stay dark, and the planet's air makes a bright line round it
      const back = uniform(0) as any;
      // Saturn's faintest wide ring, of ice grains from Enceladus: it shows only lit from behind, as a soft blue haze
      const E_IN = 180_000_000, E_OUT = 420_000_000;
      const haze = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
      const km = length(vec2((positionLocal as any).x, (positionLocal as any).y)) as any;
      const away = km.sub(238_000_000).div(km.sub(238_000_000).greaterThan(0).select(float(70_000_000), float(28_000_000)));
      haze.colorNode = vec4(vec3(0.3, 0.45, 0.8).mul(away.mul(away).negate().exp().mul(0.07)).mul(smoothstep(E_IN, E_IN + 12_000_000, km)).mul(back), 1);
      const outer = new THREE.Mesh(new THREE.RingGeometry(E_IN, E_OUT, 192, 8), haze);
      outer.rotation.x = -Math.PI / 2;
      outer.visible = false; outer.frustumCulled = false;
      holder.add(outer);
      saturnShadows = { holder, ball, sunH, sunL, face, behind: (on) => { back.value = on ? 1 : 0; outer.visible = on; }, lit: (amount) => { if (outer.visible) back.value = amount; } };
      // a point of the rings, in the holder's frame, squashed so the planet becomes a sphere of radius A
      const pl = positionLocal as any;
      const P = vec3(pl.x, float(0), pl.y.negate()).mul(vec3(1, A / C, 1));
      const sq = (sunH as any).mul(vec3(1, A / C, 1)).normalize();
      const along = dot(P, sq);
      const miss = length(P.sub(sq.mul(along)));
      // lit unless the ray to the Sun passes through the planet, with a soft edge for the penumbra
      const litR = select(along.lessThan(0), smoothstep(A * 0.93, A * 1.07, miss), float(1));
      const grain = texture(tex) as any;
      // lit from behind, as Cassini saw them: the dense middle ring lets little through and is dark, the thin inner ring,
      // the gap outside the middle one and the narrow outermost ring are bright
      const r = length(vec2(pl.x, pl.y)) as any;
      const band = (from: number, to: number) => smoothstep(from - 600_000, from + 600_000, r).mul(float(1).sub(smoothstep(to - 600_000, to + 600_000, r)));
      const edge = r.sub(139_300_000).div(max(fwidth(r), float(450_000))); // (kept just inside the drawn disc, and never thinner than a dot)
      const thread = edge.mul(edge).negate().exp() as any;
      let share: any = mix(float(0.34), float(0.07), band(92_000_000, 117_580_000));
      share = mix(share, float(0.55), band(117_580_000, 122_170_000));
      share = mix(share, float(0.3), band(122_170_000, 136_775_000));
      const fine = grain.r.mul(0.9).add(0.45);
      const through = vec3(1, 0.82, 0.58).mul(share.mul(fine)).add(vec3(0.9, 0.95, 1).mul(thread.mul(1.1))).mul(litR.mul(0.6).add(0.4));
      const cover = max(grain.a.mul(2.2).min(1), thread);
      ringMat.colorNode = vec4(mix(grain.rgb.mul(litR.mul(0.9).add(0.1).mul(face)), through, back), mix(grain.a, cover, back));
      // a point of the globe (unit sphere, before its scale), followed towards the Sun to the ring plane
      const gp = positionLocal as any;
      const t = gp.y.negate().div(select((sunL as any).y.abs().lessThan(1e-6), float(1e-6), (sunL as any).y));
      const hit = gp.add((sunL as any).mul(t));
      const rr = length(vec2(hit.x, hit.z)).mul(A);
      const u = rr.sub(IN).div(OUT - IN);
      const inRing = t.greaterThan(0).and(u.greaterThan(0)).and(u.lessThan(1));
      const opacity = (texture(tex, vec2(u.clamp(0, 1), 0.5)) as any).a;
      const litG = select(inRing, float(1).sub(opacity.mul(0.85)), float(1));
      // and the planet's air makes one bright line round it: on the globe itself, so that it cannot break into dashes
      lits.get('saturn')?.paint(litG, (mu: any) => vec3(1, 0.86, 0.66).mul(pow(float(1).sub(mu), 7).mul(1.5)).mul(back));
    }
  }

  // ---- Uranus's rings: nine narrow ones, at their measured distances. They are as dark as soot, so they are drawn far
  // brighter and a little wider than the eye would find them, and the line about the planet says so
  {
    const holder = globes.get('uranus');
    // (worked out for each pixel: none is ever drawn thinner than a clear line, a ring that would be is fainter instead, and on
    // a narrow screen, where the inner eight cannot be told apart, they are one soft band)
    const narrow = uniform(0), r = length(positionLocal.xy), px = fwidth(r);
    const line = (km: number, wide: number, strength: number) => {
      const w = float(wide * 1000), drawn = max(w, px.mul(1.4));
      return float(1).sub(smoothstep(drawn.sub(px).mul(0.5), drawn.add(px).mul(0.5), r.sub(km * 1000).abs())).mul(w.div(drawn)).mul(strength);
    };
    const inner = ([[41_837, 130, 0.3], [42_234, 130, 0.3], [42_571, 130, 0.3], [44_718, 220, 0.45], [45_661, 220, 0.45], [47_176, 130, 0.3], [47_627, 150, 0.35], [48_300, 170, 0.4]] as const).map(([km, wide, strength]) => line(km, wide, strength)).reduce((a, b) => a.add(b));
    const band = smoothstep(41_000_000, 43_000_000, r).mul(float(1).sub(smoothstep(47_300_000, 49_000_000, r))).mul(0.012);
    const rings = new THREE.MeshBasicNodeMaterial({ color: 0x9a968f, transparent: true, side: THREE.DoubleSide, depthWrite: false });
    rings.opacityNode = mix(inner, band, narrow).add(line(51_149, 520, 0.75));
    const ring = new THREE.Mesh(new THREE.RingGeometry(40_500_000, 52_500_000, 256, 1), rings);
    ring.rotation.x = -Math.PI / 2;
    ring.frustumCulled = false;
    ring.onBeforeRender = () => { narrow.value = o.canvas.clientWidth < 600 ? 1 : 0; };
    holder?.add(ring);
  }

  // ---- the thin glow of an atmosphere round each planet's edge, brighter on the sunlit side. Drawn for effect:
  // the colours and depths are a look, not a measurement.
  // colour, depth of the glow as a share of the radius, and strength (the gas giants have no sharp edge to glow from)
  const ATMO: Record<string, [number, number, number, number, number]> = {
    venus: [1.0, 0.93, 0.76, 0.03, 0.8], earth: [0.32, 0.58, 1.0, 0.04, 0.9], mars: [0.95, 0.62, 0.45, 0.03, 0.55],
    // Jupiter and Saturn have none: they are flattened at the poles, so a round shell reads as a fringe, and the
    // honest haze at their edge is too thin to draw
    uranus: [0.55, 0.88, 0.95, 0.03, 0.6], neptune: [0.52, 0.8, 0.95, 0.03, 0.6],
  };
  const shells = new Map<string, { mesh: THREE.Mesh; h: number; sun: { value: THREE.Vector3 }; show: { value: number } }>();
  for (const [id, [r, g, b, h, gain]] of Object.entries(ATMO)) {
    const s = 1 + h;
    const sunDirU = uniform(new THREE.Vector3(0, 1, 0)) as any;
    const maxN = Math.sqrt(1 - 1 / (s * s)); // the shell's own edge, where the surface normal is square on to the view
    const ndv = (normalView as any).dot(positionViewDirection as any).abs();
    const t = ndv.div(maxN).clamp(0, 1); // 0 at the shell's edge, 1 at the planet's edge
    // bright over the day side, a twilight band past the terminator, and nothing on the night side
    const lit = smoothstep(-0.28, 0.75, (positionLocal as any).normalize().dot(sunDirU));
    const k = pow(t, 1.8).mul(lit.mul(gain).add(0.002));
    const mat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending });
    // (gives way, close in, to the haze that meets the cloud tops without a step)
    const show = uniform(1) as any;
    mat.colorNode = vec4(vec3(r, g, b).mul(k).mul(show), 1);
    const mesh = new THREE.Mesh(globeGeo, mat);
    mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = 2;
    local.add(mesh);
    shells.set(id, { mesh, h, sun: sunDirU, show });
  }

  // ---- close over a gas giant: a soft band of haze standing just above the edge, simulated like the clouds under it
  const hazes = new Map<string, THREE.Mesh>();
  for (const id of Object.keys(GAS)) {
    const ball = globes.get(id)?.children[0] as THREE.Mesh | undefined, L = lits.get(id);
    if (!ball || !L) continue;
    // (Neptune's stands about 90 km up: its haze lies near 12 millibars, Moses and others 1995, some four and a half of
    // NASA's 20 km scale heights above the 1 bar level)
    const s = id === 'saturn' ? 1.006 : id === 'venus' ? 1.006 : id === 'neptune' ? 1.0036 : 1.004;
    const ringless = id !== 'saturn' && id !== 'jupiter';
    const t = (normalView as any).dot(positionViewDirection as any).abs().div(Math.sqrt(1 - 1 / (s * s))).clamp(0, 1);
    // a little past the day's edge, as twilight is, so a thin lit rim shows someone on the night side which way day lies
    const day = smoothstep(-0.22, 0.45, (positionWorld as any).sub(L.centre).normalize().dot(L.sun));
    const tone = ringless ? vec3(...HAZE[id as keyof typeof HAZE].tone) : id === 'saturn' ? vec3(0.62, 0.5, 0.3) : vec3(0.42, 0.45, 0.52);
    const mat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending });
    // over the paler three it starts at the very brightness the cloud tops have at the edge, so no line shows between them
    // (lit as the cloud top the line of sight skims past, not as the far wall of the shell it lands on)
    const P = (positionWorld as any).sub(L.centre), D = (positionWorld as any).sub(cameraPosition).normalize();
    const plain = P.sub(D.mul(P.dot(D))).normalize().dot(L.sun).add(0.045).div(1.045).max(0), lambert = id === 'venus' ? pow(plain, 0.65).mul(smoothstep(0, 0.3, plain)).mul(0.82) : plain;
    const bright = ringless ? pow(t, 3).mul(lambert).mul(0.9) : pow(t, 2.2).mul(day).mul(0.7);
    mat.colorNode = vec4(tone.mul(bright.mul(simNear)), 1);
    const mesh = new THREE.Mesh(fineGeo, mat);
    mesh.scale.setScalar(s); mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = 2;
    ball.add(mesh);
    hazes.set(id, mesh);
  }

  // ---- layers other parts of the site add (moons, orbits, labels); drawn with depth, round the camera
  const layers = new Set<Layer>();
  /** a moon gone dark says why */
  const shadowNote = (id: string) => {
    for (const l of layers) { const p = l.shadow?.(id); if (p) return `In ${p === 'earth' ? 'the Earth' : PLANET_NAMES[p] ?? p}’s shadow now`; }
    return undefined;
  };
  let titanBare = false; // Titan is seen as its haze shows it, unless you ask for the ground
  const layerRoot = new THREE.Group();
  local.add(layerRoot);
  const comet = createComet();
  local.add(comet.group);
  // the day Europe's Giotto passed close by its nucleus, on the way round in 1986
  const HALLEY_THEN = '1986-03-14T00:00:00Z';
  let halleyAsked = false;
  // seen with its tails from far off, the view is aimed part of the way down them, so the head stands to one side of the middle
  // and the tails run across the picture. Close in it is aimed at the comet itself
  const halleyAside = (f: Focus): Focus => ({ ...f, centre: () => {
    const c = f.centre(), r = sub(c, sunPos), far = smooth(8e9, 3e10, len(sub(flight.pos, c)));
    return far && halleyNearSun() ? add(c, scale(norm(r), 0.4e9 * far * tailLength(len(r) / 149_597_870_700, system.jd() > 2446470.5))) : c;
  } });
  const halleyNearSun = () => { const p = system.pos('halley'); return !!p && len(sub(p, sunPos)) < 3 * 149_597_870_700; };
  const smallGlows = new Map<string, { sprite: THREE.Sprite; gain: { value: number } }>();
  for (const id of ['jupiter', 'saturn', 'uranus', 'neptune']) {
    const gain = uniform(0), mat = new THREE.SpriteNodeMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: false });
    const q = uv().sub(0.5).mul(2), r2 = dot(q, q);
    mat.colorNode = vec4(vec3(...TINT[id]).mul(exp(r2.mul(-7)).mul(0.85).add(exp(r2.mul(-2.5)).mul(0.15)).mul(max(float(0), float(1).sub(r2)))).mul(gain), 1);
    const sprite = new THREE.Sprite(mat);
    sprite.renderOrder = 3; sprite.frustumCulled = false; sprite.visible = false;
    local.add(sprite);
    smallGlows.set(id, { sprite, gain });
  }

  const camera = new THREE.PerspectiveCamera(55, 1, 1, 1e13);

  const flight = createFlight(o.canvas);
  let reduced = false;
  const nav = navigator as unknown as { connection?: { saveData?: boolean }; deviceMemory?: number };
  // data saving on, or a device that says it has 2 GB or less of memory or 2 cores or fewer, is held to a still frame
  const saveData = !!nav.connection?.saveData || params.has('still') || (nav.deviceMemory !== undefined && nav.deviceMemory <= 2) || (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 2);
  let lastDraw = 0, stillUntil = performance.now() + 6000;
  const fwdOf = (): V3 => { const v = new THREE.Vector3(0, 0, -1).applyQuaternion(flight.q); return [v.x, v.y, v.z]; };
  // a click or tap on a body (or its name) goes there
  /** the body (or moon) under a point of the screen, if any */
  // how far the sky's lines and marks have stood aside for a trip
  let hush = 0, hushAt = 0;
  /** Saturn's A and B rings, which hide what is behind them */
  const SATURN_RINGS = { inner: 92_000_000, outer: 137_000_000 };
  const pickAt = (x: number, y: number): string => {
    const rect = o.canvas.getBoundingClientRect();
    const pxPerRad = o.canvas.clientHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    const inv = flight.q.clone().invert();
    const tap = new THREE.Vector3((x - rect.left - rect.width / 2) / pxPerRad, -(y - rect.top - rect.height / 2) / pxPerRad, -1).normalize().applyQuaternion(flight.q);
    const ray: V3 = [tap.x, tap.y, tap.z];
    let best = '', bestScore = Infinity;
    const ids = ['sun', ...PLANETS, ...allBodies.filter((b) => b.kind === 'moon' && b.meanRadiusKm && system.pos(b.id)).map((b) => b.id), ...(() => { const here = systems.near(flight.pos); return here ? systems.ids().filter((q) => q.startsWith(here.id)) : []; })()];
    // every world as large as it is drawn, so that one in front hides those behind it
    const balls = ids.map((id) => {
      const to = sub(posOf(id), flight.pos);
      return { id, to, radius: radOf(id) * (isSystemId(id) ? systems.boost(id, flight.pos, pxPerRad, system.jd()) : sizeBoost(id, len(to))) };
    });
    const saturn = globes.get('saturn');
    let rings: { to: V3; pole: V3; inner: number; outer: number } | undefined;
    if (saturn) {
      const v = new THREE.Vector3(0, 1, 0).applyQuaternion(saturn.getWorldQuaternion(new THREE.Quaternion()));
      rings = { to: sub(posOf('saturn'), flight.pos), pole: [v.x, v.y, v.z], ...SATURN_RINGS };
    }
    for (const ball of balls) {
      const { id, to: r } = ball;
      // the world you are at is not somewhere to go: a tap on it does nothing
      if (id === focusKey && flight.mode !== 'free') continue;
      const d = len(r);
      const v = new THREE.Vector3(r[0], r[1], r[2]).applyQuaternion(inv);
      if (v.z >= 0) continue;
      const sx = rect.left + ((v.x / -v.z) * pxPerRad) + rect.width / 2, sy = rect.top - ((v.y / -v.z) * pxPerRad) + rect.height / 2;
      const rpx = (ball.radius / d) * pxPerRad;
      // a moon is only worth picking once it is more than a speck beside its planet
      const isMoon = !PLANETS.includes(id) && id !== 'sun' && !isSystemId(id);
      if (isMoon && rpx < 2) continue;
      const off = Math.hypot(sx - x, sy - y);
      // names sit just to the right of their planet, so the hit area stretches that way for planets
      const reach = Math.max(isMoon ? 16 : 26, rpx + 8) + (!isMoon && sx < x && sx > x - 90 && Math.abs(sy - y) < 16 ? 90 : 0);
      if (off > reach || !canPick(ball, ray, balls, rings)) continue;
      const score = off - rpx + (isMoon ? 12 : 0);
      if (score < bestScore) { bestScore = score; best = id; }
    }
    return best;
  };
  const aimOf = (id: string) => ({ id, name: id === 'sun' ? 'The Sun' : PLANET_NAMES[id] ?? systems.name(id) ?? craft.name(id) ?? system.body(id)?.name ?? id, metres: Math.max(0, len(sub(posOf(id), flight.pos)) - radOf(id)) });
  flight.dragFrom(deep.labels);
  flight.wheelFrom(deep.labels);
  flight.onAim((x, y) => {
    const id = pickAt(x, y);
    if (!id) return null;
    const to = sub(posOf(id), flight.pos), d = len(to);
    return d > radOf(id) ? { way: scale(to, 1 / d), far: d - radOf(id) } : null;
  });
  // ---- which words on the page have a world behind them, so the page can darken the picture there and nowhere else.
  // Worked out from where each world is, not read back from the picture, so it costs next to nothing and can follow every frame
  let words: { boxes: DOMRect[]; tell: (cover: number[], wall: number, glare: number) => void } | null = null;
  /** how many pixels short of a word the darkening begins; it is complete by the time the world's edge reaches it */
  const COVER_FROM = 48;
  /** how much of the view the Sun's glare takes: 0 while it is a small disc or out of sight, 1 from the size it has when you arrive there */
  const glareOf = () => {
    const to = sub(sunPos, flight.pos), d = len(to), size = Math.asin(Math.min(1, radOf('sun') / Math.max(d, 1)));
    const fw = new THREE.Vector3(0, 0, -1).applyQuaternion(flight.q), off = Math.acos(Math.max(-1, Math.min(1, vdot(scale(to, 1 / Math.max(d, 1)), [fw.x, fw.y, fw.z])))) - size;
    const px = (size * o.canvas.clientHeight) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    return smooth(12, 28, px) * (1 - smooth(0.8, 1, off));
  };
  /** for each box: 0 with nothing behind it, 1 when a world touches any part of it */
  const coverOf = (boxes: DOMRect[]): number[] => {
    const F = o.canvas.clientHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))), cx = o.canvas.clientWidth / 2, cy = o.canvas.clientHeight / 2;
    const ax = (x: number, y: number, z: number): V3 => { const v = new THREE.Vector3(x, y, z).applyQuaternion(flight.q); return [v.x, v.y, v.z]; };
    const right = ax(1, 0, 0), up = ax(0, 1, 0), fw = ax(0, 0, -1);
    const balls: { to: V3; size: number }[] = []; // which way each one is, and half the angle it fills
    const ball = (c: V3, R: number) => {
      const to = sub(c, flight.pos), d = len(to);
      if (R > 0 && d > 0 && (R / d) * F > 5) balls.push({ to: scale(to, 1 / d), size: Math.asin(Math.min(1, R / d)) });
    };
    for (const id of SPHERES) if (system.pos(id) || id === 'sun' || (isSystemId(id) && len(sub(posOf(id), flight.pos)) < 1e12)) ball(posOf(id), radOf(id) * sizeBoost(id, len(sub(posOf(id), flight.pos))));
    { // close to the Sun its glow is as bright behind a word as its face is, so it counts for half as much again
      const to = sub(sunPos, flight.pos), d = len(to), R = radOf('sun');
      if (d < R * 8) balls.push({ to: scale(to, 1 / d), size: Math.asin(Math.min(1, R / d)) * 1.5 });
    }
    if (focusKey && !SPHERES.includes(focusKey) && flight.focus.radius > 0) ball(flight.focus.centre(), flight.focus.radius);
    // the map of the oldest light, once you are outside it
    if (len(sub(sunPos, flight.pos)) > CMB_PC * PC * 0.95) ball(sunPos, CMB_PC * PC);
    // the bright middle of the Milky Way, once you have left the Sun's part of it: from there in it only grows
    if (len(sub(sunPos, flight.pos)) > 3000 * PC) {
      ball(GAL_CENTRE, 6000 * PC);
      if (len(sub(GAL_CENTRE, flight.pos)) < 9000 * PC) balls.push({ to: [0, 0, 1], size: Math.PI }); // in among its stars, they are on every side
    }
    // Saturn's rings, as a flat disc with a hole in it
    const rings = saturnShadows?.holder.visible ? { to: sub(posOf('saturn'), flight.pos), pole: (() => { const v = new THREE.Vector3(0, 1, 0).applyQuaternion(saturnShadows.holder.getWorldQuaternion(new THREE.Quaternion())); return [v.x, v.y, v.z] as V3; })() } : null;
    return boxes.map((b) => {
      if (b.width < 1 || b.height < 1) return 0;
      let most = 0;
      const nx = Math.max(2, Math.ceil(b.width / 24)), ny = Math.max(2, Math.ceil(b.height / 16));
      for (let i = 0; i <= nx && most < 1; i++) for (let j = 0; j <= ny && most < 1; j++) {
        const x = (b.left + (b.width * i) / nx - cx) / F, y = (cy - b.top - (b.height * j) / ny) / F;
        const ray = norm(add(fw, add(scale(right, x), scale(up, y))));
        for (const w of balls) most = Math.max(most, smooth(-COVER_FROM, 0, (w.size - Math.acos(Math.max(-1, Math.min(1, vdot(ray, w.to))))) * F));
        if (rings && most < 1) {
          const t = vdot(rings.to, rings.pole) / (vdot(ray, rings.pole) || 1e-9);
          if (t > 0) { const at = len(sub(scale(ray, t), rings.to)) / 1e6; most = Math.max(most, smooth(155, 142, at) * smooth(60, 74, at)); }
        }
      }
      return most;
    });
  };
  flight.onTap((x, y) => {
    if (flight.mode === 'cruise') return;
    const best = pickAt(x, y);
    if (o.onSelect) { o.onSelect(best ? aimOf(best) : null); return; }
    if (best) engine.flyTo({ target: best }).catch(() => {});
  });
  /** the world beside you; out where there is none, the place you were last circling. The Sun is so big that 200 of its
   * radii take in the inner planets, so it only takes over from the world you left when you have gone right up to it */
  const circleTarget = (): { id: string; name: string; focus: Focus } => {
    const near = nearNow, beside = len(sub(posOf(near), flight.pos)) < (near === 'sun' && focusKey !== 'sun' ? 20 : 200) * radOf(near);
    if (!beside && focusKey) return { id: focusKey, name: focusName, focus: flight.focus };
    return { id: near, name: near === 'sun' ? 'the Sun' : systems.name(near) ?? craft.name(near) ?? system.body(near)?.name ?? PLANET_NAMES[near] ?? near, focus: focusOf(near) };
  };

  // ---- the way in: the whole Solar System from 30 au, looking down at it from about 30° above the
  // planets' plane. Entering slides and zooms straight in to Mars from the same side: nothing turns.
  const north: V3 = [0, 1, 0];
  const toSun = norm(sub(sunPos, bodyPos));
  const side = norm(cross(toSun, north));
  const enterDir = norm(add(add(scale(toSun, 0.7), scale(side, 0.55)), scale(north, 0.62)));
  /** a world of cloud is circled no lower than its floor; low over Saturn the view turns towards the equator, where the rings are */
  const gasFocus = (id: string): Partial<Focus> => {
    if (id === 'sun') return { floor: SUN_FLOOR };
    if (!isGas(id)) return {};
    const { floor } = GAS[id];
    if (id !== 'saturn') return { floor };
    return { floor, pole: () => { const v = new THREE.Vector3(0, 1, 0).applyQuaternion(globes.get('saturn')!.getWorldQuaternion(new THREE.Quaternion())); return [v.x, v.y, v.z]; } };
  };
  /**
   * How low you may go over a world drawn from one of the maps 2,048 pixels round, so its ground never dissolves into a blur:
   * 200 times the width of one map pixel, at which a pixel of the map covers four or five on the screen.
   */
  const MAPPED = new Set(['triton', 'mimas', 'tethys', 'iapetus', 'phobos', 'charon', 'pluto', 'ceres', 'vesta', 'enceladus', 'dione', 'rhea', 'moon', 'io', 'europa', 'ganymede', 'callisto', 'titan']);
  const NARROW = new Set(['dione', 'europa', 'ganymede', 'callisto', 'titan']); // their maps are half as wide, so they are held twice as high
  // the Earth holds 3,000 km up: below that its night lights break into blocks and its cloud picture turns to mush
  // a moon or dwarf planet with no map is a plain ball: close to, it is only a grey screen, so you are held where it still reads as a ball
  const isBare = (id: string) => { const kind = system.body(id)?.kind; return (kind === 'moon' || kind === 'dwarf') && !SHAPE_MODELS[id]; };
  // a planet round another star is a painted ball, and a pulsar a small bright one: the same limit, so neither fills the screen
  const sysFloor = (id: string) => (!systems.has(id) ? undefined : id.includes('.') ? radOf(id) * 0.8 : systems.pulsarView(id) ? radOf(id) * 2 : undefined);
  const mapFloor = (id: string) => (// (Titan's map is joined from passes that do not quite match, so you stop before a join fills the screen)
    id === 'titan' ? radOf(id) * 1.75 : SHAPE_MODELS[id] ? radOf(id) * SHAPE_MODELS[id].low : id === 'earth' ? (radOf(id) * 3000) / 6371 : id === 'mercury' || id === 'moon' ? (radOf(id) * 2 * Math.PI * (id === 'moon' ? 300 : 200)) / (quality.tier === 3 ? 4096 : 2048) // (the Moon's pictures are softer than Mercury's, so it is held higher)
     : isCraftId(id) ? 2 : MAPPED.has(id) ? (radOf(id) * 2 * Math.PI * 200) / (NARROW.has(id) ? 1024 : 2048) : isBare(id) ? radOf(id) * 0.8 : sysFloor(id));
  /** a direction turned `deg` degrees about an axis */
  const turnedAbout = (d: V3, axis: V3, deg: number): V3 => { const v = new THREE.Vector3(...d).applyAxisAngle(new THREE.Vector3(...axis), THREE.MathUtils.degToRad(deg)); return [v.x, v.y, v.z]; };
  /** the radius a body is framed and circled by: for one with a true shape, out to its furthest point */
  const boundOf = (id: string) => radOf(id) * (SHAPE_MODELS[id]?.reach ?? 1);
  /** the ground under a direction from a body with a true shape, as the globe stands and turns now */
  const under = new THREE.Vector3(), stand = new THREE.Quaternion();
  const shapeGround = (id: string, d: V3): number => {
    const mesh = globes.get(id)?.children[0];
    if (mesh) under.set(d[0], d[1], d[2]).applyQuaternion(mesh.getWorldQuaternion(stand).invert());
    const r = mesh ? shapeRadius(id, under.x, under.y, under.z) : undefined;
    return r === undefined ? 0 : radOf(id) * r - boundOf(id);
  };
  /** where the drawn surface lies, for a focus on a body that is not a plain ball */
  const drawnGround = (id: string): Pick<Focus, 'ground' | 'flat'> => (SHAPE_MODELS[id] ? { ground: (d) => shapeGround(id, d), flat: true }
    : ellipsoidOf(id) ? { ground: (d) => surfaceAlong(id, d, radOf(id)) - radOf(id), flat: true } : {});
  // Io is looked at over its shoulder: the eye sits a little above the middle, where Tvashtar's plume stands, and the
  // moon fills the foot of the picture. It comes level again as you pull away
  const ioTilt = (d: number) => THREE.MathUtils.degToRad(camera.aspect < 1 ? 19 : 25) * (1 - THREE.MathUtils.smoothstep(d / radOf('io'), 2.7, 7));
  // Mars is held where its map still looks sharp on a wide screen, and above the height where generated ground takes over
  // (half a radius). `?low`, for tests, still goes down to the ground
  const marsHold = params.has('low') || demOk ? undefined : 1.8e6;
  const focusOf = (id: string): Focus => id === bodySlug
    ? { centre: () => bodyPos, radius: terrain.radius, ground: (d) => terrain.groundAt(d), hold: marsHold }
    : { centre: () => posOf(id), radius: boundOf(id), ...drawnGround(id), hold: mapFloor(id), ...gasFocus(id), ...(id === 'io' ? { tilt: ioTilt } : {}) };
  const sunFocus: Focus = { centre: () => sunPos, radius: 695_700_000, floor: SUN_FLOOR };
  // the Sun as a ball, for close up; its granules churn on their own clock, which reduced motion stops
  const sunClose = createSunClose(quality.tier >= 2, fineGeo);
  local.add(sunClose.group);
  let sunSeconds = 0, sunShown = 0;
  // the held view at the doorway: how far out, in au (the inner system and the giants at 12, the whole family at 30); ?hold= to try others
  const HOLD_AU = THREE.MathUtils.clamp(Number(params.get('hold')) || (o.canvas.clientWidth < 700 ? 5 : 7), 2, 60);
  flight.orbitAt(sunFocus, HOLD_AU * AU, enterDir, true);
  let entered = false;
  let focusName = 'the Sun', focusKey = 'sun';
  if (params.has('low')) {
    // testing: start low over the ground, already flying yourself
    // late afternoon: the Sun low, so the ground shows its shape
    const d = norm(add(scale(toSun, 0.28), side));
    const h = Number(params.get('low')) || 2000;
    flight.orbitAt(focusOf(bodySlug), terrain.radius + terrain.groundAt(d) + h, d);
    focusKey = bodySlug; focusName = 'Mars';
    entered = true;
  }

  // ---- size and resolution, with a governor that trades sharpness for a steady frame rate
  // ---- the planets' orbits, for the wide views: drawn without depth, faded in from about 3 au out
  const PERIOD_YEARS: Record<string, number> = { mercury: 0.2408, venus: 0.6152, earth: 1, mars: 1.8809, jupiter: 11.862, saturn: 29.457, uranus: 84.011, neptune: 164.79 };
  const orbitMat = new THREE.LineBasicNodeMaterial({ color: 0xece7dc, transparent: true, opacity: 0, depthTest: false, depthWrite: false });
  const orbits = new THREE.Group();
  {
    const T0 = centuriesSinceJ2000(Date.now());
    for (const p of PLANETS) {
      const n = 512, pts: number[] = [];
      for (let i = 0; i <= n; i++) {
        const q = positionAU(p, T0 + (PERIOD_YEARS[p] * i) / n / 100);
        pts.push(q[0] * AU, q[2] * AU, -q[1] * AU); // ecliptic to the engine frame
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
      const line = new THREE.Line(g, orbitMat);
      line.frustumCulled = false;
      line.renderOrder = -1;
      orbits.add(line);
    }
    orbits.visible = false;
    local.add(orbits);
  }
  // ---- the Orion Nebula: a real Hubble photograph laid flat at its measured distance (388 parsecs), as wide as the
  // 30 arcminutes the mosaic covers there (about 11 light years). Loaded only when you come within 600 light years.
  const ORION = add(sunPos, scale(radecToEngine(83.82, -5.39), 388 * PC));
  const orionW = 388 * PC * Math.tan(THREE.MathUtils.degToRad(0.5));
  let orion: THREE.Mesh | null = null, orionMat: THREE.MeshBasicNodeMaterial | null = null, orionLoading = false;
  const orionPhoto = (d: number, cam: V3) => {
    const LY9 = 9.4607e15;
    const a = (1 - smooth(150 * LY9, 600 * LY9, d)) * smooth(2 * LY9, 8 * LY9, d);
    if (a <= 0.001) { if (orion) orion.visible = false; return; }
    if (!orionLoading) {
      orionLoading = true;
      new THREE.TextureLoader().load('/textures/orion-nebula.webp', (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        orionMat = new THREE.MeshBasicNodeMaterial({ transparent: true, opacity: 0, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending });
        { const q = uv(), edge = float(1).sub(smoothstep(float(0.24), float(0.5), q.sub(0.5).length())); orionMat.colorNode = texture(t, q).mul(edge); }
        orion = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), orionMat);
        orion.scale.set(orionW, orionW, 1); orion.frustumCulled = false; orion.renderOrder = -2; local.add(orion);
      });
    }
    if (!orion || !orionMat) return;
    orion.visible = true; orionMat.opacity = a * 0.95;
    // drawn on a sheet 10,000 km away, scaled to look exactly as big as it should from here, which keeps the numbers small for the graphics card
    const r = sub(ORION, cam), dd = len(r), k = 1e7 / dd;
    orion.position.set(r[0] * k, r[1] * k, r[2] * k); orion.scale.set(orionW * k, orionW * k, 1); orion.quaternion.copy(camera.quaternion);
  };
  // ---- the Ring and Crab nebulae: a Hubble photograph each, laid flat facing the Sun at the measured distance and at
  // the size it covers there (2.10 and 6.41 arcminutes of sky across our square). `tip`: degrees the picture's up is
  // turned from north towards west
  const NEBULAE = NEBULAE_3D.map(({ id, file, ra, dec, ly: lys, arcmin, tip, high, across }) => {
    const dir = norm(radecToEngine(ra, dec)), north = norm(sub(radecToEngine(ra, dec + 0.01), radecToEngine(ra, dec - 0.01))), west = norm(sub(radecToEngine(ra - 0.01, dec), radecToEngine(ra + 0.01, dec)));
    const t = (tip * Math.PI) / 180, up = norm(add(scale(north, Math.cos(t)), scale(west, Math.sin(t))));
    const dist = lys * 9.4607e15, width = dist * 2 * Math.tan(THREE.MathUtils.degToRad(arcmin / 120));
    const turn = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(
      new THREE.Vector3(...dir).cross(new THREE.Vector3(...up)), new THREE.Vector3(...up), new THREE.Vector3(...dir).negate()));
    // where you rest: the whole of it clear of the words above and the tips below, or nearly the width of an upright screen
    const shape = innerWidth / innerHeight, spread = 2 * Math.tan(THREE.MathUtils.degToRad(THREE.MathUtils.clamp(55 / Math.min(1, shape * 1.3), 55, 78) / 2)); // (as setLens opens up on an upright screen)
    const stand = width * Math.max(high, across / (spread * 0.94 * shape));
    return { id, file, dir, up, turn, dist, stand, spread, at: add(sunPos, scale(dir, dist)), width, mesh: null as THREE.Mesh | null, loading: false };
  });
  const loadNebula = (n: (typeof NEBULAE)[number]) => {
    if (n.loading) return;
    n.loading = true;
    new THREE.TextureLoader().load(`/textures/${n.file}.webp`, (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.MeshBasicNodeMaterial({ transparent: true, opacity: 0, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
      m.colorNode = vec4(texture(t, uv()).rgb, 1);
      n.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m);
      n.mesh.frustumCulled = false; n.mesh.renderOrder = -2; local.add(n.mesh);
    });
  };
  const nebulaPhotos = (cam: V3) => {
    for (const n of NEBULAE) {
      const r = sub(n.at, cam), d = len(r);
      const a = (1 - smooth(250 * n.width, 900 * n.width, d)) * smooth(0.12 * n.width, 0.4 * n.width, d) * smooth(0.5, 0.85, vdot(norm(r), n.dir));
      if (a <= 0.001 || (!n.mesh && focusKey !== n.id && d > 4 * n.stand)) { if (n.mesh) n.mesh.visible = false; continue; }
      loadNebula(n);
      if (!n.mesh) continue;
      n.mesh.visible = true; (n.mesh.material as THREE.MeshBasicNodeMaterial).opacity = a;
      const k = 1e7 / d; // drawn close and scaled to match, as the Orion Nebula is
      n.mesh.position.set(r[0] * k, r[1] * k, r[2] * k); n.mesh.scale.set(n.width * k, n.width * k, 1); n.mesh.quaternion.copy(n.turn);
    }
  };
  // ---- the Pleiades' blue dust: the haze of a real photograph (NOIRLab, WIYN telescope), with the stars and the telescope's
  // cross-shaped spikes taken out, since our own stars stand in their places. Lined up on ten of the cluster's stars: the
  // picture's right is north and its top east, 1.145 by 0.836 degrees about RA 56.582, Dec 24.101. Laid flat at the cluster's
  // distance, so it fades as you come round to see it edge on
  const HAZE_AT = add(sunPos, scale(radecToEngine(56.582, 24.101), 136.2 * PC));
  const hazeW = 136.2 * PC * 2 * Math.tan(THREE.MathUtils.degToRad(1.145 / 2)), hazeH = 136.2 * PC * 2 * Math.tan(THREE.MathUtils.degToRad(0.836 / 2));
  const hazeFront = norm(sub(sunPos, HAZE_AT)), hazeNorth = norm(sub(radecToEngine(56.582, 24.111), radecToEngine(56.582, 24.091)));
  const hazeTurn = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(
    new THREE.Vector3(...hazeNorth), new THREE.Vector3(...hazeFront).cross(new THREE.Vector3(...hazeNorth)), new THREE.Vector3(...hazeFront)));
  let haze: THREE.Mesh | null = null, hazeMat: THREE.MeshBasicNodeMaterial | null = null, hazeLoading = false;
  const hazePhoto = (cam: V3) => {
    const LY9 = 9.4607e15, r = sub(HAZE_AT, cam), d = len(r);
    const face = Math.abs(vdot(norm(r), hazeFront));
    const a = (1 - smooth(100 * LY9, 350 * LY9, d)) * smooth(1.5 * LY9, 6 * LY9, d) * smooth(0.75, 0.97, face); // (gone before you are half way round: it has no depth)
    if (a <= 0.001) { if (haze) haze.visible = false; return; }
    if (!hazeLoading) {
      hazeLoading = true;
      new THREE.TextureLoader().load('/textures/pleiades-haze.webp', (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        hazeMat = new THREE.MeshBasicNodeMaterial({ transparent: true, opacity: 0, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
        // faded on all four sides, so no edge of the photograph reads as a cut
        const soft = smoothstep(0, 0.3, uv().x).mul(smoothstep(1, 0.7, uv().x)).mul(smoothstep(0, 0.25, uv().y)).mul(smoothstep(1, 0.75, uv().y));
        hazeMat.colorNode = vec4(texture(t, uv()).rgb.mul(soft), 1);
        haze = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), hazeMat);
        haze.frustumCulled = false; haze.renderOrder = -2; local.add(haze);
      });
    }
    if (!haze || !hazeMat) return;
    haze.visible = true; hazeMat.opacity = a;
    // drawn close and scaled to match, as the Orion Nebula is
    const k = 1e7 / d;
    haze.position.set(r[0] * k, r[1] * k, r[2] * k); haze.scale.set(hazeW * k, hazeH * k, 1); haze.quaternion.copy(hazeTurn);
  };
  const PLANET_NAMES: Record<string, string> = { mercury: 'Mercury', venus: 'Venus', earth: 'Earth', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune' };

  const maxRatio = Math.min(devicePixelRatio, 2);
  // the picture-quality choice: 'auto' is the governor as it was; 'smooth' caps the sharpness lower for a steadier frame rate on a slow device; 'sharp' stops the governor from dropping far
  let qMode: 'auto' | 'smooth' | 'sharp' = 'auto';
  /** beside a spacecraft there is little to draw and much thin metal, so it is drawn finer than the screen to keep its edges smooth */
  let fine = false;
  const ratioCap = () => (fine ? Math.max(2, maxRatio) : maxRatio * quality.scale) * (qMode === 'smooth' ? 0.6 : 1);
  const ratioFloor = () => maxRatio * (qMode === 'sharp' ? 0.8 : 0.45);
  let ratio = ratioCap();
  function resize() {
    stillUntil = performance.now() + 1500;
    const w = o.canvas.clientWidth, h = o.canvas.clientHeight;
    // never more pixels than the tier can afford, whatever the screen
    ratio = Math.min(ratio, Math.sqrt(quality.maxPx / Math.max(1, w * h)));
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    post?.fit();
    camera.aspect = w / h;
    camera.fov = THREE.MathUtils.clamp(55 / Math.min(1, camera.aspect * 1.3), 55, 78);
    flight.setFov(camera.fov);
    camera.updateProjectionMatrix();
    for (const l of layers) sizeLayer(l);
  }
  resize();
  addEventListener('resize', resize);
  if (wantsHeavy) import('./heavy-test').then((m) => { heavyTest = m.createHeavyTest(renderer, camera, { tier: quality.tier, target: quality.target, engine: backend }); }).catch((e) => console.warn('the heavy test could not start', e));
  const frameAvg = createFrameAverage(quality.target);
  let rested = false; // true when pictures were skipped on purpose since the last one
  let sinceAdjust = 0, goodWindows = 0;
  let readoutAt = 0;
  // frames actually drawn each second, every frame counted (frameAvg leaves out one-off stalls, so it flatters)
  let fpsCount = 0, fpsAt = performance.now(), fpsShown = 0;

  const timer = new THREE.Timer();
  let arrived = false;
  let stats = { tiles: 0, live: 0, queued: 0, deepest: 0, built: 0, inflight: 0 };

  // ---- what the camera is near, for the margin
  const contextCbs = new Set<(c: Context) => void>();
  /**
   * Out beyond the planets the place that matters is a rung of the scale ladder, not a body: which
   * one, by distance from the Sun. Inside 50 au (or nearer a body than the Sun) it is the body.
   */
  const PLACE_NAMES: Record<string, string> = {
    'solar-system': 'the Solar System', 'oort-cloud': 'the Oort cloud', neighbourhood: 'the Sun’s neighbourhood',
    'night-sky': 'the stars of our night sky', 'milky-way': 'the Milky Way', 'local-group': 'the Local Group',
    'cosmic-web': 'the cosmic web', cmb: 'the edge of what we can see', pleiades: 'the Pleiades', 'orion-nebula': 'the Orion Nebula', ...Object.fromEntries(NEBULAE_3D.map((n) => [n.id, n.name.replace(/^The /, 'the ')])),
  };
  /** what is drawn from a model rather than measured, out where each place is */
  const PLACE_NOTES: Record<string, string> = {
    'solar-system': 'The Kuiper belt is drawn from a model. Its bodies are far too small to see from here',
    'oort-cloud': 'The Oort cloud is drawn from a model. Nobody has seen it, only comets that come from it',
    neighbourhood: 'Real stars at their measured distances. Stars whose distance is not known are left out',
    'night-sky': 'Real stars at their measured distances, seen from outside the sky. The Pleiades and the Orion Nebula are each placed by one measured distance, so depth within them is drawn. The blue dust is from a photograph, laid flat',
    'milky-way': 'The galaxy’s shape is reconstructed from measurements made from inside it, because no one has seen it from outside. It is a model, and its points of light, glowing clouds and dust lanes are drawn: none of them is a real one',
    ...Object.fromEntries(NEBULAE_3D.map((n) => [n.id, nebulaNote(n)])),
    'local-group': 'Andromeda, Triangulum and the Magellanic Clouds are photographs, tilted as measured. Their thickness and other sides are our drawing. Rings mark galaxies too faint to see',
    'cosmic-web': 'Real SDSS galaxies. Distances are approximate, worked out from redshift at 70 km/s per megaparsec. Blank sky was not surveyed. Galaxies in crowded places are drawn brighter, with a glow. Of the clusters named, only Coma stands out in this survey. The other names mark measured places, and the galaxies behind them are further off',
    cmb: 'The sphere is 46 billion light years in radius: the comoving distance to where the oldest light started, in today’s stretched-out space, though the universe is only 13.8 billion years old. That light was released about 380,000 years after the Big Bang. Nothing is really this far away, and its tiny differences are shown far stronger than they are',
  };
  /** said instead, while what a place is made of has not arrived yet, so that an empty view explains itself */
  const ORION_NOTE = 'The cloud, with the stars in it, is a Hubble photograph laid flat at the nebula’s measured distance, so it has no depth; the stars plotted round it are real. Picture: NASA, ESA, M. Robberto and the Hubble Orion Treasury Project Team, CC BY 4.0';
  /** said instead, near enough to the Orion Nebula for its photograph to be in the picture */
  const lateNote = (id: string) => {
    // far enough out for the galaxy and the long finger of planet hosts to fill the view
    if (id === 'night-sky' && len(sub(flight.pos, sunPos)) > 3000 * 9.4607e15) return 'Real stars at their measured distances; the galaxy behind them is a model. The gold cone is stars with known planets, in the patch of sky the Kepler telescope watched. Planet data: exoplanet.eu, CC BY 4.0';
    const k = id === 'cosmic-web' ? 'web' : id === 'cmb' ? 'cmb' : null, state = k && deep.coming(k);
    if (!state) return undefined;
    const what = k === 'web' ? 'galaxies' : 'map of the oldest light';
    return state === 'lost' ? `The ${what} did not load. Check your connection, then open this page again` : `Loading the ${what}`;
  };
  function placeAt(fromSun: number, nearId: string): { id: string; band: Context['band'] } | null {
    const pc = fromSun / PC;
    if (pc < 2.05) { // (the comet cloud is seen whole from nearly two parsecs out)
      if (nearId !== 'sun' || fromSun < 50 * AU) return null;
      return fromSun < 2000 * AU ? { id: 'solar-system', band: 'system' } : { id: 'oort-cloud', band: 'interstellar' };
    }
    if (pc < 100) return { id: 'neighbourhood', band: 'interstellar' };
    if (pc < 3000) return { id: 'night-sky', band: 'interstellar' };
    // standing off a neighbouring galaxy, however near its own stand is to ours
    if (nearId.startsWith('galaxy:') && pc < 1e7) return { id: 'local-group', band: 'galactic' };
    if (pc < 3e5) return { id: 'milky-way', band: 'galactic' };
    if (pc < 1e7) return { id: 'local-group', band: 'galactic' };
    if (pc < 5e9) return { id: 'cosmic-web', band: 'cosmic' };
    return { id: 'cmb', band: 'cosmic' };
  }
  let starAim = -1; // the catalogue star last flown to, or -1
  let starDisc: 'measured' | 'estimated' | undefined; // the disc drawn now, and where its size comes from
  let starFaces: { dir: V3; ang: number }[] = [];
  let starSeconds = 0, starMottled = false;
  let starBy: string | undefined;
  const lookOf = (i: number) => { const s = deep.starInfo(i); return s ? starLook(i, s.absMag, s.bv) : null; };
  /**
   * How far from a star to stop: so that the star, or the Sun drawn beside it at the same scale if that is bigger, is a
   * quarter of the screen's shorter side in radius; further back for a giant, so the Earth's orbit fits round it.
   */
  const starStand = (look: { radius: number; suns: number }) => {
    const short = Math.min(o.canvas.clientWidth, o.canvas.clientHeight), half = o.canvas.clientHeight / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const sinOf = (px: number) => Math.sin(Math.atan(px / half));
    const { most } = starRoom(o.canvas.clientWidth, o.canvas.clientHeight);
    const ring = sinOf(most);
    // a star smaller than the Sun comes close enough for the Sun's ring to fill that room round it
    if (look.suns < 1) return 695_700_000 / ring;
    return Math.max(look.radius / sinOf(Math.min(0.25 * short, most)), look.suns > 15 && look.suns < 1000 ? AU / ring : 0);
  };
  let lastCtx: Context | null = null, ctxAt = 0, ctxClock = 0, forceCtx = false;
  // the bodies that can be "near": the Sun, the planets, every moon with a measured size
  const SPHERES = ['sun', ...PLANETS, ...allBodies.filter((b) => b.kind === 'moon' && b.meanRadiusKm).map((b) => b.id), ...systems.ids(), ...craft.ids()];
  let focusId = ''; // the last place flown to, if it is not already in that list (a small moon, a dwarf planet)
  const posOf = (id: string): V3 => (id === 'sun' ? sunPos : planetPos[id] ?? (isSystemId(id) ? systems.pos(id, system.jd()) : isCraftId(id) ? craft.pos(id, system.jd()) : system.pos(id)) ?? sunPos);
  // bodies nobody has measured are treated as 1 km across, so there is still a floor to stop at
  const radOf = (id: string) => (id === 'sun' ? 695_700_000 : id === bodySlug ? terrain.radius : radiusOf(id) || 1000);
  /**
   * Bigger planets: drawn at least about 2.7° across, however far away, so they can be seen and
   * clicked. Up close (within about 40 of its own radii) each is its true size again, so nothing
   * you land on is ever out of scale.
   */
  let bigger = false;
  // at the doorway the planets are drawn larger so they show: the inner four a little (they sit close round the Sun),
  // the giants more. Narrow screens use less of both. Back to the visitor's own choice once they are in.
  let doorway: { inner: number; giant: number } | null = null;
  const OPENING_ROLL = THREE.MathUtils.degToRad(-8); // the rings rise a little to one side
  let opened = false, openLens = false, openedAt = 0; // the first picture is still up, untouched; its own lens is still on
  const OPENING_RATE = 120, SWEEP_RATE = 300, OPENING_FAST_FOR = 60_000; // moons move for a minute, then real time: the way back to now stays short
  let glide: { lag: number; t0: number } | null = null; // the clock on its way back to now, so nothing jumps
  const INNER = ['mercury', 'venus', 'earth', 'mars'];
  const sizeBoost = (id: string, d: number) => {
    if (!PLANETS.includes(id)) return 1;
    if (doorway) return Math.max(1, (d * (INNER.includes(id) ? doorway.inner : doorway.giant)) / radOf(id));
    return bigger ? Math.max(1, (d * 0.024) / radOf(id)) : 1;
  };
  /**
   * The body that matters most from here: the one that looks biggest. The current one is kept until
   * another looks a quarter bigger, so the choice cannot flicker on the line between two.
   */
  let nearNow = bodySlug;
  let homed: { key: string; centre: () => V3; far: number } | null = null;
  let focusHold = 0; // within this distance of the place flown to, it stays the near body whatever its size
  function nearest(cam: V3) {
    if (focusId && len(sub(posOf(focusId), cam)) < focusHold) return (nearNow = focusId);
    const angOf = (id: string) => radOf(id) / Math.max(1, len(sub(posOf(id), cam)));
    let best = nearNow, bestAng = angOf(nearNow) * 1.25;
    for (const id of focusId && !SPHERES.includes(focusId) ? [...SPHERES, focusId] : SPHERES) {
      const a = angOf(id);
      if (a > bestAng) { bestAng = a; best = id; }
    }
    nearNow = best;
    return best;
  }
  // where the near body was at the end of the last frame, for keeping pace with it
  let prevNear = { id: '', p: [0, 0, 0] as V3 };
  /** run someone else's code without letting it stop the engine: log once and drop it */
  function guarded<T>(what: string, fn: () => T, drop: () => void): T | undefined {
    try { return fn(); } catch (e) { console.error(`${what} failed and was removed`, e); drop(); return undefined; }
  }
  const sizeLayer = (l: Layer) => {
    guarded(`layer ${l.name}`, () => l.resize?.(o.canvas.clientHeight, camera.fov), () => layers.delete(l));
  };
  const abort = (msg: string) => Object.assign(new Error(msg), { name: 'AbortError' });
  const rel = (id: string): V3 | null => {
    const pp = id === 'sun' ? sunPos : planetPos[id] ?? system.pos(id);
    return pp ? sub(pp, flight.pos) : null;
  };

  // a flight in progress, so the next one can say the last was replaced
  let pendingFly: { resolve: () => void; reject: (e: Error) => void } | null = null;
  let lastMode = flight.mode;
  let cruising = false;
  // a view worth seeing, while we stand in one (see views.ts)
  let view: Composed | null = null;
  const where = {
    pos: (id: string): V3 => (id === 'sun' ? sunPos : isCraftId(id) ? craft.pos(id, system.jd())! : system.pos(id) ?? planetPos[id] ?? sunPos),
    radius: (id: string) => radOf(id),
    sun: () => sunPos,
    tall: () => camera.aspect < 1,
    ringPole: (): V3 => { if (!saturnShadows) return north; const q = new THREE.Vector3(0, 1, 0).applyQuaternion(saturnShadows.holder.getWorldQuaternion(new THREE.Quaternion())); return [q.x, q.y, q.z]; },
    // where the map puts the storm (gas-clouds.ts draws it at the same longitude and latitude), turned with the planet now
    spot: (): V3 => {
      const g = globes.get('jupiter'); if (!g) return north;
      const lon = 0.1313 * 2 * Math.PI, lat = -25.75 / 71.492, [w0, rate] = SPIN.jupiter;
      const v = new THREE.Vector3(Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon))
        .applyAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad((w0 + rate * (system.jd() - 2451545)) % 360)).applyQuaternion(g.quaternion);
      return [v.x, v.y, v.z];
    },
    ground: (lat: number, lon: number): V3 => {
      const g = globes.get('earth'); if (!g) return north;
      const a = THREE.MathUtils.degToRad(lat), b = THREE.MathUtils.degToRad(lon), [w0, rate] = SPIN.earth;
      const v = new THREE.Vector3(Math.cos(a) * Math.cos(b), Math.sin(a), -Math.cos(a) * Math.sin(b))
        .applyAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad((w0 + rate * (system.jd() - 2451545)) % 360)).applyQuaternion(g.quaternion);
      return [v.x, v.y, v.z];
    },
    north,
  };
  const lensFov = (deg: number) => Math.min(100, camera.aspect >= 1 ? deg : THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(deg / 2)) / camera.aspect)));
  const setLens = (fov: number) => { if (Math.abs(camera.fov - fov) < 1e-3) return; camera.fov = fov; flight.setFov(fov); camera.updateProjectionMatrix(); for (const l of layers) sizeLayer(l); };
  /** a view asked for and still fetching its maps */
  let pendingView: { v: Composed; asked: number; until: number } | null = null;
  const viewReady = (v: Composed) => (v.at !== 'earth' || (earth?.ready() ?? true)) && [v.from, v.at].every((id) => [...layers].every((l) => l.ready?.(id) ?? true) && (lits.get(id)?.dim.value ?? 1) > 0.99);
  /** finer balls for the moon under us, so its edge is a curve, and nothing drawn as a glint */
  const compose = (from: string | null) => {
    for (const l of layers) l.composed?.(from);
    for (const [id, g] of globes) { const m = g.children[0] as THREE.Mesh; if (m.geometry === fineGeo && m.userData.was) m.geometry = m.userData.was; if (id === from && m.geometry === globeGeo) { m.userData.was = globeGeo; m.geometry = fineGeo; } }
  };
  /** whether the Sun lights the face we stand over */
  const sunBehind = (v: Composed) => { const from = where.pos(v.from), up = standAt(v, where).up, s = sub(where.sun(), from), eye = sub(standAt(v, where).eye, from); return s[0] * eye[0] + s[1] * eye[1] + s[2] * eye[2] > 0 && s[0] * up[0] + s[1] * up[1] + s[2] * up[2] > 0; };
  const showPending = () => {
    const p = pendingView;
    if (!p) return;
    if (p.asked !== asked) { pendingView = null; return; } // something else was asked for meanwhile
    if (performance.now() < p.until && !viewReady(p.v)) return;
    pendingView = null;
    const v = p.v;
    if (view?.lift) { setDim(view.at, 1); earth?.lift(1); }
      clockWas ??= Math.abs(system.timeMs - Date.now()) < 60_000 ? 'live' : system.timeMs;
      endSweep(); stood = null;
    saturnShadows?.behind(false);
    sky.paleEarth(false);
    sky.plainSun(false);
      if (v.time) system.setTime(v.time);
      else if (v.orbitHours) {
        // the moment in one turn of the moon, from now, when the subject is lit from well to one side
        const from = Date.now(), at = (k: number) => new Date(from + (k / 72) * v.orbitHours! * 3.6e6).toISOString();
        // where we stand is carried round the moon (or over one side of it), the ground there may be in the dark: the subject is
        // lit the same way twice in each turn, and the Sun is on our ground only one of the times
        const lit = v.trailing || (v.stand.kind === 'horizon' && !!v.stand.round);
        let best = 0, off = Infinity;
        for (let k = 0; k < 72; k++) { system.setTime(at(k)); const d = Math.abs(phaseOf(v, where) - 50) + (lit && !sunBehind(v) ? 200 : 0); if (d < off) { off = d; best = k; } }
        system.setTime(at(best));
      } else {
        system.setTime(null);
        // the lights need a dark sky: the next moment, within a day, when the place we stand over is at its darkest
        if (v.stand.kind === 'lights') {
          const stand = v.stand, from = Date.now(), at = (k: number) => new Date(from + (k / 96) * 24 * 3.6e6).toISOString();
          const lit = () => { const [a, b] = lightsSpot(stand, where); return vdot(where.ground(a, b), norm(sub(sunPos, where.pos('earth')))); };
          let best = 0, least = 2;
          for (let k = 0; k < 96; k++) { system.setTime(at(k)); const d = lit(); if (d < least) { least = d; best = k; } }
          system.setTime(at(best));
        }
        // a storm on the night side cannot be seen: go on to the next time, within one turn of the planet, that it is in daylight
        const lit = () => vdot(where.spot(), norm(sub(sunPos, where.pos('jupiter'))));
        if (v.stand.kind === 'spot' && lit() < 0.8) {
          const from = Date.now(), at = (k: number) => new Date(from + (k / 72) * 9.93 * 3.6e6).toISOString();
          let best = 0, most = -2;
          for (let k = 0; k < 72; k++) { system.setTime(at(k)); const d = lit(); if (d > most) { most = d; best = k; } }
          system.setTime(at(best));
        }
      }
      if (v.stand.kind === 'shadow') {
        freshPlanets();
        const s = standAt(v, where);
        stood = { id: v.id, off: sub(s.eye, posOf(v.from)), look: s.look, up: s.up };
        if (!reduced && !reducedMotion) { sweepTo = system.timeMs; system.setTime(new Date(sweepTo - v.stand.run * 60_000).toISOString()); system.setRate(SWEEP_RATE); freshPlanets(); }
      }
      saturnShadows?.behind(v.stand.kind === 'shade');
      sky.paleEarth(v.stand.kind === 'craft');
      sky.plainSun(v.stand.kind === 'transit');
      for (const [id, dot] of sky.glints) dot.visible &&= v.stand.kind !== 'craft' || id === 'earth';
      if (v.stand.kind !== 'ground') { ground.leave(); flight.turnHead(null); }
      view = v.stand.kind === 'lights' && v.whySouth && lightsSpot(v.stand, where) === v.stand.south ? { ...v, why: v.whySouth } : v;
      focusId = PLANETS.includes(v.from) ? '' : v.from; focusKey = v.from; focusName = craft.name(v.from) ?? v.name; focusHold = 0;
      entered = true;
      holdView();
      forceCtx = true;
      compose(v.from);
      earth?.lamps(v.noLamps ? 0 : 1, v.stand.kind === 'lights' ? 0.55 : 1);
      o.onJump?.();
      o.onFocus?.(focusKey, focusName);
  };
  // The Moon's shadow: we stand still over the place it is darkest longest, and the clock runs the shadow in to there
  let stood: { id: string; off: V3; look: V3; up: V3 } | null = null, sweepTo = 0;
  const endSweep = () => { if (!sweepTo) return; sweepTo = 0; system.setRate(1); };
  const ground = createGroundView({ renderer, camera, local, stars: sky, canvas: o.canvas, at: (id) => (id === 'sun' ? sunPos : system.pos(id)!), lensFov: (deg) => lensFov(deg), setLens: (fov) => setLens(fov), calm: () => reduced || reducedMotion });
  const holdView = () => {
    if (sweepTo && system.rate !== SWEEP_RATE) sweepTo = 0; // (the reader has taken the clock)
    if (sweepTo && system.timeMs >= sweepTo) { const at = sweepTo; endSweep(); system.setTime(new Date(at).toISOString()); }
    if (view!.stand.kind === 'ground') { const g = ground.hold(view!.from); flight.turnHead(ground); flight.standAt(g.eye, g.look, g.up); return; }
    const s = stood?.id === view!.id ? { eye: add(posOf(view!.from), stood.off), look: stood.look, up: stood.up } : standAt(view!, where); flight.standAt(s.eye, s.look, s.up); if (view!.lift && !mapFades.some((f) => f.id === view!.at)) { setDim(view!.at, view!.lift); if (view!.at === 'earth') earth?.lift(view!.lift); } // an upright pair needs height, not width
    setLens(view!.stand.kind === 'pair' && camera.aspect < 1 ? view!.lens * 1.3 : lensFov(view!.lens)); };
  /** the picture is let go of: the ordinary lens again */
  /** the date the reader had before a view set its own */
  let clockWas: number | 'live' | null = null;
  const leaveView = () => {
    if (!view) return;
    endSweep(); stood = null; ground.leave(); flight.turnHead(null);
    if (view.lift) { setDim(view.at, 1); earth?.lift(1); }
    compose(null); earth?.lamps(1);
    sky.plainSun(false);
    view = null; // (its date stays until you go somewhere else, or what you came to see would vanish as you touched it)
    setLens(THREE.MathUtils.clamp(55 / Math.min(1, camera.aspect * 1.3), 55, 78));
    forceCtx = true;
    o.onViewLeft?.();
  };
  /** a view has its own date: give back the one the reader had, and bring the camera along with the world it is beside */
  const freshPlanets = () => { for (const p of PLANETS) { const q = system.pos(p)!; planetPos[p][0] = q[0]; planetPos[p][1] = q[1]; planetPos[p][2] = q[2]; } };
  /** change the date under the camera, which comes along with the world it is beside */
  // the growth of Halley's tails plays on the clock too, beside the two rides below: started, paused and left the same way
  let tails: { s: number; paused: boolean; still: number } | null = null;
  const startTails = () => {
    endDive(false); endPass(false); endOpening(); leaveView(); glide = null;
    tails = { s: 0, paused: false, still: 0 };
    system.setTime(growDate()); forceCtx = true;
  };
  /** end the run; `back` puts the clock back to 14 March 1986 */
  const endTails = (back: boolean) => {
    if (!tails) return;
    tails = null; system.setRate(1); forceCtx = true;
    if (back) system.setTime(HALLEY_THEN);
  };
  /** pause or go on; with less motion asked for, the next still picture */
  const pauseTails = () => {
    if (!tails) return;
    if (!(reduced || reducedMotion)) tails.paused = !tails.paused;
    else if (tails.still + 1 < TAILS_STILLS.length) tails.still++;
    else endTails(true);
  };
  // Escape leaves the run and the space bar pauses it
  addEventListener('keydown', (e) => {
    if (!tails || (e.target as HTMLElement | null)?.closest?.('input, textarea, [role="dialog"]')) return;
    if (e.key === 'Escape') endTails(true);
    else if (e.key === ' ' && !(e.target as HTMLElement).closest?.('button, a')) { e.stopImmediatePropagation(); e.preventDefault(); pauseTails(); }
  }, true);
  // "Watch the tails grow": the clock runs from 1 December 1985 to 31 May 1986 in twenty seconds, then comes back to 14 March.
  // With less motion asked for it is five still days, one for each press
  const TAILS_SECONDS = 20, TAILS_FROM = Date.UTC(1985, 11, 1), TAILS_TO = Date.UTC(1986, 4, 31);
  const TAILS_STILLS = [TAILS_FROM, Date.UTC(1986, 0, 15), Date.UTC(1986, 1, 9), Date.parse(HALLEY_THEN), TAILS_TO];
  const growDate = () => new Date(reduced || reducedMotion ? TAILS_STILLS[tails!.still] : TAILS_FROM + ((TAILS_TO - TAILS_FROM) * tails!.s) / TAILS_SECONDS).toISOString();
  // a tap on the picture pauses the run and goes on with it (a drag still circles the comet)
  let tapAt: [number, number] | null = null;
  o.canvas.addEventListener('pointerdown', (e) => { tapAt = tails && e.isPrimary ? [e.clientX, e.clientY] : null; }, true);
  o.canvas.addEventListener('pointerup', (e) => { if (tails && tapAt && !(reduced || reducedMotion) && Math.hypot(e.clientX - tapAt[0], e.clientY - tapAt[1]) < 8) pauseTails(); tapAt = null; }, true);
  const moveDate = (iso: string | null) => {
    const id = nearNow, was = posOf(id), old: V3 = [was[0], was[1], was[2]];
    system.setTime(iso);
    freshPlanets();
    const now = posOf(id);
    for (const k of [0, 1, 2]) flight.pos[k] += now[k] - old[k];
    prevNear = { id, p: [now[0], now[1], now[2]] };
  };
  // Cassini's last dive, played by the clock and the camera
  let dive: { t: number; step: number } | null = null;
  const jdIso = (jd: number) => new Date((jd - 2440587.5) * 864e5).toISOString();
  /** the seconds into the dive; with less motion asked for it is four still pictures */
  const diveSecond = () => (reduced || reducedMotion ? [3, 9, 13, 20][Math.min(3, Math.floor(dive!.t / 5))] : Math.min(DIVE_SECONDS, dive!.t));
  // the Voyager ride and the last dive ease through their turns (ride-pace.ts); worked out once for each shape of screen
  const paces = new Map<string, (s: number) => number>();
  const wideHalf = () => (camera.aspect < 1 ? 0 : Math.tan((usualLens() * Math.PI) / 360));
  const pace = (ride: string, s: number) => {
    const tall = camera.aspect < 1, key = `${ride} ${tall}`;
    let p = paces.get(key);
    if (!p) {
      if (ride === 'juno') { const toSun = norm(scale(posOf('jupiter'), -1)); p = ridePace(PASS_SECONDS, (t) => passShot(passDate(t), toSun, radOf('jupiter'), tall, { yaw: 0, pitch: 0, zoom: 1 })); }
      else if (ride === 'voyager') { const toSun = norm(scale(posOf('neptune'), -1)); p = ridePace(voyager2.SECONDS, (t) => voyager2.shot(voyager2.date(t), toSun, radOf('neptune'), tall, usualLens(), { yaw: 0, pitch: 0, zoom: 1 })); }
      else { const toSun = norm(scale(posOf('saturn'), -1)), pole = where.ringPole(); p = ridePace(DIVE_SECONDS, (t) => { const jd = diveDate(t); return diveShot(t, cassiniAt(jd), cassiniAt(jd - 1 / 86400), pole, toSun, radOf('saturn'), wideHalf()); }); }
      paces.set(key, p);
    }
    return p(s);
  };
  const holdDive = () => {
    // (the clock keeps whole milliseconds, in which the craft goes 34 m: the camera must use the clock's own date)
    const t = diveSecond(), jd = system.jd(), s = posOf('saturn');
    const shot = diveShot(t, cassiniAt(jd), cassiniAt(jd - 1 / 86400), where.ringPole(), norm(scale(s, -1)), radOf('saturn'), wideHalf());
    craft.fx.turn = shot.turn; craft.fx.fade = shot.fade; craft.fx.path = shot.path; craft.fx.mark = shot.mark;
    flight.standAt(add(s, shot.eye), shot.look, shot.up);
  };
  /** end it; `back` puts the reader beside the craft again, half an hour before the end */
  const endDive = (back: boolean) => {
    if (!dive) return;
    dive = null; craft.fx.turn = craft.fx.fade = craft.fx.path = craft.fx.mark = 0;
    system.setRate(1);
    o.onDive?.(false);
    if (!back) return;
    system.setTime(jdIso(diveDate(10)));
    for (const p of PLANETS) { const q = system.pos(p)!; planetPos[p][0] = q[0]; planetPos[p][1] = q[1]; planetPos[p][2] = q[2]; }
    flight.orbitAt(focusOf('craft:cassini'), craft.stand('craft:cassini', camera.aspect < 1), craft.arrival('craft:cassini', system.jd(), camera.aspect < 1));
  };
  const takeFromDive = () => endDive(true);
  o.canvas.addEventListener('pointerdown', takeFromDive, true);
  o.canvas.addEventListener('wheel', takeFromDive, { capture: true, passive: true });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') takeFromDive(); });
  // Juno's first close pass, ridden fast: the reader may pause, look round, or leave at any time
  let pass: (Looking & { s: number; paused: boolean; still: number; kind: 'juno' | 'voyager' }) | null = null;
  const RIDES = {
    juno: { craft: 'craft:juno', planet: 'jupiter', date: passDate, rate: passRate, seconds: PASS_SECONDS, stills: PASS_STILLS },
    voyager: { craft: 'craft:voyager-2', planet: 'neptune', date: voyager2.date, rate: voyager2.rate, seconds: voyager2.SECONDS, stills: voyager2.STILLS },
  };
  const onPass = () => RIDES[pass!.kind];
  /** a ride can be started from anywhere: the craft becomes the place you are at, or it would be neither drawn nor named */
  const board = (id: string) => {
    if (focusKey === id) return;
    focusId = focusKey = id; focusName = craft.name(id)!; focusHold = 0; forceCtx = true;
    o.onFocus?.(focusKey, focusName);
  };
  const passSecond = () => (reduced || reducedMotion ? onPass().stills[pass!.still] : Math.min(onPass().seconds, pass!.s));
  const usualLens = () => THREE.MathUtils.clamp(55 / Math.min(1, camera.aspect * 1.3), 55, 78);
  const holdPass = () => {
    const p = posOf(onPass().planet), toSun = norm(scale(p, -1)), tall = camera.aspect < 1;
    if (pass!.kind === 'juno') { const j = passShot(system.jd(), toSun, radOf('jupiter'), tall, pass!); craft.fx.way = j.path; craft.fx.name = j.mark; shutter.value = 1 + 2.2 * j.near; flight.standAt(add(p, j.eye), j.look, j.up); return; }
    dressNeptune();
    const v = voyager2.shot(system.jd(), toSun, radOf('neptune'), tall, usualLens(), pass!);
    setLens(v.lens);
    flight.standAt(add(p, v.eye), v.look, v.up);
  };
  // Neptune's rings (radius and width in km, NSSDC's ring fact sheet: Galle, Le Verrier, Lassell, Adams), drawn wider
  // and brighter than they are so that the fine ones can be seen at all, and the drawn dark spot
  let spotPlaced = false;
  let hoops: { show: { value: number }; mesh: THREE.Group } | null = null;
  const dressNeptune = () => {
    const holder = globes.get('neptune'); if (!holder) return;
    if (!hoops) {
      const show = uniform(0) as any, mesh = new THREE.Group();
      for (const [inner, outer, gain] of [[40_900, 42_900, 0.01], [53_050, 53_350, 0.075], [53_200, 57_200, 0.006], [62_800, 63_070, 0.095]]) {
        const mat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
        // (soft at both edges, so that a fine ring does not read as a drawn wire)
        const across = (positionLocal as any).xz.length().sub(inner * 1000).div((outer - inner) * 1000).clamp(0, 1);
        mat.colorNode = vec4(vec3(0.75, 0.73, 0.7).mul(show.mul(gain)).mul(smoothstep(0, 0.45, across).mul(smoothstep(0.55, 1, across).oneMinus()).mul(1.25)), 1);
        const ring = new THREE.Mesh(new THREE.RingGeometry(inner * 1000, outer * 1000, 256, 6).rotateX(-Math.PI / 2), mat);
        ring.frustumCulled = false; ring.renderOrder = 2; mesh.add(ring);
      }
      holder.add(mesh);
      hoops = { show, mesh };
    }
    hoops.mesh.visible = true; hoops.show.value = voyager2.ringsAt(passSecond()); ridden.value = 1;
    if (!spotPlaced) {
      spotPlaced = true;
      // the longitude that faces the camera on the way in
      const p = posOf('neptune'), toSun = norm(scale(p, -1)), then = voyager2.shot(voyager2.APPROACH, toSun, radOf('neptune'), camera.aspect < 1, usualLens(), { yaw: 0, pitch: 0, zoom: 1 });
      const facing = norm(add(norm(then.eye), scale(toSun, 0.5)));
      const lons = Array.from({ length: 72 }, (_, i) => i * 5);
      const best = lons.reduce((a, b) => (vdot(onGround('neptune', -20, b, voyager2.APPROACH), facing) > vdot(onGround('neptune', -20, a, voyager2.APPROACH), facing) ? b : a));
      gasClouds.spot.value.x = THREE.MathUtils.degToRad(best);
    }
    gasClouds.spot.value.y = voyager2.spotAt(passSecond());
  };
  const undressNeptune = () => { ridden.value = 0; spotPlaced = false; gasClouds.spot.value.set(0, 0); if (hoops) hoops.mesh.visible = false; };
  const endPass = (back: boolean) => {
    if (!pass) return;
    const was = onPass().craft; if (pass.kind === 'voyager') { setLens(usualLens()); undressNeptune(); } pass = null; craft.fx.way = craft.fx.name = 0; shutter.value = 1;
    system.setRate(1);
    o.onDive?.(false);
    if (back) flight.orbitAt(focusOf(was), craft.stand(was, camera.aspect < 1), craft.arrival(was, system.jd(), camera.aspect < 1));
  };
  // a drag looks round, two fingers or the wheel stand nearer or further, and a tap pauses: none of them reach the
  // flying controls while the ride lasts
  const held = new Map<number, [number, number]>();
  let moved = 0;
  const lookRound = (dx: number, dy: number) => {
    if (!pass) return;
    pass.yaw -= dx * 0.005; pass.pitch = THREE.MathUtils.clamp(pass.pitch - dy * 0.005, -1.3, 1.3);
  };
  const nearer = (by: number) => { if (pass) pass.zoom = THREE.MathUtils.clamp(pass.zoom * by, 0.5, 12); };
  const keep = (e: Event) => { e.stopImmediatePropagation(); };
  o.canvas.addEventListener('pointerdown', (e) => {
    if (!pass) return;
    keep(e); held.set(e.pointerId, [e.clientX, e.clientY]); if (held.size === 1) moved = 0;
    try { o.canvas.setPointerCapture(e.pointerId); } catch { /* (the pointer has already gone) */ }
  }, true);
  o.canvas.addEventListener('pointermove', (e) => {
    const was = held.get(e.pointerId);
    if (!pass || !was) return;
    keep(e);
    const other = [...held].find(([id]) => id !== e.pointerId)?.[1];
    const dx = e.clientX - was[0], dy = e.clientY - was[1];
    moved += Math.abs(dx) + Math.abs(dy);
    if (other) { const a = Math.hypot(was[0] - other[0], was[1] - other[1]), b = Math.hypot(e.clientX - other[0], e.clientY - other[1]); if (a > 8 && b > 8) nearer(a / b); }
    else lookRound(dx, dy);
    held.set(e.pointerId, [e.clientX, e.clientY]);
  }, true);
  const letGo = (e: PointerEvent) => {
    if (!held.delete(e.pointerId) || !pass) return;
    keep(e);
    if (e.type === 'pointerup' && !held.size && moved < 8 && !(reduced || reducedMotion)) pass.paused = !pass.paused;
  };
  o.canvas.addEventListener('pointerup', letGo, true);
  o.canvas.addEventListener('pointercancel', letGo, true);
  o.canvas.addEventListener('wheel', (e) => { if (!pass) return; e.preventDefault(); keep(e); nearer(Math.exp(THREE.MathUtils.clamp(e.deltaY, -100, 100) * 0.0025)); }, { capture: true, passive: false });
  addEventListener('keydown', (e) => {
    if (!pass || (e.target as HTMLElement | null)?.closest?.('input, textarea, [role="dialog"]')) return;
    const arrows: Record<string, [number, number]> = { ArrowLeft: [-30, 0], ArrowRight: [30, 0], ArrowUp: [0, -30], ArrowDown: [0, 30] };
    if (e.key === 'Escape') endPass(true);
    else if (arrows[e.key]) { keep(e); e.preventDefault(); lookRound(...arrows[e.key]); }
    else if (e.key === ' ' && !(e.target as HTMLElement).closest?.('button, a')) { keep(e); e.preventDefault(); pass.paused = !pass.paused; }
  }, true);
  const giveBackDate = () => {
    saturnShadows?.behind(false); sky.paleEarth(false);
    if (clockWas === null) return;
    moveDate(clockWas === 'live' ? null : new Date(clockWas).toISOString()); clockWas = null;
  };
  // a drag, a pinch, the wheel or a flying key takes over from where the picture was taken
  const takeOver = () => { if (pendingView) { pendingView = null; o.onViewLeft?.(); } if (!view || view.stand.kind === 'ground') return; leaveView(); flight.setFree(); };
  o.canvas.addEventListener('pointerdown', takeOver, true);
  o.canvas.addEventListener('wheel', takeOver, { capture: true, passive: true });
  addEventListener('keydown', (e) => {
    if (!(view || pendingView) || !/^(Key[WASDQE]|Arrow)/.test(e.code) || (e.target as HTMLElement)?.closest?.('input, button, a, [role="tab"]')) return;
    // standing on a moon the arrows turn your head; a flying key lifts you off
    if (view?.stand.kind === 'ground') { if (/^Key/.test(e.code)) { leaveView(); flight.setFree(); } return; }
    takeOver();
  }, true);

  // the doorway is held at half rate (30 a second is plenty for a slow turn) and, with reduced motion or
  // data saving on, drawn only for a moment and then left as a still frame until you go in or resize
  function frame() {
    if (!entered) {
      const t0 = performance.now();
      if ((reduced || saveData) && t0 > stillUntil && !starClose.pending()) { rested = true; return; }
      if (t0 - lastDraw < 28) return;
      lastDraw = t0;
    }
    timer.update();
    fpsCount++;
    { const now = performance.now(); if (now - fpsAt >= 1000) { fpsShown = Math.round((fpsCount * 1000) / (now - fpsAt)); fpsCount = 0; fpsAt = now; } }
    const wall = Math.min(timer.getDelta(), 1);
    const dt = Math.min(wall, 0.1);
    const waited = wall * 1000, hadRested = rested;
    if (riding && ride) { ride.step(dt); ride.draw(renderer, o.canvas.clientWidth, o.canvas.clientHeight, wall * 1000); return; }
    // the governor ignores a one-off stall (a tab switch, a shader compiling), and counts a run of slow pictures
    frameAvg.add(wall * 1000, rested); rested = false;
    if ((sinceAdjust += Math.min(wall, 0.4)) > 1.5) {
      sinceAdjust = 0;
      const prev = ratio;
      // a heavy effect gives up its own detail first (heavy-budget.ts), so the rest of the view holds while it can
      if (frameAvg.ms > quality.target * 1.25 && heavyTest?.heavy.canGiveUp) goodWindows = 0;
      else if (frameAvg.ms > quality.target * 1.25) { ratio = Math.max(Math.min(ratioFloor(), ratioCap()), ratio * 0.9); goodWindows = 0; }
      // on time for three windows in a row (vsync keeps 60 Hz screens at 16.7 ms, so "on time" is
      // close to the target, not well under it): try a little sharper
      else if (frameAvg.ms < quality.target * 1.05 && ++goodWindows >= 3) { ratio = Math.min(ratioCap(), ratio * 1.06); goodWindows = 0; }
      if (ratio !== prev) resize();
    }

    // move the clock on, and everything with it. In free flight you keep pace with the body you are
    // near, so a planet doing 24 km a second does not slide out from under you.
    // the near body was chosen at the end of the last frame, when every position agreed with the
    // camera's; choosing it now, after a setTime, would compare the camera with the new positions
    const nearId = nearNow;
    system.advance(wall);
    goldHex.value = system.jd() > 2457550 && system.jd() < 2458120 ? 1 : 0;
    if (opened && clockWas === 'live' && (reduced || performance.now() - openedAt > OPENING_FAST_FOR)) system.setRate(1);
    if (glide) {
      const k = Math.min(1, (performance.now() - glide.t0) / 1800);
      system.setTime(k < 1 ? new Date(Date.now() + glide.lag * (1 - k * k * (3 - 2 * k))).toISOString() : null);
      if (k >= 1) glide = null;
    }
    if (dive) { dive.t += dive.step = wall * pace('dive', dive.t); system.setTime(jdIso(diveDate(diveSecond()))); }
    if (pass) { if (!pass.paused) pass.s = Math.min(onPass().seconds, pass.s + wall * pace(pass.kind, pass.s)); system.setTime(jdIso(onPass().date(passSecond()))); }
    if (tails) {
      if (!tails.paused && !(reduced || reducedMotion)) tails.s = Math.min(TAILS_SECONDS, tails.s + wall);
      system.setTime(growDate());
      if (tails.s >= TAILS_SECONDS) endTails(true);
    }
    for (const p of PLANETS) { const q = system.pos(p)!; planetPos[p][0] = q[0]; planetPos[p][1] = q[1]; planetPos[p][2] = q[2]; }
    // measured against where the body was last frame, so a jump of the clock (setTime) is followed too
    const nowNear = posOf(nearId);
    if (flight.mode === 'free' && nearId !== 'sun' && prevNear.id === nearId) {
      flight.pos[0] += nowNear[0] - prevNear.p[0]; flight.pos[1] += nowNear[1] - prevNear.p[1]; flight.pos[2] += nowNear[2] - prevNear.p[2];
    }
    prevNear = { id: nearId, p: [nowNear[0], nowNear[1], nowNear[2]] };

    const onTerrain = nearId === bodySlug;
    // how far you can go in a direction before the first body's surface: for the speed to ease off on the way in
    const ahead = (d: V3): number => {
      const c = flight.pos;
      let best = Infinity;
      for (const id of focusId && !SPHERES.includes(focusId) ? [...SPHERES, focusId] : SPHERES) {
        const hit = ellipsoidAhead(ellipsoidOf(id), radOf(id), sub(posOf(id), c), d);
        if (hit < best) best = hit;
        if (best === 0) break;
      }
      return best;
    };
    if (dive) holdDive(); else if (pass) holdPass(); else if (opened) holdOpening(); else if (openLens) setLens(openingLens()); // (a change of picture size puts the ordinary lens back)
    const f = flight.step(dt, wall, onTerrain
      ? { centre: bodyPos, radius: terrain.radius, ground: (d) => terrain.groundAt(d), floor: marsHold, ahead }
      : { centre: posOf(nearId), radius: boundOf(nearId), ground: drawnGround(nearId).ground ?? (() => 0), ...(isGas(nearId) ? { floor: GAS[nearId].floor } : nearId === 'sun' ? { floor: SUN_FLOOR } : { floor: mapFloor(nearId) }), ahead });
    lastSpeed = f.speed; lastCoasting = !!f.coasting;
    // a cruise has ended (even one so short it started and finished within this frame)
    nearest(flight.pos); // for next frame
    if (cruising && f.mode !== 'cruise') { cruising = false; forceCtx = true; o.onFocus?.(focusKey, focusName); if (pendingFly) { pendingFly.resolve(); pendingFly = null; } o.onTripEnd?.(); }
    lastMode = f.mode;
    // still standing in the view (anything else that moves the camera ends it): the worlds move, and the frame with them
    showPending();
    // anything that starts a trip takes over from the pull back
    if (pb) { if (f.mode === 'cruise') pb = null; else stepPull(Math.min(wall, 0.25)); }
    if (view) { if (flight.mode === 'idle') holdView(); else leaveView(); }
    // (the opening's still picture stays until Saturn has its own map, or there would be rings round a hole)
    const bare = opened && (lits.get('saturn')?.dim.value ?? 1) < 0.99 && performance.now() - openedAt < 30_000;
    if (entered && !arrived && !bare && f.mode !== 'cruise' && (f.mode !== 'idle' || view || pb || opened)) { arrived = true; o.onArrive?.(); }
    const cam = flight.pos;
    camera.quaternion.copy(flight.q);
    camera.position.set(0, 0, 0);

    // near plane follows height; reversed-z keeps precision whatever the far plane
    const bodyRel = sub(bodyPos, cam);
    const dBody = len(bodyRel);
    camera.near = THREE.MathUtils.clamp(f.alt * 0.02, 0.05, 2e5);
    // in the dive the camera stands by the craft, not on any ground: nothing of it may be cut off
    if (dive) camera.near = THREE.MathUtils.clamp(len(sub(craft.pos('craft:cassini', system.jd()), cam)) * 0.2, 0.05, 2e5);
    if (pass) camera.near = THREE.MathUtils.clamp(len(sub(craft.pos(onPass().craft, system.jd()), cam)) * 0.2, 0.05, 2e5);
    // nor on the way in to a craft: the nearest world is far off, and its height would clip the craft away until the last moment
    else if (isCraftId(focusKey)) { const d = len(sub(craft.pos(focusKey, system.jd()), cam)); if (d < 1e6) camera.near = Math.min(camera.near, Math.max(0.05, d * 0.2)); }
    // about 67 au, or more from far out so the orbits fit: reversed-z and log depth both keep precision across it
    camera.far = Math.max(1e13, len(cam) * 3);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();

    const near = isCraftId(focusKey) && len(sub(craft.pos(focusKey, system.jd()), cam)) < 200;
    if (near !== fine) { fine = near; ratio = ratioCap(); resize(); }
    craft.update(cam, o.canvas.clientHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))), system.jd(), focusKey, flight.mode === 'cruise');
    systems.update(cam, system.jd(), o.canvas.clientHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))), renderer, wall * 1000);
    // the space layer
    const sunRel = sub(sunPos, cam);
    sky.update(camera, sunRel, PLANETS.filter((p) => view?.stand.kind !== 'craft' || p === 'earth').map((p) => ({ slug: p, rel: sub(planetPos[p], cam), radius: RADII[p] })), o.canvas.clientHeight);
    // beside Enceladus or Io the planets line up next to the Sun and read as specks on the glass: they fade as you arrive
    if (focusKey === 'enceladus' || focusKey === 'io') { const t = THREE.MathUtils.smoothstep(len(sub(posOf(focusKey), cam)) / radOf(focusKey), 12, 60); for (const s of sky.glints.values()) { s.scale.multiplyScalar(t); s.visible &&= t > 0.02; } }
    const fromSunPc = len(cam) / PC;
    {
      const wide = (id: string) => (id === 'sun' ? 695_700_000 : radOf(id)) / Math.max(1, len(sub(id === 'sun' ? sunPos : posOf(id), cam)));
      // how big the brightest thing about looks, radians: the world beside you, or the one you are coming to
      const big = Math.max(wide(nearId), flight.mode === 'cruise' ? wide(focusKey) : 0);
      // at rest in empty space too, as eyes do in the dark: nothing wider than a small coin, so the stars come up
      const want = flight.mode === 'cruise' ? (reduced || reducedMotion ? 0 : 1 - smooth(0.02, 0.3, big)) : view || pb || pass || dive ? 0 : 1 - smooth(0.004, 0.05, big);
      // gradual both ways, and never a flash: about a second to open up, a little less to close again
      darkNow += (want - darkNow) * (1 - Math.exp(-wall / (want > darkNow ? 0.9 : 0.6)));
      sky.starGain.value = 1 + 1.3 * darkNow;
      sky.glowGain.value = (1 - smooth(900, 3000, fromSunPc)) * (1 + 0.8 * darkNow) * (pass?.kind === 'voyager' ? 1 - voyager2.longAt(passSecond()) : 1);
    }
    {
      // the star of a planet system being visited, given by its figures: it is drawn in place of the catalogue one
      const host = systems.near(cam);
      const hostStar = host && !host.rings && !host.star.pulsarPeriodMs ? { at: systems.starPlace(host.id, system.jd())!, name: host.name, look: starLookOf(host.star.radiusSun, host.star.tempK) } : null;
      // the star last flown to is drawn as a disc while you are beside it, in place of its point of light
      const at = hostStar?.at ?? (starAim >= 0 ? starOf(`star:${starAim}`) : null);
      const rel = at ? sub(at, cam) : null;
      const info = !hostStar && rel && len(rel) < 0.05 * PC ? deep.starInfo(starAim) : null;
      const look = hostStar ? hostStar.look : info ? starLook(starAim, info.absMag, info.bv) : null;
      // (the clock of the mottling stands still for reduced motion)
      if (!reduced && !reducedMotion) starSeconds += wall;
      // past 50 parsecs a distance, and so a size, is known only roughly
      const close = rel && look ? starClose.update(rel, hostStar?.name ?? deep.starName(starAim) ?? 'This star', look, !hostStar && len(at!) > 50 * PC, camera, o.canvas.clientWidth, o.canvas.clientHeight, starSeconds, flight.mode === 'cruise' || !!hostStar /* a system compares with Mercury’s orbit instead, and its rings would lie over the planets */, reduced || reducedMotion) : (starClose.hide(), []);
      starFaces = close;
      starDisc = look?.how;
      starBy = look?.by;
      starMottled = !!look?.mottled;
      // its point of light gives way only once the disc has taken over
      // in another system its own star is drawn, so the catalogue's point for it (a hair away) goes too
      const own = host?.catalogueName;
      deep.hideStar(own ? deep.starIndex(own) : (close[0]?.px ?? 0) >= 5 ? starAim : -1);
    }
    // the orbits and the planets' names, for the views from well above the Sun
    const fromSunAU = len(cam) / AU;
    const wide = smooth(3, 15, fromSunAU) * (1 - smooth(800, 3000, fromSunAU));
    const pxPerRad0 = o.canvas.clientHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    // the lines of the planets' paths are not drawn across a planet that fills the view: they would seem to run over its face
    const biggestPx = Math.max(...PLANETS.map((q) => { const d = len(sub(planetPos[q], cam)); return (radOf(q) * sizeBoost(q, d) / d) * pxPerRad0; }));
    // nor when close to any planet: from beside Saturn the other planets' paths are just lines across the view
    const nearestR = Math.min(...PLANETS.map((q) => len(sub(planetPos[q], cam)) / radOf(q)));
    // nor edge-on, when every path is a stripe straight across the screen
    const tipped = Math.abs(sunRel[1]) / Math.max(1, len(sunRel));
    orbitMat.opacity = (fine ? 0 : 0.22) * wide * (1 - smooth(50, 160, biggestPx)) * smooth(300, 3000, nearestR) * smooth(0.03, 0.16, tipped);
    orbits.visible = orbitMat.opacity > 0.001 && view?.stand.kind !== 'craft'; // (a picture of a point has no lines on it)
    orionPhoto(len(sub(ORION, cam)), cam);
    nebulaPhotos(cam);
    hazePhoto(cam);
    if (orbits.visible) orbits.position.set(-cam[0], -cam[1], -cam[2]);
    // names: in the wide views, and for any planet that is no more than a dot from here, so there is always something to click
    const named = (p: string) => {
      const d = len(sub(planetPos[p], cam));
      const px = (radOf(p) * sizeBoost(p, d) / d) * pxPerRad0;
      return p === focusKey && d < radOf(p) * 400 ? 0 : (1 - smooth(14, 40, px)) * (1 - smooth(250, 600, fromSunAU));
    };
    // from much further out than this the planets are one dot round the Sun, and eight names pointing at a dot say nothing
    const apart = 1 - smooth(250, 600, fromSunAU);
    // a name is not shown on a planet's own disc, nor over a nearer planet that hides it
    const discAt = (q: string) => { const d = len(sub(planetPos[q], cam)); return { d, ang: Math.asin(Math.min(1, (radOf(q) * sizeBoost(q, d)) / d)), dir: norm(sub(planetPos[q], cam)) }; };
    const discs = PLANETS.map((q) => [q, discAt(q)] as const);
    // nor over the face of the moon or small world beside you
    const beside = !PLANETS.includes(nearNow) && nearNow !== 'sun' ? (() => { const d = len(sub(posOf(nearNow), cam)); return { d, ang: Math.asin(Math.min(1, radOf(nearNow) / d)), dir: norm(sub(posOf(nearNow), cam)) }; })() : null;
    const covered = (p: string) => {
      const me = discAt(p);
      // behind the Sun, once it is large enough to hide anything
      const toSun = sub(sunPos, cam), dSun = len(toSun), angSun = Math.asin(Math.min(1, 695_700_000 / dSun));
      if (angSun * pxPerRad0 > 40 && me.d > dSun && Math.acos(Math.max(-1, Math.min(1, vdot(me.dir, scale(toSun, 1 / dSun))))) < angSun * 1.05) return true;
      if (beside && beside.d < me.d && beside.ang * pxPerRad0 > 6 && Math.acos(Math.min(1, vdot(beside.dir, me.dir))) < beside.ang * 1.05) return true;
      return discs.some(([q, c]) => {
        if (q === p) return c.ang * pxPerRad0 > 40; // its own name, once its disc is wide enough to carry the picture
        if (c.d >= me.d) return false;
        const dot = c.dir[0] * me.dir[0] + c.dir[1] * me.dir[1] + c.dir[2] * me.dir[2];
        return Math.acos(Math.min(1, dot)) < c.ang * 1.05;
      });
    };
    // all eight are named in the wide views (the outer ones first, so they keep their places; the inner four fan out round the Sun), and the Sun with them
    const sunPx = (695_700_000 / Math.max(1, len(sunRel))) * pxPerRad0;
    // a planet that shows as a small disc has its name set out past its edge, not across its face
    const edge = (p: string) => { const r = discAt(p).ang * pxPerRad0; return r > 3 ? r : 0; };
    const extra = [
      ...['neptune', 'uranus', 'saturn', 'jupiter'].map((p) => ({ text: PLANET_NAMES[p], go: p, dir: sub(planetPos[p], cam), hot: cruising && p === focusKey, alpha: covered(p) ? 0 : Math.max(wide * apart, named(p) * 0.9), pad: edge(p) })),
      { text: 'The Sun', go: 'sun', dir: sunRel, hot: cruising && focusKey === 'sun', alpha: beside && beside.d < len(sunRel) && vdot(beside.dir, norm(sunRel)) > Math.cos(beside.ang * 1.05) ? 0 : wide * (1 - smooth(14, 40, sunPx)) * (1 - smooth(800, 1000, fromSunAU)) },
      ...['mars', 'earth', 'venus', 'mercury'].map((p) => ({ text: PLANET_NAMES[p], go: p, dir: sub(planetPos[p], cam), hot: cruising && p === focusKey, alpha: covered(p) ? 0 : Math.max(wide * apart, named(p) * 0.9), pad: edge(p) })),
    ];
    // beside a spacecraft the sky is left bare but for the Sun, which it names itself: how far from anything it is
    if (fine) for (const x of extra) x.alpha = 0;
    // once you have arrived, the only names are the world's own and its moons': a planet far behind it is a stray word
    if (!cruising && !view && flight.mode === 'orbit' && (PLANETS.includes(focusKey) || system.body(focusKey)) && (radOf(focusKey) / len(sub(posOf(focusKey), cam))) * pxPerRad0 > 30) for (const x of extra) if (x.go !== focusKey) x.alpha = 0;
    // the world you are at is named once it is too small to know by sight, and before anything else
    if (!cruising && !view && !pb && !pass && !dive && fromSunAU < 250 && (focusKey === 'sun' || PLANETS.includes(focusKey) || system.body(focusKey))) {
      const dir = sub(posOf(focusKey), cam), disc = (radOf(focusKey) / Math.max(1, len(dir))) * pxPerRad0;
      if (disc < 10 && !(PLANETS.includes(focusKey) && covered(focusKey))) {
        const named = { alpha: 0.9, pad: disc, here: true }, own = extra.find((x) => x.go === focusKey);
        if (own) Object.assign(own, named);
        else extra.push({ text: focusName, go: focusKey, dir, hot: false, ...named });
      }
    }
    // the place a trip is for keeps its name until its own globe can be seen: a far world, and a moon most of all, is
    // too faint a dot to find otherwise
    const toMoon = cruising && !PLANETS.includes(focusKey) && focusKey !== 'sun' && !!system.body(focusKey);
    let tripAt: V3 | undefined;
    if (cruising && (PLANETS.includes(focusKey) || toMoon)) {
      tripAt = sub(posOf(focusKey), cam);
      const disc = (radOf(focusKey) / len(tripAt)) * pxPerRad0, seen = disc > 10;
      const own = extra.find((x) => x.go === focusKey) as { alpha: number; pad?: number } | undefined;
      // set out past the edge of the globe as it grows, so the name never touches it
      if (own) { own.alpha = seen ? 0 : 0.9; own.pad = disc; }
      else if (toMoon && !seen) extra.push({ text: system.body(focusKey)!.name, go: focusKey, dir: tripAt, hot: true, alpha: 0.9, ...{ pad: disc } });
    } else if (cruising && focusKey === 'sun') tripAt = sunRel;
    else if (cruising && focusKey.startsWith('star:')) {
      // a star being flown to is named the whole way: brighter ones passing would otherwise push it off the list
      const at = starOf(focusKey);
      if (at) tripAt = sub(at, cam);
      if (tripAt && len(tripAt) > 100 * AU) extra.push({ text: focusName, go: focusKey, dir: tripAt, hot: true, alpha: 0.9 });
    }
    { // another system: its worlds are named by their letters, each a way to fly there
      const here = systems.near(cam);
      if (here) for (const id of systems.ids()) {
        if (!id.startsWith(here.id)) continue;
        const d = sub(posOf(id), cam), disc = (radOf(id) * systems.boost(id, cam, pxPerRad0, system.jd()) / Math.max(1, len(d))) * pxPerRad0;
        const star = id === here.id;
        const hidden = !star && systems.ids().some((q) => { if (q === id || !q.startsWith(here.id)) return false; const c = sub(posOf(q), cam); return len(c) < len(d) && Math.acos(Math.min(1, vdot(norm(c), norm(d)))) < Math.asin(Math.min(1, radOf(q) / len(c))); });
        extra.push({ text: star ? here.name : id.slice(here.id.length + 1), go: id, dir: d, hot: cruising && id === focusKey, alpha: hidden || disc > 30 ? 0 : 0.9, ...{ pad: disc }, ...(star && here.rings ? { off: [40, -44] as [number, number] } : {}) });
      }
      // the stars that rule this sky, by the names people know
      for (const x of systems.ringMarks(cam, o.canvas.clientWidth < 720)) extra.push({ text: x.text, go: here!.id, dir: sub(x.pos, cam), hot: false, alpha: 0.95, ...('off' in x ? { off: x.off, or: x.or!.map((o) => ({ dir: sub(o.pos, cam), off: o.off })) } : {}), ...('under' in x ? { under: x.under } : {}) });
      for (const x of systems.sights(cam)) extra.push({ text: o.canvas.clientWidth < 600 ? x.name.replace(/ A and B$/, '') : x.name, go: `star:${deep.starIndex(x.catalogueNames[0])}`, dir: sub(x.pos, cam), hot: false, alpha: 0.95 });
    }
    // on the pull back, the Moon is named while it is a thing apart from the Earth
    if (pb) for (const [id, text, near, far] of [['moon', 'The Moon', 2e8, 6e9]] as const) {
      const d = sub(posOf(id), cam), out = pb.metres;
      if (out > near && out < far) extra.push({ text, go: id, dir: d, hot: false, alpha: 0.95 });
    }
    // Halley seen from far off is a point of light, or two thin tails: it keeps its name, also once the tails have gone
    if (focusKey === 'halley' && !cruising && !view && len(sub(posOf('halley'), cam)) > 5e9) {
      // on the side away from the tails: they point away from the Sun, and are turned here into the screen's own directions
      const t = new THREE.Vector3(...norm(sub(posOf('halley'), sunPos))).applyQuaternion(camera.quaternion.clone().invert());
      // (and where the edge of the screen is in the way, on the other side of the head)
      const x = t.x > 0 ? -14 : 14, y = t.y > 0 ? 18 : -18, dir = sub(posOf('halley'), cam);
      const name = { alpha: 0.95, off: [x, y] as [number, number], or: [{ dir, off: [-x, y] as [number, number] }, { dir, off: [x, -y] as [number, number] }] };
      // (from far enough off it is already named above, as the world you are at: that name is moved, not said twice)
      const own = extra.find((e) => e.go === 'halley');
      if (own) Object.assign(own, name);
      else extra.push({ text: 'Halley’s Comet', go: 'halley', dir, hot: false, ...name });
    }
    // the finger of planet hosts that points away from us is real: it is the one patch of sky the Kepler telescope watched
    if (pb && pb.metres > 1.2e19 && pb.metres < 2.5e20) extra.push({ text: o.canvas.clientWidth < 600 ? 'Where Kepler looked' : 'Where the Kepler telescope looked', go: 'night-sky', dir: sub(add(sunPos, scale(radecToEngine(290.67, 44.5), 650 * PC)), cam), hot: false, alpha: 0.95 });
    // the photograph in the Orion Nebula says what it is
    if (orion?.visible && o.canvas.clientWidth >= 600) { const down = new THREE.Vector3(0, -1, 0).applyQuaternion(camera.quaternion); extra.push({ text: 'Hubble photograph, laid flat', go: 'orion-nebula', dir: sub(add(ORION, scale([down.x, down.y, down.z], orionW * 0.42)), cam), hot: false, alpha: 0.95 }); }
    // every world drawn large enough to hide something: the Sun, the planets, the moons of the planet you are by, and the
    // planets of a system you are in
    const worldFaces = (() => {
      const here = systems.near(cam), by = system.body(nearNow);
      const host = by?.kind === 'moon' ? by.parent : nearNow;
      const ids = new Set(['sun', ...PLANETS, nearNow, ...allBodies.filter((b) => b.kind === 'moon' && b.parent === host).map((b) => b.id), ...(here ? systems.ids().filter((q) => q.startsWith(`${here.id}.`)) : [])]);
      return [...ids].filter((id) => !isCraftId(id) && id !== here?.id).flatMap((id) => {
        const rel = sub(posOf(id), cam), d = Math.max(1, len(rel));
        const ang = Math.asin(Math.min(1, (radOf(id) * (PLANETS.includes(id) ? sizeBoost(id, d) : 1)) / d));
        return ang * pxPerRad0 > 3 ? [{ id, d, dir: norm(rel), ang }] : [];
      });
    })();
    const faces = [...starFaces, ...worldFaces];
    // the large moons of the planet you are by, named while its globe leaves them room (not on a phone, which is kept near empty)
    if (!cruising && !view && !pb && !pass && !dive && PLANETS.includes(focusKey) && o.canvas.clientWidth > 700 && o.canvas.clientHeight > 500) {
      const disc = discAt(focusKey).ang * pxPerRad0, home = norm(sub(posOf(focusKey), cam));
      if (disc > 6 && disc < 300) for (const m of allBodies.filter((b) => b.kind === 'moon' && b.parent === focusKey && radOf(b.id) > 180_000).sort((a, b) => radOf(b.id) - radOf(a.id))) {
        const dir = sub(posOf(m.id), cam), apart = Math.acos(Math.min(1, vdot(norm(dir), home))) * pxPerRad0;
        if (apart > disc * 2.4 + 14) extra.push({ text: m.name, go: m.id, dir, hot: false, alpha: 0.9, ...{ moon: true } });
      }
    }
    // things too small to see get a faint ring and their name, three at the most, and none on a phone: the craft and dwarf
    // planets round the world you are by, and, with the whole system in view, the Voyagers, Ceres and Pluto
    if (!cruising && !view && !pb && !pass && !dive && o.canvas.clientWidth > 700 && o.canvas.clientHeight > 500) {
      const far = len(sunRel) > 30 * AU, by = PLANETS.includes(focusKey) ? posOf(focusKey) : null;
      let marked = 0;
      for (const id of far ? ['craft:voyager-1', 'craft:voyager-2', 'ceres', 'pluto'] : by ? craft.ids() : []) {
        const at = isCraftId(id) ? craft.pos(id, system.jd()) : system.pos(id);
        if (!at || marked >= 3 || id === focusKey || !canFlyTo(id) || (isCraftId(id) && !craft.flying(id, system.jd())) || (!far && len(sub(at, by!)) > 1e10)) continue;
        const dir = sub(at, cam);
        // nothing bigger than a speck, and no ring in the Sun's own glare
        if ((radOf(id) / len(dir)) * pxPerRad0 > 2 || Math.acos(Math.max(-1, Math.min(1, vdot(dir, sunRel) / (len(dir) * len(sunRel))))) * pxPerRad0 < 30) continue;
        extra.push({ text: craft.name(id) ?? system.body(id)!.name, go: id, dir, hot: false, alpha: 0.8, ...{ moon: true, mark: true } });
        marked++;
      }
    }
    // no aiming ring over a small world that is already in the middle: it would hide what you are looking at
    {
      const ahead = fwdOf(), middle = (id: string) => { const d = sub(posOf(id), cam); return (radOf(id) / len(d)) * pxPerRad0 < 60 && vdot(norm(d), ahead) > Math.cos(30 / pxPerRad0); };
      document.body.classList.toggle('aimed', flight.mode === 'free' && [...new Set([focusKey, 'sun', ...PLANETS])].some((id) => !isCraftId(id) && middle(id)));
    }
    rings = pb ? ringsNow(cam) : [];
    { const now = performance.now(); hush += ((cruising ? 1 : 0) - hush) * (1 - Math.exp(-Math.min(0.1, (now - hushAt) / 1000) / 0.25)); hushAt = now; if (hush < 0.01) hush = 0; }
    deep.update({ noBand: Math.max(0, ...NEBULAE.filter((n) => nebula(n.id)?.inBand).map((n) => 1 - smooth(8 * n.width, 60 * n.width, len(sub(n.at, cam))))), here: !cruising && focusKey.startsWith('galaxy:') ? focusKey.slice(7) : undefined, pulling: !!pb, keep: rings.map((g) => { const half = g.name.length * 3.3 + 30, y = g.y - Math.max(1.5, g.r) - 13; return { left: g.x - half, right: g.x + half, top: y - 9, bottom: y + 9 }; }), cam, quaternion: camera.quaternion, fovDeg: camera.fov, heightPx: o.canvas.clientHeight, widthPx: o.canvas.clientWidth, starGain: sky.starGain.value, extra: view ? [] : extra.filter((x) => x.alpha > 0.01), trip: cruising ? focusKey : '', tripAt, plate: !!systems.near(cam)?.rings, behind: systems.behindRings(cam), planets: systems.near(cam) || hush > 0.5 ? undefined : exo.holds, hush, quiet: !!view || !!systems.near(cam), bare: fine, skip: systems.sights(cam).flatMap((x) => x.catalogueNames.map((n) => deep.starIndex(n))),
      // no far-off name is written across a star's face, nor across a world of the system you are in
      discs: faces });
    exo.update({ cam, quaternion: camera.quaternion, fovDeg: camera.fov, heightPx: o.canvas.clientHeight, widthPx: o.canvas.clientWidth, discs: faces, quiet: !!systems.near(cam), aside: len(sub(HAZE_AT, cam)) < 30 * PC,
      // beside a nebula the gold marks look like dirt on the photograph, so they fade out going in and come back on leaving
      hush: Math.max(hush, ...[...NEBULAE.map((n) => [n.at, n.width] as const), [ORION, orionW] as const].map(([at, w]) => 1 - smooth(8 * w, 60 * w, len(sub(at, cam))))) });

    // light: from the Sun's direction (only the direction matters)
    // the walkable ground is lit from where the Sun is as seen from that world, not from the camera
    const sd = norm(sub(sunPos, bodyPos));
    sunLight.position.set(sd[0], sd[1], sd[2]);
    sunLight.target.position.set(0, 0, 0);

    // the other planets: a globe once it is more than a pixel or so across
    const pxPerRad = o.canvas.clientHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    // a dwarf planet, asteroid or comet you fly to gets a plain globe of its own (moons are drawn by their layer)
    // (beside one of its moons the dwarf planet itself is wanted too: Pluto hangs in Charon's sky)
    for (const id of [focusId, focusId ? system.body(focusId)?.parent : undefined]) {
      if (id && !globes.has(id) && ['dwarf', 'asteroid', 'comet'].includes(system.body(id)?.kind ?? '') && radOf(id)) makeSmallGlobe(id);
    }
    for (const layer of layers) {
      const tex = (layer as { map?: (id: string) => THREE.Texture | undefined }).map?.('moon');
      if (tex) hiMaps.offer('moon', tex, texelPx(radOf('moon'), len(sub(posOf('moon'), cam)) - radOf('moon'), pxPerRad * Math.min(devicePixelRatio, 2)));
    }
    let marsBoosted = false;
    const gasReady = gasClouds.step();
    for (const [p, g] of globes) {
      const r = sub(posOf(p), cam);
      const d = len(r);
      const k = sizeBoost(p, d);
      g.scale.setScalar(k);
      g.visible = (radOf(p) * k / d) * pxPerRad > 1.5;
      // a planet's picture is fetched when it is big enough on screen to show one (about 12 pixels across), not before.
      // The walkable ground of Mars, and its larger map, show only from close by
      if (d - radOf(p) < 3e7) askSlopes(p);
      const fading = slopes.get(p);
      if (fading?.since && fading.on.value < 1) fading.on.value = reducedMotion ? 1 : Math.min(1, (performance.now() - fading.since) / 1500);
      if (p === 'mars' && d - radOf(p) < 2e7 && marsMapLoader) { marsMapLoader(); marsMapLoader = null; }
      const half = (radOf(p) * k / d) * pxPerRad;
      const usual = usualMaps.get(p);
      if (usual) hiMaps.offer(p, usual, texelPx(radOf(p) * k, d - radOf(p) * k, pxPerRad * Math.min(devicePixelRatio, 2)));
      if (half > 6) {
        // about 500 of the screen's own pixels across is where the 1k copy starts to look soft
        const maps = half * 2 * Math.min(devicePixelRatio, 2) > 500 || !PLANETS.includes(p) || !lazyMaps.has(p) ? lazyMaps : smallMaps;
        const want = maps.get(p);
        if (want) { maps.delete(p); want(); }
      }
      // (not for the doorway's enlarged planets: only once you are on your way)
      if (p === 'earth' && entered && !doorway && half > EARTH_FROM_PX) earth?.load();
      if (p === 'earth') earth?.step(reduced);
      // Mars has walkable ground of its own: its plain globe only stands in while it is drawn bigger than life
      // beyond 1,500 km the generated heights would only bend its outline out of round, so the smooth globe is shown until you come down
      if (p === bodySlug) { marsBoosted = k > 1.02 || dBody - terrain.radius > GENERATED_FROM; g.visible = marsBoosted && (radOf(p) * k / d) * pxPerRad > 1.5; }
      if (g.visible) {
        g.position.set(r[0], r[1], r[2]);
        // lit from where the Sun is as seen from this body, and shadowed by its own large moons
        const L = lits.get(p);
        if (L) {
          const ps = sub(sunPos, posOf(p)), dS = len(ps) || 1;
          L.sun.value.set(ps[0] / dS, ps[1] / dS, ps[2] / dS);
          L.centre.value.set(r[0], r[1], r[2]);
          L.sunTan.value = 695_700_000 / dS;
          if (isGas(p) && L.close) {
            const height = len(sub(posOf(p), cam)) - radOf(p), flown = p === 'neptune' && pass?.kind === 'voyager', shows = flown ? 1 : gasNear(p, height);
            if (flown || height < GAS[p].radius * 6) gasClouds.want(shows > 0);
            const v = shows * gasReady;
            const ball = globes.get(p)?.children[0] as THREE.Mesh | undefined;
            if (L.low) {
              const low = 1 - THREE.MathUtils.smoothstep(Math.log(Math.max(height, 1)), Math.log(14_000_000), Math.log(40_000_000));
              // (on a slow device, once the sharpness has had to come down a fifth below the screen's own, the extra layers go,
              // and stay away until the reader has climbed out again, so they do not come and go; "sharp" keeps them)
              if (!low) cloudSpared = false;
              else if (qMode === 'auto' && ratio < maxRatio * quality.scale * 0.8) cloudSpared = true;
              if (qMode === 'smooth') cloudSpared = true;
              cloudLow.value += ((cloudSpared ? 0 : low) - cloudLow.value) * 0.06;
              if (cloudLow.value < 0.002 && (cloudSpared || !low)) cloudLow.value = 0;
            }
            if (ball) ball.material = v <= 0 ? L.mat : L.low && cloudLow.value > 0 ? L.low : L.close;
            const haze = hazes.get(p);
            if (haze) haze.visible = v > 0;
            const glow = shells.get(p);
            if (glow && p !== 'jupiter' && p !== 'saturn') glow.show.value = flown ? 0 : 1 - v;
            if (v > 0) { simNear.value = v; simOn = p; } else if (simOn === p) { simNear.value = 0; simOn = ''; }
          }
          const cs = shadowCasters(p), real = k < 1.02;
          for (let i = 0; i < 4; i++) {
            const m = real ? cs[i] : undefined, mp = m ? system.pos(m.id) : null;
            if (m && mp) L.casters[i].value.set(mp[0] - posOf(p)[0], mp[1] - posOf(p)[1], mp[2] - posOf(p)[2], m.r);
            else L.casters[i].value.set(0, 0, 0, 0);
          }
        }
      }
    }
    if (!reduced && !reducedMotion) sunSeconds += wall;
    { const r = sub(sunPos, cam); sunShown = sunClose.update(r, len(r) - 695_700_000, sunSeconds, new THREE.Vector3(0, 1, 0).applyQuaternion(flight.q)); }
    for (const [id, sh] of shells) {
      const r = sub(posOf(id), cam), d = len(r), k = sizeBoost(id, d), R = radOf(id) * k * (1 + sh.h);
      const sd = norm(sub(sunPos, posOf(id)));
      sh.sun.value.set(sd[0], sd[1], sd[2]);
      // only while the planet is more than a few pixels across, and not once you are inside the glow
      // (and not close round the world whose ground is drawn as terrain tiles: its outline is not quite this sphere's)
      sh.mesh.visible = (radOf(id) * k / d) * pxPerRad > 4 && d > R * 1.002 && !(id === bodySlug && d < radOf(id) * 40);
      if (sh.mesh.visible) { sh.mesh.position.set(r[0], r[1], r[2]); sh.mesh.scale.setScalar(R); }
    }
    // A giant planet shrinking among its moons is a small dim globe, no brighter than they are. A glow of its own tint is
    // added over it, brightest in the middle, so it is plainly the brightest thing there; it comes up as the globe shrinks
    for (const [id, g] of smallGlows) {
      const r = sub(posOf(id), cam), d = len(r), discPx = (radOf(id) / d) * pxPerRad;
      // (from a disc 12 pixels in radius to one of 4; and not from across the Solar System, where it is a point already)
      const t = THREE.MathUtils.smoothstep(12 - discPx, 0, 8) * (1 - THREE.MathUtils.smoothstep(d / 149_597_870_700, 0.2, 0.4));
      // (it sits over the lit side, and dims with the phase, so a half-lit planet still shows its dark half)
      const sunward = norm(sub(posOf('sun'), posOf(id))), litPart = (1 - vdot(sunward, scale(r, 1 / d))) / 2;
      g.gain.value = t * litPart;
      g.sprite.visible = g.gain.value > 0.01;
      const at = add(r, scale(sunward, radOf(id) * 0.6));
      if (g.sprite.visible) { g.sprite.position.set(at[0], at[1], at[2]); g.sprite.scale.setScalar((discPx * (2 + 3 * litPart) + 9) / pxPerRad); }
    }
    {
      const at = halleyNearSun() || focusKey === 'halley' ? system.pos('halley') : null;
      if (at) {
        // the way it is going, from where it is a day on
        const o = allBodies.find((b) => b.id === 'halley')!.orbit as KeplerOrbit;
        const a = keplerPosition(o, 'sun', system.jd(), [0, 0, 0]), b = keplerPosition(o, 'sun', system.jd() + 1, [0, 0, 0]);
        comet.update(sub(posOf('halley'), cam), sub(sunPos, cam), eclToEngine(b[0] - a[0], b[1] - a[1], b[2] - a[2], [0, 0, 0]), pxPerRad);
      } else comet.group.visible = false;
    }
    const jd = system.jd();
    if (saturnShadows?.holder.visible) {
      // the Sun as seen from Saturn, into the holder's frame and then into the globe's unscaled one
      const ps = sub(posOf('sun'), posOf('saturn'));
      const w = new THREE.Vector3(ps[0], ps[1], ps[2]).normalize();
      saturnShadows.sunH.value.copy(w).applyQuaternion(saturnShadows.holder.quaternion.clone().invert());
      const b = saturnShadows.ball;
      const l = saturnShadows.sunH.value.clone().applyEuler(new THREE.Euler(0, -b.rotation.y, 0));
      // made a unit again: the scale is in metres, which left numbers so small that the shader took the Sun to be in the ring plane
      // and drew no shadow at all
      saturnShadows.sunL.value.set(l.x / b.scale.x, l.y / b.scale.y, l.z / b.scale.z);
      saturnShadows.sunL.value.normalize();
      // which side of the ring plane the camera is on, against the side the Sun is on
      const hp = saturnShadows.holder.position;
      const camH = new THREE.Vector3(-hp.x, -hp.y, -hp.z).applyQuaternion(saturnShadows.holder.quaternion.clone().invert());
      const cd = camH.length() || 1;
      const same = Math.sign(saturnShadows.sunH.value.y || 1) * (camH.y / cd); // +1 same side, -1 opposite
      saturnShadows.face.value = 0.3 + 0.7 * smooth(-0.05, 0.05, same);
      // lit from behind only while the planet is between you and the Sun: it fades as you go round to the day side
      saturnShadows.lit(smooth(0.6, 0.93, -camH.dot(saturnShadows.sunH.value) / cd));
    }
    for (let i = mapFades.length - 1; i >= 0; i--) {
      const f = mapFades[i], k = Math.min(1, (performance.now() - f.t0) / 900);
      setDim(f.id, MAP_DIM + (1 - MAP_DIM) * k * k * (3 - 2 * k));
      if (k >= 1) mapFades.splice(i, 1);
    }
    for (let i = sharpFades.length - 1; i >= 0; i--) {
      const f = sharpFades[i], k = Math.min(1, (performance.now() - f.t0) / 900);
      f.sharp.value = k * k * (3 - 2 * k);
      if (k >= 1) sharpFades.splice(i, 1);
    }
    for (const { id, mesh } of spinning) {
      const [w0, rate] = SPIN[id];
      // texture longitude 0 sits on +x of the sphere and east runs towards -z, which is a turn about +y
      mesh.rotation.y = THREE.MathUtils.degToRad((w0 + rate * (jd - 2451545)) % 360);
    }
    for (const l of layers) guarded(`layer ${l.name}`, () => l.update?.(rel, jd, nearId), () => { layers.delete(l); guarded('detach', () => l.detach?.(), () => {}); });

    // too far to be more than a point of light: let the glint stand in
    const tiny = terrain.radius / dBody < 0.0004 || sizeBoost(bodySlug, dBody) > 1.02;
    if (!tiny) stats = terrain.update(bodyRel, camera);

    // exposure, like an eye: dimmer on the sunlit side or looking at the Sun, brighter on the night side
    if (post) {
      const sunDir = norm(sub(sunPos, cam)), look = fwdOf();
      const sunInView = vdot(sunDir, look) > Math.cos(THREE.MathUtils.degToRad(Math.min(75, camera.fov * 0.8))) ? 1 : 0;
      const nr = sub(cam, posOf(nearId)), nd = len(nr), R = radOf(nearId);
      // 1 on the ground, 0 far off. Another star's worlds have their light painted on: our Sun says nothing about them
      const closeness = isSystemId(nearId) ? 0 : 1 - smooth(R * 0.5, R * 4, nd - R);
      const sunSide = nearId === 'sun' ? 1 : smooth(-0.25, 0.25, vdot(norm(nr), sunDir)); // 1 in daylight, 0 at night
      let target = (1 - closeness * (sunSide * 0.2 - (1 - sunSide) * 0.6)) * (1 - 0.12 * sunInView);
      // a phone's picture holds no light above 1, so dimming it for the Sun would leave the surface grey, not glowing
      if (quality.tier < 2 && nearId === 'sun') target += (1 - target) * sunReach(len(sub(sunPos, cam)) - 695_700_000); // (the same before its surface is ready, so the plain disc is no dimmer)
      exposureNow += (target - exposureNow) * (1 - Math.exp(-wall / (target < exposureNow ? 0.5 : 2.2)));
      post.exposure.value = exposureNow;
      // on the pull back the galaxies are seen small and far: a glow would swallow their spirals in a grey halo
      post.glow(pb ? 1 - THREE.MathUtils.smoothstep(Math.log10(pb.metres), 21.4, 22) * (1 - THREE.MathUtils.smoothstep(Math.log10(pb.metres), 26, 26.6)) : 1);
    }
    try {
      post?.begin();
      renderer.clear();
      // at a planet with a tail the view holds a few seconds and then pulls back to the whole orbit, unless someone takes over
      if (pull) {
        if (focusKey !== pull.id) pull = null;
        else if (!cruising && flight.mode === 'orbit') { pull.at ||= performance.now() + 6000; if (performance.now() > pull.at) { const to = pull.id.split('.')[0]; pull = null; engine.flyTo({ target: to }).catch(() => {}); } }
      }
      systems.prepare(renderer, camera);
      renderer.render(sky.scene, sky.camera);
      heavyTest?.draw(waited, hadRested);
      renderer.clearDepth();
      terrain.group.visible = !tiny && !marsBoosted;
      renderer.render(local, camera);
      post?.end();
    } catch (e) {
      console.warn('the finishing pass failed and was switched off', e);
      renderer.setRenderTarget(null);
      post = null;
    }
    if (words) words.tell(flight.mode === 'cruise' ? words.boxes.map(() => 0) : coverOf(words.boxes), wall, glareOf());

    // tell the margin where we are, when that changes (and the distance at most once a second)
    if (contextCbs.size) {
      const id = nearId;
      const d = len(sub(posOf(id), cam));
      const r = radOf(id);
      // height above the ground itself where there is ground, as the readout shows
      const h = Math.max(0, id === nearId ? f.alt : d - r);
      const fromSun = len(cam);
      const inside = fromSun > PC ? ['pleiades', 'orion-nebula', ...NEBULAE.map((n) => n.id)].find((k) => len(sub(PLACES[k].centre(), cam)) < 1.6 * PLACES[k].dist) : undefined;
      const far = inside ? { id: inside, band: 'interstellar' as const } : placeAt(fromSun, focusKey.startsWith('galaxy:') ? focusKey : id);
      // beside the star last flown to: within 0.05 pc (about 10,000 au) of it
      const sp = starAim >= 0 ? starOf(`star:${starAim}`) : null;
      const besideStar = sp && len(sub(sp, cam)) < 0.05 * PC ? starAim : -1;
      const band: Context['band'] = far ? far.band : h < 100_000 ? 'surface' : h < 30 * r ? 'orbit' : 'system';
      const km = (band === 'surface' || band === 'orbit' ? h : fromSun) / 1000;
      const t = performance.now();
      const home = systems.near(cam), sysAt = home ? (focusKey.startsWith(home.id) && flight.mode !== 'free' ? focusKey : home.id) : undefined;
      const clockMoved = Math.abs(system.timeMs - ctxClock) > 86_400_000;
      if (forceCtx || !lastCtx || lastCtx.system !== sysAt || lastCtx.near !== (far ? far.id : id) || lastCtx.band !== band || (lastCtx.star ?? -1) !== besideStar || (t - ctxAt > 1000 && (clockMoved || Math.abs(km - lastCtx.km) > lastCtx.km * 0.05))) {
        lastCtx = { near: far ? far.id : id, band, km, timeIso: new Date(system.timeMs).toISOString(), ...(view ? { view: { name: view.name, why: view.why, more: view.aside } } : {}), ...(besideStar >= 0 ? { star: besideStar } : {}), ...(sysAt ? { system: sysAt } : {}) };
        ctxAt = t; ctxClock = system.timeMs; forceCtx = false;
        for (const cb of contextCbs) guarded('context listener', () => cb(lastCtx!), () => contextCbs.delete(cb));
      }
    }

    const now = performance.now();
    if (now - readoutAt < 120 && f.mode !== 'cruise') return;
    // on a trip the place is the destination from start to finish: it does not change as you pass through others on the way. Its note waits until you are there
    const inSystem = systems.near(cam);
    // (a nebula is a place of its own, from the moment you set out for it until you have left it well behind)
    const nebNow = NEBULAE.find((n) => (f.mode === 'cruise' ? focusKey === n.id : len(sub(n.at, cam)) < 4 * n.stand));
    const farNow = nebNow ? { id: nebNow.id, band: 'interstellar' as const } : inSystem || isSystemId(focusKey) ? null : f.mode === 'cruise' && f.endFromSun !== undefined ? placeAt(f.endFromSun, focusKey.startsWith('galaxy:') ? focusKey : 'sun') : placeAt(len(cam), focusKey.startsWith('galaxy:') ? focusKey : nearId);
    const simulated = ((simNear.value > 0.1 && nearId === simOn) || (sunShown > 0.5 && nearId === 'sun')) && f.mode !== 'cruise';
    const illustrative = simulated || (onTerrain && !terrain.source.resolution && f.alt < terrain.radius * 0.5);
    const drawnNote = (simulated ? (nearId === 'sun' ? (reduced || reducedMotion ? SUN_NOTE_STILL : SUN_NOTE) : isGas(simOn) ? GAS_NOTE[simOn] : undefined) : undefined) ?? (illustrative ? 'Illustrative terrain. The hills, craters and small markings here are generated to make the view feel real; they are not the measured surface of Mars' : undefined);
    readoutAt = now;
    // where we came to rest at the place we flew to, so that we can say when we have left it far behind
    if (f.mode === 'cruise' || view) homed = null;
    else if (f.mode === 'orbit' && homed?.key !== focusKey) { const c = flight.target.centre; homed = { key: focusKey, centre: c, far: len(sub(c(), cam)) * 5 }; }
    // (near the Sun Halley moves fast when time is run or set, which is not drifting away from it: only flying off is)
    const strayed = pass ? (pass.kind === 'juno' ? 'Juno' : 'Voyager 2') : tails ? 'Halley’s Comet' : !view && homed?.key === focusKey && !(focusKey === 'halley' && halleyNearSun() && flight.mode === 'orbit') && len(sub(homed.centre(), cam)) > homed.far ? focusName : undefined;
    // the readout speaks of one thing: what you are circling, or flying yourself, what the Circle button would circle
    const around = f.mode === 'free' ? circleTarget() : null, held = around?.focus ?? flight.target;
    // (Halley's view may be aimed part of the way down its tails: the reading is still how far off the comet is)
    const above = nearId === 'halley' && len(sub(posOf('halley'), cam)) > 1e9 ? len(sub(posOf('halley'), cam)) : Math.max(0, len(sub(held.centre(), cam)) - held.radius - (held.radius > 0 ? held.ground?.(norm(sub(cam, held.centre()))) ?? 0 : 0));
    o.onReadout?.({
      ...(pb ? { pull: { ...pb, rings } } : {}),
      // (out among the places the readout says how far you are from the Sun, whatever else happens to be nearest)
      alt: farNow && f.mode !== 'cruise' ? len(sub(cam, sunPos)) : f.alt, speed: f.speed, closing: f.closing, coasting: f.coasting, gear: flight.gear, mode: f.mode, arriving: f.arriving, secsLeft: f.secsLeft,
      turning: f.turning, // to a galaxy the figure is how far off the galaxy is, from the same record the pages take it from
      toGo: f.mode === 'cruise' && galaxyOf(focusKey) ? len(sub(scale(galaxyOf(focusKey)!.p, PC), cam)) : f.toGo, winding: f.winding, gone: f.gone, endFromSun: f.endFromSun,
      target: farNow ? PLACE_NAMES[farNow.id] : systems.name(nearId) ?? craft.name(nearId) ?? system.body(nearId)?.name ?? nearId,
      // measured to the surface that is drawn (hills, or a flattened globe), so it reads the same circling as flying
      // in a view the reading is how far off the thing we came to see is
      ...(view ? { dist: Math.max(0, len(sub(where.pos(view.at), cam)) - radOf(view.at)), of: view.at === 'earth' ? 'Earth' : system.body(view.at)?.name ?? PLANET_NAMES[view.at] ?? view.name, solid: view.stand.kind === 'lights' } : { dist: above, of: around?.name, solid: held.radius > 0 && !isCraftId(nearId), away: held.radius > 0 && !isCraftId(nearId) && above > 6 * held.radius }),
      viewing: !!view,
      viewLine: view?.line,
      // where the points of light we came to see are on the screen, so that they can be named
      marks: view?.stand.kind === 'shade' || view?.stand.kind === 'craft' ? (view.stand.kind === 'craft' ? ['earth', 'sun'] : ['earth', 'mars']).flatMap((id) => {
        const v = new THREE.Vector3(...sub(where.pos(id), cam)).applyQuaternion(camera.quaternion.clone().invert()).applyMatrix4(camera.projectionMatrix);
        return v.z < 1 && Math.abs(v.x) < 0.98 && Math.abs(v.y) < 0.98 ? [{ name: PLANET_NAMES[id] ?? 'The Sun', x: (v.x + 1) / 2 * o.canvas.clientWidth, y: (1 - v.y) / 2 * o.canvas.clientHeight }] : [];
      }) : undefined,
      // the shadow, stopped at its longest: it can be let run on, and seen again
      head: view?.stand.kind === 'ground' ? (ground.away ? 'back' as const : 'turn' as const) : undefined,
      viewRun: view?.stand.kind === 'shadow' && !sweepTo && !reduced && !reducedMotion ? (system.timeMs < Date.parse(view.time!) + (view.stand.out - 1) * 60_000 ? 'on' as const : 'again' as const) : undefined,
      strayed,
      own: f.mode === 'cruise' ? undefined : (() => {
        const ga = galaxyOf(focusKey);
        if (ga) return ownDistance(scale(ga.p, PC), sunPos, cam, 5 * ga.stand * PC);
        const st = focusKey.startsWith('star:') ? starOf(focusKey) : null;
        if (st) return ownDistance(st, sunPos, cam, 0.05 * PC);
        const k = focusKey === 'pleiades' || focusKey === 'orion-nebula' || NEBULAE.some((n) => n.id === focusKey) ? focusKey : null;
        return k ? ownDistance(PLACES[k].centre(), sunPos, cam, 1.6 * PLACES[k].dist) : undefined;
      })(),
      // out at a scale place the reading is the distance from the Sun, not the height over the nearest world, which may be another star's planet
      ...(!inSystem && (f.mode === 'cruise' ? !!placeAt(len(cam), nearId) : !!farNow) ? { alt: len(cam) } : {}),
      // (at a nebula the reading is the nebula's own distance, as its page gives it)
      ...(nebNow && f.mode !== 'cruise' ? { alt: nebNow.dist } : {}),
      starDisc, starMottled, starBy,
      far: inSystem ? false : f.mode === 'cruise' ? !!placeAt(len(cam), nearId) : !!farNow,
      illustrative,
      // a saved view says what it shows, and still owns up to what in it is drawn
      why: view?.why,
      // (from the moment the clouds are close the note about them stays, wherever the craft has got to)
      note: pass?.kind === 'voyager' ? `Voyager 2’s real path, 25 August 1989, ${reduced || reducedMotion ? `picture ${pass.still + 1} of 4` : `${Number((voyager2.rate(passSecond()) * pace('voyager', passSecond())).toPrecision(2)).toLocaleString('en-GB')}× life`}. ${voyager2.moment(passSecond()).words}` : pass ? `Juno’s real path, 27 August 2016, ${reduced || reducedMotion ? `picture ${pass!.still + 1} of 5` : `${Number((passRate(passSecond()) * pace('juno', passSecond())).toPrecision(2)).toLocaleString('en-GB')}× life`}. Cloud detail simulated; poles left plain` : dive ? viewNote(craft.note('craft:cassini', system.jd())!, diveSecond() >= 6 ? GAS_NOTE.saturn : undefined) : view ? viewNote(view.why, drawnNote) : ((focusKey === 'pleiades' || haze?.visible) && f.mode !== 'cruise' && len(sub(HAZE_AT, cam)) < 60 * 3.0857e16 ? 'The Pleiades, about 444 light years away. Positions and brightness as seen from Earth; depth drawn. Haze drawn from a photograph, its stars and spikes removed: NOIRLab/NSF/AURA/T.A. Rector (University of Alaska Anchorage), R. Cool (University of Arizona) and WIYN, CC BY 4.0' : undefined) ?? (f.mode !== 'cruise' && orion?.visible ? ORION_NOTE : undefined) ?? (f.mode !== 'cruise' && nearId === 'halley' ? halleyNearSun() ? Math.abs(system.jd() - 2446503.5) < 1 ? 'On 14 March 1986 ESA’s Giotto passed 596 km from the nucleus (ESA). The cloud, both tails and the 15 by 8 km nucleus (NASA’s size) are our drawing; tail lengths are estimated from those seen' : 'Halley near the Sun. The cloud round it, the blue gas tail and the pale dust tail are our drawing, as is the 15 by 8 km nucleus (size from NASA). Tail lengths are estimated from those seen in 1985 and 1986' : 'Our drawing of the nucleus, 15 by 8 km (NASA) and darker than coal; the lumps and hollows are invented. ' + (Math.abs(system.timeMs - Date.now()) < 3.2e10 ? 'Today it is beyond Neptune’s distance, with no tail' : 'This far from the Sun it has no tail') : undefined) ?? (f.mode !== 'cruise' ? shadowNote(nearId) : undefined) ?? (f.mode !== 'cruise' && nearId === 'enceladus' ? 'Ice stands about 500 km high or more, measured by Cassini. Each jet is drawn. Circle round and they fade: fine ice shines most with the Sun behind it. The ground is a map from Cassini pictures (USGS)' : undefined) ?? (f.mode !== 'cruise' && nearId === 'io' ? 'Plumes drawn as high as spacecraft saw them; they may not be erupting now. Night glow, brightened, where Galileo measured heat. Heights: Tvashtar about 330 km and Prometheus 60 km (New Horizons, 2007), Pele 300 km and Masubi 64 km (Voyager, 1979), Pillan 140 km (Galileo, 1997). Their shapes are drawn. Ground map from Galileo and Voyager pictures (USGS)' : undefined) ?? (f.mode !== 'cruise' ? craft.note(nearId, system.jd()) : undefined) ?? (inSystem && f.mode !== 'cruise' ? ((t) => (t && systems.ids().some((q) => q.startsWith(inSystem.id) && systems.boost(q, cam, o.canvas.clientHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))), system.jd()) > 1.05) ? `${t}. Planets are drawn larger than life` : t))(systems.note(nearId)) : undefined) ?? (f.mode !== 'cruise' && focusKey.startsWith('galaxy:') ? galaxyOf(focusKey)?.note : undefined) ?? drawnNote ?? (f.mode !== 'cruise' && (!farNow || ['neighbourhood', 'night-sky', 'milky-way'].includes(farNow.id)) ? exo.note() : undefined) ?? (f.mode !== 'cruise' && farNow && /^galaxy:(Andromeda|Triangulum|LMC|SMC)$/.test(focusKey) ? 'A photograph, tilted as measured. Its thickness and other sides are our drawing' : undefined) ?? (farNow && f.mode !== 'cruise' ? lateNote(farNow.id) ?? PLACE_NOTES[farNow.id] : undefined) ?? (() => { const y = new Date(system.timeMs).getUTCFullYear(); return y < 1800 || y > 2050 ? `Planet and moon positions are approximate in ${y}` : y < 2000 || y > 2040 ? `Moon positions are approximate in ${y}` : undefined; })() ?? (onTerrain && terrain.source.resolution ? `Detail finer than ${fmtRes(terrain.source.resolution)} is generated, not measured` : onTerrain && !terrain.source.resolution && dBody - terrain.radius <= GENERATED_FROM ? 'This ground is generated, not measured' : undefined),
      tech: `${backend} · ${depthMode} · ${stats.tiles} tiles (${stats.live} kept, ${stats.queued} coming, ${stats.built} built, ${stats.inflight} out) · level ${stats.deepest} · ${fpsShown} fps · ${ratio.toFixed(2)}x`,
    });
  }
  renderer.setAnimationLoop(frame);

  function fmtRes(m: number) { return m >= 1000 ? `${(m / 1000).toLocaleString('en-GB', { maximumFractionDigits: 1 })} km` : `${Math.round(m)} m`; }

  // ---- the scale places: each is a fixed vantage, a centre, a distance and the side to see it from
  const ly = (n: number) => pcFromLy(n) * PC;
  const fromAbove = (deg: number): V3 => {
    // keep the side you are already on, so the view does not swing round on the way out
    const c = flight.pos;
    const az = Math.hypot(c[0], c[2]) > 1 ? norm([c[0], 0, c[2]]) : ([1, 0, 0] as V3);
    const t = (deg * Math.PI) / 180;
    return norm(add(scale(az, Math.cos(t)), [0, Math.sin(t), 0]));
  };
  const galNorth = (): V3 => norm(add(scale(GAL_Z, 0.85), scale(GAL_X, -0.5)));
  const WEB_MID: V3 = scale([-104, 70, 22], 1e6 * PC);
  const WEB_FROM: V3 = scale(norm([64, -139, 3]), ly(500e6));
  // ---- "How big is it all": one pull back from the Earth to the oldest light (see pull-back.ts)
  const way: Way = (() => {
    const towardsSun = (): V3 => { const e = posOf('earth'), s = norm(sub(sunPos, e)); return norm(add(add(s, scale(norm(cross(s, fromAbove(90))), 0.75)), scale(fromAbove(90), 0.25))); };
    const north = () => fromAbove(90), up = (): V3 => fromAbove(-55);
    const view = (at: number, id: string, u: () => V3) => ({ at, dir: () => PLACES[id].dir(), up: u });
    return {
      centres: { earth: () => posOf('earth'), sun: () => sunPos, galaxy: () => scale(GAL_CENTRE, PC), group: () => scale(deep.lgCentre() ?? GAL_CENTRE, PC), web: () => WEB_MID },
      views: [
        { at: FROM, dir: towardsSun, up: north }, { at: 9.2, dir: towardsSun, up: north },
        view(11.4, 'solar-system', north), view(13.4, 'solar-system', north),
        view(17.2, 'neighbourhood', up), view(19.6, 'night-sky', up),
        view(21.1, 'milky-way', () => GAL_Z), view(22.5, 'local-group', () => GAL_Z),
        view(24.7, 'cosmic-web', () => SUPERGAL_POLE), view(TO, 'cmb', north),
      ],
    };
  })();
  let pb: { s: number; playing: boolean; metres: number; waiting: boolean } | null = null;
  // how far above the middle of the screen the thing looked at should sit (a share of the height), clear of the panel
  let lift = 0;
  let rings: ReturnType<typeof ringsNow> = [];
  const holdPull = () => {
    const f = frameAt(way, pb!.s, camera.aspect), a = Math.atan(2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * lift);
    pb!.metres = f.metres;
    // look a little below it
    flight.standAt(f.eye, norm(add(scale(f.look, Math.cos(a)), scale(f.up, -Math.sin(a)))), norm(add(scale(f.up, Math.cos(a)), scale(f.look, Math.sin(a)))));
  };
  /** the rings round what has been left behind, where they fall on the screen */
  const ringsNow = (cam: V3) => {
    const w = o.canvas.clientWidth, h = o.canvas.clientHeight, t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), back = camera.quaternion.clone().invert(), v = new THREE.Vector3();
    const group = deep.lgCentre();
    const centres = { earth: () => posOf('earth'), sun: () => sunPos, galaxy: () => scale(GAL_CENTRE, PC), group: () => scale(group ?? GAL_CENTRE, PC) };
    const seen = RINGS.flatMap((ring) => {
      const d = sub(centres[ring.round](), cam);
      v.set(d[0], d[1], d[2]).applyQuaternion(back);
      if (v.z >= 0) return [];
      const r = (ring.metres / len(d)) * (h / (2 * t));
      // it comes on once it is well inside the picture, and goes when it has been a dot for a while
      const size = Math.min(w, h), a = Math.min(1, Math.max(0, (0.34 * size - r) / (0.1 * size))) * Math.min(1, Math.max(0, (r - 0.9) / 2));
      const x = (v.x / -v.z / (t * (w / h)) + 1) / 2 * w, y = (1 - v.y / -v.z / t) / 2 * h;
      // no name for a ring round something that is off the screen
      return a > 0.02 && x > 0 && x < w && y > 0 && y < h ? [{ x, y, r, a, name: ring.name }] : [];
    });
    // one at a time where they crowd: as a bigger one comes on, the dot inside it goes
    return seen.map((x, i) => (x.r < 8 && seen[i + 1] ? { ...x, a: x.a * (1 - seen[i + 1].a) } : x));
  };
  const stepPull = (dt: number) => {
    if (!pb) return;
    // what lies ahead has not arrived yet: wait short of it, so that nothing pops into an empty sky
    pb.waiting = (pb.s > sAt(22.8) && deep.coming('web') === 'coming') || (pb.s > sAt(25.4) && deep.coming('cmb') === 'coming');
    if (pb.playing && !pb.waiting) pb.s = onward(pb.s, dt);
    if (pb.s >= 1) pb.playing = false;
    holdPull();
  };
  // how far off the galaxy fills the room under the scale bar, whatever the window's height: down to the first-visit
  // tips while they are up (it sits a little high), and down to the buttons once they are gone
  // (asked of what is stored, not of the card: a link straight here sets off before the card is shown)
  const tips = () => { try { return !JSON.parse(localStorage.getItem('heliocodex-view') ?? '{}').coached; } catch { return true; } };
  const mwAway = () => (90_400 * innerHeight) / Math.max(320, innerHeight - (tips() ? 375 : 240));
  const PLACES: Record<string, { centre: () => V3; dist: number; dir: () => V3; /** the way there is a plain pull back */ back?: boolean }> = {
    'solar-system': { centre: () => sunPos, dist: 60 * AU, dir: () => fromAbove(35) },
    'oort-cloud': { centre: () => sunPos, dist: 385_000 * AU, dir: () => fromAbove(35) },
    neighbourhood: { centre: () => sunPos, dist: ly(30), dir: galNorth },
    'night-sky': { centre: () => sunPos, dist: ly(1500), dir: galNorth },
    // (on a computer the first-visit tips lie low in the middle: the galaxy stands further off and a little high, clear of them)
    'milky-way': { centre: () => (innerWidth < 900 ? scale(GAL_CENTRE, PC) : sub(scale(GAL_CENTRE, PC), scale(add(scale(GAL_Z, Math.cos(0.7)), scale(GAL_X, Math.sin(0.7))), ly(tips() ? mwAway() * Math.min(0.26, 190 / innerHeight) : 0)))), get dist() { return ly(innerWidth < 900 ? 108_000 : mwAway()); }, dir: () => norm(add(scale(GAL_Z, Math.sin(0.7)), scale(GAL_X, -Math.cos(0.7)))), back: true },
    'local-group': {
      centre: () => scale(deep.lgCentre() ?? GAL_CENTRE, PC),
      dist: ly(3.5e6),
      dir: () => { const m = deep.lgCentre(); const line = m ? norm(sub(m, GAL_CENTRE)) : GAL_X; return norm(add(norm(cross(line, GAL_Z)), scale(GAL_Z, 0.6))); },
    },
    // two famous places inside the Milky Way. Each is one measured distance (see the sources page); the stars are the catalogue's own
    pleiades: { centre: () => add(sunPos, scale(radecToEngine(56.75, 24.12), 136.2 * PC)), dist: ly(20), dir: () => scale(radecToEngine(56.75, 24.12), -1) },
    ...Object.fromEntries(NEBULAE.map((n) => [n.id, { centre: () => n.at, dist: n.stand, dir: () => scale(n.dir, -1) }])),
    'orion-nebula': { centre: () => add(sunPos, scale(radecToEngine(83.82, -5.39), 388 * PC)), dist: ly(30), dir: () => norm(add(scale(radecToEngine(83.82, -5.39), -1), [0, 0.15, 0])) },
    // 500 million light years from the Sun, looking past it into the middle of the northern part of the survey. Looking straight at the Sun
    // from above the supergalactic plane, as this did, most of the picture was sky the survey never covered
    'cosmic-web': { centre: () => WEB_MID, dist: len(sub(WEB_FROM, WEB_MID)), dir: () => norm(sub(WEB_FROM, WEB_MID)), back: true },
    // far enough out to see the whole sphere the oldest light comes from, 46 billion light years in radius
    cmb: { centre: () => sunPos, dist: ly(110e9), dir: () => norm(add(SUPERGAL_POLE, [0, 0.4, 0])) },
  };
  // a star of the catalogue, as 'star:<index in stars.bin>': arrive 2,000 au out, on the side facing home,
  // so the star fills the view and the Sun is a faint point behind it
  const starOf = (id: string): V3 | null => {
    const m = /^star:(\d+)$/.exec(id);
    const p = m ? deep.starAt(Number(m[1])) : null;
    return p && len(p) > 0 ? scale(p, PC) : null;
  };
  /** how far round, about the ecliptic pole, a view from `d` must go to see a disc with this normal edge on, or as near as going round that way can */
  const edgeOn = (d: V3, n: V3) => {
    let best = 0, least = Math.abs(vdot(d, n));
    for (let a = -1.6; a <= 1.6; a += 0.01) {
      const x = d[0] * Math.cos(a) + d[2] * Math.sin(a), z = d[2] * Math.cos(a) - d[0] * Math.sin(a), off = Math.abs(x * n[0] + d[1] * n[1] + z * n[2]);
      if (off < least) { least = off; best = a; }
    }
    return best;
  };
  // a galaxy of the Local Group, as 'galaxy:<name>'
  const galaxyOf = (id: string) => (id.startsWith('galaxy:') ? deep.galaxyAt(id.slice(7)) : null);
  // a star beyond the first, bright part of the catalogue is there to be had, and is fetched when someone asks to go
  const starToCome = (id: string) => { const m = /^star:(\d+)$/.exec(id); return !!m && deep.starLater(Number(m[1])); };
  // on a short phone the planet is seen from further off, so the buttons do not lie over it
  let pull: { id: string; at: number } | null = null;
  for (const e of ['pointerdown', 'wheel', 'keydown']) addEventListener(e, () => { pull = null; }, { passive: true });
  const arrive = () => (camera.aspect <= 1 && o.canvas.clientHeight < 720 ? 6 : 4);
  let looking = false; // the trip under way only turns to another view of where you are
  let asked = 0; // counts flights asked for, so that one which had to wait for the stars gives way to any asked since
  const canFlyTo = (id: string) => id in PLACES || id === 'sun' || !!planetPos[id] || !!system.pos(id) || systems.has(id) || craft.has(id) || !!starOf(id) || starToCome(id) || !!galaxyOf(id) || GALAXY_NAMES.some(([g]) => g === id); // (every one by name: a link arrives before the galaxies do)
  // the framing: the whole globe with dark above it on a wide screen, two thirds of the width on an upright one. The
  // still shown while loading (public/img/explore/opening-*.webp) has the same numbers: render it again if they change
  // The shape of the picture is the same on any date; only the height of the Sun over the rings changes. Render the
  // stills again by the end of 2028, and after the Sun crosses the ring plane in 2039
  const openingLens = () => (camera.aspect >= 1 ? 40 : 55);
  const holdOpening = () => {
    setLens(openingLens());
    const R = radOf('saturn'), p = posOf('saturn'), toSun = norm(scale(p, -1)), pole = where.ringPole();
    const a = scale(pole, vdot(pole, toSun) >= 0 ? 1 : -1); // the side of the rings the Sun is on
    const sf = norm(sub(toSun, scale(a, vdot(toSun, a)))), e = cross(sf, a);
    const across = Math.tan(THREE.MathUtils.degToRad(55 / 2)) * camera.aspect;
    const far = camera.aspect < 1 ? Math.max(3.5, Math.hypot(1, 1.5 / across)) : o.canvas.clientWidth >= 1700 ? 4.2 : 3.5;
    // a slow sway about the rings' own pole, so the shape holds and the Sun never leaves the near side
    const turn = reduced || reducedMotion ? 0 : 0.25 * Math.sin(0.036 * (performance.now() - openedAt) / 1000);
    const flat = new THREE.Vector3(...norm(add(scale(sf, 0.6), scale(e, 0.73)))).applyAxisAngle(new THREE.Vector3(...a), turn);
    const lift = THREE.MathUtils.degToRad(14);
    const out = norm(add(scale([flat.x, flat.y, flat.z], Math.cos(lift)), scale(a, Math.sin(lift))));
    // the lit side of the rings is below us in the picture, so they sweep across the upper half of the globe
    const up = new THREE.Vector3(...norm(sub(scale(out, vdot(a, out)), a))).applyAxisAngle(new THREE.Vector3(...out), OPENING_ROLL);
    flight.standAt(add(p, scale(out, far * R)), scale(out, -1), [up.x, up.y, up.z]);
  };
  const endOpening = () => {
    if (!opened) return;
    opened = false;
    // hand the camera over where it is: circling Saturn, and coming upright gently once it is moved
    const at = sub(flight.pos, posOf('saturn')), up = new THREE.Vector3(0, 1, 0).applyQuaternion(flight.q);
    flight.orbitAt(focusOf('saturn'), len(at), norm(at), false, [up.x, up.y, up.z]);
    if (clockWas === 'live') { clockWas = null; system.setRate(1); glide = { lag: system.timeMs - Date.now(), t0: performance.now() }; }
  };
  const engine: Engine = {
    canFlyTo,
    nearest(ids, n) {
      const where = (id: string) => starOf(id) ?? posOf(id), here = where(focusKey);
      return ids.map((id) => [id, starOf(id)] as const).filter((s) => s[1] && len(sub(s[1], here)) > 1e15).map(([id, p]) => [id, len(sub(p!, here))] as const).sort((a, b) => a[1] - b[1]).slice(0, n).map(([id]) => id);
    },
    flyTo(view: View, opts): Promise<void> {
      endDive(false); endPass(false); endTails(false);
      loadFar();
      const id = typeof view.target === 'string' ? view.target : '';
      if (!canFlyTo(id)) return Promise.reject(new Error(`cannot fly to ${id || 'that place yet'}`));
      riding = false;
      const mine = ++asked;
      // the galaxies' places may not be here yet: fetch them, then set off
      if (id.startsWith('galaxy:') && !galaxyOf(id)) { deep.load(); return deep.ready.then(() => (mine !== asked ? Promise.reject(abort('replaced by another flight')) : galaxyOf(id) ? engine.flyTo(view, opts) : Promise.reject(new Error(`cannot fly to ${id}: the galaxies did not load`)))); }
      if (starToCome(id)) return deep.moreStars().then(() => (mine !== asked ? Promise.reject(abort('replaced by another flight')) : starOf(id) ? engine.flyTo(view, opts) : Promise.reject(new Error(`cannot fly to ${id}: the stars did not load`))));
      // the card names the star as the trip starts: fetch the names first if this one's is not here (without them it goes all the same)
      { const m = /^star:(\d+)$/.exec(id); if (m && !deep.starName(Number(m[1])) && !deep.namesHere() && !opts?.named) return deep.allNames().then(() => (mine !== asked ? Promise.reject(abort('replaced by another flight')) : engine.flyTo(view, { ...opts, named: true }))); }
      // a star that has its planets here is flown to as that system
      { const m = /^star:(\d+)$/.exec(id), own = m && systems.ofStar(deep.starName(Number(m[1])) ?? ''); if (own) return engine.flyTo({ ...view, target: own }, opts); }
      // only now, with somewhere to go, does the flight in progress give way
      endOpening();
      if (openLens) { openLens = false; for (const l of layers) l.crisp?.(false); setLens(THREE.MathUtils.clamp(55 / Math.min(1, camera.aspect * 1.3), 55, 78)); }
      leaveView(); giveBackDate(); // before the way is worked out: it is worked out from where the worlds are
      pull = null;
      looking = false;
      if (pendingFly) { pendingFly.reject(abort('replaced by another flight')); pendingFly = null; }
      if (view.timeIso) system.setTime(view.timeIso);
      // Halley as it was in 1986, when asked for: the reader's date is given back on leaving, as below
      const framed = id === 'halley' && halleyAsked;
      if (id === 'halley' && halleyAsked) { clockWas = Math.abs(system.timeMs - Date.now()) < 60_000 ? 'live' : system.timeMs; moveDate(HALLEY_THEN); }
      halleyAsked = false;
      // a craft that has gone is shown on a day when it was there, and the reader's date is given back on leaving
      { const day = craft.day(id, system.jd()); if (day && !view.timeIso) { clockWas = Math.abs(system.timeMs - Date.now()) < 60_000 ? 'live' : system.timeMs; moveDate(day); } }
      const sp = starOf(id);
      { const m = /^star:(\d+)$/.exec(id); starAim = sp && m ? Number(m[1]) : -1; }
      const ga = galaxyOf(id);
      const gc = ga ? scale(ga.p, PC) : null;
      // a star: stop on the side facing home, where it shows as a disc of its true size beside the Sun at the same scale
      const size = sp ? lookOf(starAim) : null;
      // (a tall screen shows Andromeda as we see it from the Earth, its long axis laid from corner to corner)
      const corner = id === 'galaxy:Andromeda' && camera.aspect < 0.8;
      const P = PLACES[id] ?? (ga && gc ? { centre: () => gc, dist: ga.stand * PC * (corner ? 0.86 : Math.max(1, 0.56 / camera.aspect)), dir: () => ga.from ?? norm(scale(gc, -1)) } : undefined) ?? (sp && size ? { centre: () => sp, dist: starStand(size), dir: () => norm(add(norm(scale(sp, -1)), [0, 0.15, 0])) } : undefined);
      const secs = reduced ? 0 : opts?.secs ?? -1;
      if (systems.has(id)) {
        const star = systems.starOf(id)!, isStar = star.id === id;
        focusId = id; focusKey = id; focusName = systems.name(id)!;
        deep.need(len(star.centre) / PC);
        let to: Focus, endDist: number, endDir: V3;
        if (isStar) {
          // the whole of it: far enough for the outer orbit to fit the narrower side of the screen
          const view = systems.overview(id, system.jd()), half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * Math.min(1, camera.aspect);
          focusHold = view.reach * 8;
          to = { centre: () => star.centre, radius: radOf(id), hold: sysFloor(id) };
          endDist = (view.reach * 1.12) / half; endDir = view.dir;
          // a pulsar is the thing to see: you arrive beside it, and pull back for its planets
          const close = systems.pulsarView(id);
          if (close) { endDist = close.dist * Math.max(1, 0.8 / camera.aspect); endDir = close.dir; }
        } else {
          endDist = radOf(id) * arrive(); focusHold = endDist * 30;
          to = { centre: () => posOf(id), radius: radOf(id), hold: sysFloor(id) };
          endDir = systems.arrival(id, system.jd(), camera.aspect > 0.9, arrive() > 4);
          const off = systems.standOff(id, camera.aspect <= 1);
          if (off) { endDist = off; focusHold = off * 30; if (secs !== 0) pull = { id, at: 0 }; }
        }
        // in past the star and on to the planet; from another system it is all one flight, the sister planets going by
        const from: V3 = [flight.pos[0], flight.pos[1], flight.pos[2]];
        const left = radOf(nearNow) > 0 && !systems.has(nearNow) ? { c: posOf(nearNow), r: radOf(nearNow) } : undefined;
        const far = !isStar && secs !== 0 && !reduced && systems.near(flight.pos)?.id !== star.id ? { solid: left } : undefined;
        if (!isStar) flight.startCruise({ to, endDist, endDir, secs, path: systems.route(id, from, endDir, endDist, () => system.jd(), far) });
        else flight.startCruise({ to, endDist, endDir, secs });
        cruising = true;
        if (reduced) o.onJump?.();
        return new Promise<void>((resolve, reject) => { pendingFly = { resolve, reject }; });
      }
      // what only shows from far out is asked for as the trip starts
      if (P) deep.need(len(P.centre()) / PC + P.dist / PC);
      else if (sp) deep.need(len(sp) / PC);
      if (id === 'sun') sunClose.want();
      if (isGas(id)) gasClouds.want();
      if (P) {
        focusId = ''; focusHold = 0;
        focusKey = id; focusName = PLACE_NAMES[id] ?? ga?.label ?? (sp ? (deep.starName(starAim) ?? 'the star') : id);
        const c = P.centre();
        // (a galaxy made from a photograph is not to be come closer to than the photograph stays sharp)
        const near = ga ? ga.stand * PC * 0.6 : undefined;
        const to: Focus = len(c) < 1 ? sunFocus : size ? { centre: () => c, radius: size.radius, hold: size.radius } : { centre: () => c, radius: 0, floor: near };
        const endDir = P.dir();
        // a galaxy is not circled: you stay where its photograph is good. Andromeda sways from our own angle to edge on and back
        const sway = NEBULAE.some((n) => n.id === id) ? 0.12 : !ga ? undefined : id === 'galaxy:Andromeda' && ga.face && !corner ? edgeOn(endDir, ga.face) : 0;
        let roll: number | undefined, aside: V3 | undefined;
        const neb = NEBULAE.find((n) => n.id === id);
        if (neb) { // north stands as in the photograph
          const right = norm(cross(scale(endDir, -1), [0, 1, 0])), up = cross(right, scale(endDir, -1));
          roll = Math.atan2(vdot(neb.up, up), vdot(neb.up, right)) - Math.PI / 2;
          // it rests a little high, clear of the first-visit tips
          aside = scale(neb.up, -(camera.aspect < 1 ? 0.02 : 0.06) * neb.spread * P!.dist);
          // on a laptop it stands a little to the right as well, so that the note does not lie on it
          // (the screen's right once the view has turned to hold the photograph upright)
          if (camera.aspect >= 1 && o.canvas.clientWidth < 1600) aside = add(aside, scale(norm(cross(scale(endDir, -1), neb.up)), -0.06 * neb.spread * camera.aspect * P!.dist));
          loadNebula(neb);
        }
        if (corner && ga?.long) {
          const right = norm(cross(scale(endDir, -1), [0, 1, 0])), up = cross(right, scale(endDir, -1));
          // how far the long axis rises from level, and the turn that lays it along the nearer diagonal
          let at = Math.atan2(vdot(ga.long, up), vdot(ga.long, right));
          at -= Math.PI * Math.round(at / Math.PI);
          roll = at - (at < 0 ? -1 : 1) * Math.atan(1 / camera.aspect);
          // look a little to the right of its middle, so the bright centre and the faint far side balance across the screen
          aside = scale(add(scale(right, Math.cos(roll)), scale(up, Math.sin(roll))), 0.045 * P.dist);
        }
        flight.startCruise({ to: aside ? { centre: () => add(c, aside), radius: 0, floor: neb ? neb.stand * 0.65 : near, cone: neb && { axis: scale(neb.dir, -1), angle: 0.17 } } : to, endDist: view.distanceKm ? Math.max(view.distanceKm * 1000, 2 * to.radius) : P.dist, endDir, secs, back: P.back, sway, roll });
      } else {
        const target = (): V3 => posOf(id);
        const measured = id === 'sun' || id === bodySlug || radiusOf(id) > 0;
        const r = boundOf(id);
        focusId = PLANETS.includes(id) || id === 'sun' ? '' : id;
        // every picture the arrival needs is asked for now, as the trip starts, so it is sharp when you get there: the world's own
        // map, the planet that will fill the sky behind a moon, and the Earth's lamps, water and cloud
        const host = system.body(id)?.kind === 'moon' ? system.body(id)?.parent ?? undefined : undefined;
        for (const w of [id, host]) { const want = w ? lazyMaps.get(w) : undefined; if (want) { lazyMaps.delete(w!); want(); } }
        if (id === 'mars' && marsMapLoader) { marsMapLoader(); marsMapLoader = null; }
        if (id === 'earth') earth?.load();
        layers.forEach((l) => l.want?.(id)); // the moons' own maps
        // a body with no measured size: stand off 200 km, since nobody knows how big it is
        let endDist = view.distanceKm ? view.distanceKm * 1000 : isCraftId(id) ? craft.stand(id, camera.aspect < 1) : measured ? r * (id === 'sun' ? (camera.aspect < 1 ? 4.6 : 4) : id === 'saturn' ? (camera.aspect < 1 ? 7.4 : 5.2) : (SHAPE_MODELS[id]?.reach ?? 1) > 1.2 ? 3.6 : id === 'titan' && !titanBare && camera.aspect < 1 ? 3.4 : 3) : 200_000; // (a long body is kept clear of the words round the edges, and Titan's haze of a phone's)
        focusHold = endDist * 4;
        focusKey = id; focusName = id === 'sun' ? 'the Sun' : craft.name(id) ?? system.body(id)?.name ?? PLANET_NAMES[id] ?? id;
        // arrive from the side you are looking from, unless that side is in shadow: then turn only as far as it takes to see it lit
        const tg = target();
        const toS = norm(sub(sunPos, tg));
        const now = norm(sub(flight.pos, tg));
        let endDir: V3 = now;
        // arrive on a slant, towards the lit side and a little above the planet's plane, not square on
        if (id !== 'sun' && len(toS) > 0) {
          // between 45 and 65 degrees off the Sun's line, so the terminator and the night side are in view when you arrive, not a full face
          // and not the night side. Keep the direction you came in on if it already lies in that band; otherwise swing the shortest way into it,
          // straight towards or away from the Sun (the flight limits how fast it swings, so a short hop gets as far as it can)
          const a0 = Math.acos(Math.max(-1, Math.min(1, vdot(now, toS)))) * 180 / Math.PI;
          // (Titan's haze is at its most solid with a quarter to a third of the disc in shadow, so it arrives a little further round)
          const [from, to] = id === 'titan' && !titanBare ? [72, 82] : [45, 65];
          if (a0 < from || a0 > to) {
            const goal = (a0 < from ? from + 5 : to - 3) * Math.PI / 180;
            let w = sub(now, scale(toS, vdot(now, toS)));
            // coming in along the Sun's line: slip to the side the old slant used, a little above the plane
            if (len(w) < 1e-3) w = norm(add(scale(norm(cross(toS, north)), 0.8), scale(north, 0.42)));
            w = norm(w);
            endDir = norm(add(scale(toS, Math.cos(goal)), scale(w, Math.sin(goal))));
          }
        }
        // (Enceladus is the exception: its jets only show with the Sun behind it)
        if (id !== 'sun' && id !== 'enceladus' && id !== 'io' && len(toS) > 0 && vdot(endDir, toS) < 0.3) {
          const lit = norm(add(add(scale(toS, 0.7), scale(norm(cross(toS, north)), 0.55)), scale(north, 0.45)));
          let lo = 0, hi = 1;
          for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (vdot(norm(slerp(now, lit, m)), toS) < 0.3) lo = m; else hi = m; }
          endDir = norm(slerp(now, lit, hi));
        }
        // Saturn: arrive on the face of the rings the Sun lights (it changes with the date), with the rings well open: about twenty
        // degrees above their plane if the Sun's place allows it. Turn round the Sun's line, the smallest turn that gets there, so
        // the angle off the Sun stays as it was. (Where the Earth sees them edge on, that stays true: it is where you stand that moves.)
        let clearOfRings: ((d: V3) => number) | null = null;
        if (id === 'saturn' && saturnShadows && len(toS) > 0) {
          const pq = new THREE.Vector3(0, 1, 0).applyQuaternion(saturnShadows.holder.getWorldQuaternion(new THREE.Quaternion()));
          const sgn = pq.x * toS[0] + pq.y * toS[1] + pq.z * toS[2] >= 0 ? 1 : -1;
          const lift = (d: V3) => (d[0] * pq.x + d[1] * pq.y + d[2] * pq.z) * sgn;
          clearOfRings = lift;
          // how far from well open: nothing between 0.28 and 0.45, and under 0.17 is no good at all
          const short = (d: V3) => { const l = lift(d); return l < 0.17 ? 10 - l : l < 0.28 ? 0.28 - l : l > 0.45 ? l - 0.45 : 0; };
          if (short(endDir) > 0) {
            let best = endDir, least = short(endDir);
            for (let deg = 2; deg <= 180 && least > 0; deg += 2) {
              for (const sg of [1, -1]) { const c = turnedAbout(endDir, toS, sg * deg); if (short(c) < least) { least = short(c); best = c; } }
            }
            endDir = best;
          }
        }
        // a world with a face it is known for: arrive over it, turned towards the Sun as far as it takes for it to be lit,
        // and never so square to the Sun that the ground loses its shape
        const face = faceOf(id);
        if (face && id === 'halley') endDir = face;
        else if (face && len(toS) > 0) {
          const off = Math.acos(Math.max(-1, Math.min(1, vdot(face, toS))));
          // (Pluto may be turned a little further from the Sun: its heart is pale enough to read in low light, and wide enough to be lost near the edge)
          const goal = THREE.MathUtils.clamp(off, THREE.MathUtils.degToRad(id === 'eros' ? 55 : 40), THREE.MathUtils.degToRad(id === 'pluto' || id === 'eros' ? 70 : 55)); // (Eros with the Sun low, so its craters throw shadows)
          let w = sub(face, scale(toS, vdot(face, toS)));
          if (len(w) < 1e-3) w = cross(toS, north);
          endDir = norm(add(scale(toS, Math.cos(goal)), scale(norm(w), Math.sin(goal))));
        }
        const best = view.distanceKm === undefined && len(toS) > 0 ? portraitOf(id, toS, camera.aspect < 1) : null;
        if (best) { endDir = best.dir; endDist = r * best.far; focusHold = endDist * 4; }
        if (isCraftId(id)) endDir = craft.arrival(id, system.jd(), camera.aspect < 1);
        // and with one of its moons in the picture, where a small turn about the Sun's line finds one: the light stays the same
        else if (PLANETS.includes(id) && len(toS) > 0 && view.distanceKm === undefined && (!best || id === 'jupiter')) {
          const moons = allBodies.filter((b) => b.kind === 'moon' && b.parent === id && (b.meanRadiusKm ?? 0) > 150 && system.pos(b.id)).map((b) => posOf(b.id));
          const half = Math.tan(THREE.MathUtils.degToRad(55 / Math.min(1, camera.aspect * 1.3) > 78 ? 39 : 55 / Math.min(1, camera.aspect * 1.3) / 2));
          const disc = Math.asin(Math.min(1, r / endDist)) * 1.25;
          // whether a moon shows from this side: well inside the frame, and clear of the planet's face
          const shows = (d: V3) => {
            const cam = add(tg, scale(d, endDist)), fwd = scale(d, -1), right = norm(cross(fwd, north)), up = cross(right, fwd);
            return moons.some((m) => {
              const to = sub(m, cam), far = len(to), z = vdot(to, fwd);
              if (z <= 0 || Math.acos(Math.min(1, z / far)) < disc) return false;
              return Math.abs(vdot(to, right) / z) < half * camera.aspect * 0.8 && Math.abs(vdot(to, up) / z) < half * 0.65;
            });
          };
          const fits = (d: V3) => shows(d) && (!clearOfRings || clearOfRings(d) >= 0.2);
          for (let deg = 0; deg <= (best ? 27 : 60); deg += 3) {
            const found = [deg, -deg].map((x) => turnedAbout(endDir, toS, x)).find(fits);
            if (found) { endDir = found; break; }
          }
        }
        // a moon is swung round well inside its distance from its planet, so the planet is never flown through or past close
        const swingAt = host ? Math.min(endDist * 40, len(sub(tg, posOf(host))) * 0.4) : undefined;
        const left = system.body(nearNow)?.kind === 'moon' ? system.body(nearNow)?.parent ?? '' : ''; // and nor is the planet of the moon you leave
        // (on a wide screen Juno is turned a little, and stood a little further off, so that its upper wing clears the words at the top)
        const turned = id === 'craft:juno' && camera.aspect >= 1 ? { roll: JUNO_ROLL } : {};
        // (on a narrow screen the tails would run off both sides: the view is turned so they lie nearly upright.
        // On a wide one it is turned a little, so that their ends pass under the words at the top left)
        if (id === 'halley' && halleyNearSun()) Object.assign(turned, { roll: camera.aspect < 1 ? 1.25 : -0.45 });
        flight.startCruise({ ...turned, swingAt, ...(left && left !== id && left !== host ? { leaving: focusOf(left) } : {}), ...(host ? { host: focusOf(host) } : {}), ...(id === 'enceladus' || id === 'io' ? { swing: 18 } : face ? { swing: 11 } : {}), to: framed ? halleyAside(focusOf(id)) : id === bodySlug ? focusOf(id) : { centre: target, radius: measured ? r : 0, ...(measured ? drawnGround(id) : {}), hold: mapFloor(id), ...gasFocus(id), ...(id === 'io' ? { tilt: ioTilt } : {}) }, endDist: id === 'craft:juno' && 'roll' in turned ? endDist * 1.12 : endDist, endDir, secs });
      }
      cruising = true;
      if (reduced) o.onJump?.();
      return new Promise<void>((resolve, reject) => { pendingFly = { resolve, reject }; });
    },
    /** stand in one of the views worth seeing: the screen dips to black and comes up on it */
    pullBack(on: boolean) {
      endDive(false); endPass(false); endTails(false);
      if (!on) {
        if (!pb) return;
        // the pull back held the camera on a point just in front of it: distances and the scroll wheel need a real thing again
        const near = pb.metres < 1e10 ? 'earth' : 'sun';
        pb = null;
        focusKey = focusId = near; focusName = near === 'earth' ? 'Earth' : 'the Sun';
        flight.takeFocus(focusOf(near)); flight.setFree(); forceCtx = true;
        o.onFocus?.(focusKey, focusName);
        return;
      }
      pendingView = null; leaveView(); if (flight.mode === 'cruise') flight.stop();
      cruising = false; asked++;
      earth?.load(); deep.load(); lazyMaps.get('earth')?.(); lazyMaps.delete('earth');
      entered = true; forceCtx = true;
      pb = { s: 0, playing: false, metres: 10 ** FROM, waiting: false };
      holdPull();
      o.onJump?.();
    },
    pullLift(share: number) { lift = share; if (pb) { holdPull(); forceCtx = true; } },
    pullTo(s: number) { if (!pb) return; pb.playing = false; pb.s = Math.min(1, Math.max(0, s)); holdPull(); forceCtx = true; },
    pullPlay(v: boolean) { if (!pb) return; if (v && pb.s >= 1) pb.s = 0; pb.playing = v; forceCtx = true; },
    runView() {
      if (view?.stand.kind !== 'shadow') return;
      const peak = Date.parse(view.time!), on = system.timeMs < peak + (view.stand.out - 1) * 60_000;
      if (!on) system.setTime(new Date(peak - view.stand.run * 60_000).toISOString());
      sweepTo = on ? peak + view.stand.out * 60_000 : peak;
      system.setRate(SWEEP_RATE); freshPlanets();
    },
    showView(id: string): boolean {
      endDive(false); endPass(false); endTails(false);
      pb = null;
      endOpening(); glide = null;
      const v = VIEWS.find((x) => x.id === id);
      if (!v) return false;
      loadFar();
      riding = false; ++asked; pull = null; looking = false; cruising = false;
      if (pendingFly) { pendingFly.reject(abort('replaced by a view')); pendingFly = null; }
      for (const w of [v.from, v.at]) {
        // a dwarf planet's globe is made the first time it is wanted: make it now, so that its map can be waited for
        if (!globes.has(w) && ['dwarf', 'asteroid', 'comet'].includes(system.body(w)?.kind ?? '') && radOf(w)) makeSmallGlobe(w);
        const want = lazyMaps.get(w); if (want) { lazyMaps.delete(w); want(); } layers.forEach((l) => l.want?.(w));
      }
      if (v.at === 'earth') earth?.load(); // its clouds, however small the lens makes it
      pendingView = { v, asked, until: performance.now() + 8000 };
      return true;
    },
    registerLayer(layer: Layer) {
      layers.add(layer);
      if (view) layer.composed?.(view.from); // a layer that arrives after the view was composed still has to be told
      if (openLens) layer.crisp?.(true);
      const holder = new THREE.Group();
      layerRoot.add(holder);
      layer.attach(holder);
      sizeLayer(layer);
      return () => { layers.delete(layer); layer.detach?.(); holder.removeFromParent(); };
    },
    onContext(cb) { contextCbs.add(cb); if (lastCtx) cb(lastCtx); return () => contextCbs.delete(cb); },
    setTime(iso) { clockWas = null; glide = null; system.setTime(iso); },
    /** fly to Halley as it was near the Sun in 1986, standing far enough back for its tails, or back to it today */
    seeHalley(then: boolean) {
      halleyAsked = then;
      homed = null; // (a jump with reduced motion passes through no flight: without this Back would think the comet was left behind)
      // "Back to today" means today, also for a reader who came to the comet by setting the clock
      if (!then) clockWas = 'live';
      return engine.flyTo({ target: 'halley', ...(then ? { distanceKm: camera.aspect < 1 ? 45_000_000 : Math.max(36_000_000, Math.round(64_000_000 / camera.aspect)) } : {}) });
    },
    setRate(r) { glide = null; system.setRate(r); },
    get timeMs() { return system.timeMs; },
    get rate() { return system.rate; },
  };

  return {
    ...engine,
    /** the way in. With a place that can be reached now (a link such as ?go=saturn), go straight there; otherwise you are in at once, circling the Sun at 30 au with the whole Solar System in view, and choose where to go. Says whether it went to a place */
    /**
     * The first picture for someone who asked for nowhere in particular: Saturn close by, lit as it is now. The camera
     * is placed by Saturn's rings and by where the Sun is, so the picture has the same shape on any date and the Sun is
     * always on the left. The view can be moved at once.
     */
    opening(): void {
      this.enter(0);
      doorway = null;
      opened = openLens = true; openedAt = performance.now();
      for (const l of layers) l.crisp?.(true);
      if (!reduced && !reducedMotion) { clockWas = 'live'; system.setRate(OPENING_RATE); }
      focusKey = 'saturn'; focusId = 'saturn'; focusName = 'Saturn';
      holdOpening();
      forceCtx = true;
      o.onFocus?.(focusKey, focusName);
    },
    endOpening,
    get diving() { return !!dive || !!pass; },
    /** the run of Halley's tails, while it lasts */
    get tails() {
      if (!tails) return null;
      const date = new Date(growDate()).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
      return reduced || reducedMotion ? { paused: false, still: tails!.still, line: `${date}, ${tails!.still + 1} of ${TAILS_STILLS.length}` } : { paused: tails!.paused, still: -1, line: tails!.paused ? 'Paused, tap to go on' : date };
    },
    growTails() {
      // (from close beside the nucleus there would be nothing to watch: stand back for the tails first)
      if (len(sub(posOf('halley'), flight.pos)) > 2e10) startTails(); else engine.seeHalley(true).then(() => startTails()).catch(() => {});
    },
    /** the rides past Jupiter and Neptune, while they last */
    get pass() { return pass ? { short: pass.kind === 'voyager' ? voyager2.moment(passSecond()).short : 'cloud detail simulated', kind: pass.kind, of: onPass().stills.length, paused: pass.paused, over: !(reduced || reducedMotion) && pass.s >= onPass().seconds, still: reduced || reducedMotion ? pass.still : -1, rate: onPass().rate(passSecond()), opening: reduced || reducedMotion ? pass.still === 0 : pass.s < 4 } : null; },
    ridePass(kind: 'juno' | 'voyager' = 'juno') { endTails(false); endOpening(); leaveView(); clockWas ??= Math.abs(system.timeMs - Date.now()) < 60_000 ? 'live' : system.timeMs; glide = null; pass = { kind, s: 0, paused: false, still: 0, yaw: 0, pitch: 0, zoom: 1 }; board(RIDES[kind].craft); o.onDive?.(true); },
    pausePass() {
      if (!pass) return;
      if (reduced || reducedMotion) pass.still = (pass.still + 1) % onPass().stills.length;
      else if (pass.s >= onPass().seconds) Object.assign(pass, { s: 0, paused: false, yaw: 0, pitch: 0, zoom: 1 });
      else pass.paused = !pass.paused;
    },
    stopPass() { endPass(true); },
    get diveOver() { return !!dive && diveSecond() >= DIVE_SECONDS; },
    // (the reader's own date is kept, to be given back on the next trip, as it is without the dive)
    watchDive() { endTails(false); endOpening(); leaveView(); clockWas ??= Math.abs(system.timeMs - Date.now()) < 60_000 ? 'live' : system.timeMs; glide = null; dive = { t: 0, step: 0 }; board('craft:cassini'); o.onDive?.(true); },
    stopDive() { endDive(true); },
    pauseTails() { pauseTails(); },
    stopTails() { endTails(true); },

    enter(secs = 7, to?: string): boolean {
      if (pendingFly) { pendingFly.reject(abort('replaced by the way in')); pendingFly = null; }
      entered = true;
      flight.setDrift(0);
      setTimeout(() => { doorway = null; }, 900); // the planets settle to their true size under the fade
      loadFar();
      if (to && to !== bodySlug && engine.canFlyTo(to)) {
        engine.flyTo({ target: to }, { secs: reduced ? 0 : isCraftId(to) ? -1 : to === 'enceladus' || to === 'io' ? 10 : secs }).catch(() => {});
        return true;
      }
      // the overview: the view is already here (held), so it is simply let go of: no trip, nothing to wait for
      flight.release();
      focusKey = 'sun'; focusName = 'the Sun';
      if (reduced) o.onJump?.();
      return false;
    },
    /** the world under a point of the screen, with its name and distance (to its surface), for the target card; null for empty sky */
    aim(x: number, y: number): { id: string; name: string; metres: number } | null {
      if (flight.mode === 'cruise' || pass) return null; // (on the ride with Juno a click pauses it)
      const id = pickAt(x, y);
      return id ? aimOf(id) : null;
    },
    /** + (positive) and − on screen */
    zoom(steps: number) { flight.zoom(steps); },
    /** planets drawn bigger than life, so the whole system can be seen and clicked */
    setBigger(v: boolean) { bigger = v; },
    /** the held view at the doorway: planets drawn larger (less on narrow screens), and the view turned so that none of
     *  them lands on the words (rects, in canvas pixels) or under the ring (circle, centred on the Sun) */
    placeDoorway(narrow: boolean, avoid: { x0: number; y0: number; x1: number; y1: number }[], ringR: number) {
      if (entered) return 0;
      doorway = narrow ? { inner: 0.017, giant: 0.02 } : { inner: 0.009, giant: 0.017 };
      const W = o.canvas.clientWidth, H = o.canvas.clientHeight, dist = HOLD_AU * AU;
      const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const tmp = new THREE.PerspectiveCamera(camera.fov, W / H, 0.01, 1e5);
      const cx = W / 2, cy = H / 2;
      let best = 0, bestE = 0.62, bestScore = Infinity, bestI = 0;
      const dbgBy = new Map<number, string>(), visBy = new Map<number, number>();
      const fromSunV = (x: number, y: number) => Math.hypot(x - cx, y - cy);
      const viewFor = (az: number, e: number) => new THREE.Vector3(...norm(add(add(scale(toSun, 0.7), scale(side, 0.55)), scale(north, e)))).applyAxisAngle(new THREE.Vector3(0, 1, 0), az).normalize();
      const SWAY = 0.12; // radians either side the slow sway reaches (the same number as world.drift)
      // near the usual view (the planets keep their lit side toward us): turned a little either way, and looked at from a little higher or lower
      const tries: [number, number][] = [];
      for (const e of [0.62, 0.5, 0.75]) for (let k = 0; k <= 16; k++) tries.push([((k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.1), e]);
      for (let i = 0; i < tries.length; i++) {
        const [az, e] = tries[i];
        let worst = 0;
        for (const sw of [-SWAY, 0, SWAY]) {
          const d = viewFor(az + sw, e);
          const camP = d.clone().multiplyScalar(dist / AU);
          tmp.position.copy(camP); tmp.up.set(0, 1, 0); tmp.lookAt(0, 0, 0); tmp.updateMatrixWorld(true); tmp.updateProjectionMatrix();
          let pen = 0, vis = 0; const dbg: string[] = [];
          for (const id of PLANETS) {
            const pr = posOf(id), v = new THREE.Vector3(pr[0] / AU, pr[1] / AU, pr[2] / AU);
            const depth = v.clone().sub(camP).dot(d.clone().negate());
            if (depth <= 0.01) { pen += 1e6; continue; }
            const pd = v.clone().sub(camP).length() * AU;
            const rpx = ((radOf(id) * sizeBoost(id, pd)) / AU / depth / tan) * (H / 2);
            const s = v.clone().applyMatrix4(tmp.matrixWorldInverse).applyMatrix4(tmp.projectionMatrix);
            const px = (s.x + 1) / 2 * W, py = (1 - s.y) / 2 * H;
            const m = rpx + 16;
            for (const r of avoid) { // distance from the disc to the rectangle
              const dx = Math.max(r.x0 - px, 0, px - r.x1), dy = Math.max(r.y0 - py, 0, py - r.y1);
              if (Math.hypot(dx, dy) < m) pen += 100 + (m - Math.hypot(dx, dy));
            }
            if (!INNER.includes(id) && depth < dist / AU) pen += id === 'jupiter' || id === 'saturn' ? 30 : 4; // on our side of the Sun it shows its night side: not wanted
            if (sw === 0) dbg.push(`${id}:${Math.round(px)},${Math.round(py)} r${rpx.toFixed(1)} d${depth.toFixed(1)}`);
            const fromSun = Math.hypot(px - cx, py - cy);
            if (INNER.includes(id)) { if (fromSun < rpx + 8 || Math.abs(fromSun - ringR) < rpx + 3 || (narrow && id !== 'mercury' && fromSun < ringR + rpx)) pen += 100; } // never on the Sun, never cut by the ring, and all but Mercury clear of it
            else if (fromSun < ringR + rpx + 8) pen += 100 + (ringR + rpx - fromSun); // not under the ring
            const inView = px > rpx + 4 && px < W - rpx - 4 && py > 60 + rpx && py < H - rpx - 4;
            if (inView && fromSunV(px, py) > ringR + rpx && rpx >= 4) vis++;
            const fullyOut = px + rpx < 0 || px - rpx > W || py + rpx < 56 || py - rpx > H;
            if (!inView) pen += !fullyOut ? 20 : id === 'jupiter' || id === 'saturn' ? 40 : 1; // in view, or wholly out of it: never half cut by an edge or the header
          }
          if (sw === 0) { dbgBy.set(i, dbg.join(' | ')); visBy.set(i, vis); }
          worst = Math.max(worst, pen);
        }
        const score = worst + i * 0.05; // nearest the usual view wins a tie
        if (score < bestScore) { bestScore = score; best = az; bestE = e; bestI = i; }
        if (worst === 0) break;
      }
      const shown = visBy.get(bestI) ?? 0;
      if (params.has('debug')) console.log('doorway', { best, bestE, bestScore, W, H }, dbgBy.get(bestI));
      const dir = viewFor(best, bestE);
      flight.orbitAt(sunFocus, HOLD_AU * AU, [dir.x, dir.y, dir.z] as V3, true);
      return shown; // how many planets can be seen clear of the ring
    },
    setQuality(v: 'auto' | 'smooth' | 'sharp') { qMode = v; ratio = ratioCap(); resize(); },
    get quality() { return qMode; },
    get timeMs() { return system.timeMs; },
    get rate() { return system.rate; },
    /** reduced motion: every trip is a jump hidden by a quick fade, and nothing drifts */
    setReduced(v: boolean) { reduced = v; stillUntil = performance.now() + 1500; flight.setReduced(v); },
    /** the held view at the doorway turns slowly about the Sun (radians a second); not with reduced motion */
    drift(v: number) { flight.setDrift(v); },
    /** the look slider, 0.25 to 3 (1 is about 0.08 degrees a pixel) */
    setLookSens(v: number) { flight.setLookSens(v); },
    /** words of the page's own that a finger of a drag or a pinch may land on */
    dragFrom: flight.dragFrom,
    wheelFrom: flight.wheelFrom,
    /** the page's words that lie straight on the picture: told after every frame how much of a world is behind each (0 to 1), and how much of the view is the Sun's glare. Call it again when they move */
    watchWords(boxes: DOMRect[], tell: (cover: number[], wall: number, glare: number) => void) { words = boxes.length ? { boxes, tell } : null; },
    /** brake at once, mid-trip: you stay where you are, flying free, and the place named is the one nearest */
    stop() {
      if (flight.mode !== 'cruise') return;
      const id = nearNow;
      focusId = PLANETS.includes(id) || id === 'sun' ? '' : id;
      focusKey = id; focusName = id === 'sun' ? 'the Sun' : systems.name(id) ?? craft.name(id) ?? system.body(id)?.name ?? PLANET_NAMES[id] ?? id;
      flight.stop();
    },
    /** fly yourself (true) or go back to circling what is nearest (false) */
    setFree(v: boolean, force = false) {
      if (v) flight.setFree();
      else if (flight.mode === 'free') {
        const t = circleTarget();
        focusKey = t.id; focusName = t.name; flight.calmTo(t.focus, force);
        o.onFocus?.(focusKey, focusName);
      }
    },
    /** beside a planet of another system: go round to see it with its star, or back to its day side */
    /** down to the rings, along them and through their gap */
    flyRings() {
      if (flight.mode !== 'orbit') return;
      const home = systems.near(flight.pos);
      if (!home?.rings) return;
      const view = systems.overview(home.id), half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * Math.min(1, camera.aspect);
      const dist = (view.reach * 1.12) / half, way = systems.rings(home.id, [flight.pos[0], flight.pos[1], flight.pos[2]], dist, camera.aspect < 0.9)!;
      focusKey = home.id;
      // with motion reduced there is no flight: the view goes straight to the far side, and back again on the next press
      if (reduced && vdot(norm(sub([flight.pos[0], flight.pos[1], flight.pos[2]], posOf(home.id))), way.dir) > 0.97) way.dir = view.dir;
      flight.startCruise({ to: { centre: () => posOf(home.id), radius: radOf(home.id) }, endDist: dist, endDir: way.dir, secs: reduced ? 0 : -1, path: way.path });
      cruising = true;
      if (reduced) o.onJump?.();
    },
    /** is Halley drawn near the Sun just now, with its tails */
    get halleyNearSun() { return halleyNearSun(); },
    get ringSystem() { return !!systems.near(flight.pos)?.rings; },
    /** at a system, or a planet, that is losing gas into a tail: the gas can be shown or put away */
    /** at a system that has a ride or a flight of its own, which one */
    get rideHere() { return !systems.near(flight.pos) ? '' : focusKey.startsWith('sys:hd-80606') ? 'hd-80606' : focusKey.startsWith('sys:wd-1856') ? 'wd-1856' : focusKey.startsWith('sys:kepler-16') ? 'kepler-16' : focusKey.startsWith('sys:beta-pictoris') ? 'beta-pictoris' : focusKey.startsWith('sys:pds-70') ? 'pds-70' : focusKey.startsWith('sys:wasp-12') ? 'wasp-12' : focusKey.startsWith('sys:hd-209458') ? 'hd-209458' : focusKey.startsWith('sys:wasp-76') ? 'wasp-76' : ''; },
    startRide(which: string) {
      const make = { sharp: quality.tier >= 2, still: reduced };
      return (which === 'wasp-76' ? import('./ride-wasp76').then((m) => m.createIronWeather) : which === 'j1407b' ? import('./ride-j1407').then((m) => m.createRingCrossing) : which === 'hd-209458' ? import('./ride-209458').then((m) => m.createFirstCrossing) : which === 'wasp-12' ? import('./ride-wasp12').then((m) => m.createOnceRound) : which === 'pds-70' ? import('./ride-pds70').then((m) => m.createGap) : which === 'beta-pictoris' ? import('./ride-betapic').then((m) => m.createDisc) : which === 'kepler-16' ? import('./ride-kepler').then((m) => m.createTwoSuns) : which === 'wd-1856' ? import('./ride-1856').then((m) => m.createCrossing) : import('./ride-80606').then((m) => m.createRide)).then((create) => {
        ride = rides[which] ??= create(make);
        ride.restart();
        riding = true;
      });
    },
    stopRide() { riding = false; },
    get ride() { return riding ? ride : null; },
    get tailHere() { return !!systems.near(flight.pos) && systems.hasTail(focusKey); },
    set ultraviolet(on: boolean) { systems.gas = on; },
    get ultraviolet() { return systems.gas; },
    set titanGround(on: boolean) { if (on === titanBare) return; titanBare = on; for (const l of layers) l.setGround?.(on); stillUntil = performance.now() + 1500; },
    get titanGround() { return titanBare; },
    get amongRings() { return systems.amongRings; },
    seeSky(what: 'day' | 'star' | 'sun') {
      const id = focusKey;
      if (flight.mode !== 'orbit' || !id.includes('.') || !systems.has(id)) return;
      // on an upright screen stand further back to see the star, so that the planet leaves room for it at one side
      flight.startCruise({ to: { centre: () => posOf(id), radius: radOf(id) }, endDist: radOf(id) * (what !== 'day' && camera.aspect <= 1 ? 9 : arrive()), endDir: what === 'star' ? systems.towardsStar(id, system.jd(), camera.aspect > 1) : what === 'sun' ? systems.towardsSun(id, system.jd(), camera.aspect > 1) : systems.arrival(id, system.jd(), camera.aspect > 0.9, arrive() > 4), secs: reduced ? 0 : -1 });
      looking = true;
      cruising = true;
      if (reduced) o.onJump?.();
    },
    /** Mercury's orbit, drawn round another system for size */
    set compareOrbit(on: boolean) {
      systems.compare = on;
      const here = systems.near(flight.pos);
      if (here) engine.flyTo({ target: here.id }).catch(() => {});
    },
    get compareOrbit() { return systems.compare; },
    /** the planet system you are in, if any */
    get planetSystem() { return systems.near(flight.pos)?.id ?? null; },
    /** close beside a planet of another system: a giant is seen from much further off than a small world */
    get besidePlanet() { return focusKey.includes('.') && systems.has(focusKey) && len(sub(posOf(focusKey), flight.pos)) - radOf(focusKey) < Math.max(2e8, radOf(focusKey) * 14); },
    /** inside another system, the distance that matters is from its own star */
    get fromStar() { const here = systems.near(flight.pos); return here ? { name: here.name, metres: len(sub(posOf(here.id), flight.pos)) } : null; },
    get view() { return view?.id ?? null; },
    /** what "circle" would circle from here */
    get circleName() { return circleTarget().name; },
    /** the place you came to rest at, when it is wholly off the screen in free flight: its name and which way it lies (screen x right, y down) */
    lost(): { name: string; x: number; y: number } | null {
      const at = flight.mode === 'free' && !dive && !pb && homed?.key === focusKey ? homed : null;
      if (!at) return null;
      // (how big a thing looks from where you are: its own size, or for a galaxy or a nebula a share of the distance we framed it from)
      const size = flight.focus.radius > 0 ? radOf(at.key) || flight.focus.radius : at.far / 25;
      const see = (p: V3, r: number) => {
        const v = new THREE.Vector3(...sub(p, flight.pos)), d = v.length(); v.applyQuaternion(camera.quaternion.clone().invert());
        const ty = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), tx = ty * camera.aspect;
        const ahead = v.z < 0, sx = ahead ? v.x / -v.z / tx : 0, sy = ahead ? v.y / -v.z / ty : 0;
        const inside = ahead && Math.abs(sx) <= 1 && Math.abs(sy) <= 1;
        // the ray of the screen nearest to it: if even that misses the thing, none of it is in view
        const flat = Math.hypot(v.x / tx, v.y / ty) || 1, out = ahead ? Math.max(Math.abs(sx), Math.abs(sy)) : Math.max(Math.abs(v.x / tx), Math.abs(v.y / ty)) / flat;
        const ex = ahead ? sx / out : v.x / tx / flat / (out || 1), ey = ahead ? sy / out : v.y / ty / flat / (out || 1);
        const off = inside ? 0 : new THREE.Vector3(ex * tx, ey * ty, -1).angleTo(v);
        const ang = Math.asin(Math.min(1, r / d));
        return { seen: inside || off <= ang, ang, x: v.x, y: -v.y };
      };
      const home = see(at.centre(), size);
      if (home.seen) return null;
      // another world big in front of you is what you are looking at now: the one you left is not "lost"
      const other = circleTarget();
      if (other.id !== at.key) { const o2 = see(other.focus.centre(), other.focus.radius); if (o2.seen && o2.ang > 0.05) return null; }
      const n = Math.hypot(home.x, home.y);
      return { name: focusName, x: n > 1e-9 ? home.x / n : 0, y: n > 1e-9 ? home.y / n : 1 };
    },
    turnBack() { if (homed?.key === focusKey) flight.faceTo(homed.centre); },
    get mode() { return flight.mode; },
    get focus() { return { id: focusKey, name: focusName }; },
    get looking() { return looking; },
    /** the planet a moon goes round, or undefined for anything else */
    parentOf(id: string): string | undefined { const b = system.body(id); return b?.kind === 'moon' ? b.parent ?? undefined : undefined; },
    /** for the minimap: the planets and you, seen from above the Sun, in metres in the engine frame */
    /** for tests: the camera's orientation (x, y, z, w), speed in m/s, the gear and the mode, read straight from the flight */
    debugState() { return { q: flight.q.toArray() as number[], speed: lastSpeed, coasting: lastCoasting, gear: flight.gear, mode: flight.mode, fov: camera.fov, exposure: exposureNow }; },
    mapState() {
      const f = fwdOf();
      return { cam: [...flight.pos] as V3, heading: [f[0], f[2]] as [number, number], planets: PLANETS.map((p) => ({ id: p, name: PLANET_NAMES[p], at: [...planetPos[p]] as V3 })), focus: focusKey, place: placeAt(len(flight.pos), nearNow)?.id ?? null };
    },
    skip() { flight.skipCruise(); },
    setPlanetGlints(on: boolean) { exo.set(on); },
    stepPlanetSystem(dir: 1 | -1) { exo.step(dir); },
    /** for tests (?debug): how far the camera is above (positive) the face of Saturn's rings that the Sun lights, as a share of its distance; negative is the unlit face */
    debugRingLift(): number | null {
      if (!saturnShadows) return null;
      const pq = new THREE.Vector3(0, 1, 0).applyQuaternion(saturnShadows.holder.getWorldQuaternion(new THREE.Quaternion()));
      const tg = posOf('saturn'), toS = norm(sub(sunPos, tg)), c = norm(sub(flight.pos, tg));
      const sgn = pq.x * toS[0] + pq.y * toS[1] + pq.z * toS[2] >= 0 ? 1 : -1;
      return (pq.x * c[0] + pq.y * c[1] + pq.z * c[2]) * sgn;
    },
    /** for tests (?debug): stand at a latitude over a world, measured from the plane of its equator (the rings' plane for Saturn), on the side facing the Sun, at so many radii; negative latitudes are below the plane */
    debugOrbit(id: string, latDeg: number, radii = 4.6, roundDeg = 0) {
      const tg = posOf(id);
      const pole: V3 = id === 'saturn' && saturnShadows ? (() => { const v = new THREE.Vector3(0, 1, 0).applyQuaternion(saturnShadows.holder.getWorldQuaternion(new THREE.Quaternion())); return [v.x, v.y, v.z] as V3; })() : north;
      const toS = norm(sub(sunPos, tg));
      const flat = norm(sub(toS, scale(pole, vdot(toS, pole))));
      const l = latDeg * Math.PI / 180;
      // roundDeg turns the stand round the pole, away from the Sun's side: 90 looks along the terminator, 180 is the night side
      const fl = new THREE.Vector3(flat[0], flat[1], flat[2]).applyAxisAngle(new THREE.Vector3(pole[0], pole[1], pole[2]), roundDeg * Math.PI / 180);
      const d = add(scale([fl.x, fl.y, fl.z] as V3, Math.cos(l)), scale(pole, Math.sin(l)));
      focusId = PLANETS.includes(id) ? '' : id; focusKey = id; focusName = PLANET_NAMES[id] ?? id;
      flight.orbitAt(focusOf(id), radOf(id) * radii, d);
    },
    setPad: flight.setPad,
    /** free flight speed steps: 0 local, then fixed speeds up to warp (see GEARS in flight.ts) */
    get gear() { return flight.gear; },
    setGear: flight.setGear,
    onGear: flight.onGear,
    /** standing on a moon: the Look around button turns your head, and then faces you back */
    turnHead() { ground.button(); },
    onPadFree: flight.onPadFree,
    backend, depthMode,
    /** where the Sun is on screen, for the threshold ring to close onto */
    sunScreen(): [number, number] {
      const d = norm(sub(sunPos, flight.pos));
      const v = new THREE.Vector3(d[0], d[1], d[2]).applyQuaternion(flight.q.clone().invert());
      v.applyMatrix4(camera.projectionMatrix);
      return [(v.x + 1) / 2 * o.canvas.clientWidth, (1 - v.y) / 2 * o.canvas.clientHeight];
    },
  };
}
