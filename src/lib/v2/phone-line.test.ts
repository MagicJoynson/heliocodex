// Run with: npm run test:phone-line
import group from '../../../public/data/deep/local-group.json';
import { farLine, ownDistance } from './phone-line';
import type { V3 } from './engine/vec';

const failed: string[] = [];
const is = (what: string, got: unknown, want: unknown) => { if (got !== want) failed.push(`${what}: got ${String(got)}, wanted ${String(want)}`); };

const PC = 3.0856775814913673e16, LY = 9.4607304725808e15, sun: V3 = [0, 0, 0];
const lightYears = (m: number) => Math.round(m / LY / 1000) * 1000;

// each neighbouring galaxy, seen from where the view stands off it: the number is the galaxy's, not the camera's
for (const [name, stand, want] of [['Andromeda', 75_000, 2_554_000], ['Triangulum', 24_000, 2_639_000], ['LMC', 13_000, 163_000], ['SMC', 8_000, 200_000]] as const) {
  const g = group.galaxies.find((x) => x.name === name)!;
  const at = g.p.map((v) => v * PC) as V3;
  // the camera stands towards home, so it is much nearer the Sun than the galaxy is
  const cam = at.map((v) => v * (1 - stand / g.kpc / 1000)) as V3;
  const own = ownDistance(at, sun, cam, 5 * stand * PC);
  is(`${name}, own distance in light years`, own === undefined ? own : lightYears(own), want);
  is(`${name}, nothing once the camera is far from it`, ownDistance(at, sun, at.map((v) => -v) as V3, 5 * stand * PC), undefined);
}

is('the place from the Sun, not the reader', farLine('about 163,000 light years', 'about 124,000 light years', false), 'about 163,000 light years from the Sun');
is('the place from the Sun on the narrowest phone too', farLine('444 light years', '385 light years', true), '444 light years from the Sun');
is('a lower figure that will not fit says over', farLine('more than 1,200 light years', '900 light years', true), 'over 1,200 light years from the Sun');
is('with no place distance it is from the Sun', farLine(undefined, 'about 90,000 light years', false), 'about 90,000 light years from the Sun');
is('a long line loses the rounding word first', farLine(undefined, 'about 4.2 million light years', false), '4.2 million light years from the Sun');
is('and never says away', farLine(undefined, 'about 4.2 million light years', true), 'about 4.2 million light years');

if (failed.length) { console.error(failed.join('\n')); process.exit(1); }
console.log('Phone line OK.');
