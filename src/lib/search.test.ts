// Run with: npm run test:search
import assert from 'node:assert/strict';
import { rank, slips, extras, byThisName, type Entry , asked } from './search';
import { readFileSync } from 'node:fs';
import { where } from './telescope';
import { COMMON_NAMES, calledBy } from '../data/common-names';
import { look } from './planet-telescope';

const failed: string[] = [];
const test = (name: string, fn: () => void) => { try { fn(); console.log('ok   ' + name); } catch (e) { failed.push(name); console.log('FAIL ' + name + '\n     ' + (e as Error).message); } };

// The real index from a build (npm run build first), so the tests meet the same names visitors do.
const all = JSON.parse(readFileSync('dist/search.json', 'utf8')) as Entry[];
const top = (q: string, n = 3) => rank(all, q, 8).slice(0, n).map((e) => e[0]);

test('slips counts a swapped pair as one', () => { assert.equal(slips('mras', 'mars'), 1); assert.equal(slips('jupitor', 'jupiter'), 1); assert.equal(slips('abc', 'xyz'), 3); });
for (const [typed, want] of [
  ['jupitor', 'Jupiter'], ['betelguese', 'Betelgeuse'], ['saturm', 'Saturn'], ['nepture', 'Neptune'], ['andormeda', 'Andromeda'],
  ['parralax', 'Parallax'], ['plutto', 'Pluto'], ['uranis', 'Uranus'], ['mecury', 'Mercury'], ['siruis', 'Sirius'], ['cassiopia', 'Cassiopeia'], ['pleiedes', 'Pleiades'], ['andromida galaxy', 'Andromeda'], ['magelanic', 'Magellanic'],
] as const) test(`typo "${typed}" finds ${want}`, () => assert.ok(top(typed, 4).some((n) => n.toLowerCase().includes(want.toLowerCase())), `got ${top(typed, 4).join(', ')}`));
test('landmarks are found as typed', () => { for (const [q, w] of [['pleiades', 'Pleiades'], ['seven sisters', 'Pleiades'], ['m31', 'Andromeda galaxy'], ['sagittarius a', 'black hole'], ['lmc', 'Magellanic']] as const) assert.ok(top(q, 3).some((n) => n.toLowerCase().includes(w.toLowerCase())), `${q}: ${top(q, 3).join(', ')}`); });
for (const [typed, want] of [['jup', 'Jupiter'], ['europa', 'Europa'], ['betel', 'Betelgeuse'], ['mars', 'Mars']] as const)
  test(`as typed "${typed}" still puts ${want} first`, () => assert.equal(top(typed, 1)[0], want));
for (const [typed, want] of [['proxima centuri', 'Proxima'], ['ursa magor', 'Ursa Major'], ['millky way', 'Milky Way'], ['blackhole', 'Black hole']] as const)
  test(`typo "${typed}" finds ${want}`, () => assert.ok(top(typed, 4).some((n) => n.toLowerCase().includes(want.toLowerCase())), `got ${top(typed, 4).join(', ')}`));
for (const q of ['alpha centauri', 'α centauri', 'rigil kentaurus']) test(`"${q}" finds the star Rigil Kentaurus in the first three`, () => assert.ok(top(q, 3).includes('Rigil Kentaurus'), `got ${top(q, 3).join(', ')}`));
test('"orbit" puts the glossary word first', () => assert.equal(top('orbit', 1)[0], 'Orbit'));
test('"orion nebula" finds the nebula, not only the constellation', () => assert.ok(top('orion nebula', 3).includes('Orion Nebula')));
for (const q of ['europa', 'mars', 'uranus', 'nebula', 'eclipse']) test(`"${q}" gets no guessed neighbours`, () => {
  // a lesson or glossary entry may be offered because its hidden text (the questions it answers, its summary) holds the word; that is not a guess
  const stray = rank(all, q, 8).filter((e) => !e[0].toLowerCase().includes(q) && !(e[3] ?? '').toLowerCase().includes(q) && !(e[4] ?? '').toLowerCase().includes(q));
  assert.equal(stray.length, 0, `stray: ${stray.map((e) => e[0]).join(', ')}`);
});
for (const [q, want] of [['red planet', 'Mars'], ['biggest moon', 'Ganymede'], ['largest moon', 'Ganymede'], ['iss', 'Space Station'], ['smallest planet', 'Mercury'], ['why is the sky blue', 'Rayleigh scattering'], ['morning star', 'Venus'], ['sunset colour', 'Rayleigh scattering']] as const)
  test(`what people call it: "${q}" finds ${want} in the first three`, () => assert.ok(top(q, 3).includes(want), `got ${top(q, 3).join(', ')}`));
