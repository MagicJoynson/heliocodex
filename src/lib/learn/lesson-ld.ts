import type { Lesson } from '../v2/margin/content';
import { levelOf } from '../v2/margin/content';
import { lessonLd } from '../site';
import { shareFor } from '../share';
import { STORY_LESSONS } from './stories';
import dates from '../../data/lesson-dates.json';

const words = (body?: string) => (body ?? '').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
const table = dates as Record<string, { published: string; modified: Record<string, string> }>;

/**
 * Structured data for one page of a lesson: the lesson page itself (`first-look`) or one of its deeper-level pages.
 * `dateModified` is the last day the words of what the page shows really changed, from git (see scripts/build-lesson-dates.mjs).
 * It is not the "checked" date: checking a lesson changes nothing in it.
 */
export function lessonPageLd(lesson: Lesson, level: string, title: string, description: string, site: URL | string | undefined) {
  const entry = lesson.levels.find((l) => levelOf(l) === level), path = level === 'first-look' ? lesson.id : `${lesson.id}/${level}`;
  const d = table[lesson.id];
  // what this page shows: lesson.yaml plus its own level, or on a lesson that keeps every level on one page, all of them
  const shown = level !== 'first-look' ? [level] : STORY_LESSONS.includes(lesson.id) ? ['first-look'] : lesson.levels.map(levelOf);
  const modified = ['lesson', ...shown].map((k) => d.modified[k]).filter(Boolean).sort().pop();
  return lessonLd({
    path, title, summary: description, published: d.published, modified,
    author: lesson.data.author, image: shareFor(`/learn/${path}`, site).src, minutes: words(entry?.body) / 200, level,
  });
}
