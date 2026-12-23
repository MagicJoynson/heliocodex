// The first-look questions of one lesson, fetched by "Two from last time" (components/learn/Recall.astro).
import type { APIRoute, GetStaticPaths } from 'astro';
import { allLessons } from '../../lib/v2/margin/content';
import { questionsFor } from '../../lib/learn/questions';
import { supText } from '../../lib/record';

export const getStaticPaths: GetStaticPaths = async () => (await allLessons()).flatMap((lesson) => {
  const first = lesson.levels.find((l) => l.id.endsWith('/first-look'));
  const questions = first && questionsFor(lesson, first);
  if (!questions) return [];
  return [{ params: { id: lesson.id }, props: { title: lesson.data.title, questions: questions.map((x) => ({ q: supText(x.q), a: supText(x.a), why: x.why ? supText(x.why) : '' })) } }];
});

export const GET: APIRoute = ({ props }) => new Response(JSON.stringify(props), { headers: { 'content-type': 'application/json' } });
