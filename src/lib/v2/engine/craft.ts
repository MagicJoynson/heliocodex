// Spacecraft you can fly to. Where each one is comes from JPL's Horizons service (src/data/craft-positions.json, one
// place a year); what it looks like is our own drawing. Positions are heliocentric metres, like everything else.
import * as THREE from 'three/webgpu';
import { uv, uniform, vec4, vec3, float, exp, abs, smoothstep, sub as tsub } from 'three/tsl';
import { createKit, type Kit } from './craft-kit';
import { drawVoyager } from './craft-voyager';
import { drawWebb } from './craft-webb';
import { drawJuno } from './craft-juno';
import { junoPassAt, junoPath } from './juno-pass';
import juno from '../../../data/juno-orbit.json';
import { drawCassini } from './craft-cassini';
import cassini from '../../../data/cassini-orbit.json';
import table from '../../../data/craft-positions.json';
import { AU, add, len, norm, scale, sub, cross, dot as dot3, type V3 } from './vec';

interface Spec {
  name: string;
  about: string;
  draw: (k: Kit) => THREE.Group;
  /** how far from its middle its parts reach that matter on arrival, metres */
  radius: number;
  /** how far off one arrives, on a wide screen and on a tall one */
  stand: [number, number];
  /** its own axes, from the level frame whose z is towards the Sun */
  axes?: (x: V3, y: V3, z: V3) => [V3, V3, V3];
  /** where the soft light comes from, in its own axes */
  soft: V3;
  /** arrive from the side away from the Sun with the Sun in view; otherwise from this direction, in its own axes */
  from?: V3;
  /** its table gives places from the Earth, not from the Sun */
  nearEarth?: boolean;
  /** the day it left the Earth: before that there is nothing to draw */
  launched: string;
  /** it circles Jupiter, and is drawn only between these days; `why` is said outside them */
  atJupiter?: { from: string; to: string; why: string };
  /** the same, at Saturn */
  atSaturn?: { from: string; to: string; why: string };
  /** the moment shown when the date in hand has no such craft to show */
  day?: string;
}
const voyager = { draw: drawVoyager, radius: 3, stand: [13, 12.6] as [number, number], soft: [-0.55, 0.65, -0.55] as V3 };
const CRAFT: Record<string, Spec> = {
  'craft:voyager-1': { name: 'Voyager 1', about: 'The farthest thing people have made. Our own drawing from published sizes, where JPL says it is', launched: '1977-09-05', ...voyager },
  'craft:voyager-2': { name: 'Voyager 2', about: 'The only craft to have visited Uranus and Neptune. Our own drawing from published sizes, where JPL says it is', launched: '1977-08-20', ...voyager },
  // (Webb keeps its shield between itself and the Sun; which way round it is turned about that line changes as it works)
  'craft:webb': { name: 'Webb', about: 'A telescope that stays in the shade of its own sunshield, to keep cold. Our own drawing from published sizes, where JPL says it is', draw: drawWebb, radius: 7, stand: [28, 35], axes: (x, y, z) => [y, scale(x, -1), z], soft: [0.3, 0.8, -0.3], from: [0.2, 0.66, -0.72], nearEarth: true, launched: '2021-12-25' },
  // (Juno turns to keep its dish on the Earth, which from Jupiter is all but the way to the Sun)
  'craft:juno': { name: 'Juno', about: 'Circling Jupiter since 2016, on long looping orbits. Our own drawing from published sizes, where JPL says it is', draw: drawJuno, radius: 11, stand: [30, 40], soft: [-0.5, 0.6, -0.55], launched: '2011-08-05', atJupiter: { from: '2016-07-06', to: '2028-09-01', why: 'We draw Juno only at Jupiter, from July 2016 to September 2028, the dates JPL gives its path for' } },
  // (its last orbits: from the first dive inside the rings to the end. The dish is shown towards the Sun, as when it sent home)
  'craft:cassini': { name: 'Cassini', about: 'Cassini spent thirteen years at Saturn, until 15 September 2017. This is our own drawing, on its real path from JPL, carried on by us for the last three minutes', draw: drawCassini, radius: 9, stand: [24, 29], soft: [-0.5, 0.6, -0.55], launched: '1997-10-15', day: '2017-06-29T19:00:00Z', atSaturn: { from: '2017-04-23T00:02Z', to: '2017-09-15T10:32Z', why: 'We draw Cassini in its last 22 orbits, from 23 April to 15 September 2017, when it flew into Saturn' } },
};
/** the dates between which a craft that stays by a planet is drawn */
const by = (id: string) => CRAFT[id].atJupiter ?? CRAFT[id].atSaturn;
export const isCraftId = (id: string) => id.startsWith('craft:');
const jdOf = (day: string) => Date.parse(day) / 864e5 + 2440587.5;
const flying = (id: string, jd: number) => { const at = by(id); return at ? jd >= jdOf(at.from) && jd < jdOf(at.to) : jd >= jdOf(CRAFT[id].launched); };
/**
 * JPL's path, carried on by us for the last three minutes, when the craft was entering Saturn's air: the same pull of
 * the planet from where the table ends, every ten seconds, until the signal was lost at 10:32 UTC.
 */
