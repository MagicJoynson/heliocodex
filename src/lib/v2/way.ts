// The trip card's "further than …": a landmark distance from the Sun, named only once it is clearly behind you.

/**
 * The words for how far a trip has come. `marks` are distances from the Sun with their names, nearest first; `from` is
 * how far from the Sun the trip began, `at` how far you are now, `end` where it will stop (below nought if not known)
 * and `to` the name of the place it is for, which is never named.
 */
export function wayWords(marks: [number, string][], from: number, at: number, end: number, to: string): string {
  const out = at > from;
  let words = '';
  for (const [m, name] of marks) {
    // the place you are bound for, by name or because it lies where the trip stops
    if (name === to || name.startsWith(`${to},`) || (end >= 0 && Math.abs(m - end) <= m * 0.02)) continue;
    // clearly passed: a fiftieth beyond the mark, so that standing beside a star is not "further than" it
    if (out ? m > from && at >= m * 1.02 : m < from && at <= m * 0.98) {
      words = ` · ${out ? 'further' : 'nearer'} than ${name}`;
      if (!out) break;
    }
  }
  return words;
}
