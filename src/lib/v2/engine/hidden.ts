// Whether a name or a ring would show through a world or a star's face. Kept apart from the views so that it can be
// tested: see hidden.test.ts.
export type Disc = { /** the way to its middle, length one */ dir: readonly number[]; /** half the angle it fills */ ang: number; /** a world says which it is */ id?: string; /** and how far off, metres */ d?: number };

/**
 * A disc can hide a name unless it is the name's own world, or the thing named is nearer than the world. `dist` is how
 * far off the thing is in metres; leave it out for stars and all else that lies beyond every world.
 */
export const canHide = (f: Disc, go: string, dist?: number) => !f.id || (f.id !== go && (dist === undefined || f.d! < dist));

/** whether the way `dir` (any length) passes within `margin` times a disc's half angle of its middle */
export function onDisc(dir: readonly number[], f: Disc, margin: number) {
  const l = Math.hypot(dir[0], dir[1], dir[2]);
  return dir[0] * f.dir[0] + dir[1] * f.dir[1] + dir[2] * f.dir[2] > l * Math.cos(Math.min(1.5, f.ang * margin));
}
