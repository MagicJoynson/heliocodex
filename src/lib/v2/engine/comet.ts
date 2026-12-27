// Halley's Comet near the Sun: the cloud round the nucleus, its two tails and a few jets. All of it is our drawing. What is
// measured is where the comet is, which way the Sun is and which way it is going: the gas tail points straight away from
// the Sun, and the dust tail bends back along the path already travelled.
import * as THREE from 'three/webgpu';
import { uv, uniform, vec3, vec4, float, exp, sin, dot, max, smoothstep } from 'three/tsl';
import { add, sub, scale, norm, cross, len, dot as dot3, type V3 } from './vec';

const SEGMENTS = 72;
/** metres: how long each tail is drawn. In 1986 they stretched millions of kilometres */
const GAS_LENGTH = 24e9, DUST_LENGTH = 13e9;

/** a strip that follows a curve and always turns its face to the camera (which stands at the origin) */
/** `solid` ones are hidden by the nucleus where they pass behind it */
function ribbon(colour: (along: any, across: any) => any, gain: { value: number }, solid = false) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array((SEGMENTS + 1) * 6), uvs = new Float32Array((SEGMENTS + 1) * 4), index: number[] = [];
  for (let i = 0; i <= SEGMENTS; i++) {
    uvs.set([i / SEGMENTS, 0, i / SEGMENTS, 1], i * 4);
    if (i < SEGMENTS) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(index);
  const mat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthTest: solid, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const along = uv().x, across = uv().y.sub(0.5).mul(2);
  mat.colorNode = vec4(colour(along, across).mul(gain as any), 1);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false; mesh.renderOrder = 3;
  const lay = (at: (s: number) => V3, wide: (s: number) => number) => {
    for (let i = 0; i <= SEGMENTS; i++) {
      // (more of the corners near the head, where the curve and the width change fastest)
      const s = (i / SEGMENTS) ** 1.6;
      const p = at(s), t = norm(sub(at(Math.min(1, s + 0.01)), at(Math.max(0, s - 0.01))));
      // (a jet seen end-on thins to nothing there, instead of folding over into a hook)
      const across = cross(t, norm(p)), side = scale(solid ? across : norm(across), wide(s));
      pos.set([...add(p, side), ...sub(p, side)], i * 6);
      uvs[i * 4] = uvs[i * 4 + 2] = s;
    }
    geo.attributes.position.needsUpdate = true; geo.attributes.uv.needsUpdate = true;
  };
  return { mesh, lay };
}

