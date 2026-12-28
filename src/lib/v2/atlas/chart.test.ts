// Run with: npm run test:atlas
import { allBodies } from '../../../data/bodies/index';
import type { KeplerOrbit } from './types';
import { dotAt, fitsOn, pointAt, fmtDays, fmtKm, fmtWidth, orbitArcs, orbitD, orbitPoints, reachKm, scaleBar, sortIntoFamilies, tiltDeg, topView, viewAbove } from './chart';
import { plates } from './plates';
import { groups, shown, solarSystem } from './plates/solar-system';
import { AU_KM, fmtAu, fmtYears, isPlanet, planetOrbit } from './sun';
import { keplerPosition } from './kepler';
import { landmarks } from './landmarks';
import { bodyMarks, landmarkMarks, layout, readLength, RULES, spread, TOP } from './ruler';
import { positionAU } from '../../orbit';
import { sheetOf, type World } from './sheet';
import { misread, crossed, GROW, linesOn, placesOn, reach, SAME, settle, SIZE, SPECKS, tailOf, widthOf, writeNames, type Box } from './settle';
import previews from '../../../data/atlas-preview-names.json';
import { moonCount } from '../../../data/moon-counts';
import moonFile from '../../../data/bodies/moons.json';
import { readdirSync, readFileSync } from 'node:fs';
import { NEXT, nextFor } from '../margin/next';
import { chainFor, LADDER, pick, PLACE_NAMES, type MarginData } from '../margin/pick';
import { places } from './places';
import { LY_PER_PC, R, R0_PC, armAngle, clusters, dotPath, groupGalaxies, limits, milkyWay, mistaken, modelOnPage, nearStars, onPage, skyStars, webGalaxies } from './deep';
import { inStep, lists as smallLists, offChart, shown as smallShown, smallBodiesPlate } from './plates/small-bodies';
import { smallBodies, smallSpread } from '../../../data/bodies/index';

// A few lines of test harness, so the project needs no test library.
const failed: string[] = [];
function test(name: string, fn: () => void) {
  try { fn(); console.log(`ok    ${name}`); } catch (e) { failed.push(name); console.log(`FAIL  ${name}\n      ${(e as Error).message}`); }
}
const assert = {
  ok(cond: unknown, msg = 'expected a true value') { if (!cond) throw new Error(msg); },
  equal(a: unknown, b: unknown, msg?: string) { if (a !== b) throw new Error(msg ?? `${String(a)} is not ${String(b)}`); },
  deepEqual(a: unknown, b: unknown, msg?: string) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(msg ?? `${JSON.stringify(a)} is not ${JSON.stringify(b)}`); },
  match(s: string, re: RegExp, msg?: string) { if (!re.test(s)) throw new Error(msg ?? `${s.slice(0, 60)} does not match ${re}`); },
};

const JD_2026 = 2461354.5; // 10 Nov 2026
const moon = (id: string) => {
  const b = allBodies.find((x) => x.id === id);
  if (!b || b.orbit.type !== 'kepler') throw new Error(`no orbit for ${id}`);
  return b.orbit as KeplerOrbit;
};
const jovian = allBodies.filter((b) => b.parent === 'jupiter' && b.orbit.type === 'kepler') as { id: string; orbit: KeplerOrbit }[];

// Positions from JPL Horizons (centre 500@599, ecliptic J2000, km), fetched 10 Nov 2026.
const HORIZONS: Record<string, { jd: number; km: [number, number, number] }[]> = {
  io: [
    { jd: 2451545.0, km: [399714.236329573, 129266.6509466162, 10663.25607327993] },
    { jd: 2457174.5, km: [328313.0062391441, 267029.2960555992, 14460.14164805682] },
    { jd: 2461354.5, km: [227607.3008472865, -353614.1081689099, -9535.785606883117] },
  ],
  callisto: [
    { jd: 2451545.0, km: [325079.7306331359, 1852260.033701718, 64754.7663980982] },
    { jd: 2457174.5, km: [-1844676.30853182, -438228.9294755807, -38798.52052139633] },
    { jd: 2461354.5, km: [1869054.023694535, 14969.98183567033, 25615.81129143457] },
  ],
  himalia: [
    { jd: 2451545.0, km: [-4919977.604526566, 8938733.453115566, 4851926.082559068] },
    { jd: 2457174.5, km: [-1763707.617734628, -12007308.07309014, -3784382.382631406] },
    { jd: 2461354.5, km: [-10526427.43219885, 346263.6856838295, 3389252.309648047] },
  ],
};

test('a dot lands where JPL Horizons puts the moon', () => {
  // allowed miss, in drawing units of a plate that just holds the orbit (880 units across)
  const allowed: Record<string, number> = { io: 1, callisto: 2, himalia: 25 };
  for (const [id, rows] of Object.entries(HORIZONS)) {
    const o = moon(id);
    const p = topView('jupiter', o.aKm * (1 + o.e) * 1.05);
    for (const r of rows) {
      const [x, y] = dotAt(p, o, r.jd);
      const [hx, hy] = p.project(...r.km);
      const miss = Math.hypot(x - hx, y - hy);
      assert.ok(miss < allowed[id], `${id} at JD ${r.jd}: ${miss.toFixed(2)} units out`);
    }
  }
});

test('the view is from above the north pole: usual-way moons go anticlockwise on the page', () => {
  const turn = (id: string) => {
    const o = moon(id), p = topView('jupiter', o.aKm * 2);
    const [x0, y0] = dotAt(p, o, JD_2026), [x1, y1] = dotAt(p, o, JD_2026 + o.periodDays / 100);
    return x0 * y1 - y0 * x1; // negative is anticlockwise when y runs down the page
  };
  for (const id of ['io', 'europa', 'ganymede', 'callisto', 'himalia']) assert.ok(turn(id) < 0, `${id} should go anticlockwise`);
  for (const id of ['carme', 'ananke', 'pasiphae']) assert.ok(turn(id) > 0, `${id} should go clockwise`);
});

