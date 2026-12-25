// Run with: npm run test:governor
import assert from 'node:assert/strict';
import { createFrameAverage } from './governor';

const failed: string[] = [];
const test = (name: string, fn: () => void) => { try { fn(); console.log('ok   ' + name); } catch (e) { failed.push(name); console.log('FAIL ' + name + '\n     ' + (e as Error).message); } };
const run = (waits: number[]) => { const f = createFrameAverage(16.7); for (const w of waits) f.add(w); return f.ms; };
const times = (n: number, ms: number) => Array<number>(n).fill(ms);

// world.ts lowers the sharpness once the average is over a quarter above the target
const TOO_SLOW = 16.7 * 1.25;

test('a run of slow pictures lowers the quality', () => {
  for (const ms of [120, 200, 600]) assert.ok(run(times(15, ms)) > TOO_SLOW, `${ms} ms: average ${run(times(15, ms))}`);
});
test('a single long pause, such as a tab switch, does not', () => {
  assert.equal(run([...times(30, 16.7), 1000, ...times(30, 16.7)]), run(times(60, 16.7)));
});
test('nor do a few late pictures together while something loads', () => {
  assert.equal(run([...times(30, 16.7), 400, 300, 150, ...times(30, 16.7)]), run(times(60, 16.7)));
});
test('waits while the view rests on purpose are not counted', () => {
  const f = createFrameAverage(16.7);
  for (let i = 0; i < 20; i++) f.add(900, true);
  assert.equal(f.ms, 16.7);
});

if (failed.length) process.exit(1);
