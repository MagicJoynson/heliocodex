import type { Lesson } from '../v2/margin/content';

type Q = { kind?: string; q: string; a: string; why?: string };

/**
 * The questions for one level of a lesson. Each level carries its own, in its front matter.
 * The six first looks that had questions before that still have them in lesson.yaml, and are used until moved across.
 */
export function questionsFor(lesson: Lesson, entry: Lesson['levels'][number]): Q[] | undefined {
  const own = (entry.data as { questions?: Q[] }).questions;
  if (own) return own;
  return entry.id.endsWith('/first-look') ? lesson.data.questions : undefined;
}