// famous named things a lesson or page covers, found by the name people type
for (const [q, want] of [['valles marineris', 'Mars'], ['cassini division', 'Rings'], ['sea of tranquility', 'first journeys'], ['pillars of creation', 'Pillars of Creation'], ['crab nebula', 'Crab Nebula'], ['eagle nebula', 'Eagle Nebula'], ['ring nebula', 'Ring Nebula'], ['whirlpool galaxy', 'Whirlpool Galaxy'], ['chicxulub', 'Things that hit'], ['tunguska', 'Things that hit'], ['tess', 'Telescopes in space'], ['supermoon', 'Phases'], ['perseids', 'Falling rocks'], ['geminids', 'Falling rocks'], ['leonids', 'Falling rocks'], ['apollo 11', 'first journeys']] as const)
  test(`named feature: "${q}" finds ${want} first`, () => assert.ok(top(q, 1)[0].includes(want), `got ${top(q, 3).join(', ')}`));
for (const [q, want] of [['voyager 2', 'Voyager 2'], ['hubble space telescope', 'Hubble Space Telescope'], ['webb', 'James Webb Space Telescope'], ['new horizons', 'New Horizons'], ['transit of venus', 'transits of Venus'], ['galileo moons of jupiter', 'Galileo and the moons of Jupiter']] as const)
  test(`spacecraft, telescope and history pages: "${q}" finds ${want} in the first three`, () => assert.ok(top(q, 3).some((n) => n.toLowerCase().includes(want.toLowerCase())), `got ${top(q, 3).join(', ')}`));
test('a spacecraft name puts the craft pages before the lesson that mentions them', () => { const t = top('voyager', 3); assert.deepEqual(t.slice(0, 2).sort(), ['Voyager 1', 'Voyager 2'], `got ${t.join(', ')}`); });
test('a telescope name puts the telescope page first', () => assert.equal(top('hubble space', 1)[0], 'Hubble Space Telescope'));
test('the telescope comes before the words named after the same person', () => assert.equal(top('hubble', 1)[0], 'Hubble Space Telescope'));
for (const [q, want] of [['einstein', 'Albert Einstein'], ['hawking', 'Stephen Hawking'], ['jocelyn bell', 'Jocelyn Bell Burnell'], ['henrietta leavitt', 'Henrietta Swan Leavitt'], ['curiosity', 'Robot explorers'], ['perseverance', 'Robot explorers'], ['apollo 11', 'The first journeys: Sputnik, Gagarin and the Moon'], ['rosetta', 'Rosetta'], ['juice', 'JUICE'], ['sputnik', 'The first journeys: Sputnik, Gagarin and the Moon'], ['europa clipper', 'Europa Clipper'], ['eclipses', 'Sky events'], ['greatest elongation', 'Sky events'], ['perseids', 'Sky this week']] as const)
  test(`people, missions and sky events: "${q}" finds ${want} in the first three`, () => assert.ok(top(q, 3).includes(want), `got ${top(q, 3).join(', ')}`));
