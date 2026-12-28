// Run with: npm run test:names
import { readFileSync } from 'node:fs';
import { answersTo, oneLineEach, nearness, notDrawn, plain, GALAXY_NAMES } from './search-names';
import { DEEP_SKY } from '../../data/deep-sky';
import { PLACES, ALIASES, nebulaName } from './goto-places';
import { NEBULAE_3D } from '../../data/nebulae-3d';
import { missingPlaces } from './missing-places';
import { allBodies } from '../../data/bodies/index';
import { viewNote } from './view-note';
import { landmarks } from './atlas/landmarks';

const failed: string[] = [];
const found = (typed: string) => GALAXY_NAMES.filter(([, name, others]) => answersTo(typed, name, others)).map(([, name]) => name);
for (const [typed, want] of [['Large Magellanic', 'Large Magellanic Cloud'], ['Small Magellanic', 'Small Magellanic Cloud'], ['LMC', 'Large Magellanic Cloud'], ['SMC', 'Small Magellanic Cloud'], ['Large Magellanic Cloud', 'Large Magellanic Cloud'],
  ['Andromeda galaxy', 'Andromeda'], ['Messier 31', 'Andromeda'], ['M31', 'Andromeda'], ['NGC 224', 'Andromeda'], ['Triangulum galaxy', 'Triangulum'], ['Messier 33', 'Triangulum'], ['M33', 'Triangulum']]) {
  if (!found(typed).includes(want)) failed.push(`"${typed}" does not find ${want}`);
}
if (found('Magellanic').length !== 2) failed.push('"Magellanic" should find both clouds');

const note = viewNote('A storm wider than the Earth', 'Simulated cloud detail and haze');
if (!note.includes('storm') || !note.includes('Simulated cloud detail')) failed.push(`a view hides what is drawn: ${note}`);
if (viewNote('Under the rings', undefined) !== 'Under the rings') failed.push('a view with nothing drawn says more than its own line');

