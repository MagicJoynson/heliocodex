import assert from 'node:assert/strict';
import { canHide, onDisc, type Disc } from './hidden';

const ahead = [0, 0, -1];
// Jupiter and the Moon as you arrive at them: each three radii from its middle
const jupiter: Disc = { id: 'jupiter', d: 209_700_000, dir: ahead, ang: Math.asin(1 / 3) };
const moon: Disc = { id: 'moon', d: 5_212_000, dir: ahead, ang: Math.asin(1 / 3) };

for (const world of [jupiter, moon]) {
  const star = [0, 0, -4.2]; // straight behind, in parsecs as the star names are
  assert.ok(canHide(world, 'star:1') && onDisc(star, world, 1.08), `a star right behind ${world.id} is hidden`);
  assert.ok(canHide(world, '') && onDisc(star, world, 1.3), `an unnamed ring behind ${world.id} is hidden`);
  const beside = [Math.sin(world.ang * 1.5), 0, -Math.cos(world.ang * 1.5)];
  assert.ok(!onDisc(beside, world, 1.3), `a star well clear of ${world.id} still shows`);
  assert.ok(!canHide(world, world.id!, world.d), `${world.id} keeps its own name`);
  assert.ok(!canHide(world, 'io', world.d! * 0.8), `a world in front of ${world.id} keeps its name`);
  assert.ok(canHide(world, 'saturn', world.d! * 4), `a world behind ${world.id} loses its name`);
}
// a star drawn as a disc has no id, and hides whatever is behind it
assert.ok(canHide({ dir: ahead, ang: 0.1 }, 'jupiter', 1));
console.log('hidden: names behind worlds stay hidden');