test('the great moons lie in the plane of the page and at their true distance', () => {
  for (const id of ['io', 'europa', 'ganymede', 'callisto']) {
    const o = moon(id);
    assert.ok(tiltDeg(o, 'jupiter', JD_2026) < 1, `${id} tilt`);
    const p = topView('jupiter', 2_000_000);
    const [x, y] = dotAt(p, o, JD_2026);
    const km = Math.hypot(x, y) * p.kmPerUnit;
    assert.ok(Math.abs(km - o.aKm) < o.aKm * (o.e + 0.002), `${id} drawn ${Math.round(km)} km out, orbit ${o.aKm}`);
  }
  assert.ok(tiltDeg(moon('carme'), 'jupiter', JD_2026) > 150);
});

test('every dot sits on its own orbit line', () => {
  for (const b of jovian) {
    const p = topView('jupiter', b.orbit.aKm * (1 + b.orbit.e) * 1.05);
    const [x, y] = dotAt(p, b.orbit, JD_2026);
    const pts = orbitPoints(p, b.orbit, JD_2026, 720);
    const near = Math.min(...pts.map(([a, c]) => Math.hypot(a - x, c - y)));
    assert.ok(near < 2, `${b.id} is ${near.toFixed(2)} units off its line`);
  }
});

test('orbit paths are closed and inside the plate', () => {
  const spec = plates.jupiter;
  const fams = sortIntoFamilies(jovian, spec.families, 'jupiter', JD_2026);
  for (const f of spec.figures) {
    const p = topView('jupiter', f.spanKm);
    for (const fam of f.families) for (const b of fams.get(fam)!) {
      const d = orbitD(p, b.orbit, JD_2026);
      assert.match(d, /^M-?[\d.]+ -?[\d.]+L.*Z$/);
      for (const [x, y] of orbitPoints(p, b.orbit, JD_2026)) assert.ok(Math.abs(x) <= p.half && Math.abs(y) <= p.half, `${b.id} leaves figure ${f.id}`);
    }
  }
});

test('every moon of Jupiter is in exactly one family and on at least one figure', () => {
  const spec = plates.jupiter;
  const fams = sortIntoFamilies(jovian, spec.families, 'jupiter', JD_2026);
  const total = [...fams.values()].reduce((n, l) => n + l.length, 0);
  assert.equal(total, jovian.length);
  assert.equal(total, 115);
  const drawn = new Set(spec.figures.flatMap((f) => f.families));
  for (const f of spec.families) assert.ok(drawn.has(f.id), `family ${f.id} is on no figure`);
  assert.deepEqual(Object.fromEntries([...fams].map(([k, v]) => [k, v.length])), { 'ring-moons': 4, galilean: 4, themisto: 1, himalia: 11, carpo: 2, valetudo: 1, ananke: 29, carme: 41, pasiphae: 22 });
  for (const f of spec.figures) for (const id of f.names) {
    assert.ok(f.families.some((fam) => fams.get(fam)!.some((b) => b.id === id)), `${id} is named on figure ${f.id} but not drawn there`);
  }
});

test('every plate: each moon in one family, every family drawn, every orbit inside its drawing, every name on a drawn moon', () => {
  const expected: Record<string, number> = { earth: 1, mars: 2, jupiter: 115, saturn: 292, uranus: 29, neptune: 16, pluto: 5, orcus: 1, haumea: 2, quaoar: 1, makemake: 1, gonggong: 1, eris: 1 };
  for (const [id, spec] of Object.entries(plates)) {
    const moons = allBodies.filter((b) => b.parent === id && b.orbit.type === 'kepler') as { id: string; orbit: KeplerOrbit }[];
    assert.equal(moons.length, expected[id], `${id} has ${moons.length} moons`);
    for (const m of moons) assert.ok(m.orbit.aKm > 0 && m.orbit.e >= 0 && m.orbit.e < 1, `${m.id} has a broken orbit`);
    const fams = sortIntoFamilies(moons, spec.families, id, JD_2026);
    assert.equal([...fams.values()].reduce((n, l) => n + l.length, 0), moons.length);
    const drawn = new Set(spec.figures.flatMap((f) => f.families));
    for (const f of spec.families) { assert.ok(drawn.has(f.id), `${id}: family ${f.id} is on no drawing`); assert.ok(fams.get(f.id)!.length > 0, `${id}: family ${f.id} is empty`); }
    const shown = new Set<string>();
    for (const f of spec.figures) {
      const p = topView(id, f.spanKm, 440, f.view);
      const here = f.families.flatMap((fam) => fams.get(fam)!).filter((b) => fitsOn(p, b.orbit, JD_2026));
      for (const b of here) shown.add(b.id);
      for (const b of here) for (const [x, y] of orbitPoints(p, b.orbit, JD_2026, 90)) assert.ok(Math.abs(x) <= p.half && Math.abs(y) <= p.half, `${b.id} leaves ${id} drawing ${f.id}`);
      for (const name of f.names) assert.ok(here.some((b) => b.id === name), `${name} is named on ${id} drawing ${f.id} but not drawn there`);
      if (f.marks) assert.ok(spec.figures.some((g) => g.id === f.marks), `${id} drawing ${f.id} marks a drawing that does not exist`);
    }
    for (const m of moons) assert.ok(shown.has(m.id), `${m.id} is on no drawing of ${id}`);
  }
});

test('a path drawn as an ellipse is the same path as the points of the orbit', () => {
  // walks the two arcs as SVG does: the radii grow together until they reach, so the middle of the ends is the centre
  const off = (d: string, at: [number, number][]) => {
    const n = d.match(/-?[\d.]+/g)!.map(Number), [x0, y0, rx, ry, turn, , , x1, y1] = n, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, a = (turn * Math.PI) / 180;
    const flat = (x: number, y: number) => [(x * Math.cos(a) + y * Math.sin(a)) / rx, (y * Math.cos(a) - x * Math.sin(a)) / ry];
    const grow = Math.hypot(...flat(x0 - cx, y0 - cy));
    return Math.max(...at.map(([x, y]) => { const r = Math.hypot(...flat(x - cx, y - cy)) / grow; return Math.abs(r - 1) * Math.hypot(x - cx, y - cy); }));
  };
  for (const [id, spec] of Object.entries(plates)) if (id !== 'earth') for (const f of spec.figures) {
    const p = topView(id, f.spanKm, 440, f.view);
    for (const b of allBodies) if (b.parent === id && b.orbit.type === 'kepler' && fitsOn(p, b.orbit, JD_2026)) {
      const miss = off(orbitArcs(p, b.orbit, JD_2026), orbitPoints(p, b.orbit, JD_2026, 90));
      assert.ok(miss < 0.6, `${b.id} on ${id} ${f.id}: the arcs are ${miss.toFixed(2)} units off the orbit`);
    }
  }
});

