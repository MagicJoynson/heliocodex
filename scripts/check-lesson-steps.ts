/**
 * Fails the build when a lesson step has no declared picture state. Each lesson's scene file ends with one entry for
 * every step of its first look (a Scene, hold('why') or NONE, see src/lib/learn/steps.ts). This reads the built pages
 * (so the step count is the one a reader gets), compares, and prints a table of step against picture for a person to read.
 * Fails on: a missing or extra entry; an entry that is not a Scene, hold or NONE; the same Scene twice in a row without hold();
 * a hold without a reason; a run of more than two holds that is not marked `named: true`; a first step with nothing to show or hold.
 * Run after `astro build`. Set LESSONS=id,id to check a few; TABLE=1 prints every lesson.
 */
import { readFileSync, existsSync } from 'node:fs';
import { stateOf, type Step } from '../src/lib/learn/steps';

export function run(scenes: Record<string, { steps: Step[] }>): void {
const only = process.env.LESSONS?.split(',');
const errors: string[] = [];
const rows: string[] = [];
let checked = 0;
for (const [file, mod] of Object.entries(scenes)) {
  const id = file;
  if (only && !only.includes(id)) continue;
  const page = `dist/learn/${id}.html`;
  if (!existsSync(page)) { errors.push(`${id}: no built page at ${page} (run the build first)`); continue; }
  const count = (readFileSync(page, 'utf8').match(/<li data-step/g) ?? []).length;
  const steps = mod.steps;
  checked++;
  if (!Array.isArray(steps)) { errors.push(`${id}: scenes is not an array`); continue; }
  if (steps.length !== count) errors.push(`${id}: ${count} steps on the page but ${steps.length} declared`);
  let run = 0, states: string[] = [];
  steps.forEach((s, i) => {
    if (!s || typeof s !== 'object' && typeof s !== 'function') { errors.push(`${id}: step ${i + 1} is not declared`); states.push('?'); return; }
    const st = stateOf(s);
    states.push(st === 'own' ? 'P' : st === 'hold' ? 'h' : '-');
    if (st === 'own') {
      // coming back to an earlier picture after others is fine; the same object twice in a row is an undeclared hold
      if (steps[i - 1] === s) errors.push(`${id}: step ${i + 1} repeats the picture above without hold()`);
      run = 0;
    } else if (st === 'hold') {
      const h = s as { hold: string; named: boolean };
      if (!h.hold.trim()) errors.push(`${id}: step ${i + 1} holds a picture without saying why`);
      if (i === 0 || states[i - 1] === '-') errors.push(`${id}: step ${i + 1} holds a picture but none is on screen`);
      run = h.named ? 0 : run + 1;
      if (run > 2) errors.push(`${id}: step ${i + 1} is the third step in a row holding one picture (mark it named: true only if the text names it)`);
    } else run = 0;
  });
  rows.push(`${id.padEnd(46)} ${states.join(' ')}`);
}
if (process.env.TABLE) console.log('P own picture   h held on purpose   - none\n' + rows.join('\n'));
if (errors.length) { console.error(errors.join('\n')); console.error(`\n${errors.length} problem(s) in the lesson step pictures.`); process.exit(1); }
console.log(`Lesson steps OK: ${checked} lessons, every step has a declared picture state.`);
}
