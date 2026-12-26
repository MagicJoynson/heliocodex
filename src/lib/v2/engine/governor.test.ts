// Run with: npm run test:governor
import assert from 'node:assert/strict';
import { createFrameAverage } from './governor';
import { createBudget, plainResult, startLevel, LEVELS, OFF } from './heavy-budget';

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

// the heavy effects (glowing gas, black holes): their own steps, decided by measured time
const feed = (b: ReturnType<typeof createBudget>, ms: number, seconds: number) => { for (let t = 0; t < seconds * 1000; t += ms) b.add(ms); };

test('a slow device steps the effect down until it is off', () => {
  const b = createBudget(startLevel(3), 16.7);
  feed(b, 60, 30);
  assert.equal(b.level, OFF); assert.equal(b.off, true); assert.equal(b.canGiveUp, false);
});

test('a device that keeps time stays at its finest', () => {
  const b = createBudget(startLevel(3), 16.7);
  feed(b, 16.7, 20);
  assert.equal(b.level, 0);
});

test('a phone starts coarse and is raised only while it keeps time', () => {
  const b = createBudget(startLevel(1), 33);
  assert.equal(b.level, 3);
  feed(b, 16.7, 20);
  assert.ok(b.level < 3);
});

test('it does not swing for ever between two steps', () => {
  const b = createBudget(2, 16.7);
  for (let t = 0; t < 120_000; ) { const ms = b.level < 2 ? 40 : 16.7; b.add(ms); t += ms; }
  assert.ok(b.level >= 1 && b.level <= 3);
  const at = b.level; feed(b, 16.7, 20);
  assert.equal(b.level, at);
});

test('the result is one plain line', () => {
  assert.equal(plainResult(41.6, 0).line, 'Smooth, 42 pictures a second');
  assert.equal(plainResult(27, 2).line, 'Fairly smooth, 27 pictures a second');
  assert.equal(plainResult(12, OFF).line, 'Slow, 12 pictures a second');
  assert.ok(plainResult(12, OFF).detail.includes('flat picture'));
  assert.equal(LEVELS.length, OFF);
});

if (failed.length) process.exit(1);