const path = (() => {
  const rows = [...(cassini.rows as number[][])], GM = 3.7931e7 * 86400 ** 2, h = 10 / 86400, end = 2458011.5 + 632.5 / 1440;
  let [jd, x, y, z, vx, vy, vz] = rows[rows.length - 1];
  while (jd < end) {
    const g = -GM / Math.hypot(x, y, z) ** 3;
    vx += g * x * h; vy += g * y * h; vz += g * z * h; x += vx * h; y += vy * h; z += vz * h; jd += h;
    rows.push([jd, x, y, z, vx, vy, vz]);
  }
  return rows;
})();
/** where Cassini is from the middle of Saturn: a smooth curve through the two rows of the path either side of the date */
export function cassiniAt(jd: number): V3 {
  const rows = path;
  let lo = 0, hi = rows.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (rows[m][0] < jd) lo = m; else hi = m; }
  const a = rows[lo], b = rows[hi], h = b[0] - a[0], s = Math.min(1, Math.max(0, (jd - a[0]) / h)), s2 = s * s, s3 = s2 * s;
  const [x, y, z] = [1, 2, 3].map((n) => ((2 * s3 - 3 * s2 + 1) * a[n] + (s3 - 2 * s2 + s) * h * a[n + 3] + (-2 * s3 + 3 * s2) * b[n] + (s3 - s2) * h * b[n + 3]) * 1000);
  return [x, z, -y]; // ecliptic to the engine's axes
}
/** where Juno is from the middle of Jupiter: round the orbit JPL gives for the nearest date in the table */
function junoAt(jd: number): V3 {
  const rows = juno.rows as number[][];
  let lo = 0, hi = rows.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (rows[m][0] < jd) lo = m; else hi = m; }
  const [, e, q, inc, node, arg, tp, n] = jd - rows[lo][0] < rows[hi][0] - jd ? rows[lo] : rows[hi];
  const a = q / (1 - e), rad = Math.PI / 180;
  let M = (n * (jd - tp) * rad) % (2 * Math.PI);
  if (M > Math.PI) M -= 2 * Math.PI; else if (M < -Math.PI) M += 2 * Math.PI;
  // (Newton's way, started at the far end of the orbit, settles even for one this stretched)
  let E = M > 0 ? Math.PI : -Math.PI;
  for (let i = 0; i < 40; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const x = a * (Math.cos(E) - e) * 1000, y = a * Math.sqrt(1 - e * e) * Math.sin(E) * 1000;
  const cw = Math.cos(arg * rad), sw = Math.sin(arg * rad), co = Math.cos(node * rad), so = Math.sin(node * rad), ci = Math.cos(inc * rad), si = Math.sin(inc * rad);
  const at = [(co * cw - so * sw * ci) * x + (-co * sw - so * cw * ci) * y, (so * cw + co * sw * ci) * x + (-so * sw + co * cw * ci) * y, sw * si * x + cw * si * y];
  return [at[0], at[2], -at[1]]; // ecliptic to the engine's axes
}
/** how far the view of Juno is turned on a wide screen, radians, so that its upper wing clears the words at the top and left */
export const JUNO_ROLL = 0.36;
/**
 * The way to the camera from something that is to be seen with `other` (the middle of a world) behind it: of every level
 * way of looking that puts `other` where `fits` wants it, the one with the Sun most nearly behind the viewer, and with
 * the most `extra` if there is any to weigh. It may have to look partly towards the Sun, when there is no other way to have both. If nothing fits, straight away from the Sun.
 */
