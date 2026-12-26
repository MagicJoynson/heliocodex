// A tap never goes to a hidden world. Run with `npm run test:pick`.
import { canPick, frontAt, type Ball, type Ring } from './pick';
import { len, norm, scale, type V3 } from './vec';

let bad = 0;
const is = (name: string, got: unknown, want: unknown) => { if (got !== want) { bad++; console.error(`FAIL ${name}: ${got}, wanted ${want}`); } };
const at = (ray: V3) => norm(ray);
const ball = (id: string, to: V3, radius: number): Ball => ({ id, to, radius });

// a planet straight ahead, 10 away and 2 across the middle
const planet = ball('planet', [0, 0, -10], 2);
const behind = ball('behind', [0.3, 0, -30], 0.5), peeping = ball('peeping', [6.6, 0, -30], 1);
const front = ball('front', [0.2, 0, -5], 0.1), side = ball('side', [4, 0, -10], 0.3);
const all = [planet, behind, peeping, front, side];
const mid = at([0, 0, -1]);

is('a world behind the one tapped', canPick(behind, mid, all), false);
is('the same, tapped beside the planet where it would be', canPick(behind, at([0.9, 0, -3]), all), false);
is('the planet under the tap', frontAt(at([-1, 0.5, -10]), all).id, 'planet');
is('a moon in front, tapped', canPick(front, at(front.to), all), true);
is('the planet round a moon in front', canPick(planet, at([-1, 0, -10]), all), true);
is('the planet, through the moon in front of it', canPick(planet, at(front.to), all), false);
is('a moon beside the planet', canPick(side, at(side.to), all), true);
is('a world partly showing, tapped where it shows', canPick(peeping, at(peeping.to), all), true);
is('the same, tapped on the planet', canPick(peeping, at([1.8, 0, -10]), all), false);

// Saturn's rings, seen from above and to one side of the pole
const saturn = ball('saturn', [0, -40, -100], 10);
const pole: V3 = [0, 1, 0], rings: Ring = { to: saturn.to, pole, inner: 16, outer: 24 };
const under: V3 = scale([20, -40, -100], 2), gap: V3 = scale([12, -40, -100], 2), over: V3 = scale([20, -40, -100], 0.5);
is('a moon below the rings', canPick(ball('under', under, 1), at(under), [saturn, ball('under', under, 1)], rings), false);
is('a moon seen inside the inner edge', canPick(ball('gap', gap, 1), at(gap), [saturn, ball('gap', gap, 1)], rings), true);
is('a moon above the rings', canPick(ball('over', over, 1), at(over), [saturn, ball('over', over, 1)], rings), true);
is('Saturn itself', canPick(saturn, at(saturn.to), [saturn], rings), true);
is('nothing at no distance', canPick(ball('here', [0, 0, 0], 1), mid, all), false);
is('sizes used', len(planet.to), 10);

if (bad) process.exit(1);
console.log('Pick OK: hidden worlds are never picked.');
