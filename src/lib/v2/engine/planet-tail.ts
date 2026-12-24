// The hydrogen GJ 436 b is losing: a head bigger than its star and a tail trailing round the orbit.
// Hubble sees it in ultraviolet light; eyes would not. The reach is from a model fitted to those readings,
// the shape, streaks and colour are an artist's impression.
import * as THREE from 'three/webgpu';
import { uniform, instancedBufferAttribute, float, vec2, vec3, vec4, fract, cos, sin, atan, dot, max, pow, exp, sqrt, step, mix, smoothstep, uv, texture, screenUV, positionGeometry, length, cameraPosition, modelWorldMatrix, modelViewMatrix, normalView, positionViewDirection, positionLocal, normalLocal } from 'three/tsl';

type N = any; // TSL's own node types do not keep their methods through helpers

/** orbit and planet in the group's own units; the orbit lies in the x-z plane round the star at the middle */
export function planetTail(p: { orbit: number; planet: number; /** the star's radius, so that gas behind it is hidden */ star: number; /** nothing moves of itself, for Reduce motion */ still?: boolean; /** fewer motes on phones */ sharp?: boolean; /** false skips the look for a missing graphics card, for stills */ software?: boolean; /** metres in one of the module's units (the group is scaled by it) */ unit?: number }) {
  const unit = p.unit ?? 1;
  const group = new THREE.Group();
  // The gas is soft, so it is drawn small and laid over the view: a quarter of the dots, or a ninth on phones
  const gas = new THREE.Scene(), target = new THREE.RenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 /* a smooth edge where the planet hides the gas behind it */ });
  const thinned = uniform(1); // each mote's strength, raised when fewer are drawn
  const sprites: { sprite: THREE.Sprite; all: number }[] = [];
  let shrink = p.sharp === false ? 3 : 2, light = false, slow = 0, last = 0;
  const clock = uniform(0), at = uniform(0); // seconds; the planet's angle round the orbit
  const R = p.orbit, k = p.planet / 3.65; // sizes below are in Earth radii
  let seed = 436;
  const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const bell = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
  const SWEEP = (150 * Math.PI) / 180; // about two fifths of the way round

  const C: N = vec3(cos(at).mul(R), 0, sin(at).mul(R)); // where the planet is
  const back: N = vec3(sin(at), 0, cos(at).negate()); // the way it has come
  const sun: N = vec3(cos(at).negate(), 0, sin(at).negate()); // towards its star
  const silver = (fresh: N) => (vec3(0.34, 0.54, 0.72) as N).add(vec3(0.34, 0.28, 0.2).mul(fresh));

  /** one mote, drawn out along the way it is going, so that the whole flows and nothing reads as a ball */
  const wisps = (n: number, place: N, going: N, long: N, wide: N, colour: N, opacity: (away: N) => N, /** how many widths off a mote must be before it is drawn */ clear = 1.2) => {
    const mat = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    mat.positionNode = place;
    const away: N = length((modelWorldMatrix as N).mul(vec4(place, 1)).xyz.sub(cameraPosition)).div(unit);
    const seen: N = (modelViewMatrix as N).mul(vec4(going, 0)).xy;
    mat.rotationNode = atan(seen.y, seen.x);
    // flow that points at the eye looks round, not long
    const sideways: N = length(seen).div(unit).div(length(going).max(0.0001)); // the group is scaled, and this is a share, not a size
    const draw: N = step(wide.mul(clear), away); // never one mote filling the eye
    // from far off each mote is drawn broader and fainter, so that the whole is smooth and no single one shows
    const soft: N = smoothstep(500, 3500, away).mul(p.sharp === false ? 2.2 : 1.6).add(1);
    mat.scaleNode = vec2(max(long.mul(sideways), wide.mul(soft)), wide.mul(soft)).mul(draw);
    const d: N = length((uv() as N).sub(0.5));
    mat.colorNode = colour;
    mat.opacityNode = exp(d.mul(d).mul(-18)).mul(smoothstep(0.5, 0.3, d)).mul(opacity(away)).mul(thinned).mul(smoothstep(wide.mul(clear), wide.mul(clear * 3.5), away)).div(pow(soft, float(0.85)));
    const sprite = new THREE.Sprite(mat);
    sprite.count = n;
    sprite.frustumCulled = false;
    sprites.push({ sprite, all: n });
    gas.add(sprite);
  };
  const fewer = (count: number) => (p.sharp === false ? Math.ceil(count * 0.35) : count);
  const data = (n: number, size: number, make: (i: number) => number[]): N => {
    const a = new Float32Array(n * size);
    for (let i = 0; i < n; i++) a.set(make(i), i * size);
    return instancedBufferAttribute(new THREE.InstancedBufferAttribute(a, size));
  };
  const still = (rate: number) => (p.still ? 0 : rate);
  /** a bell curve with its far stragglers gathered in, so the edges stay smooth */
  const near = () => Math.max(-1.9, Math.min(1.9, bell()));

  /** gas trailing round the orbit. `off` is out from the orbit and up; `reach` how far down the tail this kind goes */
  const trail = (count: number, clear: number, lane: (i: number) => { r: number; y: number; reach: number; wave: number; long: number; wide: number; grow: number; alpha: number; rate: number }) => {
    const n = fewer(count), thin = (count / n) ** 0.6;
    const all = Array.from({ length: n }, (_, i) => ({ ...lane(i), s: random() ** 1.15, jr: near(), jy: near() }));
    const from: N = data(n, 4, (i) => [all[i].s, all[i].r + all[i].jr, all[i].y + all[i].jy, all[i].reach]);
    const soft = p.sharp === false ? 1.8 : 1; // fewer motes must each be broader, or they show as knots
    const look: N = data(n, 4, (i) => [all[i].long * k * soft ** 0.5, all[i].wide * k * soft, all[i].grow * k, (all[i].alpha / soft ** 0.7) * thin * Math.exp(-0.25 * (all[i].jr ** 2 + all[i].jy ** 2))]);
    const own: N = data(n, 2, (i) => [all[i].rate, all[i].wave]);
    const s: N = fract(from.x.add(clock.mul(own.x)));
    const down: N = s.mul(from.w);
    const angle: N = at.sub(down.mul(SWEEP));
    const spread: N = down.mul(5).add(1).mul(smoothstep(0, 0.05, down).mul(0.75).add(0.25)); // narrow where it leaves the planet
    const sway: N = sin(down.mul(38).add(own.y)).mul(2.2);
    const radius: N = float(R).mul(pow(down, float(1.4)).mul(0.22).add(1)).add(from.y.add(sway).mul(spread).mul(k));
    const place: N = (vec3 as N)(cos(angle).mul(radius), from.z.mul(spread).mul(k), sin(angle).mul(radius));
    const going: N = (vec3 as N)(sin(angle), cos(down.mul(38).add(own.y)).mul(0.06), cos(angle).negate());
    const grown: N = down.mul(look.z).add(1);
    wisps(n, place, going, look.x.mul(grown), look.y.mul(grown), silver(float(1).sub(down)), (away) =>
      smoothstep(0, 0.012, s).mul(smoothstep(1, 0.45, s)).mul(pow(float(1).sub(down.mul(0.8)), float(1.5))).mul(look.w)
        .mul(mix(float(0.07), float(1), smoothstep(60, 1400, away))), clear); // close in, hundreds stand one behind another
  };
  // the broad body of the tail: faint and deep
  trail(6000, 6, () => ({ r: near() * 12, y: near() * 7, reach: 1, wave: random() * 6, long: 46 + random() * 30, wide: 11 + random() * 8, grow: 3.5, alpha: 0.034, rate: still(0.012) }));
  // strands within it, each keeping its own lane
  const lanes = Array.from({ length: 26 }, () => ({ r: near() * 9, y: near() * 5, reach: 0.4 + random() * 0.6, wave: random() * 6 }));
  trail(12000, 1.6, (i) => {
    const l = lanes[i % lanes.length];
    return { ...l, long: 14 + random() * 14, wide: 1.6 + random() * 1.8, grow: 3, alpha: 0.14, rate: still(0.012 / l.reach) };
  });

  // the head: a cloud wider than the star, one smooth glow, seen for what it is only from far off
  {
    const mat = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const middle: N = C.add(back.mul(18 * k));
    mat.positionNode = middle;
    mat.scaleNode = float(190 * k);
    const d: N = length((uv() as N).sub(0.5));
    mat.colorNode = silver(float(0.2));
    mat.opacityNode = exp(d.mul(d).mul(-20)).mul(smoothstep(0.5, 0.3, d)).mul(0.16)
      .mul(smoothstep(300, 1500, length((modelWorldMatrix as N).mul(vec4(middle, 1)).xyz.sub(cameraPosition)).div(unit)));
    const glow = new THREE.Sprite(mat);
    glow.frustumCulled = false;
    gas.add(glow);
  }

  // lifting off the planet on every side, most on the day side, and swept back into the tail
  {
    const n = fewer(2600), thin = (2600 / n) ** 0.6;
    const starts = Array.from({ length: n }, () => {
      const y = random() * 2 - 1, a = random() * 6.2832, q = Math.sqrt(1 - y * y);
      return [q * Math.cos(a), y, q * Math.sin(a), random()];
    });
    const from: N = data(n, 4, (i) => starts[i]);
    const own: N = data(n, 3, () => [random(), 0.6 + random() * 0.8, random()]);
    const s: N = fract(own.x.add(clock.mul(still(0.11)).mul(own.y)));
    const world: N = from.xyz; // the point on the planet it leaves from, in the orbit's own directions
    const out: N = world.add(sun.mul(0.2)).normalize();
    const lift: N = float(1.04).add(s.mul(own.y).mul(1.7));
    const sweep: N = s.mul(s).mul(58 * k);
    // swept back along the orbit, leaning away from the star
    const lean: N = sun.negate().mul(sweep.mul(0.2));
    const place: N = C.add(out.mul(lift.mul(p.planet))).add(back.mul(sweep)).add(lean);
    const going: N = out.mul(1.7 * p.planet).add(back.sub(sun.mul(0.4)).mul(s.mul(116 * k)));
    const wide: N = s.mul(1.7).add(0.3).mul(k);
    const lit: N = pow(dot(world, sun).mul(0.5).add(0.5).clamp(0, 1), float(2)).mul(0.93).add(0.07);
    wisps(n, place, going, wide.mul(s.mul(5).add(11)), wide, silver(float(1).sub(s)), () =>
      smoothstep(0, 0.06, s).mul(pow(float(1).sub(s), float(1.3))).mul(lit).mul(own.z.mul(0.7).add(0.3)).mul(0.085 * thin));
  }

  // one soft glow under the strokes, drawn out the way the gas is swept
  {
    const mat = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const trailing: N = back.sub(sun.mul(0.2)).normalize();
    const middle: N = C.add(trailing.mul(2.4 * p.planet));
    mat.positionNode = middle;
    const seen: N = (modelViewMatrix as N).mul(vec4(trailing, 0)).xy;
    mat.rotationNode = atan(seen.y, seen.x);
    mat.scaleNode = vec2(max(float(17 * p.planet).mul(length(seen).div(unit)), float(7 * p.planet)), float(7 * p.planet));
    const d: N = length((uv() as N).sub(0.5));
    mat.colorNode = silver(float(0.5));
    mat.opacityNode = exp(d.mul(d).mul(-17)).mul(smoothstep(0.5, 0.3, d)).mul(0.11);
    const glow = new THREE.Sprite(mat);
    glow.frustumCulled = false;
    gas.add(glow);
  }

  // and a thin shell of glow about it, through which it shows
  {
    const mat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const facing: N = (normalView as N).dot(positionViewDirection).abs();
    const rim: N = sqrt(float(1).sub(float(1 / 1.2 ** 2))); // where the planet's edge falls within the shell
    const halo: N = pow(smoothstep(0, rim, facing), float(3.2)).mul(mix(float(1), float(0.3), smoothstep(rim, rim.add(0.12), facing)));
    const lit: N = pow(dot(normalLocal as N, sun).mul(0.5).add(0.5).clamp(0, 1), float(2.6)).mul(0.96).add(0.04);
    mat.colorNode = silver(float(0.6));
    mat.opacityNode = halo.mul(lit).mul(0.55);
    const shell = new THREE.Mesh(new THREE.SphereGeometry(p.planet * 1.2, 96, 64), mat);
    mat.positionNode = (positionLocal as N).add(C);
    shell.frustumCulled = false;
    gas.add(shell);
  }

  let starCover: THREE.Sprite;
  // the planet and its star in the small picture: black, but they hide what is behind them
  {
    const dark = new THREE.MeshBasicNodeMaterial();
    dark.colorNode = vec3(0, 0, 0);
    const planet = new THREE.Mesh(new THREE.SphereGeometry(p.planet, 48, 32), dark);
    dark.positionNode = (positionLocal as N).add(vec3(0, 0, 0));
    const body = dark.clone();
    body.colorNode = vec3(0, 0, 0);
    body.positionNode = (positionLocal as N).add(C);
    planet.material = body;
    planet.frustumCulled = false;
    planet.renderOrder = -1;
    // The star hides with a flat disc that faces the camera, as the star itself is drawn close up: a ball seen towards
    // the side of the view comes out wider than that disc, and would cut the tail square some way short of it
    const cover = new THREE.SpriteNodeMaterial({ depthWrite: true });
    cover.colorNode = vec4(0, 0, 0, 1);
    cover.opacityNode = step(length((uv() as N).sub(0.5)), 0.5);
    cover.alphaTest = 0.5;
    const star = new THREE.Sprite(cover);
    starCover = star;
    star.renderOrder = -1;
    star.frustumCulled = false;
    gas.add(planet, star);
  }
  // the small picture, added to the view
  const veil = new THREE.MeshBasicNodeMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending });
  veil.vertexNode = vec4((positionGeometry as N).xy, 0, 1);
  veil.colorNode = (texture(target.texture, screenUV) as N).rgb;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), veil);
  screen.frustumCulled = false;
  screen.renderOrder = 10;
  group.add(screen);

  /** half the motes and a smaller picture, for a device that cannot keep up */
  const lighten = () => {
    if (light) return;
    light = true;
    shrink += 1;
    thinned.value = 1.5;
    for (const s of sprites) s.sprite.count = Math.ceil(s.all * 0.5);
  };
  // a phone starts on the lighter version: it keeps the gas to under twice the frame time
  if (p.sharp === false) lighten();
  let looked = p.software === false;
  /** a computer drawing without a graphics card starts on the lightest version, before any slow frame */
  const look = (renderer: THREE.WebGPURenderer) => {
    looked = true;
    const gl = (renderer.backend as unknown as { gl?: WebGL2RenderingContext }).gl;
    if (!gl) return;
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    if (!/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name)) return;
    lighten();
    for (const s of sprites) s.sprite.count = Math.ceil(s.all * 0.2);
    shrink = 5;
    thinned.value = 2.2;
  };
  const size = new THREE.Vector2(), clear = new THREE.Color();

  return {
    group,
    lighten,
    get light() { return light; },
    /** draw the gas, before the view itself is drawn. It drops to the lighter version by itself if frames run slow */
    prepare(renderer: THREE.WebGPURenderer, camera: THREE.Camera, now = performance.now()) {
      if (!group.visible) { last = 0; return; }
      if (!looked) look(renderer);
      // a second and a half of frames under 30 a second, not one stumble
      if (last) slow = Math.max(0, slow + (now - last > 34 ? 1 : -1));
      last = now;
      if (slow > 45) lighten();
      renderer.getDrawingBufferSize(size);
      // never under 200 across, or the gas breaks into knots on a small screen
      const by = Math.max(1, Math.min(shrink, size.x / 200));
      const w = Math.round(size.x / by), h = Math.round(size.y / by);
      if (target.width !== w || target.height !== h) target.setSize(w, h);
      // a planet's surface is painted tile by tile and can leave the card clipping to its last tile: clip to the whole
      // picture, or only that tile is wiped and the gas piles up in squares
      target.scissorTest = true;
      target.scissor.set(0, 0, w, h);
      group.updateWorldMatrix(true, false);
      group.matrixWorld.decompose(gas.position, gas.quaternion, gas.scale);
      // as wide as the star looks from here: its radius over the length of the line that just grazes it
      const far = camera.position.distanceTo(gas.position) / unit;
      starCover.scale.setScalar(2 * far * Math.tan(Math.asin(Math.min(0.95, p.star / Math.max(p.star, far)))));
      const was = renderer.getRenderTarget(), alpha = renderer.getClearAlpha();
      renderer.getClearColor(clear);
      renderer.setClearColor(0x000000, 1);
      renderer.setRenderTarget(target);
      const byHand = renderer.autoClear;
      renderer.autoClear = true; // the view clears by hand, so this picture must ask, or the gas piles up frame on frame
      renderer.render(gas, camera);
      renderer.autoClear = byHand;
      renderer.setRenderTarget(was);
      renderer.setClearColor(clear, alpha);
    },
    /** where the planet is round its orbit (radians), and the seconds gone */
    update(planetAngle: number, seconds: number) { at.value = planetAngle; clock.value = seconds; },
    /** where on the orbit the planet must sit to be at the head */
    place(planetAngle: number, out = new THREE.Vector3()) { return out.set(Math.cos(planetAngle) * R, 0, Math.sin(planetAngle) * R); },
    dispose() {
      for (const from of [gas, group]) from.traverse((o) => { ((o as THREE.Mesh).material as THREE.Material | undefined)?.dispose(); if (o instanceof THREE.Mesh) o.geometry.dispose(); });
      target.dispose();
    },
  };
}