test('every name on every chart stands right beside its own world, nearest to it, off every other world and name, on every day of a year', () => {
  const around = (id: string) => { const b = allBodies.find((x) => x.id === id)!; return { id, name: b.name, seen: b.seen, tilt: 0, placed: true, orbit: isPlanet(id) ? planetOrbit(id, JD_2026) : (b.orbit as KeplerOrbit), meanRadiusKm: b.meanRadiusKm }; };
  const charts = [{ spec: solarSystem, of: (f: string) => shown[f].map(around) }, { spec: smallBodiesPlate, of: (f: string) => smallShown[f].map(around) }, ...Object.values(plates).map((spec) => ({ spec, of: (f: string) => { const fig = spec.figures.find((x) => x.id === f)!, p = topView(spec.parent, fig.spanKm, 440, fig.view); const fams = sortIntoFamilies(allBodies.filter((b) => b.parent === spec.parent && b.orbit.type === 'kepler').map((b) => ({ id: b.id, name: b.name, seen: b.seen, tilt: 0, meanRadiusKm: b.meanRadiusKm, orbit: b.orbit as KeplerOrbit })), spec.families, spec.parent, JD_2026); return fig.families.flatMap((x) => fams.get(x)!).filter((b) => fitsOn(p, b.orbit, JD_2026)); } }))];
  let looked = 0, written = 0, wanted = 0, clean = 0, pictures = 0, pictured = 0;
  const bad: string[] = [], always = new Set(solarSystem.figures.find((f) => f.id === 'outer')!.names);
  for (const { spec, of } of charts) for (const f of spec.figures) {
    const worlds = of(f.id) as World[], s = sheetOf(spec, f, worlds, new Set(worlds.map((w) => w.id)), JD_2026), orbits = Object.fromEntries(worlds.map((w) => [w.id, w.orbit])), marked = new Set(s.data.names.wide.filter((n) => n.marked).map((n) => n.id));
    for (let day = 0; day < 365; day += 7.137) {
      const jd = JD_2026 + day, lines = linesOn(s.plate, s.data, worlds.map((w) => w.orbit), jd), at = placesOn(s.plate, s.data, orbits, s.dots.map(({ w }) => w.id), jd);
      for (const [kind, size] of [['wide', SIZE.wide], ['small', SIZE.small], ['small', 38]] as const) {
        const names = writeNames(s.plate, s.data, kind, size, at, lines), where = `${spec.parent} ${f.id} ${kind} ${size} day ${Math.round(day)}`;
        looked++; wanted += s.data.names[kind].length; written += Object.keys(names).length;
        if (spec === solarSystem && f.id === 'outer' && size < 38) for (const n of s.data.names[kind]) if (always.has(n.id) && !names[n.id]) bad.push(`${n.id} has no name on ${where}`);
        // the one moon shown as a picture among Saturn's far moons
        if (s.data.crowd) for (const pic of s.dots.filter((d) => d.pic)) { if (names[pic.w.id]) pictured += Number(kind === 'wide'); else for (const [id, n] of Object.entries(names)) if (reach(n.box, ...at[pic.w.id]) - pic.r < size) bad.push(`the name ${id} stands by ${pic.w.id}, which has none, on ${where}`); if (kind === 'wide') pictures++; }
        for (const [id, n] of Object.entries(names)) {
          const away = (w: string) => reach(n.box, ...at[w]) - (s.data.r[w] ?? s.data.dot) * (s.data.crowd ? 1 : GROW[kind]), own = away(id);
          const disc = (w: string) => ({ id: w, x: at[w][0], y: at[w][1], r: (s.data.r[w] ?? s.data.dot) * (s.data.crowd ? 1 : GROW[kind]) });
          if (own > 21) bad.push(`${id} is ${own.toFixed(0)} from its name on ${where}`);
          for (const w of Object.keys(at)) if (w !== id && Math.hypot(at[w][0] - at[id][0], at[w][1] - at[id][1]) >= SAME && (away(w) <= own || (!(marked.has(id) && disc(w).r < disc(id).r * SPECKS) && misread(n.box, disc(id), disc(w))))) bad.push(`the name ${id} could be read as ${w}'s on ${where}`);
          for (const [other, m] of Object.entries(names)) if (other > id && n.box[0] < m.box[2] && n.box[2] > m.box[0] && n.box[1] < m.box[3] && n.box[3] > m.box[1]) bad.push(`${id} and ${other} overlap on ${where}`);
          if (!crossed(n.box, lines)) clean++;
        }
      }
    }
  }
  assert.ok(looked > 4000, `only ${looked} looked at`);
  assert.ok(pictures > 40 && pictured > pictures * 0.6, `the pictured moon is named ${pictured} times for ${pictures} days`);
  assert.ok(written > wanted * 0.9, `${wanted - written} of ${wanted} names left off`);
  assert.ok(clean > written * 0.5, `only ${clean} of ${written} names on clear ground`);
  assert.equal(bad.length, 0, `${bad.length}: ${bad.slice(0, 12).join('; ')}`);
});

test('the small charts on the Atlas front: every name stands beside the world it belongs to', () => {
  for (const [id, sets] of Object.entries(previews)) for (const { size, names, discs, others } of sets) {
    assert.ok(names.length >= 2, `${id} has only ${names.length} names`);
    for (const [name, x, y] of names as [string, number, number][]) {
      const w = widthOf(name, size) / 2, box: Box = [x - w, y - size * 0.67, x + w, y + tailOf(name, size)], away = (d: number[]) => reach(box, d[0], d[1]) - d[2];
      const own = (discs as Record<string, number[]>)[name];
      assert.ok(own && away(own) < 26, `${name} on ${id} is ${own ? away(own).toFixed(0) : 'nowhere near'} from its world`);
      const disc = (d: number[]) => ({ id: '', x: d[0], y: d[1], r: d[2] });
      for (const d of [...Object.entries(discs as Record<string, number[]>).filter(([other]) => other !== name).map(([, d]) => d), ...others]) if (!(name === 'The Sun' && d[2] < own[2] * SPECKS)) assert.ok(away(d) > away(own) && !misread(box, disc(own), disc(d)), `${name} on ${id} at ${size} could be read as the name of the world at ${d}`);
    }
  }
});

