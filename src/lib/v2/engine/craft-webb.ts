// The James Webb Space Telescope, drawn by us. Sizes as published by NASA: the sunshield is 21.197 m by 14.162 m in five
// layers, the main mirror 6.5 m across in 18 six-sided segments of 1.32 m, and the small mirror 0.74 m. Where the parts
// sit, and everything smaller, follows NASA's photographs and diagrams of the telescope and is ours.
//
// The frame: +z is towards the Sun, +y is the way the telescope looks, and x is across.
import * as THREE from 'three/webgpu';
import type { Kit } from './craft-kit';

/** the sunshield's outline, seen from the Sun */
const SHIELD: [number, number][] = [[0, 10.6], [7.08, 2.6], [7.08, -2.6], [0, -10.6], [-7.08, -2.6], [-7.08, 2.6]];

export function drawWebb(k: Kit): THREE.Group {
  const { V, rod, drum, box, mesh } = k;
  const craft = new THREE.Group();
  const add = (...o: THREE.Object3D[]) => craft.add(...o);
  /** where the middle layer of the shield lies, and the middle of the main mirror */
  const zs = 1.9, zm = -2.3;

  // ---- the five layers of the sunshield, drawn further apart at their edges than in the middle. The one facing the Sun
  // is the pink-purple of its silicon coating, the rest are silver
  for (let i = 0; i < 5; i++) {
    const scale = 0.95 + i * 0.0125, at: number[] = [];
    const mid = zs + (i - 2) * 0.13;
    const rim = SHIELD.map(([x, y]) => [x * scale, y * scale, zs + (i - 2) * 0.55]);
    for (let e = 0; e < 6; e++) {
      const a = rim[e], b = rim[(e + 1) % 6];
      at.push(0, 0, mid, ...a, ...b);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((at.length / 3) * 2).fill(0), 2));
    g.computeVertexNormals();
    g.setIndex([...Array(at.length / 3).keys()]);
    add(mesh(g, i === 4 ? 'kapton' : 'film'));
    // each layer's own edge, so that the five can be told apart
    for (let e = 0; e < 6; e++) add(rod(V(...(rim[e] as [number, number, number])), V(...(rim[(e + 1) % 6] as [number, number, number])), 0.022, 'edge'));
  }
  const tip = (e: number) => V(SHIELD[e][0], SHIELD[e][1], zs);
    for (const e of [0, 1, 2, 3, 4, 5]) add(rod(V(0, 0, zs - 0.75), tip(e).setZ(zs - 0.6), 0.05, 'dark'));

  // ---- the main mirror: two rings of six-sided segments round an open middle, each tipped a little inwards
  const flat = 1.285, pitch = 1.335, curve = 15.9;
  const places: [number, number][] = [];
  for (let i = 0; i < 6; i++) {
    // (columns stand upright, so that the two outer ones are the wings that folded back for launch)
    const a = (i * 60 * Math.PI) / 180, b = ((30 + i * 60) * Math.PI) / 180;
    places.push([pitch * Math.sin(a), pitch * Math.cos(a)], [2 * pitch * Math.sin(a), 2 * pitch * Math.cos(a)], [Math.sqrt(3) * pitch * Math.sin(b), Math.sqrt(3) * pitch * Math.cos(b)]);
  }
  for (const [x, z] of places) {
    const up = V(-x / curve, 1, -z / curve).normalize(), y = (x * x + z * z) / (2 * curve);
    const seg = mesh(new THREE.CylinderGeometry(flat / Math.sqrt(3), flat / Math.sqrt(3), 0.07, 6, 1), 'mirror');
    const back = mesh(new THREE.CylinderGeometry(flat / Math.sqrt(3), flat / Math.sqrt(3), 0.16, 6, 1), 'dark');
    for (const [m, d] of [[seg, 0], [back, -0.12]] as const) {
      m.quaternion.setFromUnitVectors(V(0, 1, 0), up).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI / 6));
      m.position.set(x, y + d, zm + z);
      add(m);
    }
  }
  // the black hood of the instruments' mirrors, standing in the middle
  const hood = mesh(new THREE.CylinderGeometry(0.22, 0.48, 1.3, 4, 1), 'dark');
  hood.position.set(0, 0.65, zm);
  add(hood);

  // ---- the small mirror, 7 m out in front, on three legs
  const out = 7.2, second = V(0, out, zm);
  add(drum(V(0, out - 0.06, zm), V(0, out + 0.02, zm), 0.37, 'mirror'), drum(V(0, out + 0.02, zm), V(0, out + 0.24, zm), 0.4, 'dark'));
  // one leg straight up and two below, each 30 degrees from straight down (NASA's face-on diagram of the telescope)
  for (const [x, z] of [[0, -3.3], [1.65, 2.86], [-1.65, 2.86]] as const) add(rod(V(x, (x * x + z * z) / (2 * curve), zm + z), second.clone().add(V(x * 0.06, 0.12, z * 0.06)), 0.07, 'dark'));

  // ---- behind the mirror: its frame, the box of instruments, and the tower down through the shield
  add(box(V(0, -0.5, zm), 3.8, 0.45, 3.6, 'dark'), box(V(0, -1.45, zm + 0.2), 2.4, 1.5, 2.4, 'blanket'), box(V(0, -2.25, zm - 0.1), 2, 0.12, 2.8, 'silver'));
  add(drum(V(0, -0.9, zm + 1.6), V(0, -0.3, zs - 0.6), 0.55, 'blanket', 8));
  for (const x of [-1.6, 1.6]) add(rod(V(x, -0.55, zm + 1.5), V(x * 0.3, -0.3, zs - 0.6), 0.07, 'dark'));

  // ---- on the Sun's side: the body that runs the craft, its solar panels, and the dish that talks to the Earth
  add(box(V(0, 0, zs + 1.75), 3.4, 3.5, 1.5, 'dark'), box(V(0, 0, zs + 2.54), 3.1, 3.2, 0.1, 'foil'));
  const panels = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const cell = box(V(0, -0.6 - i * 1.19, 0), 2.3, 1.15, 0.06, 'cells');
    panels.add(cell);
  }
  panels.position.set(0, -1.8, zs + 2.3);
  panels.rotation.x = -0.35;
  add(panels);
  const antenna = k.dish(0.33, 0.1, { struts: [], from: 0, to: 0, mirror: 0.05 });
  antenna.position.set(1.0, 1.5, zs + 2.9);
  add(antenna, rod(V(1.0, 1.5, zs + 2.5), V(1.0, 1.5, zs + 2.9), 0.05));

  return k.bake(craft);
}
