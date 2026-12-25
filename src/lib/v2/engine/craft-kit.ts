// The parts our spacecraft drawings are made of: what each surface is made of and how sunlight falls on it, and the
// shapes that recur (dishes, rods, lattice booms, drums). Everything is in metres. Drawn by us from published sizes
// and photographs: no agency's model file is used, and no agency's logo is drawn.
import * as THREE from 'three/webgpu';
import { uniform, vec3, float, normalWorld, positionLocal, positionWorld, dot, max, pow, mix, mx_noise_vec3, normalize, smoothstep, sin, length } from 'three/tsl';

export type Stuff = 'white' | 'blanket' | 'gold' | 'silver' | 'metal' | 'dark' | 'louvre' | 'glass' | 'record';

/** the colour, the sharpness and strength of the shine, and how crinkled the surface is */
const LOOK: Record<Stuff, { c: [number, number, number]; shine: number; gloss: number; crinkle?: number }> = {
  white: { c: [0.66, 0.66, 0.63], shine: 0.08, gloss: 12 },
  blanket: { c: [0.028, 0.028, 0.032], shine: 0.1, gloss: 9, crinkle: 0.45 },
  gold: { c: [0.55, 0.36, 0.09], shine: 0.7, gloss: 24, crinkle: 0.5 },
  silver: { c: [0.42, 0.43, 0.45], shine: 0.7, gloss: 30, crinkle: 0.5 },
  metal: { c: [0.34, 0.34, 0.35], shine: 0.35, gloss: 40 },
  dark: { c: [0.055, 0.056, 0.06], shine: 0.2, gloss: 20 },
  louvre: { c: [0.6, 0.6, 0.6], shine: 0.2, gloss: 18 },
  glass: { c: [0.015, 0.02, 0.035], shine: 0.9, gloss: 90 },
  record: { c: [0.6, 0.42, 0.12], shine: 0.6, gloss: 50 },
};

export function createKit() {
  /** the way to the Sun, in the engine's frame */
  const sun = uniform(new THREE.Vector3(0, 0, 1)) as any;
  const made = new Map<Stuff, THREE.MeshBasicNodeMaterial>();

  function stuff(kind: Stuff): THREE.MeshBasicNodeMaterial {
    let m = made.get(kind);
    if (m) return m;
    const L = LOOK[kind];
    m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
    const p = positionLocal as any;
    let n: any = normalWorld;
    if (L.crinkle) n = normalize(n.add((mx_noise_vec3 as any)(p.mul(9)).mul(L.crinkle)));
    // (the craft is a few metres off and the camera is the origin of what is drawn, so this is the way to the eye)
    const eye: any = normalize((positionWorld as any).negate());
    n = mix(n, n.negate(), smoothstep(0.02, -0.02, dot(n, eye)));
    let base: any = vec3(...L.c);
    // slats across a louvred panel, and the grooves of a record
    if (kind === 'louvre') base = base.mul(mix(float(0.16), float(1), smoothstep(-0.25, 0.25, sin(p.z.mul(95)))));
    if (kind === 'record') base = base.mul(float(0.85).add(sin(length(p.xz).mul(900)).mul(0.15)));
    // sunlight; a little light from all round, so that the shaded side keeps its shape; and the shine
    const lit = max(float(0), dot(n, sun));
    const fill = max(float(0), dot(n, eye)).mul(0.13).add(0.05);
    const half = normalize(sun.add(eye));
    const glint = pow(max(float(0), dot(n, half)), float(L.gloss)).mul(L.shine).mul(smoothstep(0, 0.1, lit));
    const tint: any = mix(vec3(1, 1, 1), base.mul(1.8), float(kind === 'gold' || kind === 'record' ? 1 : 0));
    m.colorNode = base.mul(lit.mul(1.05).add(fill)).add(tint.mul(glint)) as any;
    made.set(kind, m);
    return m;
  }

  const mesh = (g: THREE.BufferGeometry, kind: Stuff) => { const m = new THREE.Mesh(g, stuff(kind)); m.frustumCulled = false; return m; };
  const UP = new THREE.Vector3(0, 1, 0);
  /** stands a shape made along y so that it runs from a to b */
  function along(m: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3) {
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize());
    return m;
  }
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  /** a round strut from a to b */
  const rod = (a: THREE.Vector3, b: THREE.Vector3, r: number, kind: Stuff = 'metal') => along(mesh(new THREE.CylinderGeometry(r, r, a.distanceTo(b), 8, 1), kind), a, b);
  /** a drum from a to b */
  const drum = (a: THREE.Vector3, b: THREE.Vector3, r: number, kind: Stuff, sides = 32) => along(mesh(new THREE.CylinderGeometry(r, r, a.distanceTo(b), sides, 1), kind), a, b);
  const box = (at: THREE.Vector3, w: number, h: number, d: number, kind: Stuff) => { const m = mesh(new THREE.BoxGeometry(w, h, d), kind); m.position.copy(at); return m; };

  /** a three-sided lattice boom from a to b, `width` across, in bays about as long as it is wide */
  function lattice(a: THREE.Vector3, b: THREE.Vector3, width: number, thick = width * 0.06, kind: Stuff = 'metal'): THREE.Group {
    const g = new THREE.Group();
    const way = b.clone().sub(a), len = way.length();
    way.normalize();
    const s = new THREE.Vector3().crossVectors(way, Math.abs(way.y) < 0.9 ? UP : V(1, 0, 0)).normalize();
    const t = new THREE.Vector3().crossVectors(way, s);
    const off = [0, 1, 2].map((i) => { const th = (i * 2 * Math.PI) / 3; return s.clone().multiplyScalar(Math.cos(th) * width / 2).addScaledVector(t, Math.sin(th) * width / 2); });
    const bays = Math.max(1, Math.round(len / width));
    const at = (k: number, i: number) => a.clone().addScaledVector(way, (len * k) / bays).add(off[i % 3]);
    for (let i = 0; i < 3; i++) g.add(rod(at(0, i), at(bays, i), thick, kind));
    for (let k = 0; k <= bays; k++) for (let i = 0; i < 3; i++) {
      g.add(rod(at(k, i), at(k, i + 1), thick * 0.6, kind));
      if (k < bays) g.add(rod(at(k, i), at(k + 1, i + 1), thick * 0.6, kind));
    }
    return g;
  }

  /** a dish opening towards +z, its rim at `depth` above its middle */
  function dish(radius: number, depth: number, front: Stuff = 'white', back: Stuff = 'white'): THREE.Group {
    const g = new THREE.Group();
    const shape = (lift: number) => Array.from({ length: 25 }, (_, i) => { const r = (radius * i) / 24; return new THREE.Vector2(r, depth * (r / radius) ** 2 + lift); });
    for (const [lift, kind] of [[0, back], [0.012, front]] as const) {
      const m = mesh(new THREE.LatheGeometry(shape(lift), 96), kind);
      m.rotation.x = Math.PI / 2;
      g.add(m);
    }
    const lip = mesh(new THREE.TorusGeometry(radius, radius * 0.008, 8, 96), 'white');
    lip.position.z = depth + 0.006;
    g.add(lip);
    return g;
  }

  return { sun, stuff, mesh, rod, drum, box, lattice, dish, V };
}
export type Kit = ReturnType<typeof createKit>;
