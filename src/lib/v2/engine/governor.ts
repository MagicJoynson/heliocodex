/**
 * The frame-time average behind the sharpness governor in world.ts.
 *
 * One long wait is not a slow device: a tab switch or a shader compiling makes a single late picture, and it is left
 * out. A run of them is a slow device, and it counts, so the sharpness comes down on the devices that need it most.
 */
export const SLOW_MS = 100;
export const RUN = 4; // this many late pictures in a row are no longer a one-off
const MOST_MS = 250; // and one of them never counts for more than this

export function createFrameAverage(target: number) {
  let avg = target, late = 0;
  return {
    get ms() { return avg; },
    /** the wait before this picture, in milliseconds; `rested` when the view had stopped drawing on purpose */
    add(ms: number, rested = false): void {
      if (rested) { late = 0; return; }
      late = ms >= SLOW_MS ? late + 1 : 0;
      if (late && late < RUN) return;
      avg += (Math.min(ms, MOST_MS) - avg) * 0.05;
    },
  };
}
