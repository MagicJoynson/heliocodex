// Read at build time only: how many stars the eye could see, counted from the file that draws them.
// scripts/check-star-counts.mjs holds every sentence that quotes these figures to them.
import { readFileSync } from 'node:fs';

/** To the nearest hundred, as the pages say it: "about 8,700". */
export function nakedEyeStars(): string {
  const bin = readFileSync('public/data/stars.bin');
  return (Math.round(bin.length / 20 / 100) * 100).toLocaleString('en-GB');
}
