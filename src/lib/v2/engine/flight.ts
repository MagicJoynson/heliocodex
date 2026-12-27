import * as THREE from 'three/webgpu';
import { add, clamp, cross, dot, len, norm, scale, slerp, smooth, sub, type V3 } from './vec';

/**
 * How you move. Built to be calm: the camera never swings round on its own.
 *
 * - orbit (the default): you look at one body or place, the focus. Drag, the arrow keys or A and D
 *   turn you round it; the wheel, a pinch or the + and − buttons bring you nearer or take
 *   you further out, by a share of your height above it. This is how you arrive anywhere. W A S D, E or Q,
 *   a right-drag or the page's Look around button hand over to free flight without moving you. Ecliptic north stays up, so the horizon of the Solar System never tips.
 * - cruise: going from one focus to another. The view slides and zooms like a map (out a little, across,
 *   back in), keeping the direction it looks in, so almost nothing turns. Short: two to five seconds.
 * - free: flying yourself, for skimming the ground. W A S D, E and Q. Esc goes back to orbit.
 *   The wheel and a pinch zoom, as on a map: they take a share of the distance, never a speed, so they are
 *   gentle near the ground and can never reach the surface. The wheel closes in on what is under the pointer and
 *   backs straight out; a pinch works on what is mid-view. A drag takes hold of the view: what you grab goes
 *   where your hand goes, as it does when you turn a world in orbit. During a trip neither zooms: the trip has the camera.
 *
 * Anything that would turn the view suddenly (leaving free flight, say) is blended over half a second.
 *
 * Comfort: a drag in free flight turns the view by the angle a pixel covers, so the sky stays under the pointer
 * (about 0.06 degrees a pixel on a desktop screen at the default), it stops within a quarter of a second of letting go, the horizon is never rolled by the camera on
 * its own beyond a slow, constant-rate levelling, and a trip begins by turning to face where it is going.
 */

export interface Focus {
  centre: () => V3; // the body's centre (it may move)
  radius: number; // metres; 0 for a place with no surface
  /** ground height above the radius under a direction from the centre, metres */
  ground?: (dir: V3) => number;
  /** a flattened world: `ground` is the drawn surface's height over the mean radius (it may be negative), not terrain */
  flat?: boolean;
  /** the lowest you circle it, metres above the surface */
  floor?: number;
  /** the same, for a world whose map runs out before you reach it; unlike `floor` the view does not lean */
  hold?: number;
  /** low over a world with rings, the view turns to face its equator: the world's north pole */
  pole?: () => V3;
  /** how far to look up from the centre at this distance from it (radians), so the world sits low in the picture */
  tilt?: (distance: number) => number;
  /** a flat picture: you may go round it only this far (radians) from the side it was taken from */
  cone?: { axis: V3; angle: number };
}

export interface Cruise {
  /** a way laid out by the caller: where the camera is and which way it looks, `s` from 0 (setting out) to 1 (arrived) */
  path?: { at: (s: number) => { p: V3; look: V3 }; secs: number; /** across the gap between stars, straight for its end */ far?: boolean };
  to: Focus;
  endDist: number; // distance from the centre to arrive at, metres
  /** which side to arrive on (unit, from the centre); left out, the side you are looking from now */
  endDir?: V3;
  secs: number;
  /** how fast it may swing round the target on the way, degrees a second; left out, 4.4. More for a world whose known face is wanted */
  swing?: number;
  /** how far out to swing round to the arrival side when it is too far round to get there on the way in, metres */
  swingAt?: number;
  /** once there, never circle on by itself: sway slowly to this far round (radians, about the ecliptic pole) and back; 0 stays still */
  sway?: number;
  /** turn the view about the line of sight as you arrive, radians; undone by the first touch of the controls */
  roll?: number;
  /** the planet the place goes round, so that the way there never passes through it */
  host?: Focus;
  /** the planet of the moon being left, if it is one: the way out goes round it too */
  leaving?: Focus;
  /** a trip that only pulls back, out past everything near: see `Back` */
  back?: boolean;
}

/**
 * A trip out from among the planets to somewhere so far off that everything near shrinks to a point. It has three parts that run
 * into each other: straight back from what you were looking at until the planets have closed up; then the turn to face the
 * way you will arrive, swinging round it so that it stays in the middle, out where the stars behind are too far off to shift; then straight back the rest of the way.
 * So something is always moving in view, but the view never turns while things near you are sweeping past.
 */
interface Back { gap: number; end: V3; first: number; turn: number; from: { az: number; el: number }; to: { az: number; el: number } }
const BACK_GAP = 3.9e14; // metres, about 2,600 au: far past the planets, where the Sun is a star among the others, and still far short of the next one

/**
 * A journey to something far off is one movement. The distance gone is measured by powers of ten at both ends, so what you
 * leave shrinks away as steadily as what you are coming to grows, and one rate drives the whole of it: it builds, holds,
 * and dies away over the last few seconds. So the speed rises once and falls once.
 *
 * It begins while the view is still turning to face the way. When the side wanted is on the far side of where you are coming
 * from (Mercury from Jupiter shows you its night side), the view also goes round the place on the way.
 */
interface Run {
  /** when it sets off, seconds into the trip; then how long it takes to build, to hold and to die away; and the rate held, powers of e a second */
  t0: number; up: number; hold: number; down: number; k: number;
  /** how far off the place is as the trip sets out, and the scale of the first moves away, metres */
  far: number; h: number;
  /** extra growth, powers of e, taken on once under way (long trips only) */
  surge: number;
  /** the world being left lies ahead, and has to be passed */
  ahead: boolean;
  way: (k: number) => V3; turnFrom: number; turnTo: number;
  /** what is left over from facing the place exactly */
  off: V3;
  /** a push to one side, so that the way out never goes through the world you are leaving */
  bows: { n: V3; by: number; at: number }[];
  /** the worlds the way must go round: the one left, and the planet of a moon */
  solid: { centre: () => V3; radius: number }[];
}

const UP: V3 = [0, 1, 0];
/**
 * Free flight speed. Your top speed is always a multiple of your height above the nearest surface
 * (about once your own height a second), so it eases off by itself as you arrive and builds as you leave,
 * as it does in the games that do this well. The gears are extra multiples for crossing empty space; close to
 * a body they fade out, so a gear can never carry you into a planet.
 */
export const GEARS = [4, 16, 64, 256, 1024, 4096, 16384, 65536];
/** how fast a gear lets the speed grow, in heights a second (local flight is 0.9): fast, but never a runaway */
const RATES = [1.8, 2.6, 3.6, 4.8, 6, 7.4, 9, 11];
/** the top speed of each gear in metres a second, from a few km/s up to about a thousand light years a second */
const TOPS = Array.from({ length: GEARS.length }, (_, i) => 1e5 * Math.pow(75, i + 1));
/** per gear: how many seconds a body ahead may be from you at your speed. Faster than that and you are slowed, so you ease up to it: the speed falls in step with the distance, gently, with no hard stop. Higher gears close in quicker. */
const BRAKES = [1.0, 0.9, 0.8, 0.7, 0.6, 0.5, 0.42, 0.35];
const MAX_EL = THREE.MathUtils.degToRad(84);
const MOVE_KEYS = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyE', 'KeyQ'];

