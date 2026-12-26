// Every star known to have planets, marked where it is: a small four-pointed gold glint for each, a ring and a name for
// the remarkable ones, and for any other when it is pointed at, tapped or stepped to with the N key. The data is from
// exoplanet.eu (CC BY 4.0), made by scripts/exo-systems.py, and is fetched only once someone is out among the stars.
// The shape, not only the colour, tells a glint from a star.
import { onDisc } from './hidden';
import * as THREE from 'three/webgpu';
import { uv, uniform, vec3, vec4, float, sub, abs, max, step, mix, exp, dot, length, varying, instancedBufferAttribute } from 'three/tsl';
import type { V3 } from './vec';

type System = [name: string, x: number, y: number, z: number, planets: number, remarkable: number];
export type PlanetSystem = { name: string; planets: number; ly: number };

const LY_PER_PC = 3.26156;
const smooth = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function createExo(o: {
  scene: THREE.Scene; far: number; canvas: HTMLCanvasElement; labels: HTMLElement;
  /** takes a strip of the screen for a mark or name, if no other name or panel is there */
  reserve: (x: number, y: number, w: number) => boolean;
}) {
  let on = true, data: System[] | null = null, asked = false, left = 0, gain = 0;
  const camPc = uniform(new THREE.Vector3()), glow = uniform(0);
  let sprite: THREE.Sprite | null = null;

  function draw() {
    const pos = new Float32Array(data!.length * 3);
    data!.forEach((s, i) => pos.set([s[1], s[2], s[3]], i * 3));
    const mat = new THREE.PointsNodeMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: false });
    const P = instancedBufferAttribute(new THREE.InstancedBufferAttribute(pos, 3)) as unknown as ReturnType<typeof vec3>;
    const rel = P.sub(camPc);
    const d = max(length(rel), float(1e-4));
    mat.positionNode = rel.div(d).mul(o.far);
    // near ones larger and brighter than far ones, so that there is depth, and thousands together keep their shape
    const close = float(15).div(d).clamp(0, 1).pow(0.6);
    const size = float(3.6).add(close.mul(6));
    // none for the system you are inside: its own star and worlds are drawn there
    mat.sizeNode = size.mul(step(float(0.05), d));
    const at = sub(uv(), 0.5).mul(2), q = abs(at);
    const arms = max(float(1).sub(q.x).mul(step(q.y, float(0.14))), float(1).sub(q.y).mul(step(q.x, float(0.14))));
    // a small one would break into dashes, so below seven and a half pixels it is a soft round point
    const soft = exp(dot(at, at).mul(-3.2)).mul(max(float(0), float(1).sub(dot(at, at))));
    const shape = mix(soft, arms, varying(step(float(7.5), size) as never) as unknown as ReturnType<typeof float>);
    mat.colorNode = vec4(vec3(1, 0.68, 0.26).mul(shape).mul(varying(close.mul(0.68).add(0.22) as never) as unknown as ReturnType<typeof float>).mul(glow), 1);
    sprite = new THREE.Sprite(mat as unknown as THREE.SpriteMaterial);
    sprite.count = data!.length;
    sprite.frustumCulled = false;
    sprite.renderOrder = -9;
    sprite.visible = false;
    o.scene.add(sprite);
  }

  function load() {
    if (asked) return;
    asked = true;
    fetch('/data/deep/planet-systems.json').then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then((j: { left: number; systems: System[] }) => { data = j.systems; left = j.left; draw(); })
      .catch((e) => { asked = false; console.warn('the stars with planets did not load', e); });
  }

  // ---- marks and names
  const marks: HTMLElement[] = [];
  let used = 0;
  function mark(x: number, y: number, text: string, alpha: number, size: number) {
    let el = marks[used];
    if (!el) {
      el = document.createElement('b');
      el.style.cssText = 'position:absolute;left:0;top:0;box-sizing:border-box;border-radius:50%;border:1px solid #ffb347;font:400 .875rem/1 var(--mono, monospace);letter-spacing:.04em;color:#ffd294;white-space:nowrap;text-shadow:0 0 3px #000,0 0 6px #000;';
      el.appendChild(document.createElement('span')).style.cssText = 'position:absolute;top:50%;transform:translateY(-50%);';
      o.labels.appendChild(el);
      marks.push(el);
    }
    used++;
    el.style.display = '';
    el.style.width = el.style.height = `${size}px`;
    el.style.transform = `translate(${(x - size / 2).toFixed(1)}px, ${(y - size / 2).toFixed(1)}px)`;
    el.style.opacity = String(alpha);
    const s = el.firstChild as HTMLElement;
    if (s.textContent !== text) s.textContent = text;
    s.style.left = `${size + 4}px`;
    s.style.marginTop = '';
  }

  // ---- what is on screen, for pointing and stepping
  const v = new THREE.Vector3(), q = new THREE.Quaternion();
  let view: { cam: V3; tan: number; w: number; h: number; discs?: { dir: V3; ang: number }[] } | null = null;
  function screen(s: System): [number, number, number] | null {
    const c = view!.cam, rx = s[1] - c[0], ry = s[2] - c[1], rz = s[3] - c[2];
    if (Math.hypot(rx, ry, rz) < 0.05) return null; // the system you are inside
    // a star behind a world or another star's face is not there to be named or picked
    if (view!.discs?.some((f) => onDisc([rx, ry, rz], f, 1.08))) return null;
    v.set(rx, ry, rz).applyQuaternion(q);
    if (v.z >= 0) return null;
    const x = (v.x / -v.z / (view!.tan * (view!.w / view!.h)) + 1) / 2 * view!.w, y = (1 - v.y / -v.z / view!.tan) / 2 * view!.h;
    return x < 0 || x > view!.w || y < 0 || y > view!.h ? null : [x, y, Math.hypot(rx, ry, rz)];
  }
  function nearest(x: number, y: number, within: number): System | null {
    if (!data || !view || gain < 0.3) return null;
    let best: System | null = null, least = within;
    for (const s of data) { const p = screen(s); if (!p) continue; const d = Math.hypot(p[0] - x, p[1] - y); if (d < least) { least = d; best = s; } }
    return best;
  }
  const about = (s: System): PlanetSystem => ({ name: s[0], planets: s[4], ly: Math.hypot(s[1], s[2], s[3]) * LY_PER_PC });

  const said = document.createElement('p');
  said.setAttribute('role', 'status');
  said.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);margin:0;';
  document.body.appendChild(said);

  let hover: System | null = null, chosen: System | null = null;
  function choose(s: System | null) {
    if (s === chosen) return;
    chosen = s;
    const a = s ? about(s) : null;
    said.textContent = a ? `${a.name}: ${a.planets === 1 ? 'one known planet' : `${a.planets} known planets`}` : '';
    dispatchEvent(new CustomEvent('hc-planet-system', { detail: a }));
  }
  const move = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || e.buttons) return;
    const s = nearest(e.clientX, e.clientY, 12);
    hover = s;
  };
  let downX = 0, downY = 0, downAt = 0;
  const down = (e: PointerEvent) => { downX = e.clientX; downY = e.clientY; downAt = performance.now(); };
  const up = (e: PointerEvent) => {
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 8 || performance.now() - downAt > 500) return;
    choose(nearest(e.clientX, e.clientY, e.pointerType === 'mouse' ? 12 : 24));
  };
  o.canvas.addEventListener('pointermove', move);
  o.canvas.addEventListener('pointerdown', down);
  o.canvas.addEventListener('pointerup', up);

  /** the next (or previous) system in view, working out from the middle of the screen */
  function step_(dir: 1 | -1) {
    if (!data || !view || gain < 0.3) return;
    const seen = data.map((s) => [s, screen(s)] as const).filter((x) => x[1])
      .sort((a, b) => Math.hypot(a[1]![0] - view!.w / 2, a[1]![1] - view!.h / 2) - Math.hypot(b[1]![0] - view!.w / 2, b[1]![1] - view!.h / 2));
    if (!seen.length) return;
    const at = seen.findIndex((x) => x[0] === chosen);
    choose(seen[at < 0 ? 0 : (at + dir + seen.length) % seen.length][0]);
  }

  /** each frame, after the other names have taken their places */
  function update(u: { cam: V3; quaternion: THREE.Quaternion; fovDeg: number; widthPx: number; heightPx: number; /** worlds and stars drawn as discs: no ring or name is written over one */ discs?: { dir: V3; ang: number }[]; /** inside a planet system: the markers stand well back and go unnamed, so none is taken for one of its worlds */ quiet?: boolean; /** beside something else to look at: the glints stand right back, with no rings or names of their own */ aside?: boolean; /** 0 to 1: how far the markers have stood aside for a trip */ hush?: number }) {
    const c: V3 = [u.cam[0] / 3.0856775814913673e16, u.cam[1] / 3.0856775814913673e16, u.cam[2] / 3.0856775814913673e16];
    const dS = Math.hypot(...c);
    if (on && dS > 0.3 && dS < 2e4) load();
    gain = on && data ? smooth(0.3, 1.5, dS) * (1 - smooth(8000, 20000, dS)) * (1 - (u.hush ?? 0)) : 0;
    camPc.value.set(c[0], c[1], c[2]);
    const back = u.aside ? 0.2 : u.quiet ? 0.28 : 1;
    glow.value = gain * back;
    if (sprite) sprite.visible = gain > 0.002;
    view = { cam: c, tan: Math.tan(THREE.MathUtils.degToRad(u.fovDeg / 2)), w: u.widthPx, h: u.heightPx, discs: u.discs };
    q.copy(u.quaternion).invert();
    used = 0;
    if (gain <= 0.3) { hover = null; choose(null); }
    if (gain > 0.3 && data) {
      const narrow = u.widthPx < 700;
      const show = (s: System, strong: boolean) => {
        const p = screen(s);
        if (!p || p[1] < 128 || p[0] > u.widthPx - 56) return;
        const label = `${s[0]}${strong ? ` · ${s[4] === 1 ? '1 planet' : `${s[4]} planets`}` : ''}`;
        const w = label.length * 8.8 + 24;
        if (strong) {
          // the one asked about is always drawn, its name on whichever side has room
          // beside its ring on whichever side is clear, or else a line below or above
          const fitsR = p[0] + w < u.widthPx - 56, fitsL = p[0] - w > 8;
          // on a phone it may fit on neither side: then it goes above or below, moved along until all of it shows
          const right = p[0] + 9, leftOf = p[0] - w, slid = Math.max(8, Math.min(right, u.widthPx - 48 - w));
          const spot = ([[right, 0, fitsR], [leftOf, 0, fitsL], [right, 20, fitsR], [leftOf, 20, fitsL], [right, -20, fitsR], [leftOf, -20, fitsL], [slid, 20, true], [slid, -20, true], [slid, 38, true], [slid, -38, true]] as const)
            .find(([x, dy, fits]) => fits && o.reserve(x, p[1] + dy, w)) ?? [slid, 20];
          o.reserve(p[0] - 7, p[1], 14);
          mark(p[0], p[1], label, 1, 14);
          const t = marks[used - 1].firstChild as HTMLElement;
          t.style.left = `${spot[0] - p[0] + 8}px`;
          t.style.marginTop = `${spot[1]}px`;
          return;
        }
        // fainter the further off it is; its name only where there is room for one
        const alpha = gain * back * Math.max(0.3, Math.min(0.95, 1.15 - Math.log10(Math.max(1, p[2] / 10)) / 2.2));
        if (on_(p[0], p[1])) return; // behind a world
        if (!u.quiet && named < (narrow ? 3 : 6) && p[2] < 40 && p[0] + w < u.widthPx - 56 && !on_(p[0] + w / 2, p[1]) && !on_(p[0] + w - 12, p[1]) && o.reserve(p[0] - 7, p[1], w)) { named++; mark(p[0], p[1], label, alpha, 11); }
        else if (o.reserve(p[0] - 7, p[1], 14)) mark(p[0], p[1], '', alpha, 11);
      };
      // whether a place on the screen lies on a disc
      const t = view.tan, on_ = (x: number, y: number) => {
        if (!u.discs?.length) return false;
        v.set((x / view!.w * 2 - 1) * t * (view!.w / view!.h), (1 - y / view!.h * 2) * t, -1).normalize().applyQuaternion(u.quaternion);
        return u.discs.some((f) => v.x * f.dir[0] + v.y * f.dir[1] + v.z * f.dir[2] > Math.cos(Math.min(1.5, f.ang * 1.08)));
      };
      let named = 0;
      if (chosen) show(chosen, true);
      if (hover && hover !== chosen) show(hover, true);
      if (!u.aside) for (const s of data) if (s[5] && s !== chosen && s !== hover) show(s, false);
    }
    for (let i = used; i < marks.length; i++) if (marks[i].style.display !== 'none') marks[i].style.display = 'none';
  }

  const known = new WeakMap<V3, boolean>(); // asked for every name on every frame, and the answer never changes
  /**
   * whether a star at this place (parsecs from the Sun) is one with planets. The catalogues agree closely on where a star
   * is in the sky, less so for near ones that have moved, and can differ by a third in how far off it is
   */
  const holds = (p: V3) => {
    if (!on || !data || gain < 0.3) return false;
    let yes = known.get(p);
    if (yes === undefined) {
      const r = Math.hypot(...p);
      known.set(p, (yes = data.some((s) => {
        const d = Math.hypot(s[1], s[2], s[3]), off = Math.hypot(s[1] / d - p[0] / r, s[2] / d - p[1] / r, s[3] / d - p[2] / r);
        return off < 0.0005 + 0.005 / r && Math.abs(d / r - 1) < 0.35;
      })));
    }
    return yes;
  };

  return {
    holds,
    update,
    step: step_,
    set: (v: boolean) => { on = v; if (!v) { hover = null; choose(null); } },
    /** what the note on screen says while the glints show, or nothing */
    note: () => {
      if (!(gain > 0.5) || !data || !view) return undefined;
      // only once the beam can be made out
      const far = Math.hypot(...view.cam) * LY_PER_PC > 2500;
      const n = (x: number) => x.toLocaleString('en-GB');
      return `Gold glints are stars with known planets${far ? '; the long beam is where the Kepler telescope stared for four years' : ''}. ${n(data.length)} are shown; ${n(left)} whose distance is not known are left out. Planets crowd round the Sun because near stars are easier to search, not because there are more planets here. Planet data: exoplanet.eu, CC BY 4.0.`;
    },
    dispose() {
      o.canvas.removeEventListener('pointermove', move);
      o.canvas.removeEventListener('pointerdown', down);
      o.canvas.removeEventListener('pointerup', up);
      sprite?.removeFromParent();
      said.remove();
    },
  };
}
