/**
 * Room for heavy effects: glowing gas, and later black holes.
 *
 * The effect is marched into its own smaller picture, then laid over the sky before the planets and craft are drawn,
 * so anything near covers it without more work, and it goes through the same glow and edge smoothing as the rest.
 * While the view holds still, frames are added together so that it sharpens. How small and how coarse it is drawn
 * follows the time pictures really take (heavy-budget.ts), and it gives up its own detail before the view does.
 * If it cannot be drawn, or is still too slow at its coarsest, a flat stand-in takes its place for the visit.
 *
 * Both drawing engines run this: the shaders are three.js nodes, built for WebGPU or for WebGL 2.
 *
 * Stars inside the gas: light only adds up, so a star is drawn over the glow and dimmed by the gas that lies between
 * it and the eye (`dimmed` below). Gas behind a star shines round it, gas in front of it shines and also dims it, and
 * neither has to be split into layers.
 */
import * as THREE from 'three/webgpu';
import { Break, Fn, If, Loop, dot, exp, float, fract, max, mix, screenUV, sin, smoothstep, sqrt, texture, uniform, vec2, vec3, vec4 } from 'three/tsl';
import { createBudget, LEVELS, startLevel } from './heavy-budget';

type V3 = [number, number, number];

export interface HeavyEffect {
  /** where the middle is now, in metres from the camera, and the radius of the ball that holds it, in metres */
  place(): { from: V3; radius: number };
  /** how thick the gas is at a point of the unit ball, 0 to 1 */
  density(p: any): any;
  /** the colour it gives out there */
  glow(p: any): any;
  /** how strongly the gas dims what is behind it */
  thickness: number;
  /** stars in the gas, in the unit ball: each is dimmed by the gas in front of it only */
  stars: { at: V3; colour: V3 }[];
}