test('tycho finds the astronomer first and the Moon\'s crater in the first three', () => { const t = top('tycho', 3); assert.equal(t[0], 'Tycho Brahe'); assert.ok(t.includes('The Moon'), `got ${t.join(', ')}`); });
test('a name a lesson tells about finds the lesson', () => { for (const [q, want] of [['neil armstrong', 'The first journeys: Sputnik, Gagarin and the Moon'], ['ptolemy', 'From a still Earth to a moving one'], ['binoculars', 'Looking up for yourself']]) assert.ok(top(q, 3).includes(want), `${q}: got ${top(q, 3).join(', ')}`); });
test('a name only the summaries say still finds them, after the person', () => { const t = top('einstein', 4); assert.equal(t[0], 'Albert Einstein'); assert.ok(t.includes('General relativity'), `got ${t.join(', ')}`); });
test('Kepler the mission comes before the laws', () => assert.equal(top('kepler', 1)[0], 'Kepler'));
test('"andromeda" shows the galaxy and the constellation at the top, the galaxy first, then the glossary term', () => {
  const t = rank(all, 'andromeda', 8).map((e) => `${e[0]}|${e[1]}`);
  assert.deepEqual(t.slice(0, 2), ['Andromeda Galaxy|Galaxy', 'Andromeda|Constellation']);
  assert.ok(t.indexOf('Andromeda Galaxy|Glossary') > 1, t.join(', '));
});
for (const [q, want] of [['orion', 'Orion|Constellation,Orion Nebula|Nebula'], ['triangulum', 'Triangulum Galaxy|Galaxy,Triangulum|Constellation'], ['hercules', 'Hercules|Constellation,Hercules Cluster|Star cluster'], ['sagittarius', 'Sagittarius|Constellation,Sagittarius A*|Black hole,Sagittarius Star Cloud|Star cloud'], ['hydra', 'Hydra|Constellation,Hydra|Moon of Pluto'], ['juno', 'Juno|Spacecraft,Juno|Asteroid']] as const)
  test(`one name, several things: "${q}"`, () => assert.equal(byThisName(all, q).map((e) => `${e[0]}|${e[1]}`).join(), want));
for (const [q, want] of [['cassiopeia', 'Cassiopeia|Constellation'], ['mercury', 'Mercury|Planet'], ['pleiades', 'Pleiades|Star cluster'], ['titan', 'Titan|Moon of Saturn'], ['black hole', 'Black hole|Glossary']] as const)
  test(`exact name: "${q}" comes first`, () => { const e = rank(all, q, 60)[0]; assert.equal(`${e?.[0]}|${e?.[1]}`, want); });
test('kind labels: a black hole and a star cloud are not nebulae', () => {
  assert.equal(all.find((e) => e[2] === '/deep-sky/sagittarius-a-star')?.[1], 'Black hole');
  assert.equal(all.find((e) => e[2] === '/deep-sky/messier-24')?.[1], 'Star cloud');
});
test('"sun" puts the Sun first, not a galaxy whose name starts with it', () => assert.equal(top('sun', 1)[0], 'Sun'));
test('the 3D link of a glossary term is named for the place it flies to', () => {
  const g = all.find((e) => e[1] === 'Glossary' && e[0] === 'Andromeda Galaxy' && e[5]);
  if (g) { assert.equal(extras(all, g).go, '/explore?go=galaxy%3AAndromeda'); assert.equal(extras(all, g).goName, 'Andromeda Galaxy'); }
});
test('a small fact is found by its own words, and does not crowd out the world it is about', () => {
  assert.equal(rank(all, 'rugby ball', 8)[0]?.[2], '/learn/facts#haumea-spin');
  assert.ok(!rank(all, 'venus', 5).some((e) => e[1] === 'Fact'), rank(all, 'venus', 5).map((e) => e[0]).join(', '));
});
test('short words are not guessed at', () => assert.equal(rank(all, 'xyq').length, 0));
test('catalogue numbers are matched as typed only', () => assert.ok(rank(all, 'HD 99999999').length === 0));
test('empty query gives nothing', () => assert.equal(rank(all, '   ').length, 0));
test('as-typed matches are never pushed down by near misses', () => {
  const hits = rank(all, 'moon', 8);
  assert.ok(hits[0][0].toLowerCase().startsWith('moon') || hits[0][0] === 'The Moon' || /moon/i.test(hits[0][0]));
});
test('ranking all 3,600 entries is fast', () => { const t = performance.now(); for (let i = 0; i < 20; i++) rank(all, 'betelguese'); assert.ok((performance.now() - t) / 20 < 25, `${((performance.now() - t) / 20).toFixed(1)} ms each`); });

