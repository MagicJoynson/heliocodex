// Writes src/data/lesson-dates.json: for each lesson, the day it was first added ("published") and,
// for lesson.yaml and each level file, the day its content last really changed ("modified"),
// and for each level file the day it was first added ("added", shown on the page as "Added <date>" until a real check is recorded).
//
// A date is taken from the git history once, when the file's words change, and then kept in the JSON. It is not worked out
// again, because a squash merge gives every file the day of the merge, which can be later than the day of the change.
// Each file has a "seal": a short hash of its words and its dates together. While the seal matches, the dates stand.
// "Really" means any commit except those listed in scripts/lesson-dates-ignore.txt (bulk commits that changed no words).
// The site build does not run git, because a deploy may not carry the history, so run this after changing a lesson and commit the result.
//
// `--check` changes nothing. It fails if a file's words or dates no longer match its seal, if a lesson or file is missing
// or left over, if a date is later than the git history allows, or earlier than the file was added or last checked.
// The release check runs it.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
const root = resolve(import.meta.dirname, '..'), file = resolve(root, 'src/data/lesson-dates.json');
const check = process.argv.includes('--check');
const git = (...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8' }).trim().split('\n').filter(Boolean);
const ignored = readFileSync(resolve(root, 'scripts/lesson-dates-ignore.txt'), 'utf8').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split(/\s/)[0]);
const skip = (h) => ignored.some((i) => h.startsWith(i));
const have = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
const today = new Date().toISOString().slice(0, 10);
const uncommitted = new Set(git('status', '--porcelain', '--untracked-files=all', '--', 'src/content/lessons').map((l) => l.replace(/^.{1,2}\s+/, '').split(' -> ').pop()));
const sealOf = (text, ...dates) => createHash('sha256').update([text, ...dates.map((d) => d ?? '')].join('\n')).digest('hex').slice(0, 12);
const wrong = [];
const out = {};
for (const id of readdirSync(resolve(root, 'src/content/lessons')).sort()) {
  const dir = `src/content/lessons/${id}`, old = have[id];
  const first = git('log', '--format=%cs', '--', dir);
  const published = old?.published ?? first[first.length - 1] ?? today;
  if (first.length && published > first[first.length - 1]) wrong.push(`${dir}: published ${published} is later than its first commit`);
  const modified = {}, added = {}, seal = {};
  for (const f of readdirSync(resolve(root, dir))) {
    const path = `${dir}/${f}`, key = f.replace(/\.(md|yaml)$/, ''), text = readFileSync(resolve(root, path), 'utf8');
    const rows = git('log', '--format=%H %cs', '--', path).map((r) => r.split(' '));
    const firstDay = rows.length ? rows[rows.length - 1][1] : today;
    const lastDay = uncommitted.has(path) || !rows.length ? today : rows[0][1];
    added[key] = old?.added?.[key] ?? firstDay;
    const kept = old?.modified?.[key];
    if (old?.seal?.[key] === sealOf(text, published, added[key], kept)) {
      if (kept) modified[key] = kept;
    } else {
      if (check) wrong.push(`${path}: its words or dates have changed since the dates were built`);
      const real = uncommitted.has(path) ? today : rows.find(([h]) => !skip(h))?.[1];
      const day = [real, kept].filter(Boolean).sort().pop();
      if (day) modified[key] = day;
    }
    seal[key] = sealOf(text, published, added[key], modified[key]);
    const checked = f.endsWith('.md') && /^---\n[\s\S]*?^lastChecked:\s*["']?(\d{4}-\d{2}-\d{2})[\s\S]*?\n---/m.exec(text)?.[1];
    if (added[key] > firstDay) wrong.push(`${path}: added ${added[key]} is later than its first commit`);
    if (modified[key] > lastDay) wrong.push(`${path}: modified ${modified[key]} is later than its last commit`);
    if (modified[key] && modified[key] < added[key]) wrong.push(`${path}: modified ${modified[key]} is before it was added`);
    if (checked && !(modified[key] >= checked)) wrong.push(`${path}: modified ${modified[key]} is before its "Last checked" date ${checked}`);
  }
  out[id] = { published, added, modified, seal };
}
if (check) for (const id of Object.keys(have)) {
  if (!out[id]) wrong.push(`${id}: in the dates file but no longer a lesson`);
  else for (const key of Object.keys(have[id].seal ?? {})) if (!out[id].seal[key]) wrong.push(`${id}/${key}: in the dates file but the file has gone`);
}
if (wrong.length) {
  console.error(wrong.slice(0, 20).join('\n') + (wrong.length > 20 ? `\n…and ${wrong.length - 20} more` : ''));
  if (check) console.error('src/data/lesson-dates.json is out of date or wrong: run node scripts/build-lesson-dates.mjs and commit it.');
  process.exit(1);
}
if (check) console.log('Lesson dates up to date.');
else { writeFileSync(file, JSON.stringify(out, null, 1) + '\n'); console.log(`${Object.keys(out).length} lessons dated.`); }
