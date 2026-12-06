// Run with: npm run test:keep
import assert from 'node:assert/strict';
import { KEEP_KEY, MAX_SAVED, parse, load, write, toggleRead, toggleSaved, isRead, isSaved, clearAll, lessonOf, type Store, type Kept } from './keep';

const failed: string[] = [];
const test = (name: string, fn: () => void) => { try { fn(); console.log('ok   ' + name); } catch (e) { failed.push(name); console.log('FAIL ' + name + '\n     ' + (e as Error).message); } };
const memory = (): Store & { data: Map<string, string> } => { const data = new Map<string, string>(); return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) }; };

test('nothing stored reads as nothing kept', () => assert.deepEqual(load(memory()), { read: [], saved: [] }));
test('no storage at all reads as nothing kept and refuses to write', () => { assert.deepEqual(load(null), { read: [], saved: [] }); assert.equal(write({ read: ['a'], saved: [] }, null), false); });
test('a refusing store never throws', () => {
  const bad: Store = { getItem() { throw new Error('no'); }, setItem() { throw new Error('no'); }, removeItem() { throw new Error('no'); } };
  assert.deepEqual(load(bad), { read: [], saved: [] }); assert.equal(write({ read: ['a'], saved: [] }, bad), false); assert.equal(clearAll(bad), false);
});
test('marking a lesson read keeps it, and again unmarks it', () => {
  let k = toggleRead({ read: [], saved: [] }, 'red-dwarfs'); assert.ok(isRead(k, 'red-dwarfs'));
  k = toggleRead(k, 'red-dwarfs'); assert.ok(!isRead(k, 'red-dwarfs'));
});
test('saving a page puts it first, a trailing slash is the same page, and again removes it', () => {
  let k = toggleSaved({ read: [], saved: [] }, '/worlds/titan', 'Titan'); k = toggleSaved(k, '/learn/seasons/', 'Seasons');
  assert.deepEqual(k.saved.map((s) => s.path), ['/learn/seasons', '/worlds/titan']); assert.ok(isSaved(k, '/learn/seasons/'));
  k = toggleSaved(k, '/learn/seasons', 'Seasons'); assert.deepEqual(k.saved.map((s) => s.path), ['/worlds/titan']);
});
test('a full list refuses a new page and keeps the old ones', () => {
  let k: Kept = { read: [], saved: Array.from({ length: MAX_SAVED }, (_, i) => ({ path: `/p${i}`, title: `P${i}` })) };
  k = toggleSaved(k, '/new', 'New'); assert.equal(k.saved.length, MAX_SAVED); assert.ok(!isSaved(k, '/new'));
});
test('write then load gives the same thing back', () => {
  const m = memory(); const k = { read: ['a', 'b'], saved: [{ path: '/worlds/mars', title: 'Mars' }] }; assert.ok(write(k, m)); assert.deepEqual(load(m), k);
});
test('an empty state removes the key, leaving nothing behind', () => {
  const m = memory(); write({ read: ['a'], saved: [] }, m); assert.ok(m.data.has(KEEP_KEY)); write({ read: [], saved: [] }, m); assert.ok(!m.data.has(KEEP_KEY));
});
test('clearAll removes the key', () => { const m = memory(); write({ read: ['a'], saved: [] }, m); clearAll(m); assert.equal(m.data.size, 0); });
test('odd stored values are dropped, never trusted', () => {
  assert.deepEqual(parse('not json'), { read: [], saved: [] });
  assert.deepEqual(parse(JSON.stringify({ read: ['ok', 3, '<script>', 'ok'], saved: [{ path: 'https://evil.example', title: 'x' }, { path: '//evil.example', title: 'x' }, { path: '/fine', title: 't' }, { path: '/x', title: 5 }] })), { read: ['ok'], saved: [{ path: '/fine', title: 't' }] });
});
test('the lesson is found from a lesson address and from a deeper level, and not from other learn pages', () => {
  assert.equal(lessonOf('/learn/black-holes'), 'black-holes'); assert.equal(lessonOf('/learn/black-holes/the-physics/'), 'black-holes');
  for (const p of ['/learn', '/learn/facts', '/learn/packs/start', '/learn/subject/stars', '/worlds/mars']) assert.equal(lessonOf(p), null, p);
});
if (failed.length) throw new Error(`${failed.length} keep tests failed`);