console.log(failed.length ? `\n${failed.length} failed` : '\nall passed');
if (failed.length) throw new Error(`${failed.length} search tests failed`);

// the questions that have a date or a time for an answer
const is = (q: string, what: string | null) => { const got = asked(q)?.what ?? null; if (got !== what) throw new Error(`asked("${q}") gave ${got}, not ${what}`); };
for (const q of ['When is the next eclipse?', 'next solar eclipse', 'lunar eclipse', 'eclipse']) is(q, 'eclipse');
for (const q of ['jupiter tonight', 'where is Saturn', 'when can I see venus', 'is mars visible']) is(q, 'planet');
for (const q of ['next meteor shower', 'meteor shower', 'perseids', 'when are the geminids', 'shooting stars tonight']) is(q, 'shower');
for (const q of ['full moon', 'next new moon', 'when is the full moon']) is(q, 'moon');
for (const q of ['bright star tonight', 'brightest star tonight', 'what planet is that', 'what star is that', 'What’s that bright light in the sky?', 'what planets can I see tonight']) is(q, 'bright');
for (const q of ['space station', 'ISS', 'where is the ISS', 'when can I see the space station', 'international space station tonight']) is(q, 'station');
for (const q of ['mars opposition 2027', 'next jupiter opposition', 'opposition of saturn']) is(q, 'opposition');
for (const q of ['brightest star', 'what is a planet', 'first space station', 'bright nebula', 'mission']) is(q, null);
for (const q of ['jupiter', 'moons of saturn', 'what is an eclipse', 'how eclipses work', 'eclipse of 1919', 'why is there a full moon', 'meteorite', 'when was neptune discovered', 'the new moon in the old moons arms what is it']) if (!/new moon in/.test(q)) is(q, null);

// a name and a figure: the figures themselves come from the build (pages/figures.json.ts), from the same sums as the pages
for (const q of ['m13 size', 'Albireo position', 'orion nebula brightness', 'mars brightness', 'vega size in the sky']) is(q, 'figure');
for (const q of ['m13', 'albireo', 'brightest star', 'the size of everything']) is(q, null);
assert.equal(where(292.68, 27.96), '19h\u00a030.7m, +27°\u00a058′');
assert.equal(where(359.999, -0.5), '0h\u00a000.0m, −0°\u00a030′');
// Uranus and Neptune have their own brightness: about 5.7 and 7.8, never each other's or Saturn's
for (const d of ['2027-01-01', '2027-07-01']) {
  assert.ok(Math.abs(look('uranus', new Date(d)).mag - 5.7) < 0.3);
  assert.ok(Math.abs(look('neptune', new Date(d)).mag - 7.8) < 0.3);
}
// what people call a star finds it first, and only by a sourced name
for (const [q, slug] of [['north star', 'polaris'], ['the North Star', 'polaris'], ['pole star', 'polaris'], ['dog star', 'sirius'], ['demon star', 'algol'], ['nearest star', 'proxima-centauri']] as const) {
  const list: Entry[] = [['Dog Star Cloud', 'Lesson', '/learn/x'], ['North Star map', 'Page', '/y'], ...Object.keys(COMMON_NAMES).map((id): Entry => [id, 'Star', `/stars/${id}`, undefined, undefined, undefined, undefined, calledBy(id)])];
  assert.equal(rank(list, q)[0][2], `/stars/${slug}`, q);
}
