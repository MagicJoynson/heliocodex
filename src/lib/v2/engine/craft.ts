// Spacecraft you can fly to. Where each one is comes from JPL's Horizons service (src/data/craft-positions.json, one
// place a year); what it looks like is our own drawing. Positions are heliocentric metres, like everything else.
import * as THREE from 'three/webgpu';
import { uv, uniform, vec4, vec3, float, exp, abs, smoothstep, sub as tsub } from 'three/tsl';
import { createKit } from './craft-kit';
import { drawVoyager } from './craft-voyager';
import table from '../../../data/craft-positions.json';
import { AU, add, len, norm, scale, sub, cross, dot as dot3, type V3 } from './vec';

const CRAFT: Record<string, { name: string; about: string }> = {
  'craft:voyager-1': { name: 'Voyager 1', about: 'The farthest thing people have made. Our own drawing from published sizes, where JPL says it is' },
  'craft:voyager-2': { name: 'Voyager 2', about: 'The only craft to have visited Uranus and Neptune. Our own drawing from published sizes, where JPL says it is' },
};
export const isCraftId = (id: string) => id.startsWith('craft:');
/** the body and dish, metres: what is framed on arrival. The long booms reach further */
export const CRAFT_RADIUS = 3;

const rows = table.craft as unknown as Record<string, number[][]>;
/** where it is at that date, or its nearest end of the table. The path is all but straight, so a line between years will do */
function placeAt(id: string, jd: number): V3 {
  const t = rows[id.slice(6)];
  let i = 1;
  while (i < t.length - 1 && t[i][0] < jd) i++;
  const [a, b] = [t[i - 1], t[i]], f = (jd - a[0]) / (b[0] - a[0]);
  const at = [1, 2, 3].map((n) => (a[n] + (b[n] - a[n]) * f) * AU);
  return [at[0], at[2], -at[1]]; // ecliptic to the engine's axes
}

export function createCraft(o: { scene: THREE.Object3D }) {
  const made = new Map<string, { holder: THREE.Group; model: THREE.Group; dot: THREE.Sprite; size: { value: number }; kit: ReturnType<typeof createKit>; sun: THREE.Group; star: THREE.Sprite; name: THREE.Sprite }>();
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
    const kit = createKit(), holder = new THREE.Group(), model = drawVoyager(kit);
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
  /** the craft's own axes: z home to the Sun, x and y across */
  function axes(id: string, jd: number): [V3, V3, V3] {
    const z = norm(scale(placeAt(id, jd), -1)), x = norm(cross([0, 1, 0], z));
    return [x, cross(z, x), z];
  }
  /** towards the Sun, and up and right as someone looking that way has them */
  function sunward(id: string, jd: number): [V3, V3, V3] {
    const z = axes(id, jd)[2], north: V3 = [0, 1, 0];
    const up = norm(sub(north, scale(z, dot3(north, z))));
    return [z, up, cross(z, up)];
  }
  return {
    ids: () => Object.keys(CRAFT),
    has: (id: string) => id in CRAFT,
    name: (id: string): string | undefined => CRAFT[id]?.name,
    /** what it is, and how long sunlight takes to reach it on the date shown */
    note(id: string, jd: number): string | undefined {
      if (!(id in CRAFT)) return undefined;
      const min = Math.round((len(placeAt(id, jd)) / AU) * 8.3167);
      return `${CRAFT[id].about}. Sunlight takes ${Math.floor(min / 60)} hours ${min % 60} minutes to reach it`;
    },
    pos: placeAt,
    /**
     * Where to look from on arrival: from the far side, so that the Sun is in view beyond the craft. It stands above
     * and a little to the right on a phone, and further to the right on a wide screen.
     */
    arrival(id: string, jd: number, tall: boolean): V3 {
      // where the Sun should stand on the screen, in the camera's own terms (the camera keeps the ecliptic level)
      const z = axes(id, jd)[2], [sx, sy] = tall ? [0.14, 0.5] : [0.52, 0.2];
      let view = z;
      for (let i = 0; i < 24; i++) {
        const right = norm(cross(view, [0, 1, 0])), up = cross(right, view);
        view = norm(sub(scale(z, Math.hypot(1, sx, sy)), add(scale(right, sx), scale(up, sy))));
      }
      return scale(view, -1);
    },
    update(cam: V3, pxPerRad: number, jd: number, focus: string) {
      if (focus && isCraftId(focus) && focus in CRAFT) draw(focus);
      for (const [id, g] of made) {
        const at = placeAt(id, jd), rel = sub(at, cam), far = len(rel);
        g.holder.position.set(rel[0], rel[1], rel[2]);
        const [x, y, z] = axes(id, jd);
        g.model.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...x), new THREE.Vector3(...y), new THREE.Vector3(...z)));
        g.kit.sun.value.set(...z);
        const [, up, right] = sunward(id, jd);
        g.kit.soft.value.set(...norm(add(add(scale(z, -0.55), scale(up, 0.65)), scale(right, -0.55))));
        // the Sun, drawn a fixed distance off in its true direction, so that it is in the right place from anywhere close
        const close = far < 2000;
        g.sun.visible = close;
        if (close) {
          const D = 5e4, toSun = norm(scale(at, -1)), w = scale(toSun, D);
          g.sun.position.set(w[0] - rel[0], w[1] - rel[1], w[2] - rel[2]);
          g.star.scale.setScalar((110 / pxPerRad) * D);
          g.name.scale.set((96 / pxPerRad) * D, (24 / pxPerRad) * D, 1);
          g.name.center.set(0.5, 1.9);
        }
        const px = (CRAFT_RADIUS / far) * pxPerRad;
        g.model.visible = px > 1;
        g.size.value = 1 - THREE.MathUtils.smoothstep(px, 4, 24);
        g.dot.visible = g.size.value > 0 && far < 2e11; // (from across the Solar System it is not to be seen)
        g.dot.scale.setScalar((14 / pxPerRad) * far);
      }
    },
  };
}