function towardsSunWith(other: V3, sunDir: V3, fits: (x: number, y: number, off: number) => boolean, extra?: (look: V3, up: V3) => number): V3 {
  const rad = Math.PI / 180;
  let best: V3 = scale(sunDir, -1), most = -Infinity;
  for (let pitch = -80; pitch <= 80; pitch += 2) {
    for (let yaw = 0; yaw < 360; yaw += 2) {
      const look: V3 = [Math.cos(pitch * rad) * Math.cos(yaw * rad), Math.sin(pitch * rad), Math.cos(pitch * rad) * Math.sin(yaw * rad)];
      const face = -dot3(look, sunDir), ahead = dot3(other, look);
      const right = norm(cross(look, [0, 1, 0])), up = cross(right, look), x = dot3(other, right), y = dot3(other, up);
      if (!fits(x / ahead, y / ahead, Math.acos(Math.max(-1, Math.min(1, ahead))))) continue;
      const score = face + (extra ? extra(look, up) : 0);
      if (score <= most) continue;
      best = look; most = score;
    }
  }
  return scale(best, -1);
}
/**
 * The way to the camera from something seen with the Sun behind the viewer: of every level way of looking that puts
 * `other` inside the box [left, right, bottom, top] of the screen (as tangents from its middle), the one nearest to
 * looking straight away from the Sun. If there is none, straight away from the Sun.
 */
function towardsSunBox(other: V3, sunDir: V3, box: number[]): V3 {
  const [l, r, b, t] = box, rad = Math.PI / 180;
  let best: V3 = scale(sunDir, -1), most = 0;
  for (let pitch = -80; pitch <= 80; pitch += 2) {
    for (let yaw = 0; yaw < 360; yaw += 2) {
      const look: V3 = [Math.cos(pitch * rad) * Math.cos(yaw * rad), Math.sin(pitch * rad), Math.cos(pitch * rad) * Math.sin(yaw * rad)];
      const face = -dot3(look, sunDir), ahead = dot3(other, look);
      if (face <= most || ahead <= 0) continue;
      const right = norm(cross(look, [0, 1, 0])), x = dot3(other, right) / ahead, y = dot3(other, cross(right, look)) / ahead;
      if (x < l || x > r || y < b || y > t) continue;
      best = look; most = face;
    }
  }
  return scale(best, -1);
}
const JUPITER_M = 69_911_000;
const rows = table.craft as unknown as Record<string, number[][]>;
/** its row in the table at that date, in metres in the engine's axes; a straight line between rows will do */
function rowAt(id: string, jd: number): V3 {
  const t = rows[id.slice(6)];
  let i = 1;
  while (i < t.length - 1 && t[i][0] < jd) i++;
  const [a, b] = [t[i - 1], t[i]], f = (jd - a[0]) / (b[0] - a[0]);
  const at = [1, 2, 3].map((n) => (a[n] + (b[n] - a[n]) * f) * AU);
  return [at[0], at[2], -at[1]]; // ecliptic to the engine's axes
}