test('moons are counted from one place, and the count includes the ones with no path to draw', () => {
  const none = (moonFile as unknown as { withoutOrbit: { parent: string }[] }).withoutOrbit;
  for (const b of allBodies) assert.equal(moonCount(b.id), allBodies.filter((m) => m.kind === 'moon' && m.parent === b.id).length + none.filter((m) => m.parent === b.id).length, `${b.id}: moonCount says ${moonCount(b.id)}`);
  assert.equal(moonCount('saturn'), 293);
  // no page may count the drawn moons itself: that is how one page said 292 and another 293
  const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(`${dir}/${e.name}`) : /\.(astro|ts)$/.test(e.name) && !e.name.endsWith('.test.ts') ? [`${dir}/${e.name}`] : []));
  for (const f of files('src')) assert.ok(!/allBodies\.filter\(\((\w+)\) => \1\.parent === [\w.[\]]+\)\.length/.test(readFileSync(f, 'utf8')), `${f} counts moons itself: use moonCount() from src/data/moon-counts.ts`);
});

test('a width known no better than a tenth says "about"', () => {
  assert.equal(fmtWidth(19.65, 2.95), 'about 39 km');
  assert.equal(fmtWidth(28.9, 0.4), '57.8 km');
  assert.equal(fmtWidth(0.33, 0.06), 'about 0.66 km');
  assert.equal(fmtWidth(2574.76), '5,150 km');
});

test('tilt: Uranus, on its side, still has flat close moons; its far moons are measured from the plane of the planets', () => {
  assert.ok(tiltDeg(moon('titania'), 'uranus', JD_2026) < 1);
  assert.ok(tiltDeg(moon('margaret'), 'uranus', JD_2026) < 90, 'Margaret goes the usual way');
  assert.ok(tiltDeg(moon('sycorax'), 'uranus', JD_2026) > 90, 'Sycorax goes backwards');
  assert.ok(tiltDeg(moon('triton'), 'neptune', JD_2026) > 150, 'Triton goes backwards');
  assert.ok(Math.abs(tiltDeg(moon('moon'), 'earth', JD_2026) - 5.1) < 0.3, 'the Moon is tilted about 5 degrees to the plane of the planets');
});

test('scale bars and figures read plainly', () => {
  assert.deepEqual(scaleBar(4659, 220), { km: 1_000_000, units: 1_000_000 / 4659 });
  assert.equal(scaleBar(527, 220).km, 100_000);
  assert.equal(scaleBar(80_682, 220).km, 10_000_000);
  assert.equal(fmtKm(421_800), '421,800 km');
  assert.equal(fmtKm(1_070_400), '1.07 million km');
  assert.equal(fmtKm(23_463_200), '23.5 million km');
  assert.equal(fmtDays(1.769), '42.5 hours');
  assert.equal(fmtDays(16.69), '16.69 days');
  assert.equal(fmtDays(743.6), '744 days');
  assert.ok(reachKm([moon('pasiphae')]) > 30_000_000);
});

test('planets: the atlas orbit follows the site\'s own planet positions for twenty years either way', () => {
  for (const id of ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']) {
    const o = planetOrbit(id, JD_2026);
    for (const days of [0, 400, -400, 7305, -7305]) {
      const k = keplerPosition(o, 'sun', JD_2026 + days), a = positionAU(id, (JD_2026 + days - 2451545) / 36525);
      const off = Math.hypot(k[0] - a[0] * AU_KM, k[1] - a[1] * AU_KM, k[2] - a[2] * AU_KM) / o.aKm;
      assert.ok(off < 2e-4, `${id} is ${(off * 57.3).toFixed(3)} degrees out after ${days} days`);
    }
  }
});

test('planets: on 10 November the Earth is where the calendar says, with the Sun at longitude 228', () => {
  const k = keplerPosition(planetOrbit('earth', JD_2026), 'sun', JD_2026);
  const lon = ((Math.atan2(k[1], k[0]) * 180) / Math.PI + 360) % 360;
  assert.ok(Math.abs(lon - 48) < 1.5, `Earth at longitude ${lon.toFixed(1)}`);
  assert.ok(Math.abs(Math.hypot(k[0], k[1], k[2]) / AU_KM - 0.990) < 0.004, 'and a little inside one au, as it is in November');
});

test('Solar System plates: every world is in one list and on a drawing, and nothing leaves a frame', () => {
  const worlds = allBodies.filter((b) => b.parent === 'sun' && (b.kind === 'planet' || b.kind === 'dwarf'));
  assert.equal(worlds.length, 17);
  const orbitOf = (id: string) => (isPlanet(id) ? planetOrbit(id, JD_2026) : moon(id));
  for (const w of worlds) {
    assert.equal(groups.filter((g) => g.ids.includes(w.id)).length, 1, `${w.id} should be in exactly one list`);
    assert.ok(Object.values(shown).some((ids) => ids.includes(w.id)), `${w.id} is on no drawing`);
  }
  assert.equal(groups.flatMap((g) => g.ids).length, 17, 'no list names a world that is not in the data');
  for (const f of solarSystem.figures) {
    const p = topView('sun', f.spanKm, 440, f.view, f.centreKm);
    for (const id of shown[f.id]) assert.ok(fitsOn(p, orbitOf(id), JD_2026), `${id} leaves drawing ${f.id}`);
    for (const id of f.names) assert.ok(shown[f.id].includes(id), `${id} is named on drawing ${f.id} but not drawn there`);
    for (const id of shown[f.id]) if (id !== 'neptune' || f.id !== 'sedna') assert.ok(f.names.includes(id), `${id} has no name on drawing ${f.id}`);
    if (f.marks) assert.ok(solarSystem.figures.some((g) => g.id === f.marks));
  }
});

test('an off-centre drawing moves everything together', () => {
  const o = planetOrbit('neptune', JD_2026);
  const a = topView('sun', 76 * AU_KM, 440, 'ecliptic'), b = topView('sun', 76 * AU_KM, 440, 'ecliptic', [19 * AU_KM, -38 * AU_KM]);
  assert.deepEqual(b.origin.map(Math.round), [-110, 220]);
  const [ax, ay] = dotAt(a, o, JD_2026), [bx, by] = dotAt(b, o, JD_2026);
  assert.ok(Math.abs(bx - ax + 110) < 1e-6 && Math.abs(by - ay - 220) < 1e-6);
  // a bearing is measured from the Sun, not from the middle of the page
  const [px, py] = pointAt(b, o, JD_2026, 90);
  assert.ok(px > b.origin[0] && Math.abs(py - b.origin[1]) < 4, 'bearing 90 is straight to the right of the Sun');
});

