import type { Lesson } from '../v2/margin/content';
import { levelOf } from '../v2/margin/content';
import { levelDate, type BylineDate } from '../byline';
import dates from '../../data/lesson-dates.json';

const table = dates as Record<string, { added: Record<string, string> }>;

/** The date a level shows: "Last checked" if that level was really checked, else "Added" with the day its file first went in. Only its own, never another level's. */
export function dateOfLevel(lesson: Lesson, level: string): BylineDate | undefined {
  const entry = lesson.levels.find((l) => levelOf(l) === level);
  return levelDate(entry?.data.lastChecked, table[lesson.id]?.added[level]);
}
