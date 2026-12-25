// The parts our spacecraft drawings are made of: what each surface is made of and how sunlight falls on it, and the
// shapes that recur (dishes, rods, lattice booms, drums). Everything is in metres. Drawn by us from published sizes
// and photographs: no agency's model file is used, and no agency's logo is drawn.
import * as THREE from 'three/webgpu';
import { uniform, reflect, vec3, float, normalWorld, positionLocal, positionWorld, dot, max, min, pow, mix, mx_noise_vec3, normalize, smoothstep, sin, cos, abs, atan, fract, fwidth, length } from 'three/tsl';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** what is drawn on the face of a dish: where the struts that shade it stand (degrees), from and to what radius, and the small mirror's radius */
export interface Face { struts: number[]; from: number; to: number; mirror: number }

export type Stuff = 'white' | 'blanket' | 'gold' | 'silver' | 'metal' | 'dark' | 'louvre' | 'glass' | 'record' | 'backing' | 'rim' | 'mirror' | 'kapton' | 'film' | 'cells' | 'foil' | 'edge' | 'sheet' | 'array' | 'cover' | 'wire';

/** the colour, the sharpness and strength of the shine, and how crinkled the surface is */
const LOOK: Record<Stuff, { c: [number, number, number]; shine: number; gloss: number; crinkle?: number }> = {
  // the back of a dish, which the Sun never reaches, and the edge of it, which catches the light from behind
  backing: { c: [0.17, 0.17, 0.175], shine: 0.04, gloss: 12 },
  rim: { c: [0.82, 0.79, 0.72], shine: 0, gloss: 12 },
  // Webb's gold mirrors, the two faces of its sunshield, and solar cells
  mirror: { c: [1.0, 0.68, 0.14], shine: 0.9, gloss: 120 },
  // a smoother gold foil for large flat faces, and the bright edge of a film
  foil: { c: [0.55, 0.36, 0.09], shine: 0.7, gloss: 30, crinkle: 0.1 },
  sheet: { c: [0.36, 0.37, 0.39], shine: 0.6, gloss: 24, crinkle: 0.1 },
  edge: { c: [0.55, 0.55, 0.6], shine: 0.6, gloss: 20 },
  kapton: { c: [0.34, 0.13, 0.3], shine: 0.9, gloss: 26, crinkle: 0.09 },
  film: { c: [0.34, 0.35, 0.4], shine: 0.7, gloss: 18, crinkle: 0.09 },
  cells: { c: [0.03, 0.04, 0.1], shine: 0.5, gloss: 50 },
  // Juno's wings, whose cells under their glass look a dark brown, and the thin foil stretched over its dish
  wire: { c: [0.17, 0.14, 0.13], shine: 0.3, gloss: 20 },
  array: { c: [0.062, 0.031, 0.029], shine: 0.4, gloss: 40 },
  cover: { c: [0.5, 0.46, 0.34], shine: 0.7, gloss: 24, crinkle: 0.14 },
  white: { c: [0.66, 0.66, 0.63], shine: 0.08, gloss: 12 },
  blanket: { c: [0.03, 0.03, 0.036], shine: 0.22, gloss: 14, crinkle: 0.7 },
  gold: { c: [0.55, 0.35, 0.08], shine: 0.8, gloss: 22, crinkle: 0.75 },
  silver: { c: [0.42, 0.43, 0.45], shine: 0.75, gloss: 26, crinkle: 0.65 },
  metal: { c: [0.34, 0.34, 0.35], shine: 0.35, gloss: 40 },
  dark: { c: [0.055, 0.056, 0.06], shine: 0.2, gloss: 20 },
  louvre: { c: [0.6, 0.6, 0.6], shine: 0.2, gloss: 18 },
  glass: { c: [0.015, 0.02, 0.035], shine: 0.9, gloss: 90 },
  record: { c: [0.6, 0.42, 0.12], shine: 0.6, gloss: 50 },
};