export function createCraft(o: { scene: THREE.Object3D; earth: () => V3; jupiter: () => V3; saturn: () => V3 }) {
  /** where it is from the Sun */
  function placeAt(id: string, jd: number): V3 {
    if (CRAFT[id].atJupiter) return add(o.jupiter(), junoPassAt(jd) ?? junoAt(jd));
    if (CRAFT[id].atSaturn) return add(o.saturn(), cassiniAt(jd));
    if (!CRAFT[id].nearEarth) return rowAt(id, jd);
    const t = rows[id.slice(6)], earth = o.earth();
    // (outside the table it is put where the point it circles is: 1.5 million km beyond the Earth)
    return add(earth, jd < t[0][0] || jd > t[t.length - 1][0] ? scale(norm(earth), 1.5e9) : rowAt(id, jd));
  }
  const made = new Map<string, { holder: THREE.Group; model: THREE.Group; dot: THREE.Sprite; size: { value: number }; kit: ReturnType<typeof createKit>; sun: THREE.Group; star: THREE.Sprite; name: THREE.Sprite; tag?: THREE.Sprite }>();
  /** a sharp point with a soft halo and four fine rays */
  function glow() {
    const m = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const at = tsub(uv(), 0.5).mul(2), r = at.length();
    const ray = exp(abs(at.x).mul(-70)).add(exp(abs(at.y).mul(-70))).mul(exp(r.mul(-3.5)));
    const light = exp(r.mul(r).mul(-260)).mul(2).add(exp(r.mul(-7)).mul(0.55)).add(ray.mul(0.7)).mul(float(1).sub(smoothstep(0.75, 1, r)));
    m.colorNode = (vec4 as any)(vec3(1, 0.95, 0.86), light);
    const s = new THREE.Sprite(m);
    s.frustumCulled = false;
    return s;
  }
  function label(text: string) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 64;
    const x = c.getContext('2d')!;
    x.font = '34px Spectral, Georgia, serif';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = '#ebe6db';
    x.fillText(text, 128, 32);
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false }));
    s.frustumCulled = false;
    return s;
  }
  function draw(id: string) {
    let g = made.get(id);
    if (g) return g;
    const kit = createKit(), holder = new THREE.Group(), model = CRAFT[id].draw(kit);
    // a point of light while it is too small to see, so that it can be found on the way
    const mat = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const size = uniform(1) as any;
    const r = tsub(uv(), 0.5).mul(2).length();
    mat.colorNode = (vec4 as any)(vec3(1, 0.93, 0.8), exp(r.mul(-6)).mul(float(1).sub(smoothstep(0.7, 1, r))).mul(size));
    const dot = new THREE.Sprite(mat);
    dot.frustumCulled = false;
    // the Sun, seen from out here: one star, far brighter than the rest, with its name
    const sun = new THREE.Group(), star = glow(), name = label('The Sun');
    sun.add(star, name);
    holder.add(model, dot, sun);
    o.scene.add(holder);
    g = { holder, model, dot, size, kit, sun, star, name };
    made.set(id, g);
    return g;
  }
  /** the craft's own axes: z towards the Sun, x and y across */
  function axes(id: string, jd: number): [V3, V3, V3] {
    // (Cassini's dish was held on the Earth to the last: from Saturn that is a few degrees from the Sun)
    const z = norm(CRAFT[id].atSaturn ? sub(o.earth(), placeAt(id, jd)) : scale(placeAt(id, jd), -1)), x = norm(cross([0, 1, 0], z)), y = cross(z, x);
    return CRAFT[id].axes?.(x, y, z) ?? [x, y, z];
  }
  /** towards the Sun, and up and right as someone looking that way has them */
  function sunward(id: string, jd: number): [V3, V3, V3] {
    const z = axes(id, jd)[2], north: V3 = [0, 1, 0];
    const up = norm(sub(north, scale(z, dot3(north, z))));
    return [z, up, cross(z, up)];
  }
  /** how far it has turned over, how far it has faded from sight, and how strongly its path is drawn */
  const fx = { turn: 0, fade: 0, path: 0, mark: 0, way: 0, name: 0 };
  let line: THREE.Line | undefined;
  /** the last two orbits round Saturn, as a fine line; only from far enough off that it is not a wire through the craft */
  function drawPath(cam: V3, on: number) {
    if (!line) {
      if (!on) return;
      const points = path.filter((r) => r[0] > 2457998).map((r) => new THREE.Vector3(r[1] * 1000, r[3] * 1000, -r[2] * 1000));
      const curve = new THREE.CatmullRomCurve3(points);
      line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(points.length * 8)), new THREE.LineBasicMaterial({ color: 0xffb347, transparent: true, depthWrite: false }));
      line.frustumCulled = false;
      o.scene.add(line);
    }
    const s = o.saturn();
    line.position.set(s[0] - cam[0], s[1] - cam[1], s[2] - cam[2]);
    (line.material as THREE.LineBasicMaterial).opacity = on * 0.75;
    line.visible = on > 0.01;
  }
  // Juno's way past Jupiter on its first close pass, drawn only during the ride
  let way: THREE.Line | undefined;
  function drawWay(cam: V3, on: number) {
    if (!way) {
      if (!on) return;
      const curve = new THREE.CatmullRomCurve3(junoPath().map((p) => new THREE.Vector3(...p)), false, 'centripetal');
      way = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(1600)), new THREE.LineBasicMaterial({ color: 0xffb347, transparent: true, depthWrite: false }));
      way.frustumCulled = false;
      o.scene.add(way);
    }
    const p = o.jupiter();
    way.position.set(p[0] - cam[0], p[1] - cam[1], p[2] - cam[2]);
    (way.material as THREE.LineBasicMaterial).opacity = on * 0.75;
    way.visible = on > 0.01;
  }
  let junoTag: THREE.Sprite | undefined;
  return {
    fx,
    ids: () => Object.keys(CRAFT),
    has: (id: string) => id in CRAFT,
    name: (id: string): string | undefined => CRAFT[id]?.name,
    /** what it is, and how long sunlight takes to reach it on the date shown */
    note(id: string, jd: number): string | undefined {
      if (!(id in CRAFT)) return undefined;
      const at = by(id);
      // on the last day the clock is the craft's: it breaks up at 10:32 UTC, and the news is 83 minutes behind
      if (CRAFT[id].atSaturn && jd >= 2458011.5 && jd < 2458012.5) {
        const left = Math.ceil((2458011.5 + 632 / 1440 - jd) * 1440 - 0.001);
        return left > 0
          ? `In ${left > 120 ? `about ${Math.round(left / 60)} hours` : `${left} ${left === 1 ? 'minute' : 'minutes'}`} it will break up in Saturn’s air. ${left > 1 ? 'Its dish is on Earth, sending; the' : 'The'} news will take 83 minutes to get there`
          : 'It broke up in Saturn’s air at about 10:32 UTC on 15 September 2017. The news reached Earth at 11:55, about 83 minutes later';
      }
      if (at && !flying(id, jd)) return at.why;
      if (CRAFT[id].atSaturn) return `${CRAFT[id].about}. It is ${(Math.round(len(sub(placeAt(id, jd), o.saturn())) / 1e6) * 1000).toLocaleString('en-GB')} km from the middle of Saturn`;
      if (at) {
        const from = sub(placeAt(id, jd), o.jupiter()), d = len(from);
        // close in over the dark side the clouds below are in the night, and the view says why they are black
        const night = d < 3 * JUPITER_M && dot3(from, placeAt(id, jd)) > 0;
        return `${CRAFT[id].about}. It is ${d < 2e9 ? `${Math.round(d / 1e6).toLocaleString('en-GB')} thousand km` : `${(d / 1e9).toFixed(1)} million km`} from the middle of Jupiter${night ? ', over its night side' : ''}`;
      }
      if (!flying(id, jd)) return `${CRAFT[id].name} had not been launched on this date. It left the Earth on ${new Date(CRAFT[id].launched).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}`;
      if (CRAFT[id].nearEarth) { const d = len(sub(placeAt(id, jd), o.earth())); return `${CRAFT[id].about}. It is ${(d / 1e9).toFixed(1)} million km from the Earth, about ${Math.round(d / 299_792_458)} seconds for light`; }
      const min = Math.round((len(placeAt(id, jd)) / AU) * 8.3167);
      return `${CRAFT[id].about}. Sunlight takes ${Math.floor(min / 60)} hours ${min % 60} minutes to reach it`;
    },
    pos: placeAt,
    /** the date to set on the way to a craft that is not to be seen on this one */
    day: (id: string, jd: number): string | undefined => (CRAFT[id]?.day && !flying(id, jd) ? CRAFT[id].day : undefined),
    radius: (id: string) => CRAFT[id]?.radius ?? 3,
    stand: (id: string, tall: boolean) => CRAFT[id].stand[tall ? 1 : 0],
    /**
     * Where to look from on arrival: from the far side, so that the Sun is in view beyond the craft. It stands above
     * and a little to the right on a phone, and further to the right on a wide screen.
     */
    arrival(id: string, jd: number, tall: boolean): V3 {
      // where something should stand on the screen (the camera keeps the ecliptic level): the way to look from, given the way to it
      const framed = (z: V3, sx: number, sy: number) => {
        let view = z;
        for (let i = 0; i < 24; i++) {
          const right = norm(cross(view, [0, 1, 0])), up = cross(right, view);
          view = norm(sub(scale(z, Math.hypot(1, sx, sy)), add(scale(right, sx), scale(up, sy))));
        }
        return scale(view, -1);
      };
      if (CRAFT[id].atSaturn) return towardsSunBox(norm(sub(o.saturn(), placeAt(id, jd))), axes(id, jd)[2], tall ? [-0.07, 0.07, 0.25, 0.7] : [-0.1, 0.6, 0.1, 0.45]);
      // Juno is seen from as near its dish's side as keeps Jupiter in the picture, high up, so that all three wings show
      if (CRAFT[id].atJupiter) {
        const to = sub(o.jupiter(), placeAt(id, jd)), size = Math.asin(Math.min(1, JUPITER_M / len(to))), deg = Math.PI / 180;
        // From far off the whole of Jupiter stands small, high up and to one side. Close in it is too big for that: it
        // fills the view below and behind Juno, its edge a little above the middle. The box is in screen terms (tangents
        // from the middle): on a wide screen it keeps all of Jupiter under the scale bar at the top and short of the
        // locator on the right, and it allows for the view being turned by JUNO_ROLL, which moves things on the screen
        const wide = Math.tan(size), [rc, rs] = tall ? [1, 0] : [Math.cos(JUNO_ROLL), Math.sin(JUNO_ROLL)];
        const [l, r, b, t] = tall ? [-0.25, 0.25, 0.45, 0.64] : [0.08, 0.56 - wide, 0.06, 0.31 - wide];
        const fits = size < 11 * deg
          ? (x: number, y: number, off: number) => { const X = x * rc + y * rs, Y = y * rc - x * rs; return off < Math.PI / 2 && X >= l && X <= r && Y >= b && Y <= t; }
          : (x: number, y: number, off: number) => off < Math.PI / 2 && y * rc - x * rs <= 0 && off <= size - 2 * deg && off >= size - 16 * deg;
        // close in, turn to where the cloud tops behind are in daylight: by night Jupiter is black against black
        const sun = axes(id, jd)[2], far2 = dot3(to, to) - JUPITER_M * JUPITER_M;
        const lit = (look: V3, up: V3) => {
          let sum = 0;
          for (const down of [4, 12, 20]) {
            const d = add(scale(look, Math.cos(down * deg)), scale(up, -Math.sin(down * deg))), along = dot3(d, to), q = along * along - far2;
            if (along > 0 && q > 0) sum += Math.max(0, dot3(norm(sub(scale(d, along - Math.sqrt(q)), to)), sun));
          }
          return sum; // three looks at it, each 0 to 1
        };
        return towardsSunWith(norm(to), sun, fits, size < 11 * deg ? undefined : lit);
      }
      const from = CRAFT[id].from;
      if (from) { const [x, y, zz] = axes(id, jd); return norm(add(add(scale(x, from[0]), scale(y, from[1])), scale(zz, from[2]))); }
      // the Sun beyond the craft: above and a little to the right on a phone, further to the right on a wide screen
      return framed(axes(id, jd)[2], tall ? 0.14 : 0.52, tall ? 0.5 : 0.2);
    },
    update(cam: V3, pxPerRad: number, jd: number, focus: string, /** on a trip to it */ coming = false) {
      if (focus && isCraftId(focus) && focus in CRAFT) draw(focus);
      // (the path shows on the way in, and whenever the view stands well back from the craft near Saturn)
      const off = focus === 'craft:cassini' && flying(focus, jd) ? len(sub(placeAt(focus, jd), cam)) : 0;
      drawPath(cam, off ? Math.max(fx.path, THREE.MathUtils.smoothstep(off, 2e7, 8e7)) * (off > 2e5 ? 1 : 0) : 0);
      drawWay(cam, focus === 'craft:juno' ? fx.way : 0);
      for (const [id, g] of made) {
        const at = placeAt(id, jd), rel = sub(at, cam), far = len(rel);
        g.holder.position.set(rel[0], rel[1], rel[2]);
        const [x, y, z] = axes(id, jd);
        g.model.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...x), new THREE.Vector3(...y), new THREE.Vector3(...z)));
        g.kit.sun.value.set(...(CRAFT[id].atSaturn ? norm(scale(at, -1)) : z));
        if (CRAFT[id].atSaturn && fx.turn) g.model.rotateX(fx.turn).rotateZ(fx.turn * 0.4);
        const w3 = CRAFT[id].soft, [, up, right] = sunward(id, jd);
        // (a craft seen against the Sun is lit softly from above and one side of the view; the others from their own side)
        const soft = CRAFT[id].from ? add(add(scale(x, w3[0]), scale(y, w3[1])), scale(z, w3[2])) : add(add(scale(right, w3[0]), scale(up, w3[1])), scale(z, w3[2]));
        g.kit.soft.value.set(...norm(soft));
        // the Sun, drawn a fixed distance off in its true direction, so that it is in the right place from anywhere close
        const close = far < 2000 && !CRAFT[id].from && !by(id); // (from a million miles the Sun is the Sun the view already draws)
        g.sun.visible = close;
        if (close) {
          const D = 5e4, toSun = norm(scale(at, -1)), w = scale(toSun, D);
          g.sun.position.set(w[0] - rel[0], w[1] - rel[1], w[2] - rel[2]);
          g.star.scale.setScalar((110 / pxPerRad) * D);
          g.name.scale.set((96 / pxPerRad) * D, (24 / pxPerRad) * D, 1);
          g.name.center.set(0.5, 1.9);
        }
        // a few metres across, it would be a speck until the last moment: from when the card says "Arriving" it is drawn
        // big enough to be seen, growing steadily until its true size takes over
        const real = (CRAFT[id].radius / far) * pxPerRad;
        const px = coming && id === focus && far < 1e5 ? Math.max(real, 18 + 10 * Math.log10(1e5 / far)) : real;
        g.model.scale.setScalar(px / real);
        g.model.visible = px > 1 && flying(id, jd);
        g.size.value = 1 - THREE.MathUtils.smoothstep(px, 4, 24);
        if (CRAFT[id].atSaturn) { g.size.value *= 1 - fx.fade; if (fx.fade > 0.6) g.model.visible = false; }
        g.dot.visible = g.size.value > 0 && far < 2e11 && flying(id, jd); // (from across the Solar System it is not to be seen)
        // during the dive its name rides with it while it is too small to be made out
        if (CRAFT[id].atSaturn) {
          if (fx.mark && !g.tag) { g.tag = label('Cassini'); g.tag.center.set(0.5, -0.1); g.holder.add(g.tag); }
          if (g.tag) { g.tag.visible = fx.mark > 0.01; g.tag.material.opacity = fx.mark; g.tag.scale.set((110 / pxPerRad) * far, (27.5 / pxPerRad) * far, 1); }
        }
        if (id === 'craft:juno') {
          if (fx.name && !junoTag) { junoTag = label('Juno'); junoTag.center.set(0.5, -0.1); g.holder.add(junoTag); }
          if (junoTag) { junoTag.visible = fx.name > 0.01; junoTag.material.opacity = fx.name; junoTag.scale.set((110 / pxPerRad) * far, (27.5 / pxPerRad) * far, 1); }
        }
        g.dot.scale.setScalar(((14 + (CRAFT[id].atSaturn ? fx.path * 16 : id === 'craft:juno' ? fx.way * 16 : 0)) / pxPerRad) * far);
      }
    },
  };
}
