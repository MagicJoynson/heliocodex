// Spacecraft you can fly to. Where each one is comes from JPL's Horizons service (src/data/craft-positions.json, one
// place a year); what it looks like is our own drawing. Positions are heliocentric metres, like everything else.
import * as THREE from 'three/webgpu';
import { uv, uniform, vec4, vec3, float, exp, smoothstep, sub as tsub } from 'three/tsl';
import { createKit } from './craft-kit';
import { drawVoyager } from './craft-voyager';
import table from '../../../data/craft-positions.json';
import { AU, add, len, norm, scale, sub, cross, type V3 } from './vec';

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
  const made = new Map<string, { holder: THREE.Group; model: THREE.Group; dot: THREE.Sprite; size: { value: number }; kit: ReturnType<typeof createKit> }>();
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
    holder.add(model, dot);
    o.scene.add(holder);
    g = { holder, model, dot, size, kit };
    made.set(id, g);
    return g;
  }
  /** the craft's own axes: z home to the Sun, x and y across */
  function axes(id: string, jd: number): [V3, V3, V3] {
    const z = norm(scale(placeAt(id, jd), -1)), x = norm(cross([0, 1, 0], z));
    return [x, cross(z, x), z];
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
    /** where to look from on arrival: between home and the side, a little above, so the face of the dish and the body both show */
    arrival(id: string, jd: number): V3 {
      const [x, y, z] = axes(id, jd);
      return norm(add(add(scale(z, 0.56), scale(x, 0.2)), scale(y, 0.8)));
    },
    update(cam: V3, pxPerRad: number, jd: number, focus: string) {
      if (focus && isCraftId(focus) && focus in CRAFT) draw(focus);
      for (const [id, g] of made) {
        const at = placeAt(id, jd), rel = sub(at, cam), far = len(rel);
        g.holder.position.set(rel[0], rel[1], rel[2]);
        const [x, y, z] = axes(id, jd);
        g.model.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...x), new THREE.Vector3(...y), new THREE.Vector3(...z)));
        g.kit.sun.value.set(...z);
        const px = (CRAFT_RADIUS / far) * pxPerRad;
        g.model.visible = px > 1;
        g.size.value = 1 - THREE.MathUtils.smoothstep(px, 4, 24);
        g.dot.visible = g.size.value > 0 && far < 2e11; // (from across the Solar System it is not to be seen)
        g.dot.scale.setScalar((14 / pxPerRad) * far);
      }
    },
  };
}
