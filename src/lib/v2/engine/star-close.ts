// A catalogue star close up: a disc of the right angular size in the colour of its temperature, darker towards the
// edge (more so for cool stars), with a glare sized to the light it gives out. Cool stars carry a faint mottling,
// which is a drawing and labelled as one. Round its centre, a thin gold ring the size of the Sun and, for giants,
// the Earth's orbit, both to scale.
import * as THREE from 'three/webgpu';
import { uv, uniform, float, vec4, vec3, sub, mix, pow, smoothstep, exp, max, fract, sin, dot, vec2, mx_noise_float } from 'three/tsl';
import { len, norm, type V3 } from './vec';
import { glowOf, starRoom, widthInWords, type StarLook } from './star-size';

const SUN_M = 695_700_000;
const ORBIT_M = 149_597_870_700;

export function createStarClose(scene: THREE.Scene, far: number, under: HTMLElement) {
  function ball() {
    // the face hides what is behind it and the glare only adds to it
    const mat = new THREE.SpriteNodeMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, sizeAttenuation: true });
    const disc = uniform(0.1); // disc radius as a fraction of the sprite's half-width
    const soft = uniform(0.01); // one pixel, as a share of the disc's radius
    const colour = uniform(new THREE.Color(1, 1, 1));
    const dim = uniform(0.6); // limb darkening
    const glare = uniform(0.2);
    const white = uniform(0.4); // how far the middle goes towards white
    const deepen = uniform(0); // how far the colour deepens at the edge
    const cells = uniform(10); // mottles across a radius
    const rough = uniform(0); // how strong the mottling is
    const secs = uniform(0);
    const turn = uniform(new THREE.Matrix3()); // screen directions to the sky's, so the pattern stays on the star as you go round
    const d = sub(uv(), 0.5).mul(2);
    const r = d.length();
    const p = d.div(disc);
    const q = p.length();
    const mu = float(1).sub(q.mul(q)).max(0).sqrt();
    const edge = float(1).sub(smoothstep(float(1).sub(soft), float(1).add(soft), q));
    const at = (turn as any).mul(vec3(p.x, p.y, mu)).mul(cells).add(vec3(0, 0, secs.mul(0.04)));
    // a few broad bright patches rather than an even grain
    const noise = (mx_noise_float(at) as any).add((mx_noise_float(at.mul(2.3)) as any).mul(0.35));
    const mottle = float(1).add(smoothstep(-0.2, 0.6, noise).sub(0.4).mul(rough));
    // bright in the middle, with the colour showing over the whole disc and darkening to the rim
    // (on a cool star the colour itself deepens towards the edge, not only the brightness)
    const tint = mix(colour as any, (colour as any).mul(vec3(1, 0.6, 0.3)), float(1).sub(mu).mul(deepen));
    const heart = mix(tint, vec3(1, 1, 1), pow(mu, float(3)).mul(white));
    const face = heart.mul(float(1).sub((dim as any).mul(float(1).sub(mu)))).mul(mottle).mul(edge);
    const out = max(float(0), q.sub(1));
    const halo = exp(out.mul(-16)).mul(0.75).add(exp(out.mul(-4.5)).mul(0.25)).mul(glare).mul(float(1).sub(edge)).mul(float(1).sub(smoothstep(0.55, 1, r)));
    const grain = fract(sin(dot(uv().mul(vec2(917.3, 541.7)), vec2(12.9898, 78.233))).mul(43758.5453)).sub(0.5).mul(2.2 / 255);
    mat.colorNode = vec4(face.add((colour as any).mul(halo)).add(vec3(grain).mul(smoothstep(0, 0.02, halo))), edge);
    const sprite = new THREE.Sprite(mat);
    sprite.renderOrder = 5;
    sprite.visible = false;
    scene.add(sprite);
    /** `dir` is the way to it, `ang` the angle of its radius and `px` how many pixels that is */
    function place(dir: V3, ang: number, px: number) {
      const reach = Math.min(1.2, Math.max(Math.atan(Math.tan(ang) * 2.6), 0.012));
      sprite.position.set(dir[0] * far, dir[1] * far, dir[2] * far);
      sprite.scale.setScalar(2 * far * Math.tan(reach));
      const share = Math.tan(ang) / Math.tan(reach);
      const least = 1.6 / Math.max(1, px / share);
      disc.value = Math.min(0.9, Math.max(share, least));
      soft.value = Math.min(0.2, 0.9 / Math.max(1, px));
      sprite.visible = true;
    }
    return { sprite, place, colour, dim, glare, white, deepen, cells, rough, secs, turn };
  }
  const star = ball();

  // a thin ring facing you, with a dark line under it so it reads over a bright disc as well as over the sky
  const fade = uniform(1); // the rings and their words show on arrival, then step back
  function circle(r: number, g: number, b: number, order: number) {
    const mat = new THREE.SpriteNodeMaterial({ transparent: true, depthTest: false, depthWrite: false, sizeAttenuation: true });
    const thin = uniform(0.004); // one pixel, as a share of the radius
    const off = sub(uv(), 0.5).mul(2).length().sub(0.94).abs();
    const line = float(1).sub(smoothstep((thin as any).mul(0.5), (thin as any).mul(1.4), off));
    const back = float(1).sub(smoothstep((thin as any).mul(1.2), (thin as any).mul(3.2), off));
    mat.colorNode = vec4(vec3(r, g, b).mul(line), max(line.mul(0.95), back.mul(0.65)).mul(fade));
    const sprite = new THREE.Sprite(mat);
    sprite.renderOrder = order;
    sprite.visible = false;
    scene.add(sprite);
    /** `px` is the radius on screen */
    function place(dir: V3, ang: number, px: number) {
      sprite.position.set(dir[0] * far, dir[1] * far, dir[2] * far);
      sprite.scale.setScalar(2 * far * Math.tan(ang) / 0.94);
      thin.value = 1.1 / Math.max(1, px);
      sprite.visible = true;
    }
    return { sprite, place };
  }
  const sunRing = circle(1, 0.62, 0.12, 7), orbitRing = circle(0.55, 0.72, 0.92, 6);

  const word = (colour: string) => {
    const e = document.createElement('div');
    e.setAttribute('aria-hidden', 'true');
    e.className = 'star-note';
    e.style.cssText = `position:fixed;left:0;top:0;pointer-events:none;z-index:0;white-space:pre;display:none;font:400 .875rem/1.3 var(--mono, monospace);letter-spacing:.06em;color:${colour};text-align:center;text-shadow:0 0 3px #000,0 0 6px #000,0 0 10px #000`;
    under.after(e);
    return e;
  };
  const words = { star: word('#ebe6db'), sun: word('#ffcf87'), orbit: word('#c4d8f2') };
  // the fine line from a ring out to its words, when the words cannot sit against the ring itself
  const lead = (colour: string) => {
    const e = document.createElement('div');
    e.setAttribute('aria-hidden', 'true');
    e.style.cssText = `position:fixed;left:0;top:0;width:1px;pointer-events:none;z-index:0;display:none;background:${colour};box-shadow:0 0 2px 1px rgba(0,0,0,.6)`;
    under.after(e);
    return e;
  };
  const leads = { sun: lead('#ffcf87'), orbit: lead('#c4d8f2') };
  // brings the rings back and keeps them until pressed again
  // (how long the rings have been up is counted frame by frame, so a stall while the picture is first prepared
  // does not use the five seconds up unseen)
  let pinned = false, up = 0, last = 0, arrivedOn = '', pressed = 0;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'star-cmp';
  button.textContent = 'Compare with the Sun';
  button.setAttribute('aria-pressed', 'false');
  button.style.display = 'none';
  button.addEventListener('click', () => {
    pinned = !pinned;
    button.setAttribute('aria-pressed', String(pinned));
    up = 1e9; // pressed again: they go at once
    pressed = performance.now();
  });
  under.after(button);

  const say = (e: HTMLElement, text: string, at: [number, number] | null, /** starts at that point, rather than centred on it */ left = false) => {
    if (!at) { e.style.display = 'none'; return; }
    if (e.textContent !== text) e.textContent = text;
    e.style.display = 'block';
    e.style.textAlign = left ? 'left' : 'center';
    e.style.transform = `translate(${at[0]}px, ${at[1]}px)${left ? '' : ' translateX(-50%)'}`;
  };
  // the hint shown on arrival lies over the words, so they come up once it has gone
  const hint = document.getElementById('hint');
  const join = (e: HTMLElement, x: number, from: number, to: number) => {
    if (to - from < 6) { e.style.display = 'none'; return; }
    e.style.display = 'block';
    e.style.height = `${to - from}px`;
    e.style.transform = `translate(${x}px, ${from}px)`;
  };

  function unmarked() {
    sunRing.sprite.visible = orbitRing.sprite.visible = false;
    button.style.display = 'none';
    for (const e of [...Object.values(words), ...Object.values(leads)]) e.style.display = 'none';
  }
  function hide() {
    star.sprite.visible = false;
    unmarked();
  }

  /**
   * `rel` is the star's centre minus the camera, in metres. Returns the discs drawn, as directions and angles, so that
   * no name is written across them.
   */
  function update(rel: V3, name: string, look: StarLook, about: boolean, camera: THREE.PerspectiveCamera, viewW: number, viewH: number, secs: number, travelling: boolean, still: boolean): { dir: V3; ang: number; /** the disc's radius on screen */ px: number }[] {
    const d = len(rel), to = norm(rel);
    const f = viewH / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)); // pixels per unit of tangent
    const ang = Math.asin(Math.min(0.999, look.radius / d));
    const px = Math.tan(ang) * f;
    const basis = new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(camera.quaternion));
    const rgb = glowOf(look.kelvin);
    star.colour.value.setRGB(...rgb, THREE.SRGBColorSpace);
    // cool stars darken more towards the edge than hot ones
    star.dim.value = THREE.MathUtils.clamp(0.94 - (look.kelvin - 3000) / 9000, 0.35, 0.92);
    // never brighter than the rim it starts from, or the disc seems to have a dark line round it
    star.glare.value = Math.min(THREE.MathUtils.clamp(0.2 + 0.12 * Math.log10(look.light), 0.05, 0.65), (1 - star.dim.value) * 1.4);
    // hot stars are near white at the heart; cool ones keep more of their colour
    star.white.value = THREE.MathUtils.clamp(0.25 + (look.kelvin - 3000) / 12_000, 0.25, 0.8);
    star.deepen.value = THREE.MathUtils.clamp((6500 - look.kelvin) / 2500, 0, 1);
    const giant = look.suns > 100;
    star.rough.value = !look.mottled ? 0 : giant ? 0.65 : 0.2;
    star.cells.value = giant ? 1.35 : 5;
    star.secs.value = secs;
    star.turn.value.copy(basis);
    // until the disc is a few pixels across the star stays the point of light it was, so it grows without a gap
    if (px >= 2.5) star.place(to, ang, px); else star.sprite.visible = false;

    // where a point on the screen is, and the way to it: the star is at the middle when you circle it
    const view = new THREE.Vector3(...to).applyQuaternion(camera.quaternion.clone().invert());
    const centre: [number, number] | null = view.z < 0 ? [viewW / 2 + (view.x / -view.z) * f, viewH / 2 - (view.y / -view.z) * f] : null;
    const faces = [{ dir: to, ang, px }];
    // the yardsticks and words are for arriving: on the way the star is all there is, and the trip card says the rest. They
    // wait until that card has gone, so that it never lies across them
    const card = document.getElementById('eta');
    const truePx = Math.tan(Math.asin(Math.min(0.999, SUN_M / d))) * f;
    if (Math.max(px, truePx, look.suns > 15 ? (ORBIT_M / d) * f : 0) < 24 || travelling || (card && !card.hidden)) { unmarked(); arrivedOn = ''; return faces; }
    // on arrival the rings show for five seconds, then leave the picture to the star
    const now = performance.now(), hinting = !!hint?.classList.contains('show');
    if (arrivedOn !== name) { up = 0; arrivedOn = name; } else if (!hinting) up += Math.min(500, now - last);
    last = now;
    const since = up - 5000;
    const come = hinting && !pinned ? 0 : still ? 1 : Math.min(1, up / 500); // everything comes up together on arrival
    const shown = come * (pinned || since < 0 ? 1 : still ? 0 : Math.max(0, 1 - since / 900));
    fade.value = shown;
    words.star.style.opacity = button.style.opacity = String(come);
    for (const e of [words.sun, words.orbit, leads.sun, leads.orbit]) e.style.opacity = String(shown);
    const short = Math.min(viewW, viewH), tall = viewH > viewW;
    const { kind, top, foot } = starRoom(viewW, viewH), near = kind === 'phone' ? 8 : 14;
    button.textContent = kind === 'wide' ? 'Compare with the Sun' : 'Compare';
    const orbitText = kind === 'wide' || (kind === 'phone' && viewW >= 380) ? 'The Earth’s orbit, to scale' : 'The Earth’s orbit';

    // the Sun's size, round the star's own centre; beside a giant it would be less than a pixel, so the ring is drawn wider and says so
    const speck = truePx < 3;
    const sunPx = Math.max(truePx, 3);
    const sunOn = sunPx < short * 0.6;
    if (sunOn) sunRing.place(to, Math.atan(sunPx / f), sunPx); else sunRing.sprite.visible = false;

    // the Earth's orbit, for a star big enough that it says something
    const orbitAng = Math.asin(Math.min(0.999, ORBIT_M / d));
    const orbitPx = Math.tan(orbitAng) * f;
    const orbitOn = look.suns > 15 && orbitPx < short * 0.6;
    if (orbitOn) orbitRing.place(to, orbitAng, orbitPx); else orbitRing.sprite.visible = false;

    // no other star's name is written inside the rings
    const reach = Math.max(px, sunOn ? sunPx : 0, orbitOn ? orbitPx : 0);
    faces[0].ang = Math.atan(reach / f);
    if (!shown) sunRing.sprite.visible = orbitRing.sprite.visible = false;
    if (!centre) { button.style.display = 'none'; for (const e of [...Object.values(words), ...Object.values(leads)]) e.style.display = 'none'; return faces; }

    // the yardsticks are named above and below, clear of the disc, and the star under it all
    const [cx, cy] = centre;
    const high = cy - reach - near, low = cy + reach + near;
    const sunText = !speck ? (viewW < 340 || kind === 'short' ? 'The Sun, same scale' : 'The Sun, to the same scale') : viewW < 380 || kind === 'short' ? 'The Sun, not to scale' : 'The Sun, too small to draw to scale';
    const width = widthInWords(look.suns, about || look.how === 'estimated');
    // on a phone held sideways there is no room above or below: the words stand beside the star, matched to their rings by colour
    if (kind === 'short') {
      const x = cx + reach + 18, fits = x + 200 < viewW - 44;
      let y = cy - (orbitOn ? 54 : 38);
      for (const e of Object.values(leads)) e.style.display = 'none';
      say(words.star, width.replace(' as wide', '\nas wide').replace(' narrower', '\nnarrower'), fits ? [x, y] : null, true);
      y += 40;
      say(words.sun, sunText, fits && sunOn ? [x, y] : null, true);
      if (sunOn) y += 20;
      say(words.orbit, orbitText, fits && orbitOn ? [x, y] : null, true);
      button.style.display = ''; // on a phone it stands in the row of controls (lib/v2/phone-view.ts)
      return faces;
    }
    // on a short screen there is no room above the rings: every line then goes underneath, matched to its ring by colour
    const cramped = high - 18 < top - (kind === 'phone' ? 4 : 24);
    let under = low;
    /** the lines written below the rings, and how far down each stands */
    const rows: [HTMLElement, number][] = [];
    if (orbitOn) {
      say(words.orbit, orbitText, [cx, cramped ? under : Math.max(top, high - 18)]);
      if (cramped) { rows.push([words.orbit, under]); under += 18; leads.orbit.style.display = 'none'; }
      else join(leads.orbit, cx, high + 2, cy - orbitPx);
    } else { say(words.orbit, '', null); leads.orbit.style.display = 'none'; }
    if (sunOn) {
      // with the orbit's words above, or no room up there, the Sun's go below
      const below = orbitOn || cramped;
      const y = below ? under : Math.max(top, high - 18);
      say(words.sun, sunText, [cx, y]);
      if (!below) join(leads.sun, cx, y + 20, cy - sunPx);
      else if (cramped && orbitOn) leads.sun.style.display = 'none';
      else join(leads.sun, cx, cy + sunPx, y - 2);
      if (below) rows.push([words.sun, y]);
      if (below) under = y + (cramped || kind === 'phone' ? 20 : 28);
    } else { say(words.sun, '', null); leads.sun.style.display = 'none'; }
    if (kind === 'phone') {
      // the star's name is already at the top of the screen
      if (under + 18 > foot && sunOn && orbitOn) { say(words.sun, '', null); leads.sun.style.display = 'none'; }
      say(words.star, width, under + 18 <= foot ? [cx, under] : null);
      button.style.display = ''; // on a phone it stands in the row of controls (lib/v2/phone-view.ts)
      return faces;
    }
    say(words.star, tall ? `${name}\n${width}` : `${name}: ${width}`, under < foot ? [cx, under] : null);
    // on a narrow window the distance panel at the foot can reach under the middle: every line below the rings, and the
    // button, then moves clear of it together, so that they stay in one column
    let aside = 0;
    const panel = document.querySelector('.readout')?.getBoundingClientRect();
    if (panel && panel.width) {
      const lines = rows.concat(under < foot ? [[words.star, under]] : []);
      for (const [e, y] of lines) if (y + e.offsetHeight > panel.top && y < panel.bottom) aside = Math.max(aside, panel.right + 8 + e.offsetWidth / 2 - cx);
      if (aside) for (const [e, y] of lines) say(e, e.textContent!, [cx + aside, y]);
    }
    const at = under + (tall ? 42 : 24);
    if (at + 44 < viewH - 48) {
      button.style.display = 'block';
      button.style.transform = `translate(${cx + aside}px, ${at}px) translateX(-50%)`;
    } else button.style.display = 'none';
    return faces;
  }
  /** whether a frame is still owed: a still picture stops being redrawn, but the rings have yet to go, or were just asked for */
  const pending = () => star.sprite.visible && (performance.now() - pressed < 600 || (arrivedOn === '' || up < 6500));
  return { update, hide, pending };
}
