// The rides never whip round, never lose their craft, and on a computer never put it behind the words: plays each ride's own camera from start to end at thirty
// pictures a second, with no browser and no picture, on a wide screen and a phone.
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';

mkdirSync('node_modules/.cache', { recursive: true });
const tmp = mkdtempSync(join('node_modules/.cache', 'rides-'));
for (const name of ['vec', 'voyager-pass', 'juno-pass', 'craft-dive', 'cassini-path', 'ride-pace']) {
  let js = ts.transpileModule(readFileSync(`src/lib/v2/engine/${name}.ts`, 'utf8'), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
  js = js.replace(/from '\.\/(vec|ride-pace)'/g, "from './$1.mjs'").replace(/^import (\w+) from '\.\.\/\.\.\/\.\.\/data\/([\w-]+)\.json';/gm, (_, n, f) => `const ${n} = ${readFileSync(`src/data/${f}.json`, 'utf8')};`);
  writeFileSync(join(tmp, `${name}.mjs`), js);
}
const load = (n) => import(pathToFileURL(join(tmp, `${n}.mjs`)).href);
const { sub, scale, norm, len, dot, cross } = await load('vec');
const voyager = await load('voyager-pass'), juno = await load('juno-pass'), dive = await load('craft-dive'), { cassiniAt } = await load('cassini-path');
const { ridePace } = await load('ride-pace');
rmSync(tmp, { recursive: true, force: true });

/** the most the view may turn, or the picture roll, in a second, degrees */
const MOST = 60;
const deg = 180 / Math.PI, HZ = 30, still = { yaw: 0, pitch: 0, zoom: 1 };
/** Saturn's pole (IAU) on the engine's axes */
const pole = (() => { const d = 1 / deg, ra = 40.589 * d, dec = 83.537 * d, e = 23.4392911 * d, x = Math.cos(dec) * Math.cos(ra), y = Math.cos(dec) * Math.sin(ra), z = Math.sin(dec); return [x, -y * Math.sin(e) + z * Math.cos(e), -(y * Math.cos(e) + z * Math.sin(e))]; })();
/** toward the Sun from a planet, on the engine's axes, at an ecliptic longitude */
const sunFrom = (lon) => [-Math.cos(lon / deg), 0, Math.sin(lon / deg)];
const SCREENS = [['a wide screen', 1.6, 55], ['a phone', 390 / 844, 78]];
const RIDES = {
  'Voyager 2 at Neptune': { paced: true, secs: voyager.SECONDS, at: (s, asp, base) => { const jd = voyager.date(s); return { ...voyager.shot(jd, sunFrom(283), 24_622e3, asp < 1, base, still), craft: voyager.voyagerAt(jd) }; } },
  'Juno at Jupiter': { secs: juno.PASS_SECONDS, at: (s, asp) => { const jd = juno.passDate(s); return { ...juno.passShot(jd, sunFrom(10), 69_911e3, asp < 1, still), craft: juno.junoPassAt(jd) }; } },
  'Cassini’s last dive': { paced: true, secs: dive.DIVE_SECONDS, lost: 17, at: (s, asp, base) => { const jd = dive.diveDate(s), craft = cassiniAt(jd); return { ...dive.diveShot(s, craft, cassiniAt(jd - 1 / 86400), pole, sunFrom(268), 58_232e3, asp < 1 ? 0 : Math.tan(base / 2 / deg)), craft }; } },
};
const bad = [];
/** computer screens on which the craft is held clear of the words at the top left, and how far those reach, px */
const WIDE = [[1366, 768], [1920, 950]], WORDS = [630, 265];
for (const [ride, r] of Object.entries(RIDES)) for (const [W, H] of WIDE) {
  const pace = r.paced ? ridePace(r.secs, (t) => r.at(t, W / H, 55)) : () => 1;
  let under = 0, underAt = 0;
  for (let s = 0, t = 0; s < r.secs; t += 1 / HZ, s += pace(s) / HZ) {
    const v = r.at(s, W / H, 55), look = norm(v.look), up = norm(sub(v.up, scale(look, dot(v.up, look))));
    const to = sub(v.craft, v.eye), deep = dot(to, look), px = H / 2 / Math.tan((v.lens ?? 55) / 2 / deg) / deep;
    const x = W / 2 + dot(to, cross(look, up)) * px, y = H / 2 - dot(to, up) * px;
    if (s < (r.lost ?? Infinity) && deep > 0 && x > 0 && x < WORDS[0] && y > 0 && y < WORDS[1]) { under += 1 / HZ; underAt ||= t; }
  }
  if (under) bad.push(`${ride}, ${W} wide: the craft is behind the words for ${under.toFixed(1)} s, from ${underAt.toFixed(1)} s in`);
}
for (const [ride, r] of Object.entries(RIDES)) for (const [screen, asp, base] of SCREENS) {
  let was = null, turn = [0, 0], roll = [0, 0], gone = 0, goneAt = 0;
  // played as the page plays it: the ride's own seconds go by more slowly through a turn
  const pace = r.paced ? ridePace(r.secs, (t) => r.at(t, asp, base)) : () => 1;
  for (let s = 0, t = 0; s < r.secs; t += 1 / HZ, s += pace(s) / HZ) {
    const v = r.at(s, asp, base), look = norm(v.look), up = norm(sub(v.up, scale(look, dot(v.up, look)))), right = cross(look, up);
    if (was) {
      const a = Math.acos(Math.min(1, dot(look, was.look))) * deg * HZ, b = Math.acos(Math.min(1, dot(up, was.up))) * deg * HZ;
      if (a > turn[0]) turn = [a, t];
      if (b > roll[0]) roll = [b, t];
    }
    was = { look, up };
    // is the middle of the craft in the picture? (the last dive lets it go at the end, on purpose)
    const to = sub(v.craft, v.eye), deep = dot(to, look), h = Math.tan((v.lens ?? base) / 2 / deg);
    if (s < (r.lost ?? Infinity) && (deep <= 0 || Math.abs(dot(to, right)) / deep > h * asp || Math.abs(dot(to, up)) / deep > h)) { gone += 1 / HZ; goneAt ||= t; }
  }
  let took = 0;
  for (let s = 0; s < r.secs; s += pace(s) / HZ) took += 1 / HZ;
  console.log(`${ride}, ${screen}: turns at most ${turn[0].toFixed(0)} and rolls ${roll[0].toFixed(0)} degrees a second, ${took.toFixed(0)} s to play${gone ? `, craft out of the picture for ${gone.toFixed(1)} s` : ''}.`);
  if (turn[0] > MOST) bad.push(`${ride}, ${screen}: turned at ${turn[0].toFixed(0)} degrees a second, ${turn[1].toFixed(1)} s in`);
  if (roll[0] > MOST) bad.push(`${ride}, ${screen}: rolled at ${roll[0].toFixed(0)} degrees a second, ${roll[1].toFixed(1)} s in`);
  if (gone) bad.push(`${ride}, ${screen}: the craft left the picture ${goneAt.toFixed(1)} s in`);
}
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log('Rides OK.');
