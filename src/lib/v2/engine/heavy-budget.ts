/**
 * How finely the heavy effects (glowing gas, black holes) are drawn, chosen by the time pictures actually take.
 * Phones do not all say how much memory they have (Safari and Firefox never do), so measured time decides.
 * The effect gives up its own size and steps before the rest of the view loses any sharpness.
 */
import { createFrameAverage } from './governor';

/** size is the share of the screen's width and height; steps is how many times each ray looks into the gas */
export interface Level { size: number; steps: number }
export const LEVELS: Level[] = [
  { size: 1 / 2, steps: 64 },
  { size: 1 / 2, steps: 48 },
  { size: 1 / 3, steps: 40 },
  { size: 1 / 3, steps: 24 },
  { size: 1 / 4, steps: 20 },
];
/** one past the last level: the pass is off for the visit and a flat picture stands in */
export const OFF = LEVELS.length;

/** where each kind of device starts (world.ts, pickQuality): 0 and 1 are phones, 2 tablets and slower computers */
export const startLevel = (tier: 0 | 1 | 2 | 3) => [4, 3, 2, 0][tier];

export function createBudget(start: number, target: number) {
  let level = start, since = 0, good = 0, falls = 0, average = createFrameAverage(target);
  return {
    get level() { return level; },
    get off() { return level >= OFF; },
    /** true while there is still something left for the effect to give up */
    get canGiveUp() { return level < OFF; },
    get ms() { return average.ms; },
    /** one picture that drew the effect, and how long the wait for it was */
    add(ms: number, rested = false): void {
      if (level >= OFF) return;
      average.add(ms, rested);
      if ((since += Math.min(ms, 250)) < 1200) return;
      since = 0;
      if (average.ms > target * 1.25) {
        level++; falls++; good = 0;
        average = createFrameAverage(target); // judge the new level on its own pictures
      } else if (average.ms < target * 1.05 && ++good >= 3 && level > 0 && falls < 2) {
        level--; good = 0;
        average = createFrameAverage(target);
      } else if (average.ms >= target * 1.05) good = 0;
    },
  };
}

/** the one line a person reads out */
export function plainResult(picturesASecond: number, level: number): { line: string; detail: string } {
  const n = Math.max(1, Math.round(picturesASecond));
  const word = n >= 40 ? 'Smooth' : n >= 24 ? 'Fairly smooth' : 'Slow';
  const detail = level >= OFF ? 'The effect was too heavy, so a flat picture is shown instead.'
    : level === 0 ? 'The effect is drawn at its finest.'
      : `The effect is drawn at detail step ${OFF - level} of ${OFF}.`;
  return { line: `${word}, ${n} ${n === 1 ? 'picture' : 'pictures'} a second`, detail };
}
