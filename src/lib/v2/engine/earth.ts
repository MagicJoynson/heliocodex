import * as THREE from 'three/webgpu';
import { uniform, uv, texture, positionWorld, normalWorld, normalView, positionViewDirection, vec2, vec3, vec4, float, dot, cross, max, mix, pow, normalize, smoothstep } from 'three/tsl';
import { createAurora } from './aurora';

/**
 * The living Earth: what is drawn on top of the daytime map. Cities that show only past the edge of day, the Sun's
 * glint on open water, and one layer of cloud a little above the ground with a soft shadow under it. The cloud is a
 * single still picture, not today's weather, and the view says so.
 *
 * All four maps are Solar System Scope's (credited on the sources and licences pages). The extra three are fetched
 * only once the Earth is big enough on screen to show them: 4k on computers, 2k on phones.
 */

/** how high the cloud layer stands, as a share of the radius (about 15 km: a little above the real thing, so it parts from the ground) */
const HIGH = 0.0024;
/** how wide the Earth must be on screen, in pixels of radius, before the extra maps are fetched */
export const EARTH_FROM_PX = 40;

export function createEarth(o: { day: THREE.Texture; big: boolean; geometry: THREE.BufferGeometry; loader: THREE.TextureLoader; /** the spin pole, in the engine frame */ pole: THREE.Vector3; sun: any; /** how much of the Sun the Moon leaves at this point: 1 but in an eclipse */ eclipsed: any; /** called once the sharper day picture is in `day` */ onDay?: () => void }) {
  const blank = (colour: boolean) => {
    const t = new THREE.Texture();
    t.colorSpace = colour ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.anisotropy = o.big ? 8 : 4;
    t.wrapS = THREE.RepeatWrapping;
    return t;
  };
  const night = blank(true), water = blank(false), clouds = blank(false);
  // nothing of a map is used until it has arrived; then it comes in over about half a second
  const gain = uniform(1); // raised while a composed view exposes for the Earth
  const lamp = uniform(1); // city lights: off for a view set before they looked as they do
  const cities = uniform(1); // and turned down where something fainter is the thing to see
  const hasNight = uniform(0), hasWater = uniform(0), hasClouds = uniform(0);
  const pole = uniform(o.pole.clone());
  const L = o.sun;
  const N = normalWorld as any;
  const mu0 = dot(N, L) as any;
  const q = uv() as any;

  /** how much cloud is at a point of the map */
  const cover = (at: any) => (texture(clouds, at) as any).r.mul(hasClouds) as any;
  // the shadow falls away from the Sun: further the lower the Sun is
  const east = normalize(cross(pole, N)) as any, north = cross(N, east) as any;
  const reach = float(HIGH).div(max(mu0, 0.22)) as any;
  const coslat = max(float(1).sub(dot(N, pole).pow(2)).sqrt(), 0.15) as any;
  const off = vec2((dot(L, east) as any).mul(reach).div(coslat.mul(2 * Math.PI)), (dot(L, north) as any).mul(reach).div(Math.PI)) as any;
  const soft = 0.0009;
  const shade = cover(q.add(off)).mul(2).add(cover(q.add(off).add(vec2(soft, soft)))).add(cover(q.add(off).sub(vec2(soft, soft)))).div(4) as any;

  /** the colour of the ground and sea; `ground` is the day map's colour, `lit` the sunlight on it */
  function surface(ground: any, lit: any) {
    const V = normalize((positionWorld as any).negate()) as any; // the camera is at the origin
    const mu = max((normalView as any).dot(positionViewDirection as any), 0) as any;
    const day = smoothstep(-0.02, 0.2, mu0) as any;
    let col = ground.mul(lit.mul(0.9).add(0.004)).mul(float(1).sub(shade.mul(0.5).mul(day)));
    // the glint: a tight bright core in a wider dull sheen, stronger the lower you look along the water
    const H = normalize(L.add(V)) as any;
    const nh = max(dot(N, H), 0) as any;
    const fresnel = float(0.35).add(pow(float(1).sub(max(dot(V, H), 0)), 5).mul(3)) as any;
    const sheen = pow(nh, 420).mul(1.1).add(pow(nh, 60).mul(0.2)).add(pow(nh, 12).mul(0.025));
    const wet = (texture(water) as any).r.mul(hasWater);
    col = col.add(vec3(1, 0.9, 0.72).mul(sheen.mul(fresnel).mul(wet).mul(day).mul(float(1).sub(cover(q)))).mul(o.eclipsed));
    // the air seen edge-on turns the far ground blue
    col = mix(col, vec3(0.2, 0.42, 0.86).mul(lit), pow(float(1).sub(mu), 3).mul(0.7));
    // city lights: the map's own dark blue-grey is taken away, so only the lamps are left
    const lamps = max((texture(night) as any).rgb.dot(vec3(0.5, 0.4, 0.1)).sub(0.012), 0) as any;
    const dark = float(1).sub(smoothstep(-0.16, 0.0, mu0)) as any;
    return col.add(vec3(1, 0.72, 0.4).mul(pow(lamps, 1.05).mul(2.0).mul(dark).mul(hasNight).mul(lamp).mul(cities)));
  }

  // ---- the cloud layer: white by day, warm where the Sun is setting on it, and at night a dark veil over the lamps
  // front faces only: past the planet's edge the far side of the layer would be lit as if its normal pointed back at the
  // Sun, which drew a bright line round the night side
  const cmat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
  {
    const sunUp = smoothstep(-0.08, 0.3, mu0) as any;
    const warm = mix(vec3(1, 0.55, 0.32), vec3(1, 1, 1), smoothstep(0, 0.3, mu0));
    const light = max(mu0.add(0.08).div(1.08), 0).pow(0.8).mul(sunUp);
    const V = normalize((positionWorld as any).negate()) as any;
    const mu = dot(N, V).abs() as any;
    const colour = mix(warm.mul(light).mul(0.92).add(0.003), vec3(0.3, 0.52, 0.95).mul(light), pow(float(1).sub(mu), 3).mul(0.6));
    cmat.colorNode = vec4(colour.mul(gain).mul(o.eclipsed), smoothstep(0.02, 0.95, cover(q)).mul(0.96));
  }
  const shell = new THREE.Mesh(o.geometry, cmat);
  shell.scale.setScalar(1 + HIGH);
  shell.frustumCulled = false;
  shell.renderOrder = 1;
  shell.visible = false;

  // the northern and southern lights, turning with the ground; they need no map, only to be near enough to see
  const aurora = createAurora(L, lamp.mul(gain.min(1.3)));
  aurora.mesh.visible = false;
  let wanted = false;
  const arrived: { value: number }[] = [];
  /** fetch the extra maps (and, on computers, the sharper day map), once */
  function load() {
    if (wanted) return;
    wanted = true;
    aurora.mesh.visible = true;
    const size = o.big ? '4k' : '2k';
    const into = (tex: THREE.Texture, name: string, done: () => void) =>
      o.loader.loadAsync(`/textures/${size}_earth_${name}.webp`).then((t) => { tex.dispose(); tex.image = t.image; tex.needsUpdate = true; done(); })
        .catch((e) => console.error(`the Earth's ${name} map did not load`, e));
    into(night, 'night', () => { arrived.push(hasNight); });
    into(water, 'water', () => { arrived.push(hasWater); });
    into(clouds, 'clouds', () => { arrived.push(hasClouds); shell.visible = true; });
    if (o.big) into(o.day, 'day', () => o.onDay?.());
  }

  /** once a frame: brings in the maps that have arrived */
  function step(still = false) {
    aurora.step(still);
    for (const a of arrived) a.value = Math.min(1, a.value + 0.04);
  }

  /** true once the clouds are fully in: a composed view waits for them */
  const ready = () => !wanted || arrived.includes(hasClouds);

  const lift = (v: number) => { gain.value = v; };
  const lamps = (v: number, towns = 1) => { lamp.value = v; cities.value = towns; };

  return { surface, shell, aurora: aurora.mesh, load, step, ready, lift, lamps };
}
