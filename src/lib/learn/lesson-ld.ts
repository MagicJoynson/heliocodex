import type { Lesson } from '../v2/margin/content';
import { levelOf } from '../v2/margin/content';
import { lessonLd } from '../site';
import { shareFor } from '../share';
import published from '../../data/lesson-published.json';

const day = (d?: Date) => (d ? d.toISOString().slice(0, 10) : undefined);
const words = (body?: string) => (body ?? '').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;

/** Structured data for one page of a lesson: the lesson page itself (`first-look`) or one of its deeper-level pages. */
export function lessonPageLd(lesson: Lesson, level: string, title: string, description: string, site: URL | string | undefined) {
  const entry = lesson.levels.find((l) => levelOf(l) === level), path = level === 'first-look' ? lesson.id : `${lesson.id}/${level}`;
  const checked = [entry?.data.lastChecked, ...lesson.levels.map((l) => l.data.lastChecked)].filter((d): d is Date => !!d);
  // the page's own level date first; otherwise the latest date any level was checked
  const modified = day(entry?.data.lastChecked) ?? day(checked.sort((a, b) => b.getTime() - a.getTime())[0]);
  return lessonLd({
    path, title, summary: description, published: (published as Record<string, string>)[lesson.id], modified,
    author: lesson.data.author, image: shareFor(`/learn/${path}`, site).src, minutes: words(entry?.body) / 200, level,
  });
}
