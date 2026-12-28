// The jets of ice at the south pole of Enceladus, drawn on the moon's own ball (whose radius is 1 here).
//
// Measured: the four fractures the jets rise from, their centres and lengths (USGS Gazetteer of Planetary
// Nomenclature); about a hundred jets counted on them (Porco, DiNino and Nimmo 2014); the plume standing at least as
// high as the moon is wide, about 500 km (ESA, Cassini imaging). Drawn: where each jet sits along its fracture, how
// high and wide each one is, and the glow. The line of each fracture is its direction in the Cassini map.
import * as THREE from 'three/webgpu';
import {
  abs, attribute, cameraPosition, cross, dot, exp, float, length, max, modelWorldMatrix, modelWorldMatrixInverse,
  normalize, positionGeometry, positionWorld, smoothstep, vec3, vec4, mix,
} from 'three/tsl';

const RADIUS_KM = 252.1;
/** name, latitude, west longitude, length in km, how strong its jets are drawn */
const FRACTURES = [
  ['Damascus', -80.59, 285.87, 125, 1],
  ['Baghdad', -86.91, 230.54, 176, 1],
  ['Cairo', -81.62, 154.48, 165, 0.6],
  ['Alexandria', -75.63, 137.56, 111, 0.45],
] as const;
const JETS = 101, STEPS = 24;
/** how far the drawn haze stands, in the moon's radii: about 500 km */
const HAZE = 2.1;

/** the jets' feet and the way each one points, on the ball's own axes (north is y) */
function sources() {
  let seed = 7;
  const rand = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const total = FRACTURES.reduce((s, f) => s + f[3], 0), out: { at: THREE.Vector3; dir: THREE.Vector3; high: number; bright: number }[] = [];
  for (const [, lat, lonW, km, strong] of FRACTURES) {
    const n = Math.round((JETS * km) / total), c = 90 + lat, a = THREE.MathUtils.degToRad(lonW);
    for (let i = 0; i < n; i++) {
      const t = ((i + 0.2 + 0.6 * rand()) / n - 0.5) * (km / ((RADIUS_KM * Math.PI) / 180)); // degrees along the fracture
      const x = c * Math.sin(a) + 0.57 * t, y = c * Math.cos(a) + 0.82 * t;
      const colat = THREE.MathUtils.degToRad(Math.hypot(x, y)), east = -Math.atan2(x, y), lat2 = colat - Math.PI / 2;
      const at = new THREE.Vector3(Math.cos(lat2) * Math.cos(east), Math.sin(lat2), -Math.cos(lat2) * Math.sin(east));
      const dir = at.clone().add(new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).multiplyScalar(0.75)).normalize();
      // most are short and faint, a few tall and strong
      const reach = rand(), power = rand();
      out.push({ at, dir, high: 0.2 + 1.3 * reach ** 2.5, bright: strong * (0.08 + 1.6 * power ** 3) });
    }
  }
  return out;
}

