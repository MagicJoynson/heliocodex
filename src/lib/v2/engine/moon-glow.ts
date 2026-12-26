/**
 * A moon too far off to show a disc is drawn as a point of light. Its planet, a little way off, is a small lit ball, and a
 * full-strength point beside it reads as brighter than the planet, which no moon is. So a moon's point is held below what
 * its planet shows on screen: dimmer than the planet's lit face, and narrower than the planet itself.
 */
export const MOON_MOST = 0.55; // the strongest a moon's point may be, where full white is 1
export const MOON_WIDEST = 9; // and the widest, in CSS pixels, its soft edge included (the bright middle is about half)

/** `planetPx` is the radius of the planet's disc on screen, in CSS pixels (small or nothing when it is far off) */
export function holdMoon(alpha: number, sizePx: number, planetPx: number): [alpha: number, sizePx: number] {
  const across = Math.max(2 * planetPx, 3); // a planet too small for a disc is a point about this wide
  return [Math.min(alpha, MOON_MOST), Math.min(sizePx, MOON_WIDEST, across * 1.1)];
}
