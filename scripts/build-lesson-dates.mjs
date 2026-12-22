// Writes src/data/lesson-dates.json from the git history: for each lesson, the day it was first added ("published") and,
// for lesson.yaml and each level file, the day its content last really changed ("modified"),
// and for each level file the day it was first added ("added", shown on the page as "Added <date>" until a real check is recorded).
// "Really" means any commit except those listed in scripts/lesson-dates-ignore.txt (bulk commits that changed no words).
// The site build does not run git, because a deploy may not carry the history, so run this after changing a lesson and commit the result.
// `--check` changes nothing: it fails if the file is out of date. The release check runs it.
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
const root = resolve(import.meta.dirname, '..'), file = resolve(root, 'src/data/lesson-dates.json');
const git = (...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8' }).trim().split('\n').filter(Boolean);
const ignored = readFileSync(resolve(root, 'scripts/lesson-dates-ignore.txt'), 'utf8').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split(/\s/)[0]);
const skip = (h) => ignored.some((i) => h.startsWith(i));
const have = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
const out = {};
for (const id of readdirSync(resolve(root, 'src/content/lessons')).sort()) {
  const dir = `src/content/lessons/${id}`;
  const first = git('log', '--format=%cs', '--', dir);
  if (!first.length) throw new Error(`no git history for ${id}`);
  const modified = {}, added = {};
  for (const f of readdirSync(resolve(root, dir))) {
    const rows = git('log', '--format=%H %cs', '--', `${dir}/${f}`).map((r) => r.split(' ')).filter(([h]) => !skip(h));
    const key = f.replace(/\.(md|yaml)$/, '');
    if (rows.length) modified[key] = rows[0][1];
    const all = git('log', '--format=%cs', '--', `${dir}/${f}`);
    if (all.length) added[key] = all[all.length - 1];
  }
  out[id] = { published: have[id]?.published ?? first[first.length - 1], added, modified };
}
const text = JSON.stringify(out, null, 1) + '\n';
if (process.argv.includes('--check')) {
  if (!existsSync(file) || readFileSync(file, 'utf8') !== text) { console.error('src/data/lesson-dates.json is out of date: run node scripts/build-lesson-dates.mjs and commit it.'); process.exit(1); }
  console.log('Lesson dates up to date.');
} else { writeFileSync(file, text); console.log(`${Object.keys(out).length} lessons dated.`); }
