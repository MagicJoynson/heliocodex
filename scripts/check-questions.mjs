// Checks the questions and guesses written for lessons (HR-015, HR-017). The rules are in the question format paper.
// Astro already checks the shape of each field when the site builds. This adds the rules that a shape cannot say:
// the three kinds in order, a question that ends in a question mark, one sentence for each reason, no invented "most people say",
// no exclamation marks, a guess that is not also a scale prediction, and coverage.
// `--require-all` also fails while any level has no questions, or fewer than 40 lessons have a guess. The release check runs with it.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { parse } from 'yaml';

const root = resolve(import.meta.dirname, '..'), base = resolve(root, 'src/content/lessons');
const requireAll = process.argv.includes('--require-all');
const LEVELS = ['first-look', 'how-it-works', 'the-physics', 'the-frontier'], ORDER = ['recall', 'apply', 'mistake'], GUESS_TARGET = 40;
const front = (file) => { const m = /^---\n([\s\S]*?)\n---/.exec(readFileSync(file, 'utf8')); return m ? parse(m[1]) ?? {} : {}; };
// a sentence break is a full stop, question mark or exclamation mark, then a space, then a capital letter or a quote
const sentences = (t) => t.split(/(?<=[.?!])\s+(?=[A-Z“"‘'])/).filter(Boolean).length;
const MADE_UP = /(most|many|some) people (say|think|guess|believe|answer|get|expect|assume)|everyone (thinks|knows)|people usually|most (readers|visitors)/i;

const problems = [], notes = [];
let levels = 0, withQuestions = 0, guesses = 0, legacy = 0;
const positions = [];
const text = (where, field, value, { max, sentencesMax }) => {
  if (typeof value !== 'string' || !value.trim()) return problems.push(`${where}: ${field} is empty`);
  if (value.includes('!')) problems.push(`${where}: ${field} has an exclamation mark`);
  if (MADE_UP.test(value)) problems.push(`${where}: ${field} claims what people usually say; there is no data for that`);
  if (sentencesMax && sentences(value) > sentencesMax) problems.push(`${where}: ${field} is more than ${sentencesMax} sentence${sentencesMax > 1 ? 's' : ''}`);
};

for (const id of readdirSync(base).sort()) {
  const dir = resolve(base, id);
  const plain = parse(readFileSync(resolve(dir, 'lesson.yaml'), 'utf8')) ?? {};
  if (plain.questions) legacy++;
  if (plain.guess && plain.predict) problems.push(`${id}: has both guess and predict; use one`);
  if (plain.guess) {
    guesses++;
    const g = plain.guess, where = `${id} guess`;
    text(where, 'question', g.question, {}); text(where, 'reveal', g.reveal, { sentencesMax: 2 });
    if (!/\?\s*$/.test(g.question ?? '')) problems.push(`${where}: question does not end with a question mark`);
    if (Array.isArray(g.options)) {
      positions.push(g.answer);
      new Set(g.options.map((o) => o.label)).size !== g.options.length && problems.push(`${where}: two options have the same label`);
    }
  }
  if (plain.wrong && requireAll && !plain.wrong.source) notes.push(`${id}: wrong panel has no source`);
  for (const level of LEVELS) {
    const file = resolve(dir, `${level}.md`);
    if (!existsSync(file)) continue;
    levels++;
    const qs = front(file).questions, where = `${id}/${level}`;
    if (!qs) { if (!(level === 'first-look' && plain.questions)) notes.push(`${where}: no questions yet`); continue; }
    withQuestions++;
    if (!Array.isArray(qs) || qs.length !== 3) { problems.push(`${where}: needs exactly three questions`); continue; }
    qs.forEach((q, i) => {
      const w = `${where} question ${i + 1}`;
      if (q.kind !== ORDER[i]) problems.push(`${w}: kind is ${q.kind}, expected ${ORDER[i]} (the order is ${ORDER.join(', ')})`);
      text(w, 'q', q.q, {}); text(w, 'a', q.a, {}); text(w, 'why', q.why, { sentencesMax: 1 });
      if (typeof q.q === 'string' && !/[?.]\s*$/.test(q.q)) problems.push(`${w}: q does not end with a question mark or a full stop ("Name one ..." is allowed)`);
    });
  }
}
// the true option should not always sit in the same place
const counts = positions.reduce((m, p) => ((m[p] = (m[p] ?? 0) + 1), m), {});
for (const [pos, n] of Object.entries(counts)) if (positions.length >= 6 && n / positions.length > 0.5) notes.push(`${n} of ${positions.length} guesses put the true option at position ${Number(pos) + 1}`);

console.log(`Questions: ${withQuestions} of ${levels} lesson levels (${legacy} first looks still use the older lesson.yaml questions). Guesses: ${guesses} of the ${GUESS_TARGET} aimed for.`);
if (requireAll) {
  const missing = levels - withQuestions - legacy;
  if (missing > 0) problems.push(`${missing} lesson levels have no questions`);
  if (legacy) problems.push(`${legacy} first looks still keep questions in lesson.yaml; move them into first-look.md`);
  if (guesses < GUESS_TARGET) problems.push(`only ${guesses} lessons have a guess; ${GUESS_TARGET} are needed`);
  problems.push(...notes.filter((n) => n.includes('no source') || n.includes('position')));
}
if (problems.length) { console.error(`\n${problems.length} problem${problems.length > 1 ? 's' : ''}:\n- ${problems.join('\n- ')}`); process.exit(1); }
console.log('Question files OK.');
