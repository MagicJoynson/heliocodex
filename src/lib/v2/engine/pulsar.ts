// A pulsar: the spinning core left by an exploded star, as an artist's impression. No pulsar has ever been seen as more
// than a point. The spin period is measured; the size (taken as typical), the hot caps, the field lines, the beams and
// how far they lean from the spin are a drawing. The spin is shown far slower than it is, and nothing flashes: a beam
// that sweeps your way brightens the glow over about a second, at most twice a turn.
import * as THREE from 'three/webgpu';
import { uv, uniform, float, vec4, vec3, mix, smoothstep, exp, sin, cos, atan, normalView, positionViewDirection, positionLocal, screenUV, min } from 'three/tsl';
import { norm, cross, type V3 } from './vec';

/** seconds for one turn as shown */
export const SHOWN_TURN_S = 8;
/** how far from its middle, in its own radii, it is best seen from */
export const PULSAR_STAND = 26;
/** how far the magnetic axis is drawn leaning from the spin axis, radians */
const LEAN = 0.62;

export function pulsarNote(periodMs: number, still: boolean): string {
  const turns = 1000 / periodMs;
  const slower = Number((turns * SHOWN_TURN_S).toPrecision(2)).toLocaleString('en-GB');
  const spin = still ? `It turns ${Math.round(turns)} times a second; here it is held still` : `It turns ${Math.round(turns)} times a second, shown here ${slower} times slower`;
  return `The first planets confirmed beyond the Sun circle this dead star. An artist’s impression. ${spin}. The beams are radio waves, which eyes cannot see`;
}

export function createPulsar(o: { radiusM: number; axis: V3; still?: boolean }) {
  const R = o.radiusM;
  const group = new THREE.Group();
  // the frame that turns: y along the spin axis
  const axis = new THREE.Vector3(...o.axis).normalize();
  const tilted = new THREE.Group();
  tilted.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis);
  const spin = new THREE.Group(), magnet = new THREE.Group();
  magnet.rotation.z = LEAN;
  spin.add(magnet);
  tilted.add(spin);
  group.add(tilted);
  const add = (into: THREE.Object3D, obj: THREE.Object3D) => { obj.frustumCulled = false; into.add(obj); return obj; };

  // the star itself: blue-white, darker to the rim, hottest round its two magnetic poles, with a faint unevenness that
  // shows it turning
  const skin = new THREE.MeshBasicNodeMaterial();
  {
    const p = (positionLocal as any).normalize();
    const mu = (normalView as any).dot(positionViewDirection).clamp(0, 1);
    const cap = smoothstep(0.9, 0.99, p.y.abs());
    const lon = atan(p.z, p.x);
    const uneven = sin(lon.mul(3).add(p.y.mul(5))).mul(cos(p.y.mul(9).sub(lon.mul(2)))).mul(0.06);
    const face = mix(vec3(0.3, 0.45, 0.85), vec3(0.78, 0.86, 1.05), mu.pow(0.7)).mul(float(1).add(uneven));
    skin.colorNode = vec4(mix(face, vec3(1.5, 1.6, 1.75), cap), 1);
  }
  const ball = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 64), skin);
  add(magnet, ball);

  // the field: loops from pole to pole, r = L sin² of the angle from the magnetic axis
  const pts: number[] = [];
  for (const [L, count, turn] of [[2.2, 8, 0], [3.8, 8, 0.39], [6.5, 6, 0.2]] as const) {
    const from = Math.asin(Math.sqrt(1 / L));
    for (let k = 0; k < count; k++) {
      const lon = (k / count) * 2 * Math.PI + turn;
      const at = (i: number) => {
        const th = from + ((Math.PI - 2 * from) * i) / 64, r = R * L * Math.sin(th) ** 2;
        return [r * Math.sin(th) * Math.cos(lon), r * Math.cos(th), r * Math.sin(th) * Math.sin(lon)];
      };
      for (let i = 0; i < 64; i++) pts.push(...at(i), ...at(i + 1));
    }
  }
  const loops = new THREE.BufferGeometry();
  loops.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const field = new THREE.LineSegments(loops, new THREE.LineBasicNodeMaterial({ color: 0x6f8fd8, transparent: true, opacity: 0.34, depthWrite: false, blending: THREE.AdditiveBlending }));
  add(magnet, field);

  // the two beams, out along the magnetic axis: soft cones, bright at the root and fading to nothing
  const LONG = 110 * R, WIDE = 13 * R;
  // fainter towards the top and bottom of the screen, where the words and buttons are
  const clear = mix(float(0.12), float(1), smoothstep(0.02, 0.32, min(screenUV.y, float(1).sub(screenUV.y))));
  for (const way of [1, -1]) {
    for (const [width, strength, colour] of [[1, 0.34, [0.34, 0.5, 1]], [0.34, 0.55, [0.7, 0.82, 1]]] as const) {
      const mat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
      const along = (uv() as any).y; // 0 at the far end, 1 at the root
      const face = (normalView as any).dot(positionViewDirection).abs();
      mat.colorNode = vec4(vec3(...colour), along.pow(2.2).mul(face.pow(2)).mul(smoothstep(1, 0.985, along)).mul(strength).mul(clear));
      const cone = new THREE.CylinderGeometry(0.3 * R * width, WIDE * width, LONG, 64, 48, true);
      // (its narrow end, which is uv.y = 1, is turned down to the pole)
      cone.rotateX(Math.PI);
      cone.translate(0, LONG / 2 + 0.95 * R, 0);
      const beam = new THREE.Mesh(cone, mat);
      if (way < 0) beam.rotation.x = Math.PI;
      add(magnet, beam);
    }
  }

  // the glare, which keeps a size on screen from however far, as a star's does
  const flare = uniform(1) as any;
  const haze = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  {
    const r = (uv() as any).sub(0.5).mul(2).length();
    const fade = exp(r.mul(-7)).mul(0.55).add(exp(r.mul(-30)).mul(0.6)).mul(float(1).sub(smoothstep(0.7, 1, r)));
    haze.colorNode = (vec4 as any)(vec3(0.62, 0.74, 1), fade.mul(flare));
  }
  const glare = new THREE.Sprite(haze);
  add(group, glare);

  const pole = new THREE.Vector3(), eye = new THREE.Vector3(), q = new THREE.Quaternion();
  // held still, it is turned so that the beams lie across the view from where one arrives
  const across = new THREE.Vector3(...norm(cross(o.axis, [0, 1, 0])));
  return {
    group,
    /** `rel` is its middle minus the camera, in metres */
    update(rel: V3, pxPerRad: number) {
      const far = Math.hypot(...rel);
      spin.rotation.y = o.still ? 0.9 : ((performance.now() / 1000) / SHOWN_TURN_S) * 2 * Math.PI;
      // how nearly a beam points at you
      tilted.updateMatrixWorld(true);
      magnet.getWorldQuaternion(q);
      pole.set(0, 1, 0).applyQuaternion(q);
      eye.set(-rel[0], -rel[1], -rel[2]).normalize();
      const aim = o.still ? 0 : THREE.MathUtils.smoothstep(Math.abs(pole.dot(eye)), Math.cos(0.6), Math.cos(0.1));
      flare.value = 0.8 + 0.5 * aim;
      glare.scale.setScalar(Math.max(R * 9, (60 / pxPerRad) * far));
      // the loops and beams are too small to be anything from far off
      field.visible = (R / far) * pxPerRad > 1.5;
    },
    across,
  };
}
