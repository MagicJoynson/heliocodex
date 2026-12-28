// The northern and southern lights: thin curtains of light round Earth's two magnetic poles.
//
// Published: where the poles of Earth's magnetic field are (IGRF-14 for 2025: 80.8 N 72.8 W and, opposite it, 80.8 S
// 107.2 E; World Data Center, Kyoto); that a quiet oval sits about 67 to 68 degrees of magnetic latitude (University of
// Alaska Geophysical Institute), further poleward by day; that the green light of oxygen begins about 100 km up (DLR) and
// the red lies higher, about 300 km and above (NASA Earth Observatory). Sources differ on the exact heights. Drawn: the
// curtains themselves, their folds, rays and movement, and how much nearer the oval comes on the night side. This is a
// typical quiet to moderate night, never tonight's: no live figures are fetched.
import * as THREE from 'three/webgpu';
import {
  acos, attribute, cameraPosition, clamp, cos, dot, exp, float, floor, fract, max, mix, mod, modelWorldMatrixInverse, normalize, positionLocal, sin, smoothstep, uniform, varying, vec3, vec4,
} from 'three/tsl';

const EARTH_KM = 6371;
const POLE_LAT = 80.8, POLE_LON = -72.8;
/** how far round each curtain is cut */
const AROUND = 720;
/** each sheet: degrees outside the middle of the oval, how strong, and whether it is the flat glow under the curtains */
const SHEETS = [[0, 1, 0], [1.7, 0.6, 0], [-1.5, 0.4, 0], [0.2, 0.09, 1]] as const;
/** the heights a curtain is drawn between, km */
const FOOT = 96, TOP = 450;

/** smooth unevenness round a ring: `cells` of it to the whole way round, so the join does not show. 0 to 1 */
function lumps(a: any, cells: number, seed: any): any {
  const x = a.div(Math.PI * 2).mul(cells), i = floor(x), f = fract(x);
  const at = (k: any) => fract(fract(mod(k, cells).add(seed).mul(0.1031)).mul(mod(k, cells).add(seed).add(33.33)).mul(7.13));
  return mix(at(i), at(i.add(1)), f.mul(f).mul(float(3).sub(f.mul(2))));
}

