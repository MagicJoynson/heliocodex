/**
 * What each step of a lesson's first look shows. A scene file ends with one entry for every step, in order,
 * and every entry says which of three things the step does:
 *   - a Scene: the step has a picture of its own;
 *   - hold('why'): the picture before is kept on purpose, with a reason (add `named: true` when the text of the
 *     step names that picture, which is the only way to hold it for more than two steps in a row);
 *   - NONE: the step has no picture, and the figure is let go so the text can run at reading width.
 * scripts/check-lesson-steps.ts fails the build when the entries and the steps on the page do not match.
 */
import type { Scene } from './stage';

export interface Hold { readonly hold: string; readonly named: boolean }
export interface None { readonly none: true }
export type Step = Scene | Hold | None;

export const NONE: None = { none: true };
export const hold = (why: string, opts: { named?: boolean } = {}): Hold => ({ hold: why, named: !!opts.named });

export type PicState = 'own' | 'hold' | 'none';
export const stateOf = (s: Step): PicState => ('hold' in s ? 'hold' : 'none' in s ? 'none' : 'own');

/** For each step, its state and the picture to draw (the held one for a hold, null for none). */
export function resolveSteps(steps: readonly Step[]): { state: PicState; scene: Scene | null }[] {
  let last: Scene | null = null;
  return steps.map((s) => {
    const state = stateOf(s);
    if (state === 'own') last = s as Scene;
    return { state, scene: state === 'none' ? null : last };
  });
}

/** Group consecutive steps into runs that share one pinned picture (own or held) and runs that have none. */
export function runsOf<T extends { state: PicState }>(items: T[]): { pic: boolean; items: T[] }[] {
  const runs: { pic: boolean; items: T[] }[] = [];
  for (const it of items) {
    const pic = it.state !== 'none', last = runs[runs.length - 1];
    if (last && last.pic === pic) last.items.push(it);
    else runs.push({ pic, items: [it] });
  }
  return runs;
}
