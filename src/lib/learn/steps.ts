/**
 * What each step of a first look shows beside it: its own picture, the previous picture held on purpose, or no picture.
 * Scene modules export `steps` (one entry per step): a Scene, `hold('why')` or `NONE`. Until a lesson's module does, its
 * old `scenes` list stands in: step n gets scene n while there are scenes, the next two steps hold the last one, and the rest have none.
 * Pure functions, so the page can use them at build time and in the browser.
 */
import type { Scene } from './stage';

export type PicKind = 'own' | 'hold' | 'none';
export interface Resolved { kind: PicKind; scene?: Scene; why?: string }
interface Mod { steps?: unknown[]; scenes?: Scene[] }

const isHold = (s: unknown): s is { hold: string; named?: boolean } => typeof s === 'object' && s !== null && 'hold' in s;
const isNone = (s: unknown): boolean => typeof s === 'object' && s !== null && 'none' in s;

/** One entry per step. `n` is the number of steps in the first look. */
export function resolveSteps(mod: Mod | undefined, n: number): Resolved[] {
  const out: Resolved[] = [];
  if (mod?.steps) {
    if (mod.steps.length !== n) throw new Error(`steps has ${mod.steps.length} entries but the first look has ${n} steps`);
    for (const s of mod.steps) {
      if (isHold(s) && (out.length === 0 || out[out.length - 1].kind === 'none')) throw new Error('a held picture needs a picture before it');
      out.push(isNone(s) ? { kind: 'none' } : isHold(s) ? { kind: 'hold', why: s.hold } : { kind: 'own', scene: s as Scene });
    }
    return out;
  }
  const scenes = mod?.scenes ?? [];
  for (let i = 0; i < n; i++) out.push(i < scenes.length ? { kind: 'own', scene: scenes[i] } : i < scenes.length + 2 ? { kind: 'hold', why: 'the last picture, held' } : { kind: 'none' });
  return out;
}

/** Group consecutive steps into runs that share one pinned picture, and runs that have none. */
export function runsOf<T extends { kind: PicKind }>(items: T[]): { pic: boolean; items: T[] }[] {
  const runs: { pic: boolean; items: T[] }[] = [];
  for (const it of items) {
    const pic = it.kind !== 'none', last = runs[runs.length - 1];
    if (last && last.pic === pic) last.items.push(it);
    else runs.push({ pic, items: [it] });
  }
  return runs;
}