export function createHeavy(renderer: THREE.WebGPURenderer, effect: HeavyEffect, o: { tier: 0 | 1 | 2 | 3; target: number }) {
  const budget = createBudget(startLevel(o.tier), o.target);
  let failed = false;
  // WebGL 2 needs an extension before it can draw into a picture that holds light above 1
  const gl = (renderer.backend as unknown as { gl?: WebGL2RenderingContext }).gl;
  if (gl && !gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) failed = true;

  const eye = uniform(new THREE.Vector3());
  const right = uniform(new THREE.Vector3()), up = uniform(new THREE.Vector3()), ahead = uniform(new THREE.Vector3());
  const lens = uniform(new THREE.Vector2());
  const steps = uniform(32, 'int');
  const frame = uniform(0);
  const fresh = uniform(1); // how much of this frame goes into the picture: 1 while moving, less and less once still
  const flat = uniform(0);
  const kept = uniform(1); // how much of the effect is laid over the sky: less as it is taken away
  const screen = uniform(new THREE.Vector2(1, 1));

  const make = () => new THREE.RenderTarget(2, 2, { type: THREE.HalfFloatType, depthBuffer: false });
  let now = make(), before = make();
  const last = texture(before.texture);
  const shown = texture(now.texture);

  const rayAt = () => {
    const n = vec2(screenUV.x.mul(2).sub(1), float(1).sub(screenUV.y.mul(2)));
    return ahead.add(right.mul(n.x.mul(lens.x))).add(up.mul(n.y.mul(lens.y))).normalize();
  };

  const march = Fn(() => {
    const d = rayAt().toVar(), from = eye.toVar();
    const b = dot(from, d), c = dot(from, from).sub(1), h = b.mul(b).sub(c);
    const light = vec3(0).toVar(), through = float(1).toVar();
    If(h.greaterThan(0), () => {
      const root = sqrt(h), t0 = max(b.negate().sub(root), float(0)), t1 = b.negate().add(root);
      const dt = t1.sub(t0).div(float(steps)).toVar();
      // each ray starts a different fraction of a step in, so that the steps do not show as rings
      const jitter = fract(sin(dot(screenUV.mul(screen).add(frame), vec2(12.9898, 78.233))).mul(43758.5453));
      const t = t0.add(dt.mul(jitter)).toVar();
      Loop({ start: 0, end: steps, type: 'int' }, () => {
        const p = from.add(d.mul(t)).toVar();
        const rho = effect.density(p).toVar();
        const left = exp(rho.mul(dt).mul(-effect.thickness)).toVar();
        light.addAssign(effect.glow(p).mul(through).mul(float(1).sub(left)));
        through.mulAssign(left);
        t.addAssign(dt);
        If(through.lessThan(0.02), () => { Break(); });
      });
    });
    return mix(last.sample(screenUV), vec4(light, through), fresh);
  });
  const marchMat = new THREE.NodeMaterial();
  marchMat.fragmentNode = march();
  marchMat.depthTest = marchMat.depthWrite = false;
  marchMat.blending = THREE.NoBlending;
  const marchQuad = new THREE.QuadMesh(marchMat);

  /** how much of a star's light gets through to the eye */
  const dimmed = Fn(([at]: any) => {
    const way = at.sub(eye), far = way.length(), d = way.div(far);
    const dt = far.div(16), through = float(1).toVar(), t = dt.mul(0.5).toVar();
    Loop(16, () => {
      const p = eye.add(d.mul(t)).toVar();
      If(dot(p, p).lessThan(1), () => { through.mulAssign(exp(effect.density(p).mul(dt).mul(-effect.thickness))); });
      t.addAssign(dt);
    });
    return through;
  }) as unknown as (at: any) => any;

  const lay = Fn(() => {
    const d = rayAt().toVar();
    const got = vec4(shown.sample(screenUV)).toVar();
    // the flat stand-in: a soft round patch where the gas would be
    const toMiddle = eye.negate().normalize(), away = dot(d, toMiddle).max(-1).min(1).oneMinus().mul(2).max(0).sqrt();
    const patch = float(1).sub(smoothstep(float(0.12), float(0.46), away));
    got.assign(mix(got, vec4(vec3(0.16, 0.05, 0.07).mul(patch), float(1).sub(patch.mul(0.35))), flat));
    const light = got.rgb.toVar();
    for (const s of effect.stars) {
      const at = vec3(...s.at), seen = at.sub(eye);
      // the angle between this pixel and the star, in screen pixels
      const off = d.sub(seen.normalize()).length().div(lens.y.mul(2).div(screen.y));
      If(off.lessThan(14).and(dot(d, seen).greaterThan(0)), () => {
        const core = float(1).sub(smoothstep(float(2), float(4), off)).add(exp(off.mul(off).mul(-0.04)).mul(0.3));
        light.addAssign(vec3(...s.colour).mul(core).mul(dimmed(at)));
      });
    }
    return vec4(light.mul(kept), mix(float(1), got.a, kept));
  });
  const layMat = new THREE.NodeMaterial();
  layMat.fragmentNode = lay();
  layMat.transparent = true;
  layMat.depthTest = layMat.depthWrite = false;
  layMat.blending = THREE.CustomBlending;
  layMat.blendSrc = THREE.OneFactor;
  layMat.blendDst = THREE.SrcAlphaFactor; // what is behind shows through by the share the gas lets past
  layMat.blendSrcAlpha = THREE.ZeroFactor;
  layMat.blendDstAlpha = THREE.OneFactor;
  const layQuad = new THREE.QuadMesh(layMat);

  const size = new THREE.Vector2();
  const v = new THREE.Vector3();
  let w = 0, h = 0, still = 0, seenAs = '';

  return {
    get level() { return budget.level; },
    get off() { return failed || budget.off; },
    /** while true, a slow view takes it out of this effect before it lowers the sharpness of everything */
    get canGiveUp() { return !failed && budget.canGiveUp; },
    dimmed,
    /** 1 is all of it, 0 none */
    fade(k: number) { kept.value = k; },
    /**
     * Draw it over the sky, into whatever is being drawn into now. `ms` is the wait before this picture.
     * `calm`: draw one finished picture and keep it (less motion, data saver). `always`: march every frame.
     */
    draw(camera: THREE.PerspectiveCamera, ms: number, rested: boolean, how: { calm?: boolean; always?: boolean } = {}) {
      const into = renderer.getRenderTarget();
      try {
        const { from, radius } = effect.place();
        eye.value.set(-from[0] / radius, -from[1] / radius, -from[2] / radius);
        right.value.copy(v.set(1, 0, 0).applyQuaternion(camera.quaternion));
        up.value.copy(v.set(0, 1, 0).applyQuaternion(camera.quaternion));
        ahead.value.copy(v.set(0, 0, -1).applyQuaternion(camera.quaternion));
        const ty = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        lens.value.set(ty * camera.aspect, ty);
        if (into) size.set(into.width, into.height); else renderer.getDrawingBufferSize(size);
        screen.value.copy(size);
        flat.value = this.off ? 1 : 0;
        if (!this.off) {
          const level = LEVELS[budget.level];
          const nw = Math.max(2, Math.round(size.x * level.size)), nh = Math.max(2, Math.round(size.y * level.size));
          if (nw !== w || nh !== h) { w = nw; h = nh; now.setSize(w, h); before.setSize(w, h); still = 0; }
          steps.value = level.steps;
          const as = `${eye.value.toArray().map((n) => n.toFixed(4))}${camera.quaternion.toArray().map((n) => n.toFixed(4))}${budget.level}`;
          still = as === seenAs ? still + 1 : 0;
          seenAs = as;
          // once sixteen frames are in the picture there is nothing left to add
          if (how.always || still < (how.calm ? 1 : 16)) {
            screen.value.set(w, h);
            frame.value = (frame.value + 7.31) % 977;
            fresh.value = how.always && still === 0 ? 1 : 1 / Math.min(16, still + 1);
            [now, before] = [before, now];
            last.value = before.texture;
            renderer.setRenderTarget(now);
            marchQuad.render(renderer);
            screen.value.copy(size);
            budget.add(ms, rested);
          }
          shown.value = now.texture;
        }
        renderer.setRenderTarget(into);
        layQuad.render(renderer);
      } catch (e) {
        console.warn('the heavy effect failed and was switched off', e);
        failed = true;
        renderer.setRenderTarget(into);
      }
    },
  };
}
export type Heavy = ReturnType<typeof createHeavy>;
