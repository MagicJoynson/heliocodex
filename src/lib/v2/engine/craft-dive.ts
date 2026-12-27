// Cassini's last morning, played in twenty seconds: the whole of Saturn with the craft coming in along its path, down
// beside it over the cloud tops, then the tumble and the fading out. The clock and the camera are worked out from the
// seconds gone; the places are the same ones the rest of the view uses.
import { belowWords } from './ride-pace';
import { add, cross, dot, len, norm, scale, sub, type V3 } from './vec';

/** how long it takes, seconds */
export const DIVE_SECONDS = 20;
const LAST = 2458011.5; // 0h UTC, 15 September 2017
/** minutes after midnight on the last day, as a date */
const minute = (m: number) => LAST + m / 1440;
/** when the radio signal was lost, on the craft's clock */
export const LOST = 632;
const ease = (k: number) => { const c = Math.min(1, Math.max(0, k)); return c * c * (3 - 2 * c); };
const mix = (a: V3, b: V3, k: number): V3 => add(scale(a, 1 - k), scale(b, k));

/** the date on the craft, `t` seconds in: hours go by far out, minutes close to, and the last minute takes three seconds */
export function diveDate(t: number): number {
  if (t < 6) return minute(150 + (540 - 150) * (t / 6));
  if (t < 11) return minute(540 + (614 - 540) * ease((t - 6) / 5) + 0.001);
  if (t < 15) return minute(614 + (630 - 614) * ((t - 11) / 4));
  if (t < 17) return minute(630 + (t - 15) / 2);
  return minute(Math.min(LOST + 0.5, 631 + (t - 17) / 2));
}

/** Where to stand and what to look at. `craft` is where Cassini is from Saturn's middle, `was` where it was a second of its own time before. */
export function diveShot(t: number, craft: V3, was: V3, pole: V3, toSun: V3, radius: number, /** on a wide screen, the tangent of half the lens’s height */ words = 0) {
  const north = scale(pole, dot(pole, toSun) >= 0 ? 1 : -1); // the side of the rings the Sun is on
  // far off: above the lit side of the rings, Saturn in the middle
  const wide = scale(norm(add(add(scale(toSun, 0.7), scale(north, 0.55)), scale(norm(cross(north, toSun)), 0.45))), radius * 6.5);
  // close to: a little behind and above, looking the way it goes, so that the planet lies under it
  const up = norm(craft), ahead = norm(sub(craft, was)), level = norm(sub(ahead, scale(up, dot(ahead, up))));
  const side = norm(cross(level, up));
  const behind = norm(add(add(scale(level, -0.78), scale(up, 0.5)), scale(side, 0.38)));
  // at the end the view holds back and the craft goes on without it, down and away
  const gone = ease((t - 16) / 3.5);
  const stand = 34 * Math.pow(60, gone);
  const k = ease((t - 5.5) / 5.5);
  const from = sub(wide, craft), far = len(from);
  // swinging down: the distance shrinks by equal shares, so that the craft grows steadily
  const d = Math.exp(Math.log(far) * (1 - k) + Math.log(stand) * k);
  const eye = add(craft, scale(norm(mix(norm(from), behind, ease(k * 1.4))), d));
  // what is in the middle of the picture: the planet, then the craft, then the horizon beyond it
  const toCraft = norm(sub(craft, eye)), horizon = norm(add(level, scale(up, -0.34)));
  const toPlanet = norm(scale(eye, -1));
  let look = norm(mix(toPlanet, toCraft, ease(k * 2.2)));
  look = norm(mix(look, norm(mix(toCraft, horizon, 0.28)), ease((t - 9) / 3)));
  const top = norm(mix(north, up, ease((k - 0.5) * 2)));
  // the craft is never let out of the picture: the aim strays from it by no more than a third of the frame
  const off = Math.acos(Math.min(1, dot(look, toCraft)));
  const most = 0.42 - 0.12 * k;
  if (off > most) look = norm(mix(toCraft, look, most / off));
  if (words) look = belowWords(look, top, sub(craft, eye), words);
  // (the dish holds on the Earth until the last minute, from 17 seconds in; then it tumbles and is lost to sight)
  return { eye, look, up: norm(sub(top, scale(look, dot(top, look)))), turn: Math.max(0, t - 17) ** 2 * 0.45, fade: ease((t - 18) / 1.5), path: 1 - ease((t - 7) / 2), mark: 1 - ease((t - 9.6) / 0.8) };
}
