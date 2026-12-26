// NASA's Cassini at Saturn, as it was in its last orbits, drawn by us. Published sizes: 6.8 m tall, a dish 4 m
// across at the top (NASA's Planetary Data System, instrument host catalogue), a magnetometer boom of 10.5 m (the
// same catalogue) and three wire-thin radio antennas 10 m long (the radio and plasma wave team at Iowa). The
// Huygens probe had left in December 2004, so only the ring it sat in is drawn. Where the parts sit, and everything
// smaller, follows NASA's pictures and is ours.
//
// The frame: +z is towards the Sun, the way the dish faces; the boom lies along +y, the cameras face +x.
import * as THREE from 'three/webgpu';
import type { Kit } from './craft-kit';

export function drawCassini(k: Kit): THREE.Group {
  const { V, rod, drum, box, mesh, lattice } = k;
  const craft = new THREE.Group();
  const add = (...o: THREE.Object3D[]) => craft.add(...o);
  /** a ring round the stack at height z */
  const hoop = (r: number, z: number, t: number, kind: Parameters<Kit['mesh']>[1]) => { const m = mesh(new THREE.TorusGeometry(r, t, 8, 48), kind); m.position.z = z; add(m); };

  // ---- the big dish, 4 m across, with the small mirror on its three legs and the low-gain aerial on top
  const dish = k.dish(2, 0.55, { struts: [90, 210, 330], from: 0.3, to: 1.9, mirror: 0.32 });
  dish.position.z = 2.45;
  add(dish);
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * Math.PI) / 3;
    add(rod(V(Math.sin(a) * 1.75, Math.cos(a) * 1.75, 2.9), V(Math.sin(a) * 0.25, Math.cos(a) * 0.25, 3.62), 0.025));
  }
  add(drum(V(0, 0, 3.55), V(0, 0, 3.66), 0.3, 'silver'), drum(V(0, 0, 3.66), V(0, 0, 3.82), 0.07, 'white'), drum(V(0, 0, 2.45), V(0, 0, 2.75), 0.18, 'white'));

  // ---- the twelve-sided electronics bay under the dish
  add(drum(V(0, 0, 1.7), V(0, 0, 2.3), 1.05, 'blanket', 12), drum(V(0, 0, 2.3), V(0, 0, 2.45), 0.6, 'dark', 12));
  hoop(1.06, 1.72, 0.035, 'gold');
  hoop(1.06, 2.28, 0.035, 'gold');

  // ---- the propulsion module: the two tanks stand one above the other in a tall gold-wrapped drum
  add(drum(V(0, 0, -1.2), V(0, 0, 1.7), 0.82, 'gold'), drum(V(0, 0, -1.45), V(0, 0, -1.2), 0.95, 'blanket', 12));
  for (const z of [-0.55, 0.3, 1.1]) hoop(0.835, z, 0.018, 'dark');
  // ---- and under it the lower equipment module, the two main engines, one working and one spare
  add(drum(V(0, 0, -1.9), V(0, 0, -1.45), 0.62, 'blanket', 8));
  for (const x of [-0.32, 0.32]) {
    const bell = mesh(new THREE.CylinderGeometry(0.1, 0.3, 0.75, 24, 1, true), 'metal');
    bell.rotation.x = Math.PI / 2;
    bell.position.set(x, 0, -2.65);
    add(bell, drum(V(x, 0, -2.28), V(x, 0, -1.9), 0.11, 'silver'));
  }
  // thruster clusters on four struts at the base
  for (const [x, y] of [[1, 1], [-1, 1], [1, -1], [-1, -1]] as const) {
    add(rod(V(x * 0.55, y * 0.55, -1.35), V(x * 1.05, y * 1.05, -1.75), 0.035));
    add(box(V(x * 1.07, y * 1.07, -1.8), 0.2, 0.2, 0.2, 'silver'), drum(V(x * 1.07, y * 1.07, -1.9), V(x * 1.07, y * 1.07, -2.06), 0.05, 'dark'));
  }

  // ---- three nuclear power units, dark finned cylinders standing out from the base
  for (const deg of [135, 225, 315]) {
    const a = (deg * Math.PI) / 180, out = V(Math.cos(a), Math.sin(a), -0.22).normalize();
    const from = V(Math.cos(a) * 0.85, Math.sin(a) * 0.85, -1.3), to = from.clone().addScaledVector(out, 1.15);
    add(drum(from, to, 0.13, 'dark', 16));
    for (let f = 0; f < 4; f++) {
      const q = (f * Math.PI) / 4, side = new THREE.Vector3(-Math.sin(a), Math.cos(a), 0), up = side.clone().cross(out);
      const n = side.multiplyScalar(Math.cos(q)).addScaledVector(up, Math.sin(q)).multiplyScalar(0.21);
      // a fin: a thin flat strip either side of the cylinder
      const g = new THREE.BufferGeometry().setFromPoints([from.clone().add(n), to.clone().add(n), to.clone().sub(n), from.clone().add(n), to.clone().sub(n), from.clone().sub(n)]);
      g.computeVertexNormals();
      g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(12), 2));
      g.setIndex([0, 1, 2, 3, 4, 5]);
      add(mesh(g, 'dark'));
    }
  }

  // ---- the cameras and the other eyes, on their pallet at +x
  add(box(V(1.2, 0, 0.9), 0.5, 1.1, 0.8, 'blanket'), rod(V(0.8, 0.3, 1.3), V(1.1, 0.3, 1.0), 0.04), rod(V(0.8, -0.3, 0.5), V(1.1, -0.3, 0.8), 0.04));
  add(drum(V(1.45, 0.28, 0.85), V(2.0, 0.28, 0.85), 0.17, 'gold'), drum(V(2.0, 0.28, 0.85), V(2.06, 0.28, 0.85), 0.175, 'dark'));
  add(drum(V(1.45, -0.1, 0.72), V(1.75, -0.1, 0.72), 0.1, 'white'), box(V(1.55, -0.35, 1.05), 0.3, 0.3, 0.4, 'silver'));
  // the particle instruments on the other side, and the ring the probe left behind
  add(box(V(-1.1, 0.45, 1.25), 0.45, 0.6, 0.55, 'silver'), drum(V(-1.1, 0.45, 1.55), V(-1.25, 0.45, 1.75), 0.14, 'gold'));
  const ring = mesh(new THREE.TorusGeometry(0.66, 0.06, 10, 48), 'silver');
  ring.rotation.y = Math.PI / 2;
  ring.position.set(-1.05, -0.1, 0.1);
  add(ring);
  for (const [y, z] of [[0.5, 0.45], [-0.7, 0.45], [-0.1, -0.56]] as const) add(rod(V(-0.8, y, z), V(-1.05, y, z), 0.035));

  // ---- the magnetometer's boom, an open mast 10.5 m long, with a sensor at its middle and one at its end
  add(lattice(V(0, 1.0, 1.55), V(0, 11.5, 1.55), 0.22, 0.008, 'silver'), box(V(0, 6.2, 1.55), 0.24, 0.24, 0.24, 'gold'), box(V(0, 11.6, 1.55), 0.2, 0.2, 0.2, 'gold'));
  // ---- the three radio antennas, 10 m each, at wide angles to one another
  const foot = V(0.75, -0.55, 1.75);
  for (const [x, y, z] of [[0.8, -0.55, 0.22], [-0.25, -0.75, -0.62], [0.32, -0.72, 0.62]] as const) add(rod(foot, foot.clone().addScaledVector(V(x, y, z).normalize(), 10), 0.03, 'metal')); // thicker than the wire, or they break into dots

  return k.bake(craft);
}
