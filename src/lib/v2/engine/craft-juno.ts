// NASA's Juno at Jupiter, drawn by us. Published sizes: a six-sided body 3.5 m across and 3.5 m tall with its dish, a
// dish 2.5 m across, three solar wings each 2.65 m wide and 8.9 m long (more than 20 m tip to tip), and a magnetometer
// boom 4 m long at the end of one of them. Where the parts sit, and everything smaller, follows NASA's pictures and is ours.
//
// The frame: +z is towards the Sun, the way the dish and the cells face; the wings lie across it.
import * as THREE from 'three/webgpu';
import type { Kit } from './craft-kit';

export function drawJuno(k: Kit): THREE.Group {
  const { V, rod, drum, box, mesh } = k;
  const craft = new THREE.Group();
  const add = (...o: THREE.Object3D[]) => craft.add(...o);

  // ---- the body: a six-sided deck wrapped in blankets, the vault for the electronics on top of it, and the engine below
  const prism = (r: number, h: number, z: number, kind: Parameters<Kit['mesh']>[1]) => {
    const m = mesh(new THREE.CylinderGeometry(r, r, h, 6, 1), kind);
    m.rotation.x = Math.PI / 2;
    m.position.z = z;
    add(m);
  };
  prism(1.75, 1.3, 0, 'blanket');
  prism(1.77, 0.07, 0.66, 'dark');
  prism(1.77, 0.07, -0.66, 'gold');
  add(box(V(0, 0, 1.15), 1.5, 1.5, 0.9, 'blanket'));
  add(drum(V(0, 0, -0.7), V(0, 0, -1.15), 0.75, 'blanket', 6), drum(V(0, 0, -1.15), V(0, 0, -1.6), 0.22, 'metal'));
  // thrusters on four brackets
  for (const [x, y] of [[1.1, 1.1], [-1.1, 1.1], [1.1, -1.1], [-1.1, -1.1]] as const) add(box(V(x, y, -0.8), 0.28, 0.28, 0.3, 'metal'), drum(V(x, y, -0.95), V(x, y, -1.2), 0.07, 'dark'));
  // the instruments round the sides of the deck
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 + Math.PI / 6;
    const at = V(Math.sin(a) * 1.55, Math.cos(a) * 1.55, 0.1);
    add(box(at, 0.45, 0.45, 0.55, i % 2 ? 'silver' : 'dark'));
  }

  // ---- the big dish, which also shades the vault
  const dish = k.dish(1.25, 0.42, { struts: [], from: 0, to: 0, mirror: 0.16 }, 'cover');
  dish.position.set(0, 0, 1.75);
  add(dish);
  add(drum(V(0, 0, 1.75), V(0, 0, 1.87), 0.16, 'silver'), drum(V(0, 0, 1.6), V(0, 0, 1.75), 0.5, 'dark'));

  // ---- the three wings, a third of a turn apart, each of hinged panels of cells
  for (let w = 0; w < 3; w++) {
    const wing = new THREE.Group();
    const boom = w === 0;
    // (made along +x, then turned into place)
    const start = 2.05, long = 2.2, panels = boom ? 3 : 4;
    wing.add(rod(V(1.6, 0.5, 0), V(start, 0.9, 0), 0.05), rod(V(1.6, -0.5, 0), V(start, -0.9, 0), 0.05));
    for (let i = 0; i < panels; i++) {
      const wide = i === 0 ? 2.0 : 2.65, x = start + long * i + long / 2;
      wing.add(box(V(x, 0, 0), long - 0.08, wide, 0.05, 'array'), box(V(x, 0, -0.05), long - 0.2, wide - 0.12, 0.04, 'dark'));
      // a thin rim, and the fine lines between the cells
      for (const y of [-wide / 2, wide / 2]) wing.add(rod(V(x - long / 2 + 0.04, y, 0.02), V(x + long / 2 - 0.04, y, 0.02), 0.008, 'wire'));
      for (const dx of [-long / 2 + 0.04, long / 2 - 0.04]) wing.add(rod(V(x + dx, -wide / 2, 0.02), V(x + dx, wide / 2, 0.02), 0.008, 'wire'));
      for (let j = 1; j < 8; j++) wing.add(box(V(x, -wide / 2 + (wide * j) / 8, 0.027), long - 0.12, 0.006, 0.003, 'wire'));
      for (let j = 1; j < 10; j++) wing.add(box(V(x - long / 2 + (long * j) / 10, 0, 0.027), 0.006, wide - 0.06, 0.003, 'wire'));
    }
    if (boom) {
      const from = start + long * panels, to = from + 4;
      // a flat open frame, narrowing to where the two instruments sit
      const frame = new THREE.Shape([new THREE.Vector2(0, -1), new THREE.Vector2(4, -0.14), new THREE.Vector2(4, 0.14), new THREE.Vector2(0, 1)]);
      for (const [a, b] of [[0.25, 1.55], [1.95, 3.0]]) {
        const half = (x: number) => (1 - (x / 4) * 0.86) - 0.2;
        frame.holes.push(new THREE.Path([new THREE.Vector2(a, -half(a)), new THREE.Vector2(a, half(a)), new THREE.Vector2(b, 0)]));
      }
      const plate = mesh(new THREE.ExtrudeGeometry(frame, { depth: 0.06, bevelEnabled: false }), 'silver');
      plate.userData.keep = true; // (its shape is built otherwise than the boxes', so it is not joined with them)
      plate.position.x = from;
      wing.add(plate);
      for (const x of [from + 1.75, to - 0.2]) wing.add(box(V(x, 0, 0.15), 0.35, 0.3, 0.22, 'silver'));
    }
    // (the boom's wing points to one side and a little up, the other two up and down from the other)
    wing.rotation.z = 0.25 + (w * 2 * Math.PI) / 3;
    add(wing);
  }
  return k.bake(craft);
}