/** `sun` is the way to the Sun in the scene; `gain` turns the lights down or off */
export function createAurora(sun: any, gain: any): { mesh: THREE.Mesh; step: (still: boolean) => void } {
  const ring: number[] = [], sheet: number[] = [], position: number[] = [], index: number[] = [];
  for (const hemi of [1, -1]) {
    SHEETS.forEach(([out, strong, flat], n) => {
      for (let i = 0; i <= AROUND; i++) {
        for (const k of [0, 1]) {
          ring.push((i / AROUND) * Math.PI * 2, k, hemi, n);
          sheet.push(out, strong, flat);
          position.push(0, 0, 0);
        }
        if (i < AROUND) { const v = ring.length / 4 - 2; index.push(v, v + 1, v + 2, v + 2, v + 1, v + 3); }
      }
    });
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geo.setAttribute('ring', new THREE.Float32BufferAttribute(ring, 4));
  geo.setAttribute('sheet', new THREE.Float32BufferAttribute(sheet, 3));
  geo.setIndex(index);

  const time = uniform(0);
  const lat = THREE.MathUtils.degToRad(POLE_LAT), lon = THREE.MathUtils.degToRad(POLE_LON);
  // the ball's own axes: north is y, longitude 0 on x, east towards -z
  const P = new THREE.Vector3(Math.cos(lat) * Math.cos(lon), Math.sin(lat), -Math.cos(lat) * Math.sin(lon));
  const E1 = new THREE.Vector3(0, 1, 0).cross(P).normalize(), E2 = P.clone().cross(E1);
  const pole = vec3(P.x, P.y, P.z), e1 = vec3(E1.x, E1.y, E1.z), e2 = vec3(E2.x, E2.y, E2.z);
  const r = attribute('ring', 'vec4') as any, s = attribute('sheet', 'vec3') as any;
  const a = r.x, up = r.y, hemi = r.z, n = r.w, flat = s.z;
  const out = vec3(e1.mul(cos(a)).add(e2.mul(sin(a))));
  // the Sun on the turning ball's own axes, and the way to magnetic midnight
  const sunHere = normalize(modelWorldMatrixInverse.mul(vec4(sun, 0)).xyz);
  const night = dot(out, normalize(pole.mul(dot(sunHere, pole)).sub(sunHere)));
  // the oval hangs further from its pole on the night side, is widest there, and is folded, each fold creeping along it
  const midnight = night.mul(0.5).add(0.5);
  const wide = midnight.pow(2).mul(1.15).add(0.3);
  const folds = sin(a.mul(5).add(n.mul(1.7)).add(time.mul(0.03))).mul(0.9)
    .add(sin(a.mul(13).sub(time.mul(0.055)).add(hemi)).mul(0.55))
    .add(lumps(a.add(time.mul(0.004)), 61, n.mul(17).add(hemi.mul(5))).sub(0.5).mul(1.3));
  const colat = mix(float(15.5), float(22.5), midnight).add(s.x.mul(wide).mul(lumps(a, 9, n.mul(31).add(hemi.mul(3))).mul(2.4).sub(0.2))).add(folds.mul(wide.mul(0.5).add(0.4))).add(lumps(a, 19, n.mul(43).add(7)).sub(0.5).mul(wide).mul(2.6)).mul(Math.PI / 180);
  // the flat glow lies across at 110 km, reaching further on the pole side; a curtain stands from foot to top
  const across = colat.add(up.sub(0.65).mul(flat).mul(wide).mul(0.085));
  const km = mix(mix(float(FOOT), float(TOP), up), float(108), flat);
  const at = pole.mul(cos(across)).mul(hemi).add(out.mul(sin(across))).mul(km.div(EARTH_KM).add(1));

  const mat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  mat.positionNode = at;
  const vA = varying(a) as any, vUp = varying(up) as any, vNight = varying(midnight) as any, vAt = varying(at) as any;
  const vSeed = varying(n.mul(29).add(hemi.mul(11)).add(40)) as any, vHemi = varying(hemi) as any;
  const creep = vA.add(time.mul(0.0022)), back = vA.sub(time.mul(0.0031));
  // rays unevenly spaced, some bright and tall, some short, with gaps between
  const bent = creep.add(lumps(back, 90, vSeed).mul(0.035));
  const fine = lumps(bent, 430, vSeed).pow(2);
  const thick = lumps(back, 130, vSeed.add(3));
  const rays = fine.mul(thick).mul(2.1).add(thick.mul(0.25)).add(0.08);
  const tall = lumps(bent, 170, vSeed.add(7)).mul(0.9).add(lumps(creep, 37, vSeed.add(9)).mul(0.6)).add(0.35);
  // long stretches are strong, others all but gone, broken again into shorter patches
  const long = smoothstep(0.3, 0.75, lumps(vA.add(time.mul(0.0018)), 11, vSeed.mul(0).add(5)));
  const own = smoothstep(0.2, 0.8, lumps(vA.sub(time.mul(0.0012)), 17, vSeed.add(21)));
  const short = smoothstep(0.25, 0.8, lumps(back, 53, vSeed.add(13)));
  const patchy = long.mul(0.75).add(0.25).mul(own.mul(1.1).add(0.08)).mul(short.mul(1.2).add(0.15));
  const alt = mix(float(FOOT), float(TOP), vUp);
  // green: a sharp lower edge near 100 km, thinning upward. Red: faint, higher, and fading out at the top
  const green = smoothstep(97, 109, alt).mul(exp(max(alt.sub(110), 0).div(tall.mul(-34))));
  const red = smoothstep(180, 290, alt).mul(exp(max(alt.sub(300), 0).div(tall.mul(-60)))).mul(float(1).sub(smoothstep(380, TOP, alt))).mul(0.1);
  const curtain = vec3(0.16, 1, 0.45).mul(green.mul(rays)).add(vec3(0.95, 0.1, 0.18).mul(red.mul(rays.mul(0.6).add(0.3))));
  const glow = vec3(0.16, 1, 0.45).mul(smoothstep(0, 0.7, vUp).pow(2).mul(float(1).sub(smoothstep(0.7, 1, vUp))));
  // thin and faint towards the day side, and lost altogether in sunlight
  const dark = float(1).sub(smoothstep(-0.28, 0.02, dot(normalize(vAt), sunHere)));
  // the arc's far ends thin away as they sink towards the edge of the world, so neither stops in a hard upright line
  const from = modelWorldMatrixInverse.mul(vec4(cameraPosition, 1)).xyz;
  const edge = acos(clamp(float(1).div(from.length()), 0, 1));
  const seen = float(1).sub(smoothstep(edge.sub(0.13), edge.add(0.19), acos(clamp(dot(normalize(vAt), normalize(from)), -1, 1))));
  // where a curtain turns away it is seen end on, as a hard upright edge: it thins there too
  const polar = vec3(P.x, P.y, P.z).mul(vHemi);
  const outward = normalize(vAt.sub(polar.mul(dot(vAt, polar))));
  const turned = smoothstep(0.02, 0.5, dot(normalize(from.sub(vAt)), outward).abs());
  mat.colorNode = mix(curtain.mul(turned), glow, flat).mul(seen).mul(s.y.mul(patchy).mul(vNight.pow(1.6).mul(0.85).add(0.15)).mul(dark).mul(gain).mul(1.3));

  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'aurora';
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  let last = 0;
  /** once a frame: the slow drift, which stands still for people who ask for less movement */
  const step = (still: boolean) => {
    const now = performance.now();
    if (!still) time.value += Math.min(0.1, (now - last) / 1000);
    last = now;
  };
  return { mesh, step };
}