export function createComet() {
  const group = new THREE.Group();
  group.visible = false;
  const far = uniform(0), near = uniform(0), thin = uniform(1), mark = uniform(0);
  const soft = (across: any, sharp: number) => exp(across.mul(across).mul(-sharp)).mul(max(float(0), float(1).sub(across.mul(across))));
  // (the far end thins to nothing, sooner along some streams than others, so that no end is cut square)
  const fade = (along: any) => smoothstep(float(0), float(0.012), along).mul(float(1).sub(along).max(0).pow(2));
  const ragged = (along: any, across: any) => float(1).sub(smoothstep(sin(across.mul(13)).mul(0.12).add(0.5), float(0.98), along));
  // the gas: bluish, narrow and straight, drawn out into a few fine streams
  const gas = ribbon((a, c) => {
    const streams = sin(c.mul(19).add(sin(a.mul(23)).mul(1.4))).mul(sin(c.mul(7).sub(a.mul(31)))).mul(0.55).add(0.55).add(sin(c.mul(53).add(a.mul(11))).mul(0.2));
    return vec3(0.34, 0.55, 1).mul(soft(c, 5).mul(streams.max(0)).add(soft(c, 60).mul(0.3))).mul(fade(a)).mul(ragged(a, c)).mul(0.85).mul(thin);
  }, far);
  // the dust: pale yellow, broad and curved, with faint bands across it
  const dust = ribbon((a, c) => vec3(1, 0.86, 0.6).mul(soft(c.add(a.mul(0.25)), 2.6)).mul(sin(a.mul(46).add(c.mul(9))).mul(0.09).add(0.91)).mul(sin(c.mul(29).add(a.mul(5))).mul(0.07).add(0.93)).mul(fade(a)).mul(ragged(a, c)).mul(0.6).mul(thin), far);
  // close in: jets of gas and dust leaving the sunlit side
  const jets = [0, 1, 2].map(() => ribbon((a, c) => vec3(0.8, 0.82, 0.85).mul(soft(c, 3)).mul(fade(a)).mul(0.26), near, true));
  group.add(gas.mesh, dust.mesh, ...jets.map((j) => j.mesh));
  // a round glow, brightest at the middle and falling away with no edge: `tight` says how fast
  const head = (size: number, tight: number, tone: [number, number, number], gain: { value: number }, solid = false) => {
    const mat = new THREE.SpriteNodeMaterial({ transparent: true, depthTest: solid, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: false });
    const q = uv().sub(0.5).mul(2), r2 = dot(q, q), out = max(float(0), float(1).sub(r2));
    mat.colorNode = vec4(vec3(...tone).mul(out.mul(out).div(r2.mul(tight).add(1))).mul(gain as any).mul(solid || gain === mark ? float(1) : thin), 1);
    const s = new THREE.Sprite(mat);
    s.frustumCulled = false; s.renderOrder = 4; s.userData.size = size;
    group.add(s);
    return s;
  };
  // the coma, a cloud some hundreds of thousands of kilometres across, its bright heart, and the thin haze seen from inside it
  // (the haze sits at the nucleus, which hides it where it is in front: so the nucleus stays clear against it)
  const coma = head(7e8, 24, [0.5, 0.6, 0.66], far), heart = head(4e7, 12, [1, 0.98, 0.9], far), haze = head(9, 260, [0.048, 0.053, 0.06], near, true);
  // inside the cloud the nucleus is too small to see: a small bright point marks it until it takes over
  const core = head(20, 14, [0.8, 0.82, 0.8], mark);
  return {
    group,
    /** `rel` is the comet from the camera, `sun` the Sun from the camera and `going` the way the comet is moving */
    update(rel: V3, sun: V3, going: V3, pxPerRad: number): void {
      const away = norm(sub(rel, sun)), back = scale(norm(going), -1), d = len(rel);
      // the tails come up within a couple of times the Earth's distance from the Sun
      // and go as the view leaves the inner planets: from further off they are a few pixels at most, and at the distance
      // of the stars the strips are finer than the sums that place them, which left a pale shape over the Sun
      const lit = (1 - THREE.MathUtils.smoothstep(len(sub(rel, sun)) / 149_597_870_700, 1.8, 3)) * (1 - THREE.MathUtils.smoothstep(Math.log10(d), 11.4, 11.9));
      group.visible = lit > 0.001;
      if (!group.visible) return;
      // from close beside the nucleus the whole-comet shapes would be a wall of light, so they give way to jets and haze
      const out = THREE.MathUtils.smoothstep(Math.log10(d), 7.3, 9);
      far.value = lit * out; near.value = lit * (1 - out);
      // nearer than a few million kilometres each part fills more of the screen: thin it, or it burns out to white
      thin.value = (0.3 + 0.7 * THREE.MathUtils.smoothstep(Math.log10(d), 9, 10.3)) * (0.45 + 0.55 * THREE.MathUtils.smoothstep(Math.log10(d), 8, 9));
      if (far.value > 0.001) {
        // the dust lags: sideways from the line away from the Sun, towards where the comet has been
        const bend = norm(sub(back, scale(away, dot3(back, away))));
        gas.lay((s) => add(rel, scale(away, s * GAS_LENGTH)), (s) => 4e7 + s * 1.2e9);
        dust.lay((s) => add(rel, add(scale(away, s * DUST_LENGTH), scale(bend, s * s * DUST_LENGTH * 0.55))), (s) => 7e7 + s * 3e9);
      }
      const toSun = scale(away, -1), a = norm(cross(toSun, [0, 1, 0])), b = cross(toSun, a);
      jets.forEach((j, k) => {
        const dir = norm(add(toSun, add(scale(a, [0.5, -0.35, 0.05][k]), scale(b, [0.1, 0.3, -0.55][k]))));
        // (one pointing nearly at the eye, or away from it, would fold into a hook)
        j.mesh.visible = near.value > 0.001 && Math.abs(dot3(dir, norm(rel))) < 0.82;
        if (j.mesh.visible) j.lay((s) => add(rel, add(scale(dir, 3200 + s * 42_000), scale(away, s * s * 18_000))), (s) => 300 + s * 8000);
      });
      for (const s of [coma, heart]) { s.position.set(...rel); s.scale.setScalar(Math.max((s.userData.size as number) / d, (s === coma ? 40 : 9) / pxPerRad)); }
      mark.value = lit * (1 - out) * THREE.MathUtils.smoothstep(Math.log10(d), 5.6, 6.5);
      core.position.set(...rel); core.scale.setScalar((core.userData.size as number) / pxPerRad);
      haze.position.set(...rel); haze.scale.setScalar(9);
    },
  };
}
