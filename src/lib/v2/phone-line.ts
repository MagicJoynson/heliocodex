// The line under the place name on a phone. Two different distances can stand there and they must not be
// mixed up: how far the place is from the Sun, and, where the view is of nowhere with one distance of its
// own (the Milky Way from outside, the Local Group), how far the reader has gone ("from the Sun").
import { len, sub, type V3 } from './engine/vec';

/** The place's own distance from the Sun, while the camera is within `reach` of it; nothing once it has left. */
export function ownDistance(place: V3, sun: V3, cam: V3, reach: number): number | undefined {
  return len(sub(place, cam)) < reach ? len(sub(place, sun)) : undefined;
}

/** `own` is the place's distance, `gone` the reader's, both already written out. A narrow phone has no room for "from the Sun". */
export function farLine(own: string | undefined, gone: string, narrow: boolean): string {
  if (own) {
    // (from the Sun, and said so: beside a star that fills the screen, "away" read as away from you)
    const line = `${own} from the Sun`;
    return line.length > (narrow ? 32 : 38) ? line.replace(/^about\s/, '').replace(/^more than\s/, 'over ') : line;
  }
  if (narrow) return gone;
  const line = `${gone} from the Sun`;
  // too long for one line: the rounding word goes before the words that say what the number is
  return line.length > 38 ? line.replace(/^about\s/, '') : line;
}