export function createFlight(canvas: HTMLElement) {
  const pos: V3 = [0, 0, 0];
  const q = new THREE.Quaternion();
  const vel: V3 = [0, 0, 0];
  let calm: { f: Focus; t: number; force?: boolean } | null = null; // Esc in free flight: slow to a halt, then circle this
  let loVel = 0;
  let loCap = Infinity; // after leaving free flight below the orbit limit, the limit rises into place instead of jumping
  let stopRamp = 0; // seconds of gentle braking left after Stop or Esc
  let cruiseVel: V3 = [0, 0, 0]; // how the camera was moving on a trip, so Stop can slow it down instead of freezing it
  let mode: 'idle' | 'orbit' | 'cruise' | 'free' = 'idle';
  let drift = 0, driftPhase = 0;
  let sway: { az: number; t: number; at: number; over: boolean } | null = null; // see Cruise.sway
  let roll = 0; // see Cruise.roll
  let tilted = 0; // how far the view is looking up from the line to what it circles: see Focus.tilt
  const rollBy = (axis: V3, by: number) => { if (by) q.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(...axis), by)); };
  /** on a trip: the arrival's turn about the line of sight, taken up over the last part of the way (`u`, 0 to 1) */
  const rollIn = (axis: V3, u: number) => rollBy(axis, roll * smooth(0.55, 1, u));
  let speedMul = 1;
  let gear = 0; // 0 local, 1..GEARS.length the fixed speeds
  let onGear: ((g: number) => void) | null = null;
  let onPadFree: (() => void) | null = null;
  /** while set, and the view is held still, drags and the wheel turn and zoom the head instead of the camera */
  let head: { drag(dx: number, dy: number): void; zoom(by: number): void } | null = null;
  /** asks the world what the pointer is on, when the line through it meets nothing: a world too small to hit */
  let onAim: ((x: number, y: number) => { way: V3; far: number } | null) | null = null;
  let fovDeg = 55;
  /** the angle one pixel covers in the middle of the view, radians */
  const pixelAngle = () => (2 * Math.tan(THREE.MathUtils.degToRad(fovDeg / 2))) / Math.max(1, canvas.clientHeight);
  const setGear = (g: number) => { const n = clamp(Math.round(g), 0, GEARS.length); if (n !== gear) { gear = n; onGear?.(gear); } };
  let lastFloor = 0, lastR = 0, floorOff = 0;
  /** free flight that began below the floor, out of a composed view: you stay at that height and are not thrown up to it (metres from the middle).
   *  Not from standing on the ground, where only a flat map would be left under you: there you do rise */
  let begun = Infinity, begunR = 0, wasMode = '';
  let wheelRun = 0, wheelAt = 0, wheelSign = 0, wheelNotched = true;
  let reduced = false; // reduced motion: no drift after a drag, faster settling
  let lookSens = 1; // the look slider: 1 is about 0.08 degrees of turn for each pixel dragged
  let lastLookAt = -1e9; // when you last turned the view yourself (levelling waits for a moment of calm)
  let coastOver = true;
  let pushPeak = 0; // the fastest you went while pushing, so coasting is judged against it
  let coasting = false; // in a warp gear, letting go: still gliding

  // ---- left alone, the view turns gently round what it is looking at. It holds nothing over from frame to frame but the
  // time since you last did anything, so there is no speed to get stuck: any touch puts that back to nought and it stops
  const DRIFT_AFTER = 10, DRIFT_EASE = 4, DRIFT_RATE = 0.009; // seconds, seconds, radians a second (half a degree)
  let idle = 0;
  for (const e of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'wheel', 'keydown', 'keyup', 'click', 'focusin']) addEventListener(e, () => { idle = 0; }, { capture: true, passive: true });

  // ---- orbit state
  let focus: Focus = { centre: () => [0, 0, 0], radius: 0 };
  let dir: V3 = [0, 0, 1]; // from the focus to the camera
  let dist = 1, distGoal = 1;
  let spin = { az: 0, el: 0 }; // drift after a drag, radians a second

  // how the view is turned about the point below you, low over a world with rings, and which pole you have your back to
  let yaw = 0, yawFull = 0, lean = 0, yawOf: Focus | null = null, yawHemi = 0;
  /** how far down the lean and the turn have got: 0 high up, 1 at the floor */
  const lowness = (f: Focus, h: number) => 1 - THREE.MathUtils.smoothstep(Math.log(Math.max(1, h)), Math.log(f.floor! * 1.3), Math.log(f.radius * 0.6));

  // ---- cruise state
  // a trip first turns on the spot to face where it is going (turn seconds, 0 if already facing it), then travels (secs)
  let cr: null | { run?: Run; /** a short way round: how far from the centre it sets out */ arc?: { r0: number }; back: Back | null; path?: Cruise['path']; turnBy?: number; straight: boolean; from: Focus; to: Focus; c0: V3; d0: number; d1: number; dir0: V3; dir1: V3; way: (k: number) => V3; hump: number; secs: number; turn: number; total: number; p0: V3; q0: THREE.Quaternion | null; q1: THREE.Quaternion | null; t: number } = null;

  let nearNow: { centre: V3; radius: number } | null = null; // the nearest body, as of the last frame

  // ---- blending the view after a jump of mode
  let blendFrom: THREE.Quaternion | null = null, blendT = 0, blendSecs = 0;
  /** ease from the view as it is into whatever comes next; left at 0 the time is set by how far there is to turn */
  const startBlend = (secs = 0) => { blendFrom = q.clone(); blendT = 0; blendSecs = secs; };

  // ---- input
  const keys = new Set<string>();
  const typing = (e: Event) => !!(e.target as HTMLElement)?.closest?.('input, textarea, select, [contenteditable]');
  // a key that is still "held" when its keyup never came would fly you on for ever, so every way a keyup can go missing lets go of all keys:
  // the window losing focus or being hidden, a right-click menu, a shortcut chord (macOS sends no keyup for any key while Cmd is down), and the page being put away
  const letGo = () => { keys.clear(); pointers.clear(); pinch0 = 0; resting = null; pad = 0; };
  const modifier = (c: string) => c === 'MetaLeft' || c === 'MetaRight' || c === 'OSLeft' || c === 'OSRight' || c === 'ControlLeft' || c === 'ControlRight' || c === 'AltLeft' || c === 'AltRight';
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || modifier(e.code)) { letGo(); return; }
    if (typing(e)) return;
    keys.add(e.code);
    // a key that moves you takes over from circling
    if (mode === 'orbit' && MOVE_KEYS.includes(e.code) && !(e.target as HTMLElement)?.closest?.('[role="dialog"], .margin')) onPadFree?.();
    if (mode === 'free' && !e.repeat && e.code === 'Period') setGear(gear + 1);
    if (mode === 'free' && !e.repeat && e.code === 'Comma') setGear(gear - 1);
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown'].includes(e.code) && mode !== 'idle' && !(e.target as HTMLElement)?.closest?.('button, a, [role="tab"]')) e.preventDefault();
  });
  addEventListener('keyup', (e) => { if (e.metaKey || modifier(e.code)) keys.clear(); else keys.delete(e.code); });
  addEventListener('blur', letGo);
  addEventListener('pagehide', letGo);
  // a right-drag is ours on the picture itself, so no menu there; anywhere else the menu opens and takes the keyups with it
  addEventListener('contextmenu', (e) => { if (e.target === canvas) e.preventDefault(); else letGo(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) letGo(); });

  let look = { dx: 0, dy: 0 };
  let zoomBy = 1; // multiplied into the goal distance on the next step
  let give = 0, given = 0; // zooming on at the closest height: asked for, and shown
  const pointers = new Map<number, { x: number; y: number; x0: number; y0: number; t0: number; /** has been part of a pinch: lifting it is not a tap */ pinched?: boolean; /** began on a name, which has its own tap */ onName?: boolean; /** the right button: a look round, never a tap */ right?: boolean }>();
  let pinch0 = 0;
  /** the finger left down after a pinch turns nothing until it has clearly set off on a drag of its own */
  let resting: { x: number; y: number } | null = null;
  /** what is left to do of a pinch or a turn of the wheel in free flight, as the logarithm of how many times nearer (below 0) or further */
  let pinchLeft = 0;
  // turning back to something that has gone out of view (the arrow at the edge)
  let facing: { at: () => V3; q0: THREE.Quaternion; t: number } | null = null;
  /** where the pointer was when the wheel last closed in; null for a pinch, and for backing out, which work from mid-view */
  let zoomAt: { x: number; y: number } | null = null;
  let onTap: ((x: number, y: number) => void) | null = null;
  const down = (e: PointerEvent, onName = false) => {
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: performance.now(), onName, right: e.pointerType === 'mouse' && e.button === 2 });
    // a finger on a name stays the name's until it moves, so a tap there still flies you to it
    if (!onName) canvas.setPointerCapture(e.pointerId);
    spin = { az: 0, el: 0 };
    if (pointers.size >= 2) {
      const [a, b] = [...pointers.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); resting = null;
      for (const [id, p] of pointers) { p.pinched = true; if (p.onName) hold(id); }
    }
  };
  const hold = (id: number) => { try { canvas.setPointerCapture(id); } catch { /* it has just been lifted */ } };
  const move = (e: PointerEvent) => {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    if (e.pointerType === 'mouse' && !e.buttons) { pointers.delete(e.pointerId); return; } // let go where we could not hear it
    if (p.onName && !canvas.hasPointerCapture(e.pointerId)) {
      if (Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < 6) return;
      hold(e.pointerId); p.x = e.clientX; p.y = e.clientY;
    }
    if (p.right && mode === 'orbit') {
        if (Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < 4) return;
        onPadFree?.();
      }
    if (pointers.size === 1) {
      if (resting) { if (Math.hypot(e.clientX - resting.x, e.clientY - resting.y) > 12) resting = null; }
      else if (head && mode === 'idle') head.drag(e.clientX - p.x, e.clientY - p.y);
      else { look.dx += e.clientX - p.x; look.dy += e.clientY - p.y; }
    }
    p.x = e.clientX; p.y = e.clientY;
    if (pointers.size >= 2) {
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch0 > 0 && d > 0) {
        // two fingertips almost touching: a pixel there would be a leap, so the gap counts as at least 40 pixels
        const by = Math.max(40, pinch0) / Math.max(40, d);
        if (head && mode === 'idle') head.zoom(by);
        else if (mode === 'orbit') zoomBy *= by;
        else if (mode === 'free') { pinchLeft = clamp(pinchLeft + Math.log(by), -3, 3); zoomAt = null; }
      }
      pinch0 = d;
    }
  };
  const end = (e: PointerEvent) => {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    const was = pointers.size;
    pointers.delete(e.pointerId);
    // a tap: barely moved, quickly, with one finger
    if (was === 1 && !p.pinched && !p.onName && !p.right && e.type === 'pointerup' && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < 6 && performance.now() - p.t0 < 450) onTap?.(e.clientX, e.clientY);
    const [a, b] = [...pointers.values()];
    pinch0 = b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
    resting = p.pinched && a && !b ? { x: a.x, y: a.y } : null;
  };
  canvas.addEventListener('pointerdown', (e) => down(e));
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('lostpointercapture', end); // a finger or button released where no pointerup reaches us
  const wheel = (e: WheelEvent) => {
    e.preventDefault();
    // Firefox reports lines, not pixels; a trackpad pinch arrives as a wheel with ctrlKey
    const px = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 600 : 1) * (e.ctrlKey ? 3 : 1);
    if (!px) return;
    // one notch (100 pixels) is about a fifth of the distance. A wheel kept spinning builds up to four times that, because
    // the way from a world to the edge of the view is 45 powers of e: a few seconds of spinning rather than a minute
    const notches = clamp(px / 100, -2.4, 2.4), now = performance.now();
    if (now - wheelAt > 250 || Math.sign(notches) !== wheelSign) { wheelRun = 0; wheelNotched = true; }
    wheelAt = now; wheelSign = Math.sign(notches); wheelRun += Math.abs(notches);
    // only a notched wheel builds up: a trackpad sends a stream of small steps and already has its own momentum
    // (a wheel's own count goes in whole notches of 120; a hard swipe has big steps too, so size alone cannot tell them apart)
    const own = (e as WheelEvent & { wheelDeltaY?: number }).wheelDeltaY;
    wheelNotched &&= !e.ctrlKey && (e.deltaMode === 1 || (!!own && own % 120 === 0));
    const by = notches * 0.18 * (wheelNotched ? 1 + clamp((wheelRun - 4) / 4, 0, 3) : 1);
    if (head && mode === 'idle') head.zoom(Math.exp(by));
    else if (mode === 'free') {
      pinchLeft = clamp(pinchLeft + by, -3, 3);
      zoomAt = by < 0 ? { x: e.clientX, y: e.clientY } : null;
    } else zoomBy *= Math.exp(by);
  };
  canvas.addEventListener('wheel', wheel, { passive: false });
  /** touch pad: -1 back, 0 still, 1 forward (set by the page's on-screen control) */
  let pad = 0;

  // ---- a game controller, if one is plugged in or paired: sticks move and look, triggers go up and down
  // (or zoom, when circling), the bumpers change gear, and Y (top button) starts and stops flying yourself
  const padHeld: boolean[] = [];
  function readPad() {
    const gp = (navigator.getGamepads?.() ?? []).find((g) => g && g.connected);
    if (!gp) return null;
    const dz = (v: number) => (Math.abs(v) < 0.18 ? 0 : (v - Math.sign(v) * 0.18) / 0.82);
    const btn = (i: number) => gp.buttons[i]?.pressed ?? false;
    for (const [i, act] of [[5, () => setGear(gear + 1)], [4, () => setGear(gear - 1)], [3, () => onPadFree?.()]] as const) {
      const now = btn(i);
      if (now && !padHeld[i]) act();
      padHeld[i] = now;
    }
    return { lx: dz(gp.axes[0] ?? 0), ly: dz(gp.axes[1] ?? 0), rx: dz(gp.axes[2] ?? 0), ry: dz(gp.axes[3] ?? 0), up: gp.buttons[7]?.value ?? 0, down: gp.buttons[6]?.value ?? 0 };
  }

  // ---- helpers
  const fwd = () => { const v = new THREE.Vector3(0, 0, -1).applyQuaternion(q); return [v.x, v.y, v.z] as V3; };
  const right = () => { const v = new THREE.Vector3(1, 0, 0).applyQuaternion(q); return [v.x, v.y, v.z] as V3; };
  const upv = () => { const v = new THREE.Vector3(0, 1, 0).applyQuaternion(q); return [v.x, v.y, v.z] as V3; };
  function lookAlong(d: V3, up: V3) {
    const m = new THREE.Matrix4().lookAt(new THREE.Vector3(0, 0, 0), new THREE.Vector3(...d), new THREE.Vector3(...up));
    q.setFromRotationMatrix(m);
  }
  function rotate(axis: V3, ang: number) {
    q.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(...axis), ang));
  }
  /** the view looking along `d`, horizon level */
  /** on a way laid out by the caller: the view you set out with, turned into the way's own over the first part of it */
  const turnInto = (v: THREE.Quaternion, q0: THREE.Quaternion, q1: THREE.Quaternion, s: number, by = 0.45) => (s < by ? v.multiply(q1.clone().invert()).multiply(q0.clone().slerp(q1, smooth(0, by, s))) : v);
  const levelAlong = (d: V3) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(new THREE.Vector3(0, 0, 0), new THREE.Vector3(...d), new THREE.Vector3(...UP)));
  /** how long it takes to go round a world by `way`, seconds, for the view never to turn faster than is comfortable */
  function spinFor(way: (k: number) => V3): number {
    let all = 0, most = 0, was = levelAlong(scale(way(0), -1));
    for (let i = 1; i <= 32; i++) { const now = levelAlong(scale(way(i / 32), -1)), a = was.angleTo(now); all += a; most = Math.max(most, a); was = now; }
    // eased in and out, the quickest moment is one and a half times the average
    return THREE.MathUtils.radToDeg(Math.max(all / 45, (1.5 * 32 * most) / 70));
  }
  /** keep a direction off the poles, so "up" always means something */
  function clampEl(d: V3): V3 {
    const el = Math.asin(clamp(d[1], -1, 1));
    if (Math.abs(el) <= MAX_EL) return d;
    const h = Math.hypot(d[0], d[2]) || 1;
    const e = Math.sign(el) * MAX_EL;
    return [(d[0] / h) * Math.cos(e), Math.sin(e), (d[2] / h) * Math.cos(e)];
  }
  /** a direction as the angle round the vertical and the angle above the level */
  const level = (v: V3) => ({ az: Math.atan2(v[0], v[2]), el: Math.asin(clamp(v[1], -1, 1)) });
  /**
   * The way round from one side of a world to another: how long it is (radians) and where it has got to, 0 to 1. It is the shortest
   * way, unless that goes high over a pole, where the level view would spin right round in an instant: then it goes round the side.
   */
  function wayRound(a: V3, b: V3): { long: number; at: (k: number) => V3 } {
    const top = Math.max(...[0.2, 0.35, 0.5, 0.65, 0.8].map((k) => Math.abs(slerp(a, b, k)[1])));
    if (top < Math.sin(THREE.MathUtils.degToRad(55)) || top < Math.max(Math.abs(a[1]), Math.abs(b[1])) + 0.02) return { long: Math.acos(clamp(dot(a, b), -1, 1)), at: (k) => clampEl(norm(slerp(a, b, k))) };
    const p = level(a), g = level(b), az = Math.atan2(Math.sin(g.az - p.az), Math.cos(g.az - p.az)), el = g.el - p.el;
    return { long: Math.hypot(az * Math.cos((p.el + g.el) / 2), el), at: (k) => { const z = p.az + az * k, e = p.el + el * k; return clampEl([Math.sin(z) * Math.cos(e), Math.sin(e), Math.cos(z) * Math.cos(e)]); } };
  }
  /** turn a direction round the vertical by az and up or down by el */
  function turn(d: V3, az: number, el: number): V3 {
    const v = new THREE.Vector3(...d).applyAxisAngle(new THREE.Vector3(0, 1, 0), az);
    let o: V3 = [v.x, v.y, v.z];
    const side = norm(cross(UP, o));
    if (len(side) > 0.01 && el) { const w = new THREE.Vector3(...o).applyAxisAngle(new THREE.Vector3(...side), -el); o = [w.x, w.y, w.z]; }
    return clampEl(norm(o));
  }
  const minDistOf = (f: Focus, d: V3) => (f.radius > 0 ? f.radius + (f.flat ? f.ground?.(d) ?? 0 : Math.max(0, f.ground?.(d) ?? 0)) + (f.floor ?? f.hold ?? Math.max(f.radius * 0.0012, 400)) : f.floor ?? 1e3);
  const MAX_DIST = 2e27;

  const ease = (u: number) => (u < 0.5 ? 4 * u ** 3 : 1 - Math.pow(-2 * u + 2, 3) / 2);

  /** as far out as a pinch takes you, metres from the Sun: a little past the view of the whole sphere of the oldest light */
  const PINCH_OUT = 2e27;
  const low = (alt: number, radius: number) => alt < radius * 0.05;
  /** what a pinch in free flight closes in on, and how far off it is: the surface in the middle of the view; failing that, the place you came to, if it is still near the middle; failing that, straight ahead, by your height */
  function pinchTo(ahead: ((d: V3) => number) | undefined, radius: number, alt: number, up: V3): { way: V3; far: number } {
    const f = fwd(), high = Math.max(alt, 2);
    // over the ground: down the line of sight to it, but where that runs off towards the horizon, no more than a few times your height at once
    if (low(alt, radius)) return { way: f, far: high / Math.max(-dot(f, up), 1 / 6) };
    const hit = ahead ? ahead(f) : Infinity;
    if (hit > 0 && hit < Infinity) return { way: f, far: hit };
    const to = sub(focus.centre(), pos), d = len(to);
    if (d > focus.radius && d > 0) {
      const wide = Math.max(THREE.MathUtils.degToRad(15), 1.4 * Math.asin(Math.min(1, focus.radius / d)));
      if (dot(f, to) / d > Math.cos(Math.min(wide, 1.2))) return { way: scale(to, 1 / d), far: d - focus.radius };
    }
    return { way: f, far: high };
  }

  /** as `pinchTo`, but towards the pointer: what you point at stays under it while you close in */
  function pointerTo(at: { x: number; y: number }, mid: { way: V3; far: number }, ahead: ((d: V3) => number) | undefined, radius: number, alt: number, up: V3): { way: V3; far: number } {
    const box = canvas.getBoundingClientRect(), a = pixelAngle();
    const v = new THREE.Vector3((at.x - box.left - box.width / 2) * a, -(at.y - box.top - box.height / 2) * a, -1).normalize().applyQuaternion(q);
    const ray: V3 = [v.x, v.y, v.z];
    if (low(alt, radius)) return { way: ray, far: Math.max(alt, 2) / Math.max(-dot(ray, up), 1 / 6) };
    const hit = ahead ? ahead(ray) : Infinity;
    if (hit > 0 && hit < Infinity) return { way: ray, far: hit };
    return onAim?.(at.x, at.y) ?? { way: ray, far: mid.far };
  }

  /** where the camera is during a cruise */
  function cruiseAt(u: number): { c: V3; d: number; dir: V3 } {
    const c = cr!, d1 = c.d1;
    const pan = smooth(0.12, 0.88, u);
    // distance: logarithmic from the start to the end, plus a rise in the middle wide enough to see both ends
    const e = ease(u);
    const ld = Math.log(c.d0) * (1 - e) + Math.log(d1) * e + c.hump * Math.sin(Math.PI * u);
    // the slide across is even in space but the closing in is even in scale, so on a trip that ends close to a world the view used
    // to finish zooming while the world was still millions of kilometres off to one side, and then it swept in as a dot and filled
    // the screen in the last half second. The point looked at is now never further from the destination than a share of the
    // viewing distance, so the world is in the picture and grows steadily as you close in. (Nothing changes in the first third of a trip,
    // and nothing on trips that end far out, where the old slide was already inside this limit.)
    const to = c.to.centre(), span = len(sub(c.c0, to));
    let keep = 1 - pan;
    // only on the way in, and only when the trip ends closer to its destination than the slide is long: leaving, and trips
    // that end far out (to the galaxy view, say), are as they were
    if (span > 0 && u > 0.35 && d1 < span) { const lim = 0.3 * Math.exp(ld) / span / smooth(0.35, 0.65, u); keep = Math.pow(Math.pow(keep, -4) + Math.pow(lim, -4), -0.25); }
    // a trip that only pulls back: the point looked at slides out in step with the distance, so the way there is as good as a straight line.
    // With the even slide the camera went right out to that point first and then backed off again, more than twice as far as it had to go
    if (c.straight && c.hump === 0 && d1 > c.d0 * 4) keep = 1 - (Math.exp(ld) - c.d0) / (d1 - c.d0);
    const ctr = add(scale(c.c0, keep), scale(to, 1 - keep));
    const dd = c.way(smooth(0.2, 0.8, u));
    return { c: ctr, d: Math.exp(ld), dir: dd };
  }

  /** how far a journey has come by `t` seconds, in powers of e */
  function runBy(r: Run, t: number) {
    const s = Math.max(0, t - r.t0);
    return steady(r, s) + r.surge * smooth(SURGE[0], SURGE[1], s);
  }
  function steady(r: Run, s: number) {
    if (s < r.up) { const x = s / r.up; return r.k * r.up * (x * x * x - (x * x * x * x) / 2); }
    if (s < r.up + r.hold) return r.k * (r.up / 2 + s - r.up);
    const y = 1 - Math.min(1, (s - r.up - r.hold) / r.down);
    return r.k * (r.up / 2 + r.hold + r.down * (1 - y * y * y - (1 - y * y * y * y) / 2));
  }

  /**
   * Trips longer than FAR_TRIP, metres (about a tenth of a light year), and on to other galaxies beyond DEEP_TRIP. Grown from
   * the world being left at an even rate, their first seconds cover too little to be seen. So the leaving is gentle, as on any
   * trip, and then the growing takes on extra pace, up to a share of the whole way: over SURGE seconds, once the world has gone.
   */
  const FAR_TRIP = 1e15, DEEP_TRIP = 1e20, PACED = 6e-4, DEEP_PACED = 1.2e-4, SURGE = [0.6, 3.2] as const;

  /** where the camera is on a journey, `t` seconds into the trip */
  function runAt(t: number): { p: V3; dir: V3 } {
    const c = cr!, r = c.run!, to = c.to.centre();
    const E = (r.h / r.far) * Math.exp(runBy(r, t));
    let gone = Math.min(r.far - c.d1, Math.max(0, (E * r.far - r.h) / (1 + E)));
    // As the world left crosses the edge of the screen a small share of the whole way begins to go by as well, faster all
    // the time: so the near stars start to slide and the distance counts while the pace of the growing is still slow. A
    // world that has to be passed stays on the screen longer, so there it begins later
    if (r.far > 1e10) {
      const x = Math.max(0, t - r.t0 - (r.ahead ? 1.5 : 1.1));
      gone += (r.far - c.d1 - gone) * Math.min(1, 0.006 * x * x);
    }
    const done = t >= c.total;
    const dir = r.way(done ? 1 : smooth(r.turnFrom, r.turnTo, t));
    let p = add(to, scale(dir, done ? c.d1 : r.far - gone));
    p = add(p, scale(r.off, 1 - smooth(0, 0.3 * r.far, gone)));
    // each push is greatest beside its own world, and gone before the arrival
    if (!done) for (const b of r.bows) p = add(p, scale(b.n, ((b.by * 2 * gone * b.at) / (gone * gone + b.at * b.at)) * (1 - smooth(b.at, Math.max(0.3 * r.far, b.at + 0.9 * (r.far - b.at)), gone))));
    // and round anything solid in the way: the push grows only very near the surface, and smoothly
    if (!done) for (const w of r.solid) {
      const v = sub(p, w.centre()), d = len(v), keep = w.radius * 1.08;
      if (d > 0 && d < keep * 2) p = add(w.centre(), scale(v, Math.pow(1 + Math.pow(keep / d, 16), 1 / 16)));
    }
    return { p, dir };
  }

  /** where the camera is and which way it looks on a trip that pulls back, `t` seconds in */
  function backAt(t: number): { p: V3; look: V3 } {
    const c = cr!, b = c.back!;
    const over = 0.18 * b.turn; // how far the parts run into each other, where the turn is still slow
    const s1 = smooth(0, b.first + over, t), s3 = smooth(b.first + b.turn - over, c.total, t), k = smooth(b.first, b.first + b.turn, t);
    const near = Math.exp(Math.log(c.d0) + Math.log(b.gap / c.d0) * s1);
    // the last part is even in scale as well: it starts from the gap and grows by the same share each moment
    const far = (Math.exp(Math.log(c.d1 / b.gap) * s3) - 1) / (c.d1 / b.gap - 1);
    // level all the way: it turns round and tips up or down, but never rolls
    const az = b.from.az + (b.to.az - b.from.az) * k, el = b.from.el + (b.to.el - b.from.el) * k;
    const look: V3 = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
    // swinging round what you left, so it holds still in the middle of the view while the sky goes by behind it
    const start = add(c.c0, scale(look, -near));
    return { p: add(start, scale(sub(b.end, start), far)), look };
  }

  /**
   * Advance one frame. `near` is the nearest body, for free flight's floor and speed.
   * Returns the height above that body's ground.
   */
  function step(dt: number, wall: number, near: { centre: V3; radius: number; ground: (dir: V3) => number; /** a gas giant: how low you may fly, metres */ floor?: number; /** metres along a direction to the surface of the first body in the way (Infinity if none) */ ahead?: (dir: V3) => number }) {
    nearNow = near;
    // on a trip, held or flying yourself, or with Go to or the Codex open over the view, the wait has not begun
    if (mode !== 'orbit' || ['sheet-open', 'margin-open'].some((c) => document.body.classList?.contains(c))) idle = 0;
    // ---- keys in orbit and cruise: turn and zoom at a steady, gentle rate
    const k = (c: string) => keys.has(c);
    const fast = k('ShiftLeft') || k('ShiftRight') ? 2.5 : 1;
    const gp = readPad();
    // a stick is not a hand on the view: it says which way to turn, and keeps its own rate
    const stick = gp && mode !== 'cruise' ? { dx: gp.rx * 900 * wall * 0.0014 * lookSens, dy: gp.ry * 900 * wall * 0.0014 * lookSens } : { dx: 0, dy: 0 };

    if (mode === 'cruise' && cr) {
      cr.t = Math.min(cr.total, cr.t + Math.min(wall, 0.1)); // a stall pauses the trip instead of jumping it; down to ten frames a second a trip still takes the time it says
      if (cr.path) {
        const s = cr.t / cr.total, at = cr.path.at(s);
        if (wall > 1e-4) cruiseVel = [(at.p[0] - pos[0]) / wall, (at.p[1] - pos[1]) / wall, (at.p[2] - pos[2]) / wall];
        pos[0] = at.p[0]; pos[1] = at.p[1]; pos[2] = at.p[2];
        q.copy(levelAlong(at.look));
        // turn to the way as it looked at the start and carry that view along it (a turn towards a moving aim could flip over)
        if (cr.q0 && cr.q1) turnInto(q, cr.q0, cr.q1, s, cr.turnBy);
        rollIn(norm(sub(pos, cr.to.centre())), s);
        if (cr.t >= cr.total) { focus = cr.to; dir = norm(sub(pos, cr.to.centre())); dist = distGoal = len(sub(pos, cr.to.centre())); cr = null; mode = 'orbit'; }
      } else if (cr.back) {
        const at = backAt(cr.t);
        if (wall > 1e-4) cruiseVel = [(at.p[0] - pos[0]) / wall, (at.p[1] - pos[1]) / wall, (at.p[2] - pos[2]) / wall];
        pos[0] = at.p[0]; pos[1] = at.p[1]; pos[2] = at.p[2];
        lookAlong(at.look, UP);
        rollIn(scale(at.look, -1), cr.t / cr.total);
        if (cr.t >= cr.total) { focus = cr.to; dir = cr.dir1; dist = distGoal = cr.d1; cr = null; mode = 'orbit'; }
      } else if (cr.run) {
        const at = runAt(cr.t);
        if (wall > 1e-4) cruiseVel = [(at.p[0] - pos[0]) / wall, (at.p[1] - pos[1]) / wall, (at.p[2] - pos[2]) / wall];
        pos[0] = at.p[0]; pos[1] = at.p[1]; pos[2] = at.p[2];
        lookAlong(scale(at.dir, -1), UP);
        // the view comes round to face the way while the journey is already under way
        rollIn(at.dir, cr.t / cr.total);
        if (cr.t < cr.turn && cr.q0) { const x = cr.t / cr.turn; q.slerpQuaternions(cr.q0, q.clone(), x * x * (3 - 2 * x)); }
        if (cr.t >= cr.total) { focus = cr.to; dir = at.dir; dist = distGoal = cr.d1; cr = null; mode = 'orbit'; }
      } else if (cr.arc) {
        // round and across to the arrival, about the centre of the place, so it is never gone through
        // squared, so the world you leave drifts off before the way opens up, not gone in a blink
        const s = smooth(0, 1, cr.t / cr.total) ** 2, dirNow = cr.way(s);
        const p = add(cr.to.centre(), scale(dirNow, Math.exp(Math.log(cr.arc.r0) + Math.log(cr.d1 / cr.arc.r0) * s)));
        if (wall > 1e-4) cruiseVel = [(p[0] - pos[0]) / wall, (p[1] - pos[1]) / wall, (p[2] - pos[2]) / wall];
        pos[0] = p[0]; pos[1] = p[1]; pos[2] = p[2];
        // turn to the place as it lay at the start, then carry that view round with the way gone (a turn towards a moving
        // aim could flip from one side to the other)
        q.copy(levelAlong(scale(dirNow, -1)));
        if (cr.q0 && cr.q1) q.multiply(cr.q1.clone().invert()).multiply(cr.q0.clone().slerp(cr.q1, smooth(0.1, 0.85, cr.t / cr.total)));
        rollIn(dirNow, cr.t / cr.total);
        if (cr.t >= cr.total) { focus = cr.to; dir = dirNow; dist = distGoal = cr.d1; cr = null; mode = 'orbit'; }
      } else if (cr.t < cr.turn && cr.q0 && cr.q1) {
        // turning on the spot, slowly in and out, before going anywhere
        pos[0] = cr.p0[0]; pos[1] = cr.p0[1]; pos[2] = cr.p0[2];
        cruiseVel = [0, 0, 0];
        { const x = Math.min(1, cr.t / cr.turn); q.copy(cr.q0).slerp(cr.q1, x * x * (3 - 2 * x)); }
      } else {
        const u = cr.secs > 0 ? (cr.t - cr.turn) / cr.secs : 1;
        const at = cruiseAt(u < 1 ? Math.max(0, u) : 1);
        const p = add(at.c, scale(at.dir, at.d));
        if (wall > 1e-4) cruiseVel = [(p[0] - pos[0]) / wall, (p[1] - pos[1]) / wall, (p[2] - pos[2]) / wall];
        pos[0] = p[0]; pos[1] = p[1]; pos[2] = p[2];
        lookAlong(scale(at.dir, -1), UP);
        rollIn(at.dir, u);
        if (cr.t >= cr.total || u >= 1) {
          focus = cr.to; dir = at.dir; dist = distGoal = at.d; cr = null; mode = 'orbit';
        }
      }
    } else if (mode === 'orbit') {
      // nothing held and nothing still moving, and far enough off that the ground does not slide past underfoot
      const still = !reduced && !pointers.size && !keys.size && !look.dx && !look.dy && !stick.dx && !stick.dy && !spin.az && !spin.el && zoomBy === 1 && Math.abs(distGoal - dist) <= dist * 1e-3 && !(focus.radius > 0 && dist < focus.radius * 1.5);
      idle = still ? idle + Math.min(wall, 0.1) : 0;
      // turning: a drag or the arrows
      const turnRate = 1.1 * fast * wall; // radians a second
      let az = (k('ArrowLeft') ? 1 : 0) - (k('ArrowRight') ? 1 : 0);
      let el = (k('ArrowUp') ? 1 : 0) - (k('ArrowDown') ? 1 : 0);
      az *= turnRate; el *= turnRate;
      if (look.dx || look.dy || stick.dx || stick.dy) {
        // close to a world a small turn round it sweeps the ground a long way, so the turn is cut to keep the ground under the pointer
        const near1 = focus.radius > 0 ? (pixelAngle() * Math.max(0, dist - focus.radius)) / focus.radius : Infinity;
        const kk = Math.min(0.0014, near1) * lookSens;
        let daz = -look.dx * kk - stick.dx, del = look.dy * kk + stick.dy;
        // low over a gas giant the view looks along the cloud tops and may be turned towards the rings, so a drag is worked
        // out from the screen: the ground in the middle of the view follows the pointer
        const w = focus.floor && (look.dx || look.dy) ? lowness(focus, dist - focus.radius - (focus.ground?.(dir) ?? 0)) : 0;
        if (w > 0) {
          const D = new THREE.Vector3(...dir), R = focus.radius + (focus.ground?.(dir) ?? 0);
          // how far off the ground in the middle of the view is
          const down = -new THREE.Vector3(0, 0, -1).applyQuaternion(q).dot(D);
          const under = dist * dist * (1 - down * down), far = under < R * R ? dist * down - Math.sqrt(R * R - under) : dist - R;
          const k1 = ((pixelAngle() * far) / R) * lookSens;
          const right1 = new THREE.Vector3(1, 0, 0).applyQuaternion(q).projectOnPlane(D).normalize();
          const ahead1 = new THREE.Vector3(0, 1, 0).applyQuaternion(q).projectOnPlane(D).normalize();
          const n = D.clone().addScaledVector(right1, -look.dx * k1).addScaledVector(ahead1, look.dy * k1).normalize();
          const az1 = Math.atan2(n.x, n.z) - Math.atan2(D.x, D.z);
          daz += (Math.atan2(Math.sin(az1), Math.cos(az1)) + look.dx * kk) * w;
          del += (Math.asin(clamp(n.y, -1, 1)) - Math.asin(clamp(D.y, -1, 1)) - look.dy * kk) * w;
        }
        az += daz; el += del;
        // what is left over after letting go: a short, soft drift (none with reduced motion)
        if (!reduced && wall > 0) spin = { az: daz / wall * 0.3, el: del / wall * 0.3 };
        look = { dx: 0, dy: 0 };
      } else if (pointers.size) {
        // finger or button still down and not moving: nothing to glide on
        spin = { az: 0, el: 0 };
      } else if (spin.az || spin.el) {
        az += spin.az * wall; el += spin.el * wall;
        // gone in about half a second at the longest, with no overshoot
        const f = Math.exp(-wall * 9);
        spin.az *= f; spin.el *= f;
        if (Math.abs(spin.az) + Math.abs(spin.el) < 0.01) spin = { az: 0, el: 0 };
      }
      if (sway && !sway.over) {
        // the first touch of the controls ends it, and the view stays wherever it was left
        if (pointers.size || keys.size || look.dx || look.dy || stick.dx || stick.dy || spin.az || spin.el || zoomBy !== 1) sway.over = true;
        else if (!reduced) {
          sway.t += Math.min(wall, 0.1);
          const at = sway.t > 0 ? (sway.az * (1 - Math.cos((sway.t * Math.PI * 2) / 80))) / 2 : 0;
          az += at - sway.at; sway.at = at;
        }
      }
      if (!sway && still && idle > DRIFT_AFTER) az += DRIFT_RATE * THREE.MathUtils.smoothstep(idle, DRIFT_AFTER, DRIFT_AFTER + DRIFT_EASE) * Math.min(wall, 0.1);
      if (az || el) {
        const was = dir;
        dir = turn(dir, az, el);
        if (focus.cone) {
          const { axis, angle } = focus.cone, off = Math.acos(clamp(dot(dir, axis), -1, 1));
          if (off > angle) dir = norm(slerp(axis, dir, angle / off));
        }
        // a gas giant is much flattened: low over one, going round it keeps your height above the cloud tops, not above its centre
        if (focus.floor && focus.ground) {
          const step = (focus.ground(dir) - focus.ground(was)) * lowness(focus, dist - focus.radius - focus.ground(was));
          dist += step; distGoal += step;
        }
      }
      // zooming: the wheel, a pinch, + and −, Page Up and Down
      const zin = (gp ? gp.up - gp.down : 0) + (k('Equal') || k('NumpadAdd') || k('PageUp') ? 1 : 0) - (k('Minus') || k('NumpadSubtract') || k('PageDown') ? 1 : 0);
      if (gp && (gp.lx || gp.ly)) onPadFree?.();
      if (zin) zoomBy *= Math.pow(0.45, zin * fast * wall);
      let lo = minDistOf(focus, dir);
      // closer and further are a share of the height above the world, not of the distance to its centre, which near the ground
      // would turn one notch of the wheel into a fall
      const base = focus.radius > 0 ? lo - (focus.floor ?? focus.hold ?? Math.max(focus.radius * 0.0012, 400)) : 0;
      const high = (d: number) => Math.log(Math.max(1, d - base));
      if (loCap < lo) {
        // the limit rises into place like a spring settling (starts from rest, no jump): about a second
        const w0 = 5, gap = lo - loCap;
        loVel += (gap * w0 * w0 - 2 * w0 * loVel) * wall;
        loCap += loVel * wall;
        if (lo - loCap < Math.max(1, gap * 1e-3) && loVel < 1) { loCap = Infinity; loVel = 0; } else lo = Math.min(loCap, lo);
      }
      if (zoomBy !== 1) distGoal = base + Math.exp(high(distGoal)) * zoomBy;
      // zooming on at the closest height gives a little and springs back, so that it reads as a limit and not as a fault
      if (zoomBy < 1 && distGoal < lo && !reduced) give = Math.min(1, give - Math.log(zoomBy) * 2.5);
      distGoal = clamp(distGoal, lo, MAX_DIST);
      zoomBy = 1;
      // the height settles on its goal over about a fifth of a second, evenly in powers of ten; at once with reduced motion
      dist = base + Math.exp(high(dist) + (high(distGoal) - high(dist)) * (reduced ? 1 : 1 - Math.exp(-wall * 9)));
      dist = Math.max(dist, lo);
      give *= Math.exp(-wall * 4);
      given += (give - given) * (1 - Math.exp(-wall * 12));
      const p = add(focus.centre(), scale(dir, dist - (lo - base) * 0.08 * given));
      pos[0] = p[0]; pos[1] = p[1]; pos[2] = p[2];
      lookAlong(scale(dir, -1), UP);
      if (roll) {
        if (sway?.over) roll *= Math.exp(-wall * 3);
        if (Math.abs(roll) < 0.002) roll = 0;
        rollBy(dir, roll);
      }
      // low over a world with a floor (a gas giant), the view leans up towards the horizon
      if (focus.floor) {
        const R = focus.radius + (focus.ground?.(dir) ?? 0), h = Math.max(1, dist - R);
        const horizon = Math.asin(Math.min(1, R / (R + h))), w = lowness(focus, h);
        const fresh = yawOf !== focus, most = fresh ? Infinity : 1.4 * dt; // the turn and the lean go no faster than about 80 degrees a second, however fast you scroll
        if (fresh) { yaw = 0; yawFull = 0; yawHemi = 0; lean = 0; yawOf = focus; }
        const D = new THREE.Vector3(...dir);
        let turnTo = 0;
        if (focus.pole && w > 0) {
          const P = new THREE.Vector3(...focus.pole());
          // chosen on the way down and then held, so crossing the equator does not swing the view round
          if (!yawHemi) yawHemi = Math.sign(P.dot(D)) || 1;
          const up = new THREE.Vector3(0, 1, 0).applyQuaternion(q).projectOnPlane(D).normalize();
          // not square on to the equator, where the rings are high overhead, but 62 degrees round from it, where they rise from the horizon
          const to = P.clone().multiplyScalar(-yawHemi).projectOnPlane(D);
          // over the pole itself every way is towards the equator and the rings are below the horizon, so the turn is let go before it gets there
          const clear = THREE.MathUtils.smoothstep(to.length(), 0.12, 0.5);
          if (clear > 0) {
            // a narrow screen looks nearer to where they rise, or they would be off its side
            const half = Math.atan(Math.tan(THREE.MathUtils.degToRad(fovDeg / 2)) * (canvas.clientWidth / Math.max(1, canvas.clientHeight)));
            to.applyAxisAngle(D, (THREE.MathUtils.degToRad(90) - half * 0.7) * yawHemi);
            let full = Math.atan2(up.clone().cross(to.normalize()).dot(D), up.dot(to));
            // the same way round as the frame before, so the turn never flips from one side to the other
            full += Math.round((yawFull - full) / (2 * Math.PI)) * 2 * Math.PI;
            yawFull = full;
            turnTo = full * w * clear;
          } else yawFull = 0;
        } else { yawFull = 0; yawHemi = 0; }
        // whole circles look the same, so going round a pole does not wind the turn up
        if (Math.abs(yaw) > Math.PI * 1.5 && w > 0.999) { const c = Math.sign(yaw) * 2 * Math.PI; yaw -= c; yawFull -= c; turnTo -= c; }
        yaw += clamp(turnTo - yaw, -most, most);
        q.premultiply(new THREE.Quaternion().setFromAxisAngle(D, yaw));
        // a little more sky where there are rings to see in it
        lean += clamp(Math.max(0, horizon - THREE.MathUtils.degToRad(focus.pole ? 2 : 13)) * w - lean, -most, most);
        q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), lean));
      }
    } else if (mode === 'idle' && drift && !reduced) {
      // the held view at the doorway: turning very slowly about the Sun, so the system is seen to be alive
      // a gentle sway either side of where it was placed (drift is how far, in radians), not a full circle,
      // so the planets stay clear of the words they were placed to avoid
      driftPhase += Math.min(wall, 0.1);
      dir = turn(dir, drift * 0.16 * Math.cos(0.16 * driftPhase) * Math.min(wall, 0.1), 0);
      const p = add(focus.centre(), scale(dir, dist));
      pos[0] = p[0]; pos[1] = p[1]; pos[2] = p[2];
      lookAlong(scale(dir, -1), UP);
    }

    // (on a trip, the tilt of the world left fades with the distance from it and that of the world ahead grows as it nears)
    // It never changes faster than about 14 degrees a second, however quickly the distance does.
    if (mode === 'orbit' || mode === 'cruise') {
      let want = 0;
      for (const f of cr ? [cr.from, cr.to] : [focus]) want = Math.max(want, f.tilt?.(len(sub(pos, f.centre()))) ?? 0);
      const most = reduced ? Infinity : 0.25 * wall;
      tilted += clamp(want - tilted, -most, most);
      if (tilted) q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), tilted));
    } else tilted = 0;

    const rel = sub(pos, near.centre);
    const dNear = len(rel);
    const upLocal = norm(rel);
    const alt = dNear - near.radius - near.ground(upLocal);

    if (mode !== 'free') facing = null;
    if (mode === 'free') {
      // turning back: the shortest way round, eased at both ends; a drag or an arrow key takes over at once
      if (facing) {
        if (look.dx || look.dy || stick.dx || stick.dy || k('ArrowLeft') || k('ArrowRight')) facing = null;
        else {
          facing.t = reduced ? 1 : Math.min(1, facing.t + wall / 0.9);
          const to = new THREE.Vector3(...norm(sub(facing.at(), pos))), was = new THREE.Vector3(0, 0, -1).applyQuaternion(facing.q0);
          const q1 = new THREE.Quaternion().setFromUnitVectors(was, to).multiply(facing.q0);
          q.copy(facing.q0).slerp(q1, smooth(0, 1, facing.t));
          if (facing.t >= 1) facing = null;
        }
      }
      // looking round
      const height = dNear - near.radius;
      const ground = 1 - smooth(near.radius * 0.3, near.radius * 2, height);
      if (look.dx || look.dy || stick.dx || stick.dy) {
        lastLookAt = performance.now();
        // the drag takes hold of the view, so the camera turns against the hand; a stick turns it the way it is pushed
        const kk = pixelAngle() * lookSens;
        rotate(norm(add(scale(upv(), 1 - ground), scale(upLocal, ground))), look.dx * kk - stick.dx);
        const before = q.clone(), was = Math.abs(dot(fwd(), upLocal)), wasUp = dot(upv(), upLocal);
        rotate(right(), look.dy * kk - stick.dy);
        // not past straight down, but always back from it: zooming in leaves you facing the ground, and a slow drag has to get you out.
        // From exactly straight down every step looks like a way back, so a step that tips you over onto your head is refused too
        const now = Math.abs(dot(fwd(), upLocal)), nowUp = dot(upv(), upLocal);
        if (ground > 0.5 && ((now > was && now > Math.sin(THREE.MathUtils.degToRad(88))) || (nowUp < -1e-9 && nowUp < wasUp))) q.copy(before);
        look = { dx: 0, dy: 0 };
      }
      // the arrows turn you, gently
      const ta = ((k('ArrowLeft') ? 1 : 0) - (k('ArrowRight') ? 1 : 0)) * 0.9 * wall;
      if (ta) lastLookAt = performance.now();
      if (ta) rotate(norm(add(scale(upv(), 1 - ground), scale(upLocal, ground))), ta);
      zoomBy = 1;
      // top speed: about your own height a second; a gear multiplies it in open space and fades out near a body
      const boost = fast > 1 ? 4 : 1;
      // the room you have is to the floor you may not go below (see the floor below), not to the bare surface
      const floorGap = near.floor ?? Math.max(1.7, near.radius * 3e-7);
      const roomAhead = near.ahead ? (d: V3) => Math.max(0, near.ahead!(d) - floorGap) : undefined;
      const h = clamp(alt, 2, 1e27);
      const open = smooth(near.radius * 0.5, near.radius * 3, dNear - near.radius);
      // gear 0 is your height a second; a gear lets the speed grow faster, up to a top speed, and fades out near a body
      const rate = gear === 0 ? 0.9 * speedMul : 0.9 + (RATES[gear - 1] - 0.9) * open;
      // what gear 0 gives: your height a second, but measured to whatever is in the way in the direction you are heading (so a far Sun does not make you fast near a planet)
      const localAt = (dir: V3) => { const room = roomAhead ? roomAhead(dir) : Infinity; return Math.min(h, Math.max(room, 0.05 * h)) * 0.9 * speedMul * boost; };
      // never faster than lets you ease up to what is in the way: the speed falls off as the body nears, so you arrive gently, not through it
      const eased = (dir: V3, v: number) => { if (!roomAhead) return v; return Math.min(v, Math.max(roomAhead(dir) / (gear === 0 ? 1 : BRAKES[gear - 1]), localAt(dir))); };
      const base = gear === 0 ? h * 0.9 * speedMul * boost : Math.min(h * rate * boost, TOPS[gear - 1]);
      const f = clamp((k('KeyW') || k('ArrowUp') ? 1 : 0) - (k('KeyS') || k('ArrowDown') ? 1 : 0) + pad - (gp?.ly ?? 0), -1, 1);
      const s = clamp((k('KeyD') ? 1 : 0) - (k('KeyA') ? 1 : 0) + (gp?.lx ?? 0), -1, 1);
      const u = clamp((k('Space') || k('KeyE') ? 1 : 0) - (k('KeyC') || k('KeyQ') ? 1 : 0) + (gp ? gp.up - gp.down : 0), -1, 1);
      const dirWant = add(add(scale(fwd(), f), scale(right(), s)), scale(upLocal, u));
      const calming = calm !== null;
      const want = !calming && len(dirWant) > 0 ? scale(norm(dirWant), eased(norm(dirWant), base) * Math.min(1, len(dirWant))) : [0, 0, 0] as V3;
      // easing: speeding up takes a moment (longer at higher gears), letting go glides to a stop, X brakes at once
      const pushing = !calming && (f !== 0 || s !== 0 || u !== 0);
      if (stopRamp > 0) stopRamp = Math.max(0, stopRamp - wall);
      // letting go: in the walking-pace gears (local to Faster) you stop within about half a second; only the warp gears coast on
      // the warp gears glide for about a second and a half at most (3 tau to 5% of the speed you let go at), then the rest is taken off quickly: letting go always ends in a stop
      const tau = calming ? 0.3 : k('KeyX') ? 0.08 : pushing ? 0.28 + 0.12 * gear : stopRamp > 0 ? 0.3 : gear <= 3 ? 0.11 + 0.025 * gear : coastOver ? 0.1 : 0.3 + 0.025 * gear;
      // coasting: from letting go until the speed is down to 5% of what it was then; it cannot come back on by itself
      if (pushing) { pushPeak = len(vel); coastOver = false; }
      else if (pushPeak <= 0 || calming || len(vel) <= Math.max(0.05 * pushPeak, 0.5)) coastOver = true;
      coasting = !pushing && !coastOver && gear >= 4;
      const kv = 1 - Math.exp(-dt / tau);
      vel[0] += (want[0] - vel[0]) * kv; vel[1] += (want[1] - vel[1]) * kv; vel[2] += (want[2] - vel[2]) * kv;
      // momentum too: the speed you already have is held to the same rule, so a long glide cannot carry you into a body
      // it comes down over about a tenth of a second (not in one frame), faster only as the surface gets close, and never so slowly that the surface is under a tenth of a second (or three frames) away
      { const sp = len(vel); if (sp > 0) { const nv = norm(vel); const cap = eased(nv, sp); if (cap < sp) { const room = roomAhead ? roomAhead(nv) : Infinity; const tts = room / sp; const hard = room / Math.max(0.1, 3 * dt); const tau2 = clamp(0.3 * tts, 0.02, 0.12); const soft = cap + (sp - cap) * Math.exp(-dt / tau2); const to = Math.min(soft, Math.max(hard, cap)); const c = Math.min(sp, to) / sp; vel[0] *= c; vel[1] *= c; vel[2] *= c; } } }
      // not pushing and down to a crawl (a ten-thousandth of your height a second, or 5 cm a second): at rest, not creeping for ever
      if (!pushing && !calming && len(vel) < Math.max(0.05, 1e-4 * h)) { vel[0] = vel[1] = vel[2] = 0; }
      pos[0] += vel[0] * dt; pos[1] += vel[1] * dt; pos[2] += vel[2] * dt;

      // a pinch: a share of the way to what you are looking at, eased like the zoom in orbit
      if (pinchLeft && !calming) {
        const go = reduced || Math.abs(pinchLeft) < 1e-3 ? pinchLeft : pinchLeft * (1 - Math.exp(-wall * 9));
        pinchLeft -= go;
        const mid = pinchTo(near.ahead, near.radius, alt, upLocal);
        let { way, far } = zoomAt && go < 0 ? pointerTo(zoomAt, mid, near.ahead, near.radius, alt, upLocal) : mid;
        // backing out after a look round: the world you left turns gently to the middle as it shrinks, so you never
        // end up in empty space wondering where it went. Not down among its hills, or close to some other world.
        const home = sub(focus.centre(), pos), hd = len(home);
        if (go > 0 && alt > near.radius / 2 && hd > focus.radius && (alt > 20 * near.radius || len(sub(near.centre, focus.centre())) <= focus.radius)) {
          way = scale(home, 1 / hd); far = hd - focus.radius;
          const off = Math.acos(clamp(dot(fwd(), way), -1, 1)), axis = cross(fwd(), way);
          if (len(axis) > 1e-6) { rotate(norm(axis), off * (1 - Math.exp(-go * 2))); lastLookAt = performance.now(); }
        }
        let by = far * (1 - Math.exp(go)); // metres towards it, or away if below 0
        const d = by < 0 ? scale(way, -1) : way;
        // never into whatever is in the way, in front or behind, and never more than most of the way down to the ground
        // (low down the ground itself is the guard: `ahead` knows only the smooth body, and its hills and plains lie above and below that)
        by = Math.min(Math.abs(by), low(alt, near.radius) || !roomAhead ? Infinity : 0.9 * roomAhead(d));
        const sink = -dot(d, norm(sub(pos, near.centre)));
        if (sink > 0) by = Math.min(by, 0.9 * Math.max(0, alt - floorGap) / sink);
        const to = add(pos, scale(d, by));
        if (len(to) < PINCH_OUT || len(to) < len(pos)) { pos[0] = to[0]; pos[1] = to[1]; pos[2] = to[2]; } else pinchLeft = 0;
      }

      // never below the ground
      const rel2 = sub(pos, near.centre);
      const up2 = norm(rel2);
      // 1.7 m, but not less than the finest step the graphics card can place a surface on a big world (single precision): about 3e-7 of the radius
      const target = near.radius + near.ground(up2) + floorGap;
      if (near.radius === lastR && Math.abs(target - lastFloor) > 5 + len(vel) * dt * 2) floorOff += lastFloor - target;
      floorOff *= Math.exp(-dt * 6);
      if (Math.abs(floorOff) < 0.01) floorOff = 0;
      lastFloor = target; lastR = near.radius;
      if (wasMode !== 'free' || near.radius !== begunR) { begun = len(rel2) < target && len(rel2) > target - floorGap * 0.7 ? len(rel2) : Infinity; begunR = near.radius; }
      else if (begun < Infinity) { begun = Math.max(begun, len(rel2)); if (begun >= target) begun = Infinity; } // risen: it holds from there
      const floor = Math.min(target + floorOff, begun);
      if (len(rel2) < floor) {
        const p = add(near.centre, scale(up2, floor));
        pos[0] = p[0]; pos[1] = p[1]; pos[2] = p[2];
        const vn = dot(vel, up2);
        if (vn < 0) { vel[0] -= up2[0] * vn; vel[1] -= up2[1] * vn; vel[2] -= up2[2] * vn; }
      }
      // Esc in free flight: once you have nearly stopped (or a few seconds have passed), settle into circling
      if (calm) {
        calm.t += wall;
        if (len(vel) < 0.004 * Math.max(h, 2) + 0.2 || calm.t > 4) {
          const f2 = calm.f, force = calm.force; calm = null;
          // close to the ground, Esc is just a stop: circling would lift you out to the orbit limit
          const gap = minDistOf(f2, upLocal) - (near.radius + near.ground(upLocal));
          if (force || alt >= 3 * gap) enterOrbit(f2);
        }
      }
      // level the horizon: take out any roll at a slow, constant rate (never a per-frame chase), only when near a body and only after a moment of calm
      if (ground > 0.01 && performance.now() - lastLookAt > 500) {
        const fw = fwd();
        const want2 = cross(fw, upLocal);
        if (len(want2) > 0.05) {
          const wr = norm(want2);
          const r = right();
          const ang = Math.atan2(dot(cross(r, wr), fw), dot(r, wr));
          const calmFor = clamp((performance.now() - lastLookAt - 500) / 600, 0, 1); // eases in over 0.6 s
          const maxStep = THREE.MathUtils.degToRad(8) * calmFor * calmFor * dt;
          rotate(fw, clamp(ang, -maxStep, maxStep) * ground * smooth(0.15, 0.6, len(want2))); // looking down there is no horizon to level, and turning the map under you would only confuse
        }
      }
    } else {
      vel[0] = vel[1] = vel[2] = 0;
      coasting = false;
      pinchLeft = 0;
      if (mode === 'cruise') zoomBy = 1; // nothing pinched or scrolled on the way is saved up for the arrival
    }

    // soften any jump of view left by a change of mode
    if (blendFrom) {
      // never faster than about 90 degrees a second at its quickest, however far round the view has to come
      if (!blendSecs) blendSecs = Math.max(0.6, THREE.MathUtils.radToDeg(blendFrom.angleTo(q)) / 60);
      blendT += wall / (reduced ? 0.25 : blendSecs);
      if (blendT >= 1) blendFrom = null;
      else { const target = q.clone(); q.copy(blendFrom).slerp(target, smooth(0, 1, blendT)); }
    }

    wasMode = mode;
    return { alt, mode, coasting, speed: mode === 'cruise' ? len(cruiseVel) : len(vel),
      /** metres a second along the way ahead: on a trip, towards where it is going (below zero while pulling back); swinging round counts for nothing */
      closing: mode === 'cruise' && cr ? dot(cruiseVel, norm(sub(cr.to.centre(), pos))) : mode === 'free' ? dot(vel, fwd()) : 0, arriving: cr ? cr.t / Math.max(cr.total, 1e-6) : 1, secsLeft: cr ? Math.max(0, cr.total - cr.t) : 0, /** on a trip, still turning on the spot to face the way: not yet moving */ turning: !!cr && cr.t < (cr.run ? cr.run.t0 : cr.turn),
      /** on a trip: metres still to go to the point where it ends, metres come from where it began, and how far from the Sun (the origin) it ends */
      ...(cr ? (() => {
        // how far is left, in a straight line: to the place itself on the way in; on the way out, to where the trip ends
        const c = cr; const e = add(c.to.centre(), scale(c.dir1, c.d1));
        const near = len(sub(c.c0, c.to.centre())) > c.d1 && !c.back;
        const left = near ? Math.max(0, len(sub(pos, c.to.centre())) - c.d1) : len(sub(pos, e));
        // a flight along a path of its own does not head straight for its end, so there is no true distance left to give
        return { toGo: left, winding: !!c.path && !c.path.far, gone: len(sub(pos, c.p0)), endFromSun: len(e) };
      })() : {}) };
  }

  function enterOrbit(f: Focus) {
    startBlend();
    focus = f; calm = null;
    const r = sub(pos, f.centre());
    // below the orbit limit (a skim over the ground): start where you are and let the limit rise under you
    const lim = minDistOf(f, norm(r));
    loCap = len(r) < lim ? len(r) : Infinity; loVel = 0;
    dist = distGoal = len(r);
    dir = clampEl(norm(r));
    // face it now, so the blend knows how far round the view has to come and takes the time that needs
    lookAlong(scale(dir, -1), UP);
    mode = 'orbit';
    sway = null; roll = 0;
  }

  return {
    pos, q, step,
    get mode() { return mode; },
    get speedMul() { return speedMul; },
    get gear() { return gear; },
    setGear,
    onGear(cb: (g: number) => void) { onGear = cb; },
    onPadFree(cb: () => void) { onPadFree = cb; },
    turnHead(h: typeof head) { head = h; },
    /** names and lines of text lie over the view: a drag or a pinch that begins on one works as it does beside it */
    dragFrom(el: HTMLElement, when: () => boolean = () => true) {
      el.addEventListener('pointerdown', (e) => { if ((e.pointerType === 'touch' || (e.pointerType === 'mouse' && e.button === 0)) && when()) down(e, true); });
      el.addEventListener('pointermove', move); el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    },
    /** names over the view take the wheel as the view does */
    wheelFrom(el: HTMLElement, when: () => boolean = () => true) { el.addEventListener('wheel', (e) => { if (when()) wheel(e); }, { passive: false }); },
    onAim(cb: (x: number, y: number) => { way: V3; far: number } | null) { onAim = cb; },
    setFov(deg: number) { fovDeg = deg; },
    get focus() { return focus; },
    /** where a trip in progress is going, or the focus */
    get target() { return cr ? cr.to : focus; },
    get dist() { return dist; },
    setPad(v: number) { pad = mode === 'free' ? v : 0; },
    setReduced(v: boolean) { reduced = v; if (v) spin = { az: 0, el: 0 }; },
    /** the look slider: 0.25 to 3, 1 is the default */
    setLookSens(v: number) { lookSens = clamp(v, 0.25, 3); },
    onTap(cb: (x: number, y: number) => void) { onTap = cb; },
    /** + and − on screen: one press is a factor of about 2.5 */
    zoom(steps: number) { zoomBy *= Math.pow(0.4, steps); },
    /** let go of the held view where it is, so it can be turned and zoomed from here */
    release() { drift = 0; if (mode === 'idle') mode = 'orbit'; },
    /** the held view turns slowly about its focus (radians a second); 0 holds it still. Off with reduced motion. */
    setDrift(v: number) { drift = v; },
    /** what the view is about from now on, seen from where the camera already is: nothing moves or turns */
    takeFocus(f: Focus) {
      const r = sub(pos, f.centre());
      focus = f; loCap = Infinity; calm = null; dir = clampEl(norm(r)); dist = distGoal = len(r);
    },
    /** look at a focus from a side and distance at once, without moving there */
    orbitAt(f: Focus, d: number, side: V3, hold = false, up: V3 = UP) {
      focus = f; loCap = Infinity; calm = null; dir = clampEl(norm(side)); dist = distGoal = d; cr = null; mode = hold ? 'idle' : 'orbit';
      const p = add(f.centre(), scale(dir, d));
      pos[0] = p[0]; pos[1] = p[1]; pos[2] = p[2];
      lookAlong(scale(dir, -1), up);
    },
    /** stand at a point looking a given way, held there, with the picture's top towards `up` */
    standAt(eye: V3, look: V3, up: V3) {
      const d = 1e6;
      focus = { centre: () => add(eye, scale(look, d)), radius: 0 }; loCap = Infinity; calm = null; drift = 0; cr = null; mode = 'idle';
      dir = norm(scale(look, -1)); dist = distGoal = d;
      pos[0] = eye[0]; pos[1] = eye[1]; pos[2] = eye[2];
      lookAlong(look, up);
    },
    /** go to a new focus: slide and zoom, keeping the view's direction unless told otherwise */
    startCruise(c: Cruise) {
      // the trip is laid out from the level view; the tilt is put back on top of it each frame
      if (tilted) q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -tilted));
      // a jump (reduced motion) is hidden by the page's fade, so the view must not be left easing round: free flight, which
      // takes over on arrival, would keep it wherever it had got to, looking away from the place you went to
      if (c.secs === 0) blendFrom = null;
      else if (mode === 'free') startBlend(0.6);
      loCap = Infinity; calm = null;
      sway = c.sway === undefined ? null : { az: c.sway, t: -2, at: 0, over: false };
      roll = Math.atan2(Math.sin(c.roll ?? 0), Math.cos(c.roll ?? 0)); // the short way round
      if (c.path && c.secs !== 0 && !reduced) {
        const out1 = c.endDir ?? [0, 0, 1];
        // as long as it takes for the sky never to rush by: fly it once in steps first, and find the fastest turn
        const q1 = levelAlong(c.path.at(0).look);
        let was = q.clone(), most = 0;
        // across the stars the way is long, so the turn to face it is made early, at about forty degrees a second
        const by = c.path.far ? clamp(THREE.MathUtils.radToDeg(q.angleTo(q1)) / 40 / c.path.secs, 0.08, 0.3) : 0.45;
        for (let i = 1; i <= 60; i++) { const now = turnInto(levelAlong(c.path.at(i / 60).look), q, q1, i / 60, by); most = Math.max(most, was.angleTo(now)); was = now; }
        const secs = c.path.secs * clamp((THREE.MathUtils.radToDeg(most) * 60) / c.path.secs / 74, 1, 1.7);
        cr = { back: null, path: c.path, straight: false, from: focus, to: c.to, c0: c.to.centre(), d0: len(sub(pos, c.to.centre())), d1: c.endDist, dir0: out1, dir1: out1, way: () => out1, hump: 0, secs, turn: 0, total: secs, p0: [pos[0], pos[1], pos[2]], q0: q.clone(), q1, turnBy: by, t: 0 };
        mode = 'cruise';
        return;
      }
      const from = focus;
      // where the view is centred now: the focus in orbit, or straight ahead in free flight
      const c0: V3 = mode === 'free' ? add(pos, scale(fwd(), Math.max(1, len(sub(pos, from.centre()))))) : [...from.centre()] as V3;
      const dir0 = mode === 'free' ? norm(sub(pos, c0)) : dir;
      const d0 = Math.max(1, len(sub(pos, c0)));
      const dir1 = clampEl(norm(c.endDir ?? dir0));
      const d1 = Math.max(c.endDist, minDistOf(c.to, dir1));
      // rise far enough in the middle to see both ends of the trip at once
      const sep = len(sub(c.to.centre(), c0));
      const hump = Math.max(0, Math.log(sep * 0.9) - Math.max(Math.log(d0), Math.log(d1)));
      // a negative time means "as long as the trip needs": two seconds, plus a little for every power of ten
      const decades = (Math.abs(Math.log(d1 / d0)) + 2 * hump) / Math.LN10 + 2 * Math.acos(clamp(dot(dir0, dir1), -1, 1));
      let secs = c.secs >= 0 ? c.secs : clamp(2.4 + 0.45 * decades, 2.4, 9);
      // out from among the planets to the far distance: back first, and turn on the way (see Back). Not when the nearest
      // world is behind you, as it can be when flying free: then turn first, as on any other trip
      const behind = (() => { if (mode === 'orbit' || !nearNow) return false; const w = sub(nearNow.centre, pos), along = dot(w, dir0); return along > 0 && len(sub(w, scale(dir0, along))) < nearNow.radius * 1.05; })();
      if (c.back && c.secs < 0 && !reduced && !behind && d0 < BACK_GAP / 5 && d1 > BACK_GAP * 1e3) {
        const a = level(scale(dir0, -1)), b = level(scale(dir1, -1));
        b.az = a.az + Math.atan2(Math.sin(b.az - a.az), Math.cos(b.az - a.az)); // the short way round
        const wide = Math.acos(clamp(dot(dir0, dir1), -1, 1));
        const first = 2.2, turnFor = clamp(wide / THREE.MathUtils.degToRad(40), 1.3, 4), last = 4.8;
        const end = add(c.to.centre(), scale(dir1, d1));
        cr = { back: { gap: BACK_GAP, end, first, turn: turnFor, from: a, to: b }, straight: true, from, to: c.to, c0, d0, d1, dir0, dir1, way: () => dir1, hump: 0, secs: first + turnFor + last, turn: 0, total: first + turnFor + last, p0: [pos[0], pos[1], pos[2]], q0: null, q1: null, t: 0 };
        mode = 'cruise';
        return;
      }
      // to somewhere no further off than the trip ends (a planet from its own moon), there is no run at it: go round instead
      const out = sub(pos, c.to.centre()), r0 = len(out);
      if (c.secs < 0 && !reduced && !c.back && len(out) <= d1 * 1.3 && c.to.radius > 0 && r0 > c.to.radius * 1.02) {
        const way = wayRound(clampEl(norm(out)), dir1), from0 = q.clone(), to0 = levelAlong(scale(clampEl(norm(out)), -1));
        const secs = clamp(spinFor(way.at) + (1.5 * THREE.MathUtils.radToDeg(from0.angleTo(to0))) / (0.75 * 70), 5, 9);
        cr = { back: null, arc: { r0 }, straight: false, from, to: c.to, c0: c.to.centre(), d0, d1, dir0: clampEl(norm(out)), dir1, way: way.at, hump: 0, secs, turn: 0, total: secs, p0: [pos[0], pos[1], pos[2]], q0: from0, q1: to0, t: 0 };
        mode = 'cruise';
        return;
      }
      // face the way you are going before you go: a quick, eased turn on the spot, never turning and travelling at once
      let turn = 0, q0: THREE.Quaternion | null = null, q1: THREE.Quaternion | null = null;
      let cs = c0, ds = dir0;
      const toT = sub(c.to.centre(), pos);
      // a journey to something far off is one movement (see Run), and is aimed exactly
      const journey = c.secs < 0 && !reduced && !c.back && len(toT) > d1 * 1.3;
      // how far out a journey has finished coming round to the arrival side
      const mid = Math.min(Math.max(d1 * 4, c.swingAt ?? d1 * 40), len(toT) / 2);
      if (c.secs !== 0 && !reduced && len(toT) > 1) {
        const vT = norm(toT);
        const ang = Math.acos(clamp(dot(fwd(), vT), -1, 1));
        if (ang > THREE.MathUtils.degToRad(journey ? 0.6 : 12)) {
          turn = clamp(ang / THREE.MathUtils.degToRad(len(toT) < 2e9 ? 50 : 45), ang > THREE.MathUtils.degToRad(12) ? 1 : 0.7, 3.5); // a second at least: a quicker turn starts and stops with a jolt // about 40 degrees a second on average, 60 at the peak
          q0 = q.clone();
          // the trip itself then runs from straight ahead, so the way in is a straight line to the target
          // (kept off the poles, so "up" still means something when the trip ends)
          ds = clampEl(scale(vT, -1));
          cs = sub(pos, scale(ds, d0));
          q1 = levelAlong(scale(ds, -1));
          // the whole of the rotation, roll and all, is what has to be taken gently
          if (journey) { const a = THREE.MathUtils.radToDeg(q0.angleTo(q1)); turn = clamp(a / 48, a > 12 ? 1.1 : 0.7, 3.8); }
        }
      }
      // while travelling, swing toward the wanted side of the target no faster than about 4.4 degrees a second (the rest is left as it is on arrival)
      let dirEnd = c.endDir ? dir1 : ds;
      // a journey to something far off (see Run)
      let run: Run | undefined;
      if (journey) {
        // where the run is measured from: the way we are now facing
        if (turn === 0) ds = clampEl(norm(scale(toT, -1)));
        const asked = c.endDir ? wayRound(ds, dir1) : null;
        const inStride = THREE.MathUtils.degToRad(c.swing ?? 4.4) * clamp(secs, 2.4, Math.max(5, 10.2 - turn));
        const round = !!asked && asked.long - inStride > THREE.MathUtils.degToRad(25);
        dirEnd = !asked ? ds : round || asked.long <= inStride ? dir1 : asked.at(inStride / asked.long);
        const way = wayRound(ds, dirEnd);
        const far = len(toT), deepTrip = far > DEEP_TRIP, h = Math.min(d0, far / 4);
        const surge = far > FAR_TRIP ? Math.log(Math.max(1, (far * (deepTrip ? DEEP_PACED : PACED)) / h)) : 0;
        const all = Math.log((far - d1 + h) / d1) - Math.log(h / far) - surge; // less the surge, which is on top
        // the time to come round at a comfortable rate
        const spin = way.long > 0.01 ? clamp(spinFor(way.at), 1.4, 5) : 0; // never so quick that it starts and stops with a jolt
        // a long way is given a longer run in, so the place is seen to grow and is not a dot until the last moment
        const long = far > 1e10, down = long ? 7 : 3.6, t0 = 0.2 * turn;
        // out along a straight line, unless that goes through the world being left
        const bows: Run['bows'] = [];
        const near = nearNow;
        const planets = [c.host, c.leaving].filter((w): w is Focus => !!w && w.radius > 0 && w.radius !== near?.radius);
        for (const w of [...(near ? [near] : []), ...planets.map((x) => ({ centre: x.centre(), radius: x.radius }))]) {
          const vT = scale(toT, 1 / far), rel = sub(w.centre, pos), at = dot(rel, vT), side = sub(scale(vT, at), rel), miss = len(side);
          if (at > 0 && at < far && miss < w.radius * 1.15) {
            const n = miss > w.radius * 1e-3 ? scale(side, 1 / miss) : norm(cross(vT, UP));
            bows.push({ n, by: w.radius * 1.35 - miss, at: Math.max(at, w.radius * 0.3) });
          }
        }
        // built up slowly: quicker, and a world passed on the way out would sweep off the screen between two pictures
        const up = far > 1e10 ? 3.2 : 1.5;
        // it goes round only once it is facing the way, so the view is never doing both
        const hold = Math.max(0, all / (long ? 4.5 : 3.6) - up / 2 - down / 2, round ? Math.max(0.6 * spin, turn + spin + 0.5 - t0 - up - down) : 0);
        const k = all / (up / 2 + hold + down / 2);
        run = { t0, up, hold, down, k, far, h, surge, ahead: !!near && near.radius > 0 && dot(sub(near.centre, pos), toT) > 0, way: way.at, turnFrom: 0, turnTo: 0, off: sub(sub(pos, scale(ds, far)), c.to.centre()), bows,
          solid: [...(near && near.radius > 0 ? [{ centre: () => near.centre, radius: near.radius }] : []), ...planets] };
        const end = t0 + up + hold + down;
        // the view goes round the place between setting off and the place beginning to show
        const when = (dist: number) => {
          const gone = far - dist, at = Math.log((gone + h) / (far - gone)) - Math.log(h / far);
          let a = t0, b = end;
          for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (runBy(run!, m) < at) a = m; else b = m; }
          return a;
        };
        // Between galaxies the coming round is left until the place is near: swung while still far out, the path bowed so wide that
        // the distance from the Sun and the distance to go added up to far more than the distance there
        run.turnTo = Math.max(when(deepTrip ? Math.min(mid, d1 * 2.5) : mid), turn + spin);
        run.turnFrom = Math.max(turn, deepTrip ? run.turnTo - spin : Math.min(when(far * 0.8), run.turnTo - spin));
        secs = Math.max(end, turn + 0.5) - turn;
      }
      if (journey) { /* set above */ }
      else if (turn > 0 && c.endDir) {
        const way = wayRound(ds, dir1), swing = way.long;
        // the whole trip, turn on the spot included, stays near ten seconds, so the swing gets the rest at a gentle 4.4 degrees a second;
        // a short hop turns less and arrives at a smaller angle rather than moving faster
        if (c.secs < 0) secs = clamp(secs, 2.4, Math.max(5, 10.2 - turn));
        // a world wanted face-on may take longer over a short hop, so there is time to come round to it
        if (c.swing && c.secs !== 0) secs = clamp(swing / THREE.MathUtils.degToRad(c.swing), secs, Math.max(secs, 10.2 - turn));
        const maxSwing = THREE.MathUtils.degToRad(c.swing ?? 4.4) * secs;
        if (swing > maxSwing) dirEnd = way.at(maxSwing / swing);
        else dirEnd = dir1;
      }
      cr = { back: null, run, straight: !!c.back, from, to: c.to, c0: cs, d0, d1, dir0: ds, dir1: dirEnd, way: wayRound(ds, dirEnd).at, hump, secs, turn, total: turn + secs, p0: [pos[0], pos[1], pos[2]], q0, q1, t: 0 };
      mode = 'cruise';
    },
    /** in free flight, turn to look at a place; it comes to rest there so the turn is not undone by the drift */
    faceTo(at: () => V3) { if (mode !== 'free') return; facing = { at, q0: q.clone(), t: 0 }; vel[0] = vel[1] = vel[2] = 0; pinchLeft = 0; },
    skipCruise() { if (mode === 'cruise' && cr) cr.t = Math.max(cr.t, cr.total - 0.6); },
    /** brake at once: a trip in progress ends where the camera is, and you are flying free with no speed */
    stop() { if (mode === 'cruise') { cr = null; mode = 'free'; vel[0] = cruiseVel[0]; vel[1] = cruiseVel[1]; vel[2] = cruiseVel[2]; stopRamp = 1; } },
    /** fly yourself from where you are */
    setFree() { if (mode === 'cruise') return; if (mode !== 'free') vel[0] = vel[1] = vel[2] = 0; mode = 'free'; calm = null; pad = 0; },
    /** Esc in free flight: ease to a halt over a second or so, then circle `f` */
    /** slow to a halt, then circle `f`. Close to the ground it only stops you, unless `force`: then the height limit lifts you gently */
    calmTo(f: Focus, force = false) { if (mode === 'free') calm = { f, t: 0, force }; },
    /** back to orbiting a focus, from wherever free flight left you */
    backToOrbit(f: Focus) { enterOrbit(f); },
    /** the trip so far, 0 to 1, and how long it lasts */
    get cruise() { return cr ? { u: cr.t / Math.max(cr.total, 1e-6), secs: cr.total } : null; },
  };
}

export type Flight = ReturnType<typeof createFlight>;
