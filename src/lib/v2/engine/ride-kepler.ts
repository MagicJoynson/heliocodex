// Kepler-16 b: above the cloud tops of a giant with two suns, then the small red sun crossing the orange one through dark
// glass. Its own small scene, drawn in place of the map while it runs. The suns and orbits are measured (Doyle et al. 2011,
// arXiv 1109.3432); the clouds and the moon are imagined, and the red sun's light is drawn far stronger than life.
import * as THREE from 'three/webgpu';
import { vec3, uniform, normalView, normalWorld, positionLocal, positionWorld, positionViewDirection, cameraPosition, texture, normalize, clamp, pow, float, uv, length, smoothstep, exp, fract, sin, dot, vec2, screenCoordinate, mix, mx_fractal_noise_float } from 'three/tsl';
import type { Ride, RideState } from './ride-80606';

const D2R = Math.PI / 180;
// AU, days, Sun radii
const AB = 0.22431, AP = 0.7048, RA = 0.6489, RB = 0.22623, SUN_AU = 0.0046505, MEET = 1 / (1 / 41.079 - 1 / 228.776);
const LENGTH = 22;

export function createTwoSuns(o: { sharp: boolean; still: boolean }): Ride {
  const sky = new THREE.Scene();
  sky.background = new THREE.Color(0x03040a);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(72, 1, 0.002, 1e5), skyCam = new THREE.PerspectiveCamera(72, 1, 1, 1e5);
  {
    let s = 7;
    const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    for (const [n, size, colour] of [[4200, 1.2, 0x5f6573], [600, 1.8, 0xa9afbc], [70, 2.6, 0xd8d4ca]]) {
      const pos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        const y = rnd() * 2 - 1, a = rnd() * 6.283, c = Math.sqrt(1 - y * y);
        pos.set([c * Math.cos(a) * 3e4, y * 3e4, c * Math.sin(a) * 3e4], i * 3);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      sky.add(new THREE.Points(g, new THREE.PointsMaterial({ color: colour, size, sizeAttenuation: false, transparent: true })));
    }
  }
  // starlight by temperature, as linear light
  const ORANGE = [1, 0.66, 0.4], RED = [1, 0.44, 0.17];
  const dirA = uniform(new THREE.Vector3(0, 0, -1)), dirB = uniform(new THREE.Vector3(0, 0, -1)), showA = uniform(1), dim = uniform(1);
  // the small sun's light, truly about 4% of the other's, is drawn far stronger so that its shadow shows
  const WEAK = 0.72;
  // the imagined moon, and whether each sun can be seen from a point
  const moonAt = uniform(new THREE.Vector3()), MOON = 0.0125;
  const lit = (dir: any) => { const to = (moonAt as any).sub(positionWorld), along = dot(to, dir), off = length(to.sub(dir.mul(along))); return mix(float(1), smoothstep(MOON * 0.9, MOON * 1.1, off), smoothstep(0, 0.002, along)); };
  const starlight = (n: any, shadow: boolean) => {
    const a = smoothstep(-0.06, 0.5, dot(n, dirA as any)).mul(shadow ? lit(dirA) : float(1)).mul(showA);
    const b = smoothstep(-0.06, 0.5, dot(n, dirB as any)).mul(shadow ? lit(dirB) : float(1)).mul(WEAK);
    return vec3(ORANGE[0], ORANGE[1], ORANGE[2]).mul(a).add(vec3(RED[0], RED[1], RED[2]).mul(b));
  };
  // cloud tops: belts, billows and higher wisps. Their look is an artist's impression.
  // The pattern is drawn once into a picture of the ground in view, then only looked up, so a frame stays cheap
  const SPAN = 0.96, MID = -0.12;
  const rt = new THREE.RenderTarget(o.sharp ? 2048 : 1024, o.sharp ? 2048 : 1024, { depthBuffer: false });
  Object.assign(rt.texture, { generateMipmaps: true, minFilter: o.sharp ? THREE.LinearMipmapLinearFilter : THREE.LinearMipmapNearestFilter, magFilter: THREE.LinearFilter, anisotropy: o.sharp ? 8 : 1, wrapS: THREE.MirroredRepeatWrapping, wrapT: THREE.MirroredRepeatWrapping });
  const bake = new THREE.MeshBasicNodeMaterial();
  {
    const g = (uv() as any).sub(0.5).mul(SPAN);
    const wx = mx_fractal_noise_float(vec3(g.x.mul(7), g.y.mul(9), float(0.3)), 3), wy = mx_fractal_noise_float(vec3(g.x.mul(7), g.y.mul(9), float(5.1)), 3);
    const x = g.x.add(wx.mul(0.05)), z = g.y.add(wy.mul(0.035));
    const belt = mx_fractal_noise_float(vec3(x.mul(2.5), z.add(x.mul(0.22)).mul(15), float(0.5)), 4);
    const billow = mx_fractal_noise_float(vec3(x.mul(15), z.mul(34), float(1.7)), 4);
    const wisp = mx_fractal_noise_float(vec3(x.add(wx.mul(0.05)).mul(8), z.add(x.mul(0.22)).mul(34), float(4.2)), 5);
    const heap = mx_fractal_noise_float(vec3(x.mul(7), z.mul(13), float(2.9)), 3);
    bake.colorNode = vec3(clamp(billow.mul(0.26).add(heap.mul(0.42)).add(0.5), 0, 1), smoothstep(-0.02, 0.62, wisp), clamp(belt.mul(0.75).add(0.5), 0, 1));
  }
  const drift = uniform(0);
  const view = () => normalize((cameraPosition as any).sub(positionWorld));
  const level = (v: any) => normalize(vec2(v.x, v.z)) as any;
  // the haze takes each sun's colour towards that sun
  const hazeLight = () => {
    const away = level(view()).negate();
    const a = pow(dot(away, level(dirA as any)).max(0), float(34)).mul(0.62).add(0.13).mul(showA);
    const b = pow(dot(away, level(dirB as any)).max(0), float(34)).mul(1.05).add(0.07).mul(WEAK);
    return vec3(ORANGE[0], ORANGE[1], ORANGE[2]).mul(a).add(vec3(RED[0], RED[1], RED[2]).mul(b));
  };
  const cloud = new THREE.MeshBasicNodeMaterial();
  {
    const P = positionWorld as any, N = normalize(P), V = view();
    const at = (p: any) => vec2(p.x.div(SPAN).add(0.5), p.y.sub(MID).div(SPAN).add(0.5));
    const uvDeck = at(P.xz).add(vec2(drift.mul(0.0025), 0));
    const tex = (where: any) => texture(rt.texture, where) as any;
    const here = tex(uvDeck), fine = tex(uvDeck.mul(5.3)).r;
    const deck = here.r.mul(0.9).add(fine.mul(0.1));
    // higher wisps slide faster and sit above, so they shift against the deck as the view moves
    const high = tex(at((P as any).xz.add((V as any).xz.div((V as any).y.max(0.3)).mul(0.007))).add(vec2(drift.mul(0.007), 0))).g;
    let albedo = mix(vec3(0.27, 0.23, 0.27), vec3(0.74, 0.65, 0.53), smoothstep(0.1, 0.95, deck.mul(0.35).add(here.b.mul(0.7))));
    albedo = mix(albedo, vec3(0.9, 0.85, 0.79), high.mul(0.45));
    // each sun lights the near side of every heap and leaves the far side in shade, and the wisps shade the deck
    const sunOn = (dir: any) => {
      const to = level(dir), rise = tex(uvDeck.add(to.mul(0.009))).r.sub(here.r), over = tex(uvDeck.add(to.mul(0.024))).g;
      return smoothstep(-0.06, 0.5, dot(N, dir)).mul(clamp(float(1).sub(rise.mul(1.5).add(tex(uvDeck.add(to.mul(0.03))).r.sub(here.r).mul(1.1))), 0.5, 1.3)).mul(float(1).sub(over.mul(0.3))).mul(lit(dir));
    };
    const light = vec3(ORANGE[0], ORANGE[1], ORANGE[2]).mul(sunOn(dirA).mul(showA)).add(vec3(RED[0], RED[1], RED[2]).mul(sunOn(dirB)).mul(WEAK)).add(vec3(0.06, 0.045, 0.045)).mul(vec3(0.82, 0.82, 0.84));
    const thick = pow(float(1).sub(dot(N, V).max(0)), float(8)).mul(0.9);
    cloud.colorNode = mix(albedo.mul(light), hazeLight(), thick).mul(dim);
  }
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(1, o.sharp ? 512 : 192, o.sharp ? 256 : 96, 0, Math.PI * 2, 0, 0.75), cloud));
  // thin haze standing above the horizon
  const air = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide });
  {
    const down = (normalView as any).dot(positionViewDirection).abs();
    air.colorNode = hazeLight();
    air.opacityNode = pow(smoothstep(0, 0.27, down), float(2)).mul(0.8).mul(dim);
  }
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(1.022, o.sharp ? 256 : 160, o.sharp ? 128 : 64, 0, Math.PI * 2, 0, 0.75), air));
  const rock = new THREE.MeshBasicNodeMaterial();
  rock.colorNode = vec3(0.34, 0.32, 0.3).mul(mx_fractal_noise_float((positionLocal as any).mul(260), 4).mul(0.7).add(1)).mul(starlight(normalWorld, false).add(vec3(0.09, 0.075, 0.06)));
  const moon = new THREE.Mesh(new THREE.SphereGeometry(MOON, 96, 64), rock); scene.add(moon);

  const halo = (colour: number[], strength: number, fall: number) => {
    const m = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const d = length((uv() as any).sub(0.5)).mul(2), grain = fract(sin(dot(screenCoordinate.xy, vec2(12.9898, 78.233))).mul(43758.5453)).sub(0.5), power = uniform(strength);
    m.colorNode = vec3(colour[0], colour[1], colour[2]);
    m.opacityNode = exp(d.mul(-fall)).mul(float(1).sub(d).max(0).pow(2)).mul(power).add(grain.mul(0.004).mul(smoothstep(1, 0.8, d)).mul(power.min(1))).max(0);
    const s = new THREE.Sprite(m); return { s, power, strength };
  };
  const FAR = 100;
  const sunDisc = (suns: number, colour: number[], bright: number) => {
    const m = new THREE.MeshBasicNodeMaterial(), mu = (normalView as any).dot(positionViewDirection).max(0), glare = uniform(0);
    const grain = mx_fractal_noise_float((positionLocal as any).mul(14 / (FAR * suns * SUN_AU / AP)), 3).mul(0.12).add(1);
    m.colorNode = mix(vec3(colour[0], colour[1], colour[2]).mul(bright).mul(pow(mu, float(0.55)).mul(0.6).add(0.4)).mul(grain), vec3(1.2, 1.1, 0.95), glare);
    const radius = FAR * Math.asin(suns * SUN_AU / AP);
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 96, 64), m); scene.add(mesh);
    return { mesh, radius, glare };
  };
  const A = sunDisc(RA, ORANGE, 0.95), B = sunDisc(RB, RED, 0.6);
  const glareA = halo(ORANGE, 2.2, 5), wideA = halo(ORANGE, 0.55, 4), glareB = halo(RED, 1.6, 5), wideB = halo(RED, 0.3, 4);
  for (const [h, sun, size] of [[glareA, A, 6], [wideA, A, 30], [glareB, B, 5], [wideB, B, 22]] as const) { h.s.scale.setScalar(FAR * size * D2R); sun.mesh.add(h.s); }

  // where the two suns stand, `day` days from the moment the small one is squarely in front
  const bearing = (day: number) => {
    const turn = day * 2 * Math.PI / MEET;
    // the small sun is 0.773 of the way out from the pair's centre, the big one 0.227, on the other side
    const a = [-0.227 * AB * Math.sin(turn), AP + 0.227 * AB * Math.cos(turn)], b = [0.773 * AB * Math.sin(turn), AP - 0.773 * AB * Math.cos(turn)];
    return { a: Math.atan2(a[0], a[1]), b: Math.atan2(b[0], b[1]) };
  };
  const EL = 23 * D2R;
  const way = (az: number, el: number) => new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
  const eye = new THREE.Vector3(0, 1.085, 0);
  const ease = (x: number) => { x = Math.max(0, Math.min(1, x)); return x * x * x * (x * (x * 6 - 15) + 10); };
  const lerpLog = (a: number, c: number, x: number) => Math.exp(Math.log(a) + (Math.log(c) - Math.log(a)) * x);

  let narrow = false, width = 1, height = 1, time = o.still ? 2 : 0, paused = o.still, baked = false;
  let tags: { text: string; x: number; y: number; opacity: number }[] = [];
  /** where the flight is: days from the middle of the crossing, and how far the view has closed in on the suns */
  const stage = () => ({
    day: time < 10 ? -12 + 11.4 * (time / 10) : time < 12.5 ? -0.6 + 0.38 * ((time - 10) / 2.5) : time < 19 ? -0.22 + 0.44 * ((time - 12.5) / 6.5) : 0.22,
    z: time < 19 ? ease((time - 9.5) / 3) : 1 - ease((time - 19) / 2.5),
  });
  /** where the ray from the moon away from a sun meets the clouds */
  const shadowAt = (dir: THREE.Vector3) => { const p = moon.position, b = p.dot(dir), c = p.lengthSq() - 1; return p.clone().addScaledVector(dir, -(b - Math.sqrt(b * b - c))); };

  const place = () => {
    const { day, z } = stage(), at = bearing(day), da = way(at.a, EL), db = way(at.b, EL);
    dirA.value.copy(da);
    dirB.value.copy(db);
    // held so that its shadows fall on the clouds in front of the viewer
    const x = narrow ? 0.008 : 0.055, zs = narrow ? -0.2 : -0.19;
    moon.position.set(x, Math.sqrt(1 - x * x - zs * zs), zs).addScaledVector(way(0, EL), 0.13);
    moonAt.value.copy(moon.position);
    const glide = time < 19 ? ease(time / 11.5) * 0.85 + Math.min(1, time / 11.5) * 0.15 : 1 - ease((time - 19) / 3);
    eye.set(0, 0, 0.035 - 0.15 * glide);
    eye.y = Math.sqrt(1 - eye.z * eye.z) + 0.078 - 0.034 * glide;
    cam.position.copy(eye);
    drift.value = time;
    cam.fov = lerpLog(narrow ? 92 : 72, narrow ? 3.2 : 2.2, z);
    cam.aspect = width / height;
    cam.updateProjectionMatrix();
    const rest = way(0, (narrow ? -4 : -7) * D2R), look = rest.clone().lerp(da, ease(Math.min(1, z * 1.6))).normalize();
    cam.lookAt(eye.clone().add(look));
    skyCam.fov = narrow ? 92 : 72;
    skyCam.aspect = width / height;
    skyCam.quaternion.copy(cam.quaternion);
    skyCam.updateProjectionMatrix();
    A.mesh.position.copy(eye).addScaledVector(da, FAR);
    B.mesh.position.copy(eye).addScaledVector(db, FAR - 2);
    B.mesh.scale.setScalar((FAR - 2) / FAR);
    // dark glass: the glare goes, the discs keep their colour
    const glass = ease((z - 0.25) / 0.5);
    A.glare.value = 1 - glass;
    B.glare.value = (1 - glass) * 0.7;
    glareA.power.value = glareA.strength * (1 - glass) + 0.05 * glass;
    wideA.power.value = wideA.strength * (1 - glass);
    glareB.power.value = glareB.strength * (1 - glass);
    wideB.power.value = wideB.strength * (1 - glass);
    glareA.s.scale.setScalar(FAR * lerpLog(6, 1.3, glass) * D2R);
    dim.value = 1 - glass;
    for (const p of sky.children as THREE.Points[]) (p.material as THREE.PointsMaterial).opacity = 1 - glass;
    (sky.background as THREE.Color).setHex(0x03040a).multiplyScalar(1 - glass);
    // names for the moon and its two shadows, while the view is wide
    cam.updateMatrixWorld();
    tags = [];
    if (z < 0.05) {
      const name = (text: string, p: THREE.Vector3, dy: number, dx = 0) => { const s = p.clone().project(cam); tags.push({ text, x: (s.x + 1) / 2 + dx / width, y: (1 - s.y) / 2 + dy / height, opacity: 1 }); };
      name('imagined moon', moon.position, -26 - ((MOON / moon.position.distanceTo(cam.position) / Math.tan((cam.fov * D2R) / 2)) * height) / 2);
      if (!narrow && Math.abs(at.b - at.a) / D2R > 7) {
        name('its shadow from the orange sun', shadowAt(da), 26, -110);
        name('and from the red', shadowAt(db), -30, 90);
      }
    }
  };

  return {
    title: 'Kepler-16 b',
    about: 'A giant about Saturn’s weight with two suns. The clouds and the moon are imagined: no moon is known, and this one is here to cast the two shadows. The suns and orbits are measured. The red sun’s light is drawn far stronger than life so that its shadow shows. When the small sun crosses the orange one you watch through dark glass; that takes about 7 hours, worked out from their sizes and orbits, and comes round about every 50 days.',
    mapLabel: '',
    state(small: boolean): RideState {
      const { day, z } = stage(), at = bearing(day), apart = Math.abs(at.b - at.a) / D2R, hours = Math.round(Math.abs(day) * 24), days = Math.round(Math.abs(day));
      const when = Math.abs(day) * 24 < 0.5 ? 'The middle of the crossing' : Math.abs(day) >= 1 ? `${days} ${days === 1 ? 'day' : 'days'} ${day < 0 ? 'to the crossing' : 'after'}` : `${hours} ${hours === 1 ? 'hour' : 'hours'} ${day < 0 ? 'before the middle' : 'after the middle'}`;
      return {
        when,
        rows: small
          ? [['', z > 0.5 ? 'Through dark glass' : 'Red light turned up'], ['', ''], ['', '']]
          : [['Suns apart', `${apart < 1 ? apart.toFixed(1) : Math.round(apart)}°`], ['Time', time < 10 ? 'about a day a second' : z > 0.99 ? 'about 2 hours a second' : 'slowing'], ['', z > 0.5 ? 'Through dark glass' : '']],
        slowed: '',
        paused,
        rate: null,
        map: 0,
        tags,
      };
    },
    drawMap() {},
    get time() { return time; },
    set time(t: number) { time = t; },
    get rate() { return 0; },
    set rate(_: number) {},
    get paused() { return paused; },
    set paused(p: boolean) { paused = p; },
    restart() { time = o.still ? 2 : 0; paused = o.still; },
    step(dt: number) { if (!paused) time = (time + dt) % LENGTH; },
    draw(renderer: THREE.WebGPURenderer, w: number, h: number) {
      width = w;
      height = h;
      narrow = w < 600 && h > w;
      if (!baked) {
        // the cloud tops are painted once into a picture, then only looked up
        baked = true;
        const flat = new THREE.Scene();
        flat.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bake));
        renderer.setRenderTarget(rt);
        renderer.render(flat, new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1));
      }
      place();
      renderer.setRenderTarget(null);
      renderer.clear();
      renderer.render(sky, skyCam);
      renderer.clearDepth();
      renderer.render(scene, cam);
    },
  };
}