export function createKit() {
  /** the way to the Sun, in the engine's frame */
  const sun = uniform(new THREE.Vector3(0, 0, 1)) as any;
  /** a second, soft light from behind and above, so that the side away from the Sun can still be read */
  const soft = uniform(new THREE.Vector3(0, 1, 0)) as any;
  const made = new Map<Stuff, THREE.MeshBasicNodeMaterial>();

  function build(kind: Stuff, face?: { radius: number; depth: number } & Face): THREE.MeshBasicNodeMaterial {
    const L = LOOK[kind];
    const m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
    const p = positionLocal as any;
    let n: any = normalWorld;
    // creases at two sizes, so a blanket catches the light in small uneven patches
    // (Webb's large smooth sheets take slow ripples instead: fine creases read as static on them)
    if (kind === 'foil' || kind === 'film' || kind === 'kapton' || kind === 'sheet' || kind === 'cover') n = normalize(n.add((mx_noise_vec3 as any)(p.mul(1.7)).mul(L.crinkle!)));
    else if (L.crinkle) n = normalize(n.add((mx_noise_vec3 as any)(p.mul(11)).mul(L.crinkle)).add((mx_noise_vec3 as any)(p.mul(31)).mul(L.crinkle * 0.7)));
    // (the craft is a few metres off and the camera is the origin of what is drawn, so this is the way to the eye)
    const eye: any = normalize((positionWorld as any).negate());
    n = mix(n, n.negate(), smoothstep(0.02, -0.02, dot(n, eye)));
    let base: any = vec3(...L.c);
    // slats across a louvred panel, and the grooves of a record
    if (kind === 'louvre') base = base.mul(mix(float(0.16), float(1), smoothstep(-0.25, 0.25, sin(p.z.mul(95)))));
    if (kind === 'record') base = base.mul(float(0.85).add(sin(length(p.xz).mul(900)).mul(0.15)));
    let shade: any = float(1);
    /** bright threads where a stretched film has creased */
    let streak: any = float(0);
    if (kind === 'film' || kind === 'kapton') {
      const way: any = atan((p as any).x, (p as any).y), r: any = length((p as any).xy);
      // creases run out from the middle towards the corners: broad ones, with fine sharp ones among them
      const broad = (mx_noise_vec3 as any)(vec3(way.mul(5), r.mul(0.07), p.z.mul(0.5))).x;
      const fine = float(1).sub(abs((mx_noise_vec3 as any)(vec3(way.mul(12), r.mul(0.06), p.z.mul(0.6))).y));
      const sag = (mx_noise_vec3 as any)(p.mul(0.3)).z;
      shade = float(0.72).add(r.div(11).mul(0.3)).add(broad.mul(0.75)).add(sag.mul(0.4)).max(0.12);
      streak = pow(fine.clamp(0, 1), float(18)).mul(smoothstep(-0.15, 0.45, (mx_noise_vec3 as any)(p.mul(0.45)).x));
      if (kind === 'film') {
        // the seams where the film is joined: two runs inside the outline, following it, and two straight ones
        const x: any = abs((p as any).x), y: any = abs((p as any).y);
        const out: any = max(x.div(7.08), x.mul(8).add(y.mul(7.08)).div(75));
        const seam = (d: any) => float(1).sub(smoothstep(float(0), max(fwidth(d).mul(1.2), float(0.002)), abs(d)));
        const joins: any = max(max(seam(out.sub(0.6)), seam(out.sub(0.84))), seam(x.sub(2.1)).mul(smoothstep(0.62, 0.58, out)));
        streak = max(streak, joins.mul(0.45));
      }
    }
    if (face) {
      // the dish is made along y and then stood up, so across it is (x, -z) in the craft's own frame
      const x: any = p.x, y: any = p.z.negate(), r: any = length(p.xz);
      const line = (d: any, w: number) => float(1).sub(smoothstep(float(w), float(w).add(fwidth(d)), d));
      // the joins between its panels
      const turn: any = atan(x, y).div(Math.PI * 2).mul(24);
      const spoke = abs(fract(turn.add(0.5)).sub(0.5)).mul(r).mul((Math.PI * 2) / 24);
      const ring = min(abs(r.sub(face.radius * 0.36)), abs(r.sub(face.radius * 0.68)));
      const joins: any = max(line(spoke, 0.004).mul(smoothstep(0.3, 0.45, r)), line(ring, 0.004));
      // the shadows of the struts and of the small mirror: the Sun stands straight out in front of the dish
      let shadow: any = line(r, face.mirror);
      for (const deg of face.struts) {
        const a = (deg * Math.PI) / 180;
        const across = abs(x.mul(cos(a)).sub(y.mul(sin(a)))), along = x.mul(sin(a)).add(y.mul(cos(a)));
        shadow = max(shadow, line(across, 0.03).mul(smoothstep(face.from - 0.02, face.from + 0.02, along)).mul(smoothstep(face.to + 0.02, face.to - 0.02, along)));
      }
      // and the curve itself: one side of the bowl takes the light a little more than the other
      const curve = x.mul(0.6).add(y.mul(0.8)).div(face.radius);
      shade = float(0.82).sub(curve.mul(0.24)).add(r.div(face.radius).pow(2).mul(0.12)).mul(float(1).sub(joins.mul(0.2))).mul(float(1).sub(shadow.mul(0.5)));
    }
    // sunlight; the soft light; a little from all round, so that the shaded side keeps its shape; and the shine
    const lit = max(float(0), dot(n, sun));
    const back = max(float(0), dot(n, soft));
    const fill = max(float(0), dot(n, eye)).mul(0.1).add(0.05).add(back.mul(0.42));
    const gleam = (way: any, much: number) => pow(max(float(0), dot(n, normalize(way.add(eye)))), float(L.gloss)).mul(much);
    const glint = gleam(sun, L.shine).mul(smoothstep(0, 0.1, lit)).add(gleam(soft, L.shine * 0.8));
    const tint: any = mix(vec3(1, 1, 1), base.mul(1.8), float(kind === 'gold' || kind === 'record' || kind === 'mirror' ? 1 : 0));
    if (kind === 'mirror') {
      // each segment is smooth, so what shows in the mirror runs cleanly across all of them: a sweep from shade to light
      // and one broad bright reflection. Each segment is tipped its own way, which changes it a little
      const q: any = p, across = q.x.mul(0.62).sub(q.z.add(2.3).mul(0.78));
      const sweep = smoothstep(-3.2, 3.4, across);
      const band = smoothstep(1.7, 0, abs(across.sub(0.5)));
      const tip = dot(reflect(eye.negate(), n), soft);
      const light = sweep.mul(0.66).add(band.mul(band).mul(0.3)).add(tip.mul(0.25)).add(0.12).clamp(0.12, 0.95);
      m.colorNode = base.mul(light).add(tint.mul(glint).mul(0.4)) as any;
      return m;
    }
    const plain = base.mul(lit.mul(face ? 0.95 : 1.05).add(fill)).mul(shade).add(tint.mul(glint));
    m.colorNode = kind === 'rim' ? base as any : plain.add(mix(vec3(0.75, 0.77, 0.85), vec3(1, 0.72, 0.9), float(kind === 'kapton' ? 1 : 0)).mul(streak).mul(lit.add(back.mul(0.7)).mul(0.5).add(0.04))) as any;
    return m;
  }
  function stuff(kind: Stuff): THREE.MeshBasicNodeMaterial {
    let m = made.get(kind);
    if (!m) made.set(kind, (m = build(kind)));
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
  function dish(radius: number, depth: number, face: Face, front: Stuff = 'white', back: Stuff = 'backing'): THREE.Group {
    const g = new THREE.Group();
    const shape = (lift: number) => Array.from({ length: 25 }, (_, i) => { const r = (radius * i) / 24; return new THREE.Vector2(r, depth * (r / radius) ** 2 + lift); });
    for (const [lift, kind] of [[0, back], [0.012, front]] as const) {
      const m = mesh(new THREE.LatheGeometry(shape(lift), 96), kind);
      m.rotation.x = Math.PI / 2;
      if (lift) { m.material = build(kind, { radius, depth, ...face }); m.userData.keep = true; }
      g.add(m);
    }
    const lip = mesh(new THREE.TorusGeometry(radius, radius * 0.006, 8, 128), 'rim');
    lip.position.z = depth + 0.006;
    g.add(lip);
    return g;
  }

  /** joins everything made of the same stuff into one shape: hundreds of struts are then drawn in a few goes */
  function bake(g: THREE.Group): THREE.Group {
    g.updateMatrixWorld(true);
    const by = new Map<THREE.Material, THREE.BufferGeometry[]>(), out = new THREE.Group(), kept: THREE.Mesh[] = [];
    g.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      if (m.userData.keep) { kept.push(m); return; }
      const list = by.get(m.material as THREE.Material) ?? [];
      list.push(m.geometry.clone().applyMatrix4(m.matrixWorld));
      by.set(m.material as THREE.Material, list);
      m.geometry.dispose();
    });
    for (const [mat, list] of by) {
      const m = new THREE.Mesh(mergeGeometries(list)!, mat);
      m.frustumCulled = false;
      out.add(m);
      list.forEach((l) => l.dispose());
    }
    for (const m of kept) out.attach(m);
    return out;
  }

  return { sun, soft, bake, stuff, mesh, rod, drum, box, lattice, dish, V };
}
export type Kit = ReturnType<typeof createKit>;
