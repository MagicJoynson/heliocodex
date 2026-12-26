// Run with: npm run test:moons
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { holdMoon, MOON_MOST } from './moon-glow';

test('a moon never outshines its planet, at any distance', () => {
  const pxPerRad = 900 / (2 * Math.tan((55 * Math.PI) / 360));
  for (const radius of [69_911e3, 58_232e3, 25_362e3, 24_622e3]) { // Jupiter, Saturn, Uranus, Neptune
    for (let dist = radius * 3; dist < 1e13; dist *= 1.3) {
      const planetPx = (radius / dist) * pxPerRad;
      const [alpha, size] = holdMoon(1, 40, planetPx);
      assert.ok(alpha <= MOON_MOST, 'dimmer than the lit face');
      // the bright middle of the point, about half its size, is narrower than the planet (or than the planet's own point)
      assert.ok(size / 2 < Math.max(2 * planetPx, 3), `narrower than the planet at ${Math.round(dist / 1000)} km`);
    }
  }
});

test('a faint moon is left as it was', () => {
  assert.deepEqual(holdMoon(0.2, 3, 40), [0.2, 3]);
});