test('distances and years round the Sun read plainly', () => {
  assert.equal(fmtAu(0.387098 * AU_KM), '0.387 au');
  assert.equal(fmtAu(5.2 * AU_KM), '5.20 au');
  assert.equal(fmtAu(543.7 * AU_KM), '544 au');
  assert.equal(fmtYears(87.97), '88 days');
  assert.equal(fmtYears(4332.6), '11.9 years');
  assert.equal(fmtYears(60190), '165 years');
  assert.equal(fmtKm(4_498_400_000), '4.5 billion km');
  assert.equal(fmtKm(778_500_000), '779 million km');
});

test('landmarks: what the reader sees agrees with where the mark is put', () => {
  assert.equal(new Set(landmarks.map((l) => l.id)).size, landmarks.length, 'two landmarks share an id');
  for (const l of landmarks) {
    const said = readLength(l.value);
    assert.ok(said !== null, `${l.id}: no length in "${l.value}"`);
    assert.ok(Math.abs(Math.log10(said! / l.metres)) < 0.02, `${l.id}: says ${l.value} but is put at ${l.metres.toPrecision(4)} m`);
    assert.ok(l.metres >= 1 && Math.log10(l.metres) < TOP, `${l.id} is off the ruler`);
    assert.match(l.source.url, /^https:\/\//, `${l.id} has no source`);
    assert.ok(l.note.length > 30 && !/[—–]/.test(l.note + l.name + l.value), `${l.id}: note too short, or a dash crept in`);
  }
});

test('ruler: the rules are in order and each says the length it stands at', () => {
  for (let k = 0; k < RULES.length; k++) {
    if (k > 0) assert.ok(RULES[k].at > RULES[k - 1].at);
    assert.ok(Math.abs(Math.log10(readLength(RULES[k].unit)!) - RULES[k].at) < 1e-9, `${RULES[k].unit} is at ${RULES[k].at}`);
  }
  assert.ok(Math.abs(RULES[16].at - 15.976) < 0.001, 'a light year is 9.46e15 m');
});

test('ruler: labels spread apart by the least movement', () => {
  assert.deepEqual(spread([1, 5], [1, 1], 0, 10), [1, 5]);
  assert.deepEqual(spread([5, 5], [1, 1], 0, 10), [4.5, 5.5]);
  assert.deepEqual(spread([0.2, 0.3], [1, 1], 0, 10), [0.5, 1.5]);
  assert.deepEqual(spread([9.9, 9.95], [1, 2], 0, 10), [7.5, 9]);
  assert.equal(spread([1, 2, 3], [1, 1, 1], 0, 2.5), null);
});

test('ruler: nothing touches, nothing is lost, and the planets and landmarks are always written', () => {
  const marks = [...landmarkMarks(), ...bodyMarks(allBodies, JD_2026)];
  assert.equal(new Set(marks.map((m) => m.id)).size, marks.length, 'two marks share an id');
  for (const opt of [{ columns: 2 as const, slot: 1.65 / 16, tall: 2.6 / 16, under: 1.8 / 16, maxShift: 0.3 }, { columns: 1 as const, slot: 1.65 / 24, tall: 2.6 / 24, under: 2.9 / 24, maxShift: 0.3 }]) {
    const out = layout(marks, RULES, opt);
    assert.equal(out.placed.length + out.more.reduce((n, m) => n + m.count, 0), marks.length, 'every mark is written or counted');
    for (const m of marks) if (m.rank <= 1) assert.ok(out.placed.some((p) => p.id === m.id), `${m.id} is not written with ${opt.columns} columns`);
    const h = (lines: number) => (lines === 2 ? opt.tall : opt.slot);
    for (let c = 0; c < opt.columns; c++) {
      const col = [
        ...out.placed.filter((p) => p.column === c).map((p) => ({ id: p.id, top: p.at - h(p.lines) / 2, bottom: p.at + h(p.lines) / 2 })),
        ...out.more.filter((m) => m.column === c).map((m) => ({ id: m.text, top: m.at - opt.slot / 2, bottom: m.at + opt.slot / 2 })),
        ...RULES.map((r) => ({ id: r.unit, top: r.at, bottom: r.at + opt.under })),
      ].sort((a, b) => a.top - b.top);
      for (let i = 1; i < col.length; i++) assert.ok(col[i].top >= col[i - 1].bottom - 1e-9, `${col[i - 1].id} and ${col[i].id} touch`);
    }
    for (const p of out.placed) if (p.rank > 1) assert.ok(Math.abs(p.at - p.y) <= opt.maxShift + 1e-9, `${p.id} is moved too far`);
    for (const p of out.placed) assert.ok(p.rank < 4, 'unmeasured moons are counted, not written');
  }
  const earth = marks.find((m) => m.id === 'earth-orbit')!;
  assert.ok(Math.abs(earth.metres - 1.496e11) < 1e9 && earth.value === '1.00 au');
  assert.equal(marks.find((m) => m.id === 'moon-width')!.value, '3,475 km wide');
});

test('dwarf-planet moons: seen from above its own orbit a moon keeps its true distance, and the usual way round is anticlockwise', () => {
  for (const id of ['dysnomia', 'vanth', 'hiiaka', 'weywot']) {
    const b = allBodies.find((x) => x.id === id)!, o = b.orbit as KeplerOrbit;
    const p = topView(b.parent!, o.aKm * 1.4, 440, viewAbove(o));
    const pts = orbitPoints(p, o, JD_2026, 90);
    for (const [x, y] of pts) {
      const km = Math.hypot(x, y) * p.kmPerUnit;
      assert.ok(km > o.aKm * (1 - o.e) * 0.995 && km < o.aKm * (1 + o.e) * 1.005, `${id} drawn ${Math.round(km)} km out`);
    }
    const [x0, y0] = dotAt(p, o, JD_2026), [x1, y1] = dotAt(p, o, JD_2026 + o.periodDays / 50);
    const turn = x0 * y1 - y0 * x1; // page y runs downwards, so anticlockwise is negative
    assert.ok(o.iDeg > 90 ? turn > 0 : turn < 0, `${id} goes round the wrong way on the page`);
  }
});

test('dwarf-planet moons: five are placed from JPL positions, and the two with no known direction are not', () => {
  const far = allBodies.filter((b) => b.kind === 'moon' && ['orcus', 'haumea', 'quaoar', 'makemake', 'gonggong', 'eris'].includes(b.parent!));
  assert.equal(far.length, 7);
  assert.deepEqual(far.filter((b) => (b.orbit as KeplerOrbit).fit).map((b) => b.id).sort(), ['dysnomia', 'hiiaka', 'namaka', 'vanth', 'weywot']);
  for (const b of far.filter((x) => !(x.orbit as KeplerOrbit).fit)) assert.ok(b.orientationUnknown && b.orbitNote, `${b.id} must say its direction is unknown`);
  for (const b of far) assert.ok(b.sources.length > 0 && !b.sources.some((s) => s.url.includes('/sats/')), `${b.id} must not cite the planetary satellite tables`);
});

// ---- the guide's choice of what to show (margin/pick.ts)
const whoIs = (id: string) => allBodies.find((b) => b.id === id);
const sample: MarginData = {
  strands: { moons: 'Moons', planets: 'Planets', stars: 'Stars' },
  lessons: [
    { id: 'what-a-star-is', title: 'What a star is', strand: 'stars', summary: '', target: 'sun', terms: ['fusion'] },
    { id: 'tides', title: 'Tides', strand: 'moons', summary: '', target: 'io', terms: ['tide', 'orbit'] },
    { id: 'gas-giants', title: 'Gas giants', strand: 'planets', summary: '', target: 'jupiter', terms: ['orbit'] },
  ],
  facts: [
    { id: 'f-jupiter', text: '', about: ['jupiter'], basis: 'measured', source: { label: '', url: '' } },
    { id: 'f-io-second', text: '', about: ['jupiter', 'io'], basis: 'measured', source: { label: '', url: '' } },
    { id: 'f-io', text: '', about: ['io'], basis: 'measured', source: { label: '', url: '' } },
    { id: 'f-mars', text: '', about: ['mars'], basis: 'measured', source: { label: '', url: '' } },
  ],
  terms: [{ id: 'tide', term: 'Tide', short: '' }, { id: 'orbit', term: 'Orbit', short: '' }, { id: 'fusion', term: 'Fusion', short: '' }],
};

test('the guide: close to a moon, the moon comes first, then its planet, then the Solar System', () => {
  assert.deepEqual(chainFor({ near: 'io', band: 'orbit', km: 500 }, whoIs), ['io', 'jupiter', 'sun', 'solar-system']);
  assert.deepEqual(chainFor({ near: 'io', band: 'system', km: 7e8 }, whoIs)[0], 'solar-system');
  assert.deepEqual(chainFor({ near: 'neptune', band: 'galactic', km: 1e17 }, whoIs)[0], 'milky-way');
});

test('the guide: facts about the place come first and nothing from elsewhere gets in', () => {
  const got = pick({ near: 'io', band: 'orbit', km: 500 }, sample, whoIs);
  assert.equal(got.subject, 'io');
  assert.deepEqual(got.facts.map((f) => f.id), ['f-io', 'f-io-second']);
  assert.deepEqual(got.wider.map((f) => f.id), ['f-jupiter']);
  assert.deepEqual(got.lessons.map((l) => l.id), ['tides', 'gas-giants', 'what-a-star-is']);
  assert.deepEqual(got.terms.map((t) => t.id), ['tide', 'orbit', 'fusion']);
  assert.ok(![...got.facts, ...got.wider].some((f) => f.id === 'f-mars'));
});

test('the guide: a place with nothing written about it gives empty lists, not an error', () => {
  const got = pick({ near: 'sedna', band: 'orbit', km: 900 }, { ...sample, facts: [], lessons: [] }, whoIs);
  assert.equal(got.subject, 'sedna');
  assert.equal(got.facts.length + got.lessons.length + got.terms.length, 0);
});

test('small bodies: every one is in a list, on a drawing or excused, inside its frame and named', () => {
  assert.equal(smallBodies.length, 28);
  const orbitOf = (id: string) => (isPlanet(id) ? planetOrbit(id, JD_2026) : (allBodies.find((b) => b.id === id)!.orbit as KeplerOrbit));
  for (const b of smallBodies) {
    assert.equal(Object.values(smallLists).flat().flatMap((l) => l.ids).filter((id) => id === b.id).length, 1, `${b.id} should be in exactly one list`);
    assert.ok(!!offChart[b.id] !== Object.values(smallShown).some((l) => l.includes(b.id)), `${b.id} must be on a drawing or excused, not both or neither`);
    const o = orbitOf(b.id);
    assert.ok(o.aKm > 0 && o.e >= 0 && o.e < 1 && o.periodDays > 0, `${b.id} has a broken orbit`);
    // Kepler's third law: years squared is au cubed, for anything going round the Sun
    assert.ok(Math.abs((o.periodDays / 365.25) ** 2 / (o.aKm / AU_KM) ** 3 - 1) < 0.01, `${b.id}: period and size of orbit disagree`);
  }
  for (const f of smallBodiesPlate.figures) {
    const p = topView('sun', f.spanKm, 440, f.view, f.centreKm);
    for (const id of smallShown[f.id]) assert.ok(fitsOn(p, orbitOf(id), JD_2026), `${id} leaves drawing ${f.id}`);
    for (const id of smallShown[f.id]) assert.ok(f.names.includes(id), `${id} has no name on drawing ${f.id}`);
    for (const id of f.names) assert.ok(smallShown[f.id].includes(id), `${id} is named on ${f.id} but not drawn`);
  }
});

test('small bodies: Halley was nearest the Sun in February 1986 and is far out and going backwards now', () => {
  const o = allBodies.find((b) => b.id === 'halley')!.orbit as KeplerOrbit;
  const at = (jd: number) => Math.hypot(...keplerPosition(o, 'sun', jd)) / AU_KM;
  // 9 February 1986; JPL's elements for Halley date from 1968 and give 0.575 au for its nearest, against the 0.587 au of 1986
  assert.ok(Math.abs(at(2446470.5) - (o.aKm * (1 - o.e)) / AU_KM) < 0.002 && at(2446470.5) < 0.6, `Halley at perihelion: ${at(2446470.5).toFixed(3)} au`);
  assert.ok(at(JD_2026) > 34 && at(JD_2026) < 35.3, `Halley in 2026: ${at(JD_2026).toFixed(1)} au`);
  assert.ok(o.iDeg > 90);
});

test('small bodies: the count has gaps where Jupiter says and a pile where Neptune says', () => {
  const s = smallSpread.inner, at = (au: number) => s.counts[Math.round((au - s.fromAu) / s.stepAu - 0.5)];
  const J = planetOrbit('jupiter', JD_2026).aKm / AU_KM, N = planetOrbit('neptune', JD_2026).aKm / AU_KM;
  assert.ok(Math.abs(inStep(J, 3, 1) - 2.50) < 0.01 && Math.abs(inStep(J, 2, 1) - 3.28) < 0.01 && Math.abs(inStep(N, 2, 3) - 39.4) < 0.1);
  for (const [p, q] of [[3, 1], [5, 2], [2, 1]]) { const g = inStep(J, p, q); assert.ok(at(g) < 0.25 * Math.max(at(g - 0.08), at(g + 0.08)), `no gap at ${p}:${q}`); }
  const o = smallSpread.outer, k = Math.floor((inStep(N, 2, 3) - o.fromAu) / o.stepAu);
  assert.ok(Math.max(o.counts[k - 1], o.counts[k], o.counts[k + 1]) > 3 * o.counts[k - 5], 'no pile of bodies in step with Neptune');
  assert.ok(smallSpread.counted > 1_000_000);
});

test('the guide: every place the engine can name far from any world has a name and a subject', () => {
  for (const id of ['solar-system', 'oort-cloud', 'neighbourhood', 'night-sky', 'milky-way', 'local-group', 'cosmic-web', 'cmb']) {
    assert.ok(PLACE_NAMES[id], `${id} has no name`);
    for (const band of ['system', 'interstellar', 'galactic', 'cosmic'] as const) {
      const got = pick({ near: id, band, km: 1e12 }, sample, whoIs);
      assert.equal(got.subject, id, `${id} in band ${band} is not its own subject`);
    }
  }
});

test('the places beyond the worlds: one list, in the engine’s order, each saying what is measured and crediting its data', () => {
  assert.deepEqual(places.map((p) => p.id), LADDER);
  for (const p of places) {
    assert.equal(p.name, PLACE_NAMES[p.id]);
    assert.ok(p.what.length > 20 && p.drawn.length > 40, `${p.id} does not say what is drawn there`);
    assert.equal(p.model, /\bmodels?\b/.test(p.drawn), `${p.id}: the model flag and the words disagree`);
    for (const c of p.credits) assert.match(c.url, /^https:\/\//);
  }
  // the four data sets the 3D view is built from are each credited somewhere
  const credited = places.flatMap((p) => p.credits.map((c) => c.label)).join(' ');
  for (const need of ['HYG', 'McConnachie 2012', 'Sloan Digital Sky Survey', 'WMAP']) assert.ok(credited.includes(need), `${need} is not credited`);
  assert.ok(places.find((p) => p.id === 'neighbourhood')!.credits[0].licence, 'the star catalogue’s licence is not given');
  // a place leads to the one beyond it and the one inside it
  assert.deepEqual(chainFor({ near: 'milky-way', band: 'galactic', km: 1e18 }, whoIs), ['milky-way', 'local-group', 'night-sky']);
  assert.deepEqual(chainFor({ near: 'cmb', band: 'cosmic', km: 1e24 }, whoIs), ['cmb', 'cosmic-web']);
});

const near = (got: number, want: number, within: number) => assert.ok(Math.abs(got - want) <= within, `${got} is not within ${within} of ${want}`);

test('the stars: the nearest are where everyone agrees they are, and none is outside the chart', () => {
  const by = (n: string) => nearStars.find((s) => s.name === n)!;
  near(by('Proxima Centauri').ly, 4.25, 0.05);
  near(by('Sirius').ly, 8.6, 0.1);
  near(by("Barnard's Star").ly, 5.96, 0.05);
  assert.ok(nearStars.every((s) => s.ly <= limits.nearLy && s.ly > 4));
  assert.ok(nearStars.length > 90 && nearStars.length < 160, `${nearStars.length} stars within 20 light years`);
  for (let i = 1; i < nearStars.length; i++) assert.ok(nearStars[i].ly >= nearStars[i - 1].ly - 0.01, 'not in order of distance');
  // Sirius is the brightest star in our sky; in true light given out Altair and Procyon are its only rivals this close
  assert.ok(by('Sirius').absMag < by('Procyon').absMag && by('Procyon').absMag < by('Proxima Centauri').absMag);
});

test('the stars: about five thousand can be seen by eye, and most are within a thousand light years', () => {
  assert.ok(skyStars.length > 4500 && skyStars.length < 5500, `${skyStars.length} naked-eye stars`);
  const d = skyStars.map((p) => Math.hypot(p[0], p[1], p[2])).sort((a, b) => a - b);
  assert.ok(d[Math.floor(d.length / 2)] < 400, 'half the naked-eye stars are not within 400 light years');
  assert.ok(d[Math.floor(d.length * 0.9)] < 1500);
});

test('the charts beyond: up the page is towards the centre of the galaxy, and the Sun is below the centre of the model', () => {
  const [x, y] = onPage([10, 0, 0], 20);
  near(x, 0, 1e-9); near(y, -R / 2, 1e-9);
  assert.ok(onPage([0, 10, 0], 20)[0] < 0, 'the way the Sun is going should be to the left');
  const sun = modelOnPage(R0_PC, 0, 20000);
  near(sun[0], 0, 1e-9); assert.ok(sun[1] > 0);
  // the two views agree: the centre is R0 above the Sun on a Sun-centred chart
  near(onPage([R0_PC, 0, 0], 20000)[1], -sun[1], 1e-9);
});

test('the Milky Way model: the main arms leave the ends of the bar and the Local arm passes the Sun', () => {
  const bar = (milkyWay.bar.angleDeg * Math.PI) / 180;
  const starts = milkyWay.arms.map((a) => (a.theta0Deg * Math.PI) / 180);
  const wrap = (t: number) => Math.abs(t - 2 * Math.PI * Math.round(t / (2 * Math.PI)));
  assert.ok(starts.some((t) => wrap(t - bar) < 1e-6) && starts.some((t) => wrap(t - bar - Math.PI) < 1e-6));
  assert.ok(milkyWay.arms.every((a) => a.r0 < milkyWay.bar.halfPc && a.rMax <= milkyWay.discPc));
  // an arm winds outward: further out, further round
  assert.ok(armAngle(0, 3400, 8000) > armAngle(0, 3400, 4000));
  const k = Math.tan((milkyWay.pitchDeg * Math.PI) / 180), l = milkyWay.local;
  near(l.r0 * Math.exp(k * (0 - -Math.log(l.throughPc / l.r0) / k)), l.throughPc, 1e-6);
  assert.ok(Math.abs(l.throughPc - R0_PC) < 500);
});

test('the galaxies: Andromeda, the Magellanic Clouds and Virgo are where they should be', () => {
  const g = (n: string) => groupGalaxies.find((x) => x.name === n)!;
  near((g('Andromeda').kpc * 1000 * LY_PER_PC) / 1e6, 2.55, 0.1);
  near(g('LMC').kpc, 50, 3); near(g('SMC').kpc, 61, 3);
  assert.ok(g('LMC').p[2] < 0 && g('SMC').p[2] < 0, 'the Magellanic Clouds are south of the disc');
  assert.equal(groupGalaxies.length, 26);
  // the Coma Cluster is a real crowd in the data: several times more galaxies within 4 Mpc of it than in an average patch that near
  const coma = clusters.find((c) => c.name === 'Coma Cluster')!;
  assert.ok(coma.inSlab && Math.hypot(coma.x, coma.y) > 80 && Math.hypot(coma.x, coma.y) < 100);
  const round = (cx: number, cy: number) => webGalaxies.filter(([x, y]) => Math.hypot(x - cx, y - cy) < 4).length;
  // the average is taken over a whole ring of the same distance, unmapped sky included, so it is a low bar: a real cluster still clears it by a wide margin
  const ring = webGalaxies.filter(([x, y]) => Math.abs(Math.hypot(x, y) - Math.hypot(coma.x, coma.y)) < 10);
  const average = ring.length * (Math.PI * 16) / (Math.PI * ((Math.hypot(coma.x, coma.y) + 10) ** 2 - (Math.hypot(coma.x, coma.y) - 10) ** 2));
  assert.ok(round(coma.x, coma.y) > 3 * average, `${round(coma.x, coma.y)} near Coma against ${average.toFixed(0)} on average`);
  assert.ok(webGalaxies.every(([x, y]) => Math.hypot(x, y) <= limits.webMpc + 0.1));
  assert.ok(webGalaxies.length > 8000 && webGalaxies.length < limits.webAll / 2);
});

test('the charts beyond: dots outside the frame are not drawn, and no two names overlap', () => {
  assert.equal(dotPath([[0, 0], [R + 5, 0]]), 'M0.0 0.0h0');
  const pts = [{ x: 0, y: 0, r: 4, text: 'Alpha' }, { x: 30, y: 0, r: 4, text: 'Beta' }, { x: 12, y: 25, r: 4, text: 'Gamma' }];
  const at = settle(pts.map((p) => ({ id: p.text, name: p.text })), pts.map((p) => ({ ...p, id: p.text })), { size: 18, edge: 455, lines: [] }), boxes = Object.values(at).map((p) => p.box);
  assert.ok(boxes.length > 0, 'no name found room');
  for (const p of boxes) for (const q of boxes) if (p !== q) assert.ok(!(p[0] < q[2] && p[2] > q[0] && p[1] < q[3] && p[3] > q[1]), 'two names overlap');
});

console.log(failed.length ? `\n${failed.length} failed` : '\nall passed');
if (failed.length) throw new Error(`${failed.length} atlas tests failed`);

// ---- "where to next" (margin/next.ts)
test('where to next: every suggested place exists and is not the place it is suggested from', () => {
  const known = new Set([...allBodies.map((b) => b.id), ...LADDER]);
  for (const [from, list] of Object.entries(NEXT)) {
    assert.ok(known.has(from), `${from} is not a body or a scale place`);
    assert.ok(list.length >= 1, `${from} has no suggestions`);
    for (const n of list) {
      assert.ok(known.has(n.target), `${from}: ${n.target} is not a body or a scale place`);
      assert.ok(n.target !== from, `${from} suggests itself`);
      assert.ok(n.why.length > 20 && !n.why.includes('!'), `${from} -> ${n.target}: the reason is missing or shouts`);
    }
  }
});

test('where to next: the nearest subject with a list wins, and the visitor is never sent where they already are', () => {
  const all = () => true;
  const overIo = nextFor(chainFor({ near: 'io', band: 'orbit', km: 500 }, whoIs), 'io', all);
  assert.ok(overIo.length >= 2 && overIo.every((n) => n.target !== 'io'));
  assert.ok(overIo.some((n) => n.target === 'europa'));
  // a moon with no list of its own falls back to its planet's
  const overAmalthea = nextFor(['amalthea', 'jupiter', 'sun', 'solar-system'], 'amalthea', all);
  assert.ok(overAmalthea.some((n) => n.target === 'europa'));
  // places the 3D view cannot place are left out
  assert.equal(nextFor(['jupiter'], 'jupiter', () => false).length, 0);
  assert.ok(nextFor(['jupiter'], 'europa', all).every((n) => n.target !== 'europa'));
  assert.equal(nextFor(['nowhere'], 'nowhere', all).length, 0);
});

test('a star name does not stand over a larger star that could be taken for its own', () => {
  // Barnard's Star, and the larger star beside it on the chart of 20 light years
  const own = { x: -60.8, y: -101.2, r: 2.7, id: '' }, larger = { x: -124.7, y: -97.5, r: 3.2, id: '' }, w = widthOf("Barnard's Star", 23);
  assert.ok(mistaken([-114.6 - w / 2, -123.3, -114.6 + w / 2, -107.9], own, [larger], 23), 'centred over the larger star');
  assert.ok(!mistaken([-67.5 - w, -108.8, -67.5, -93.4], own, [larger], 23), 'ending at its own star');
});