// Enter on any place's exact name goes to that place. The lists are the ones Go to is made from.
{
  const stars = JSON.parse(readFileSync('public/data/deep/stars-meta.json', 'utf8')).stars as [number, string, string, number, number, string][];
  // in the order Go to offers them: the other names, the fixed places, every world, then the stars
  const all: [string, string, string?][] = [...ALIASES, ...PLACES.flatMap(([, ps]) => ps), ...allBodies.filter((b) => b.id && b.name).map((b): [string, string] => [b.id, b.name]),
    ...stars.filter((r) => r[1] || r[2] || r[4]).map((r): [string, string] => [`star:${r[0]}`, r[1] || r[2]?.replace(/-\d+(?= )/, '') || `HD ${r[4]}`])].filter((e) => !(e[0].startsWith('star:') && e[1] === 'Proxima Centauri')) as [string, string, string?][];
  const enter = (q: string) => all.filter(([, n, hay]) => answersTo(q, n, hay)).map((e) => ({ e, near: nearness(q, e[1], e[0].startsWith('star:') ? undefined : e[2]) })).sort((a, b) => a.near - b.near)[0]?.e;
  // two places of one name: the first offered answers, and the pairs are listed here so a new one is noticed
  const shared = new Map<string, Set<string>>();
  for (const [id, name] of all) { const k = plain(name).replace(/^the /, ''); shared.set(k, (shared.get(k) ?? new Set()).add(id)); }
  for (const [id, name] of all) {
    const got = enter(name), same = shared.get(plain(name).replace(/^the /, ''))!;
    if (!got || (got[0] !== id && !same.has(got[0]))) failed.push(`Enter on "${name}" goes to ${got?.[1]} (${got?.[0]}), not ${id}`);
  }
  console.log('Shared names:', [...shared].filter(([, ids]) => ids.size > 1).map(([n, ids]) => `${n}: ${[...ids].join(' ')}`).join('; '));
  for (const [typed, want] of [['Sun', 'sun'], ['Moon', 'moon'], ['Crab', 'crab-nebula'], ['Crab Nebula', 'crab-nebula'], ['M1', 'crab-nebula'], ['M57', 'ring-nebula'], ['Cas A', 'cassiopeia-a'], ['TRAPPIST-1e', 'sys:trappist-1.e'], ['trappist 1 e', 'sys:trappist-1.e'], ['PSR B1257+12', 'sys:psr-b1257-12'], ['M32', 'galaxy:M32'], ['Messier 110', 'galaxy:NGC 205'], ['Carina dwarf', 'galaxy:Carina'], ['Sagittarius A*', 'milky-way']]) {
    if (enter(typed)?.[0] !== want) failed.push(`Enter on "${typed}" goes to ${enter(typed)?.[0]}, not ${want}`);
  }
  // "nebula" lists each nebula once, all of them before any galaxy that only has the word among its old names
  const offered = (typed: string) => oneLineEach(all.filter(([, n, hay]) => answersTo(typed, n, hay)).sort((a, b) => nearness(typed, a[1], a[2]) - nearness(typed, b[1], b[2])), nebulaName);
  const nebulae = ['orion-nebula', ...NEBULAE_3D.map((n) => n.id)];
  const first = offered('nebula').slice(0, nebulae.length).map(([id]) => id).join();
  if (first !== nebulae.join()) failed.push(`"nebula" offers ${first}`);
  for (const [typed, id] of [['eight-burst', 'southern-ring'], ['M27', 'dumbbell-nebula'], ['ngc 3132', 'southern-ring']]) {
    const [got, name] = offered(typed)[0] ?? [];
    if (got !== id || name !== nebulaName(id)) failed.push(`"${typed}" offers ${got} as ${name}`);
  }
  // every galaxy offered is one the view holds, under that name (a wrong one arrives nowhere: the reader is left at the Sun)
  const held = new Set((JSON.parse(readFileSync('public/data/deep/local-group.json', 'utf8')).galaxies as { name: string }[]).map((g) => `galaxy:${g.name}`));
  for (const [id] of GALAXY_NAMES) if (!held.has(id)) failed.push(`${id} is not in the galaxies' data`);
  for (const d of DEEP_SKY) if (d.go?.startsWith('galaxy:') && !held.has(d.go)) failed.push(`${d.id} links to ${d.go}, which is not there`);
  for (const typed of ['M87', 'Eagle Nebula', 'Hubble', 'Olympus Mons', 'Sombrero', 'M16', 'Kepler-452']) {
    const exact = all.some(([, n, hay]) => nearness(typed, n, hay) < 3 && answersTo(typed, n, hay) && nearness(typed, n, hay) < 2);
    if (exact || !notDrawn(typed, missingPlaces, false)) failed.push(`"${typed}" should be said to be not in the view`);
  }
  for (const [names] of missingPlaces) for (const n of names) {
    const hit = all.find(([, shown, hay]) => nearness(n, shown, hay) < 2);
    if (hit) failed.push(`"${n}" is listed as not drawn, yet Go to has ${hit[1]} (${hit[0]})`);
  }
}

// A galaxy or nebula page offers In 3D exactly where the view draws it (M32 and NGC 205 are only a ring marking the
// place, so their pages offer none), and only charts that exist.
{
  const by3d = DEEP_SKY.filter((d) => d.go).map((d) => d.id).sort().join();
  const want = 'andromeda-galaxy,large-magellanic-cloud,messier-45,orion-nebula,sagittarius-a-star,small-magellanic-cloud,triangulum-galaxy';
  if (by3d !== want) failed.push(`pages with In 3D are ${by3d}`);
  const goes = new Set(['milky-way', 'orion-nebula', 'pleiades', ...GALAXY_NAMES.map(([id]) => id)]);
  const marks = new Set(landmarks.map((l) => `/atlas#mark-${l.id}`));
  for (const d of DEEP_SKY) {
    if (d.go && !goes.has(d.go)) failed.push(`${d.id} flies to ${d.go}, which is not a place`);
    if (d.atlas && d.atlas !== '/atlas/galaxies' && !marks.has(d.atlas)) failed.push(`${d.id}: no such chart, ${d.atlas}`);
  }
}

if (failed.length) { console.error(failed.join('\n')); process.exit(1); }
console.log('Names and view notes OK.');