/** `sun` is the way to the Sun in the scene, `shade` how much of its light reaches the moon (less in Saturn's shadow) */
export function createPlumes(sun: any, shade: any): THREE.Mesh {
  const jets = sources(), verts = jets.length * (STEPS + 1) * 2;
  const foot = new Float32Array(verts * 3), way = new Float32Array(verts * 3), at = new Float32Array(verts * 4), index: number[] = [];
  let v = 0;
  for (const j of jets) {
    for (let k = 0; k <= STEPS; k++) {
      for (const side of [-1, 1]) {
        foot.set(j.at.toArray(), v * 3);
        way.set(j.dir.toArray(), v * 3);
        at.set([(k / STEPS) ** 1.6, side, j.high, j.bright], v * 4);
        v++;
      }
      if (k < STEPS) index.push(v - 2, v - 1, v, v, v - 1, v + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(foot, 3));
  geo.setAttribute('way', new THREE.BufferAttribute(way, 3));
  geo.setAttribute('jet', new THREE.BufferAttribute(at, 4));
  geo.setIndex(index);

  const jet = attribute('jet', 'vec4') as any, s = jet.x, side = jet.y, high = jet.z;
  const dir = attribute('way', 'vec3') as any, base = attribute('position', 'vec3') as any;
  const spine = base.add(dir.mul(s.mul(high)));
  const eye = modelWorldMatrixInverse.mul(vec4(cameraPosition, 1)).xyz;
  const wide = float(0.005).add(s.mul(high).mul(0.045));
  const mat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  mat.positionNode = spine.add(normalize(cross(dir, eye.sub(spine))).mul(side).mul(wide));
  // small ice grains send light onwards, so the jets are bright with the Sun behind them and nearly lost with it behind you
  const onward = max(float(0), dot(normalize(positionWorld.sub(cameraPosition)), sun));
  const scatter = onward.pow(6).mul(1.5).add(0.07);
  // the low part of a jet over the night side stands in the moon's own shadow
  const from = positionWorld.sub(modelWorldMatrix.mul(vec4(0, 0, 0, 1)).xyz), size = length(modelWorldMatrix.mul(vec4(1, 0, 0, 0)).xyz);
  const along = dot(from, sun), miss = length(from.sub(sun.mul(along))).div(size);
  const sunlit = max(smoothstep(float(-0.05), float(0.05), along.div(size)), smoothstep(float(0.97), float(1.04), miss));
  const across = exp(abs(side).mul(abs(side)).mul(-4)).sub(exp(float(-4)));
  // brightest just above the ground, and gone quickly
  const up = exp(s.mul(high).mul(-4.5)).add(exp(s.mul(high).mul(-1.4)).mul(0.18)).mul(float(1).sub(s));
  mat.colorNode = vec3(0.72, 0.8, 0.92).mul(across.mul(up).mul(jet.w).mul(scatter).mul(sunlit).mul(shade).mul(1.5));
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'plumes';
  mesh.frustumCulled = false;
  mesh.renderOrder = 4;
  mesh.add(haze(shade, scatter, sunlit));
  return mesh;
}

/** the wide faint spray behind the jets, which is what stands the full height: one soft fan from the south pole, turned
    to face the camera, thinning away to nothing on every side */
function haze(shade: any, scatter: any, sunlit: any): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(2, 1, 1, 32);
  const mat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const u = (positionGeometry as any).x, t = (positionGeometry as any).y.add(0.5); // t: 0 at the pole, 1 at the top
  const spine = vec3(0, t.mul(-HAZE).sub(0.93), 0);
  const eye = modelWorldMatrixInverse.mul(vec4(cameraPosition, 1)).xyz;
  const half = float(0.5).add(t.mul(1.3));
  mat.positionNode = spine.add(normalize(cross(vec3(0, -1, 0), eye.sub(spine))).mul(u).mul(half));
  const soft = exp(u.mul(u).mul(-7)).mul(exp(t.mul(-1.2))).mul(float(1).sub(t).pow(1.5)).mul(smoothstep(float(0), float(0.08), t));
  mat.colorNode = vec3(0.72, 0.8, 0.92).mul(soft.mul(scatter).mul(sunlit).mul(shade).mul(0.34));
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 4;
  return mesh;
}

// The umbrella plumes of Io, and the places that glow at night. Measured: how high each plume stood when it was seen
// (Tvashtar about 330 km and Prometheus about 60 km, New Horizons 2007; Pele about 300 km and Masubi 64 km, Voyager 1
// 1979; Pillan 140 km, Galileo 1997), where the vents and hot places are (USGS Gazetteer), and which places Galileo's
// night-time heat map picked out (JPL PIA02589; lava at Pele about 1,400 K, PIA02596). Drawn: the umbrella shape, which
// is the outline that grains thrown from one vent at one speed fill when nothing but gravity acts on them, the threads
// and glow, and the size and brightness of the red places.
const IO_KM = 1821.6;
/** name, latitude, east longitude, height in km, how bright it is drawn */
const VENTS = [
  ['Tvashtar', 62.76, 236.47, 330, 1],
  ['Prometheus', -1.52, 206.07, 60, 1.3],
  ['Pele', -18.71, 104.72, 300, 0.45], // (faint in ordinary light)
  ['Pillan', -12.33, 116.75, 140, 0.7],
  ['Masubi', -49.6, 303.82, 64, 1],
] as const;
/** name, latitude, east longitude, how far the hot ground reaches in km, how many patches, how bright (Loki first: PIA02589) */
const HOT = [
  ['Loki', 12.97, 51.2, 100, 34, 1.5], ['Pele', -18.71, 104.72, 25, 7, 1], ['Pillan', -12.33, 116.75, 80, 16, 0.75], ['Amaterasu', 38.13, 53.47, 50, 8, 0.6],
  ['Daedalus', 19.52, 85.65, 45, 8, 0.6], ['Marduk', -29.28, 150.27, 60, 10, 0.65], ['Babbar', -39.78, 88.02, 50, 8, 0.5], ['Prometheus', -1.52, 206.07, 45, 9, 0.7],
] as const;

/** the glow of hot ground: many small sharp points and short ragged streaks on the globe, which show only where it is night */
function glows(sun: any): THREE.Mesh {
  let seed = 5;
  const rand = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const pos: number[] = [], at: number[] = [], index: number[] = [], RING = 10;
  for (const [, latDeg, lonDeg, reach, many, strong] of HOT) {
    const lat = THREE.MathUtils.degToRad(latDeg), lon = THREE.MathUtils.degToRad(lonDeg);
    const n = new THREE.Vector3(Math.cos(lat) * Math.cos(lon), Math.sin(lat), -Math.cos(lat) * Math.sin(lon));
    const e1 = new THREE.Vector3(0, 1, 0).cross(n).normalize(), e2 = n.clone().cross(e1);
    for (let j = 0; j < many; j++) {
      // most lie in a broken arc, as lava shows round the walls of a lake; the rest are scattered inside it
      const round = rand() * 4.4, out = j % 3 ? reach * (0.75 + 0.25 * rand()) : reach * 0.6 * rand();
      const x = (out * Math.cos(round)) / IO_KM, y = (out * Math.sin(round)) / IO_KM;
      const long = (j % 3 ? 9 + 14 * rand() : 7 + 3 * rand()) / IO_KM, short = (5 + 3 * rand()) / IO_KM;
      const turn = round + Math.PI / 2 + (rand() - 0.5), dull = 0.35 + 0.65 * rand() ** 2;
      const first = pos.length / 3;
      const put = (u: number, v: number, edge: number) => {
        const p = n.clone().addScaledVector(e1, x + u * Math.cos(turn) - v * Math.sin(turn)).addScaledVector(e2, y + u * Math.sin(turn) + v * Math.cos(turn)).normalize().multiplyScalar(1.0015);
        pos.push(p.x, p.y, p.z); at.push(edge, strong * dull);
      };
      put(0, 0, 0);
      for (let i = 0; i <= RING; i++) {
        const a = (i / RING) * Math.PI * 2;
        put(long * 2.2 * Math.cos(a), short * 2.2 * Math.sin(a), 1);
        if (i < RING) index.push(first, first + 1 + i, first + 2 + i);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('spot', new THREE.Float32BufferAttribute(at, 2));
  geo.setIndex(index);
  const a = attribute('spot', 'vec2') as any;
  const mat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const up = normalize(positionWorld.sub(modelWorldMatrix.mul(vec4(0, 0, 0, 1)).xyz));
  const night = float(1).sub(smoothstep(float(-0.12), float(0.06), dot(up, sun)));
  const core = float(1).sub(smoothstep(float(0.3), float(0.55), a.x)), halo = exp(a.x.mul(a.x).mul(-6)).mul(float(1).sub(a.x)).mul(0.1);
  // dull red where faint, orange where brightest
  mat.colorNode = mix(vec3(0.55, 0.07, 0.01), vec3(1, 0.42, 0.08), a.y.min(1)).mul(core.mul(0.9).add(halo).mul(a.y).mul(night));
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 4;
  return mesh;
}

const PIECES = 40;

export function createIoPlumes(sun: any, shade: any): THREE.Mesh {
  let seed = 11;
  const rand = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const spine: number[] = [], along: number[] = [], thread: number[] = [], index: number[] = [];
  /** one soft thread of grains through the points `at(q)`, q from 0 to 1; `glow(q)` is how bright it is there */
  const lay = (at: (q: number) => THREE.Vector3, wide: (q: number) => number, glow: (q: number) => number) => {
    for (let k = 0; k <= PIECES; k++) {
      const q = k / PIECES, p = at(q), way = at(Math.min(1, q + 0.01)).sub(at(Math.max(0, q - 0.01))).normalize();
      for (const side of [-1, 1]) {
        spine.push(p.x, p.y, p.z);
        along.push(way.x, way.y, way.z);
        thread.push(side, wide(q), glow(q));
      }
      const v = spine.length / 3;
      if (k < PIECES) index.push(v - 2, v - 1, v, v, v - 1, v + 1);
    }
  };
  const ease = (a: number, b: number, x: number) => THREE.MathUtils.smoothstep(x, a, b);
  for (const [, latDeg, lonDeg, km, strong] of VENTS) {
    const lat = THREE.MathUtils.degToRad(latDeg), lon = THREE.MathUtils.degToRad(lonDeg);
    const n = new THREE.Vector3(Math.cos(lat) * Math.cos(lon), Math.sin(lat), -Math.cos(lat) * Math.sin(lon));
    const e1 = new THREE.Vector3(0, 1, 0).cross(n).normalize(), e2 = n.clone().cross(e1);
    const h = km / IO_KM;
    /** a place `out` along the ground from the vent towards bearing `a`, `up` above it (both in the moon's radii) */
    const place = (a: number, out: number, up: number) => n.clone().multiplyScalar(Math.cos(out))
      .addScaledVector(e1, Math.sin(out) * Math.cos(a)).addScaledVector(e2, Math.sin(out) * Math.sin(a)).multiplyScalar(1 + up);
    // the umbrella: threads that leave the top of the fountain, turn over and fall back
    for (let i = 0; i < 340; i++) {
      const a = ((i + rand()) / 340) * Math.PI * 2, tall = h * (0.55 + 0.45 * Math.sqrt(rand())), bright = strong * (0.12 + 1.2 * rand() ** 4) * (tall > 0.85 * h ? 0.6 : 1);
      const from = rand() * 0.15, to = 1;
      lay((q) => { const x = from + (to - from) * q; return place(a + 0.05 * Math.sin(9 * x + i), 2 * tall * x, tall * (1 - x * x)); },
        (q) => h * (0.012 + 0.02 * q),
        // faint over the top, strongest where it turns for home, gone before it reaches the ground
        (q) => { const x = from + (to - from) * q; return bright * (0.22 + 0.22 * ease(0.15, 0.5, x)) * ease(0, 0.12, q) * (1 - ease(0.35, 0.9, x)); });
    }
    // the outline of the dome's crown, a little fuller than the rest
    for (let i = 0; i < 90; i++) {
      const a = rand() * Math.PI * 2, tall = h * (0.95 + 0.05 * rand());
      lay((q) => { const x = 0.15 + 0.5 * q; return place(a + (q - 0.5) * 0.5, 2 * tall * x, tall * (1 - x * x)); },
        () => h * 0.035, (q) => strong * 0.05 * Math.sin(Math.PI * q) ** 2);
    }
    // the thin fountain up the middle, from the one vent
    for (let i = 0; i < 26; i++) {
      const a = rand() * Math.PI * 2, lean = rand() * 0.16, tall = h * (0.85 + 0.15 * rand()), bright = strong * (0.7 + 1.1 * rand());
      lay((q) => place(a, h * lean * q * q, tall * q), (q) => h * (0.01 + 0.03 * q), (q) => bright * ease(0, 0.03, q) * (1 - 0.65 * ease(0.15, 1, q)));
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(spine, 3));
  geo.setAttribute('way', new THREE.Float32BufferAttribute(along, 3));
  geo.setAttribute('thread', new THREE.Float32BufferAttribute(thread, 3));
  geo.setIndex(index);

  const t = attribute('thread', 'vec3') as any, p = attribute('position', 'vec3') as any;
  const eye = modelWorldMatrixInverse.mul(vec4(cameraPosition, 1)).xyz;
  const mat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  mat.positionNode = p.add(normalize(cross(attribute('way', 'vec3') as any, eye.sub(p))).mul(t.x).mul(t.y));
  // brighter with the Sun behind them, but still there with it to one side
  const onward = max(float(0), dot(normalize(positionWorld.sub(cameraPosition)), sun));
  const scatter = onward.pow(4).mul(0.9).add(0.55);
  const from = positionWorld.sub(modelWorldMatrix.mul(vec4(0, 0, 0, 1)).xyz), size = length(modelWorldMatrix.mul(vec4(1, 0, 0, 0)).xyz);
  const ahead = dot(from, sun), miss = length(from.sub(sun.mul(ahead))).div(size);
  // the foot of the plume stands in the moon's own shadow when the vent is in night: it darkens into it little by little
  const sunlit = max(max(smoothstep(float(-0.1), float(0.12), ahead.div(size)), smoothstep(float(0.88), float(1.16), miss)), float(0.04));
  const across = exp(t.x.mul(t.x).mul(-3.5)).sub(exp(float(-3.5)));
  mat.colorNode = vec3(0.6, 0.72, 0.95).mul(across.mul(t.z).mul(scatter).mul(sunlit).mul(shade).mul(0.3));
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'plumes';
  mesh.add(glows(sun));
  mesh.frustumCulled = false;
  mesh.renderOrder = 4;
  return mesh;
}
