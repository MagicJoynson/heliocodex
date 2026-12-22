// Writes src/data/lesson-published.json: the day each lesson was first added to the site, from the git history.
// Run it when a lesson is added (`node scripts/build-lesson-dates.mjs`) and commit the result. The site build does not run git,
// because a deploy may not carry the history. Lessons already listed keep their date.
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
const root = resolve(import.meta.dirname, '..'), file = resolve(root, 'src/data/lesson-published.json');
const have = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
const out = {};
for (const id of readdirSync(resolve(root, 'src/content/lessons')).sort()) {
  if (have[id]) { out[id] = have[id]; continue; }
  const days = execFileSync('git', ['log', '--format=%cs', '--', `src/content/lessons/${id}`], { cwd: root, encoding: 'utf8' }).trim().split('\n').filter(Boolean);
  if (!days.length) throw new Error(`no git history for ${id}`);
  out[id] = days[days.length - 1];
}
writeFileSync(file, JSON.stringify(out, null, 1) + '\n');
console.log(`${Object.keys(out).length} lessons dated.`);
