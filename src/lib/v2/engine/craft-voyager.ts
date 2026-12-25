// Voyager, drawn by us. Sizes as published (NASA's space science data archive, 1977-084A): the dish is 3.66 m across,
// the ten-sided body 1.78 m across and 0.47 m high, the science boom 2.5 m, the magnetometer boom 13 m, the two whip
// antennas 10 m, and each of the three power units 0.41 m by 0.51 m. The record is a 12-inch disc. Where a part sits
// and what the smaller ones look like follow NASA's photographs of the craft (PIA21735, PIA21477) and are ours.
//
// The frame: +z is the way the dish points (home), and the body's middle is the origin.
import * as THREE from 'three/webgpu';
import type { Kit } from './craft-kit';

export function drawVoyager(k: Kit): THREE.Group {
  const { V, rod, drum, box, lattice, mesh } = k;
  const craft = new THREE.Group();
  const add = (...o: THREE.Object3D[]) => craft.add(...o);

  // ---- the body: ten sides in black blankets, with slatted panels that let heat out
  const R = 0.89, H = 0.47, flat = R * Math.cos(Math.PI / 10);
  const bus = mesh(new THREE.CylinderGeometry(R, R, H, 10, 1), 'blanket');
  bus.rotation.x = Math.PI / 2;
  add(bus);
  const side = (i: number) => ((i + 0.5) / 10) * 2 * Math.PI;
  const corner = (i: number, z: number, r = R) => V(r * Math.sin((i / 10) * 2 * Math.PI), r * Math.cos((i / 10) * 2 * Math.PI), z);
  for (let i = 0; i < 10; i++) {
    for (const z of [-H / 2, H / 2]) add(rod(corner(i, z), corner(i + 1, z), 0.012));
    add(rod(corner(i, -H / 2), corner(i, H / 2), 0.008));
  }
  /** something fixed flat on one of the ten sides */
  const onSide = (i: number, o: THREE.Object3D, out = 0.012) => {
    const a = side(i);
    o.position.set(Math.sin(a) * (flat + out), Math.cos(a) * (flat + out), 0);
    o.rotation.z = -a;
    add(o);
  };
  for (const i of [1, 4, 7]) onSide(i, box(V(0, 0, 0), 0.42, 0.016, 0.36, 'louvre'));
  for (const i of [2, 8]) onSide(i, box(V(0, 0, 0), 0.34, 0.03, 0.3, 'silver'));
  // gold blankets on two of the sides, and over the top of the body between the struts
  for (const i of [0, 5]) onSide(i, box(V(0, 0, 0), 0.4, 0.014, 0.4, 'gold'));
  // the Golden Record, on its side of the body
  const record = mesh(new THREE.CylinderGeometry(0.152, 0.152, 0.012, 64), 'record');
  record.userData.keep = true;
  onSide(9, record, 0.02);
  const hub = drum(V(0, 0, 0), V(0, 0.012, 0), 0.022, 'silver');
  onSide(9, hub, 0.03);

  // ---- the dish on its struts, with the small mirror that faces into it
  const base = 0.62, depth = 0.52, radius = 1.83;
  const bowl = k.dish(radius, depth, { struts: [30, 150, 270], from: 0.2, to: 1.3, mirror: 0.22 });
  bowl.position.z = base;
  add(bowl);
  add(drum(V(0, 0, H / 2), V(0, 0, H / 2 + 0.1), 0.36, 'dark'));
  const at = (deg: number, r: number, z: number) => { const a = (deg * Math.PI) / 180; return V(r * Math.sin(a), r * Math.cos(a), z); };
  for (let i = 0; i < 8; i++) add(rod(at(i * 45 + 8, R * 0.92, H / 2), at(i * 45 + 30, 0.82, base + 0.11), 0.014));
  const ring = mesh(new THREE.TorusGeometry(0.84, 0.03, 8, 64), 'dark');
  ring.position.z = base + 0.09;
  add(ring);
  const mirrorZ = base + 1.28;
  for (const a of [30, 150, 270]) add(rod(at(a, 1.3, base + depth * (1.3 / radius) ** 2), at(a, 0.2, mirrorZ), 0.016));
  add(drum(V(0, 0, mirrorZ - 0.03), V(0, 0, mirrorZ + 0.05), 0.22, 'gold'));
  add(drum(V(0, 0, base), V(0, 0, base + 0.42), 0.1, 'white'), drum(V(0, 0, base + 0.42), V(0, 0, base + 0.5), 0.14, 'gold'));

  // ---- under the body: the tank in its gold blanket, and small thrusters
  const tank = mesh(new THREE.SphereGeometry(0.36, 48, 32), 'gold');
  tank.position.z = -H / 2 - 0.34;
  add(tank);
  for (let i = 0; i < 6; i++) add(rod(at(i * 60, 0.62, -H / 2), at(i * 60 + 30, 0.34, -H / 2 - 0.42), 0.014, 'dark'));
  for (const a of [45, 135, 225, 315]) add(rod(at(a, 0.7, -H / 2), at(a, 0.86, -H / 2 - 0.16), 0.014), drum(at(a, 0.86, -H / 2 - 0.16), at(a, 0.9, -H / 2 - 0.26), 0.03, 'gold', 12));

  // ---- the science boom, 2.5 m, with the platform the cameras turn on
  const sTip = V(-R - 2.3, 0.55, -0.1);
  add(lattice(V(-R * 0.9, 0.18, 0), sTip, 0.24, 0.012));
  add(box(sTip.clone().add(V(-0.16, 0, 0)), 0.34, 0.3, 0.34, 'silver'));
  // the two cameras, narrow and wide, and the instruments beside them
  for (const [y, len, r] of [[0.22, 0.78, 0.11], [-0.18, 0.4, 0.08]] as const) {
    const from = sTip.clone().add(V(-0.3, y, -0.2)), to = from.clone().add(V(0, 0, len));
    add(drum(from, to, r, 'silver'), drum(to, to.clone().add(V(0, 0, 0.03)), r * 0.82, 'glass'));
  }
  add(box(sTip.clone().add(V(-0.45, 0.02, 0.05)), 0.24, 0.2, 0.28, 'white'), drum(sTip.clone().add(V(0.02, -0.18, -0.1)), sTip.clone().add(V(0.02, -0.46, -0.1)), 0.09, 'gold'));

  // ---- the three power units, one behind the other on their own boom
  const out = V(1, 0.14, -0.12).normalize(), root = V(R * 0.95, 0.1, -0.05);
  add(lattice(root, root.clone().addScaledVector(out, 0.75), 0.2, 0.012));
  for (let i = 0; i < 3; i++) {
    const a = root.clone().addScaledVector(out, 0.75 + i * 0.57), b = a.clone().addScaledVector(out, 0.51);
    add(drum(a, b, 0.14, 'dark'), rod(b, b.clone().addScaledVector(out, 0.06), 0.05));
    // fins round each, out to its full 0.41 m
    const s = new THREE.Vector3().crossVectors(out, V(0, 1, 0)).normalize(), t = new THREE.Vector3().crossVectors(out, s);
    for (let f = 0; f < 8; f++) {
      const way = s.clone().multiplyScalar(Math.cos((f * Math.PI) / 4)).addScaledVector(t, Math.sin((f * Math.PI) / 4));
      const fin = box(V(0, 0, 0), 0.066, 0.47, 0.012, 'metal');
      fin.position.copy(a).add(b).multiplyScalar(0.5).addScaledVector(way, 0.172);
      fin.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(way, out, new THREE.Vector3().crossVectors(way, out)));
      add(fin);
    }
  }

  // ---- the long thin boom for measuring magnetic fields, 13 m, with one sensor part way and one at the end
  const far = V(-0.32, -0.93, -0.17).normalize(), start = V(-0.35, -R * 0.8, -0.1), end = start.clone().addScaledVector(far, 13);
  add(lattice(start, end, 0.2, 0.0075));
  add(box(end, 0.18, 0.18, 0.18, 'silver'), box(start.clone().lerp(end, 0.55), 0.16, 0.16, 0.16, 'gold'));

  // ---- the two 10 m whip antennas, at a right angle to each other
  const foot = V(0.1, -R * 0.82, -H / 2);
  add(box(foot, 0.2, 0.16, 0.16, 'metal'));
  for (const x of [1, -1]) add(rod(foot, foot.clone().addScaledVector(V(x, -0.62, -0.78).normalize(), 10), 0.011, 'silver'));

  return k.bake(craft);
}
