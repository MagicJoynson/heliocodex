// Run with: npm run test:sky
// Checks the sky sums against worked examples in Meeus, "Astronomical Algorithms" (2nd ed.), and
// against places read from JPL Horizons (noted beside each).
import { cuts, lineTo, meets, placeNames } from './names';
import { moonPlace } from './moon';
import { compareAll, comparePairs } from './compare';
import { draw, isAbout, plan, say } from './compare-draw';
import { evening } from './evening';
import { nextSeen, seenAt, tonightAt, tonightWords, whichEvening } from './tonight';
import { planetLine } from './planet-tonight';
import { upcoming } from './upcoming';
import { eclipseLine, eventSky, outing, seenFrom, LONDON } from './event-sky';
import { wayOf } from './words';
import { hidden, solarSeen, whole } from './answers';
import shadows from '../../data/eclipse-shadows.json';
import { SKY } from './event-sky-files';
import { chooseSights, nextSight, whenSaid } from './sights';
import { moment, toSky, planetFromEarth, sunFromEarth, moonSky, fromEquator2000, type Vec } from './place';
import { centuriesSinceJ2000 } from '../orbit';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { pageStars, properStars } from './starlist';
import { MODERN, LY_PER_PC, fmtLy, sunsAcross, starRadiusAu, reach } from './star';
import SIZES from '../../data/star-sizes.json';
import RADII from '../../data/star-radii.json';
import { widthInWords } from '../v2/engine/star-size';
import { wayWords } from '../v2/way';
import { seedOf, chance } from '../v2/engine/planet-seed';

const failed: string[] = [];
function test(name: string, fn: () => void) {
  try { fn(); console.log(`ok    ${name}`); } catch (e) { failed.push(name); console.log(`FAIL  ${name}\n      ${(e as Error).message}`); }
}
function near(got: number, want: number, within: number, what: string) {
  if (!(Math.abs(got - want) <= within)) throw new Error(`${what}: got ${got.toFixed(4)}, wanted ${want} within ${within}`);
}
const RAD = Math.PI / 180;
/** Right ascension and declination of the date, degrees, from a direction in the ecliptic frame of 2000. */
export function raDec(v: Vec, date: Date): [number, number] {
  // looking from the north pole at Greenwich sidereal time zero puts right ascension on the bearing
  const m = moment(date, 90, 0), s = toSky(v, m);
  return [(((m.lst / RAD + 180 - s.azDeg) % 360) + 360) % 360, s.altDeg];
}

test('Moon: Meeus example 47.a, 12 April 1992 at 0h', () => {
  const p = moonPlace((2448724.5 - 2451545) / 36525);
  near(p.lonDeg, 133.162655, 0.03, 'longitude');
  near(p.latDeg, -3.229126, 0.02, 'latitude');
  near(p.km, 368409.7, 60, 'distance');
});

test('Sidereal time: Meeus example 12.b, 10 April 1987 at 19:21 UT', () => {
  const m = moment(new Date(Date.UTC(1987, 3, 10, 19, 21, 0)), 0, 0);
  near(m.lst / RAD, 128.7378734, 0.001, 'Greenwich sidereal time');
});

test('A star: Polaris stays within a degree of the pole', () => {
  // Polaris, J2000: RA 2h 31m 49s, Dec +89° 15' 51"
  const ra = 37.954 * RAD, dec = 89.264 * RAD, e = 23.4392911 * RAD;
  const q: Vec = [Math.cos(dec) * Math.cos(ra), Math.cos(dec) * Math.sin(ra), Math.sin(dec)];
  const v: Vec = [q[0], q[1] * Math.cos(e) + q[2] * Math.sin(e), -q[1] * Math.sin(e) + q[2] * Math.cos(e)];
  const s = toSky(v, moment(new Date(Date.UTC(2026, 10, 11, 21, 0, 0)), 53.48, -2.24));
  near(s.altDeg, 53.48, 0.75, 'height of Polaris from Manchester');
  if (!(s.azDeg < 2 || s.azDeg > 358)) throw new Error(`Polaris bearing ${s.azDeg}`);
});

// JPL Horizons, observer at 53.48° N, 2.24° W, 11 November 2026 at 21:00 UT, apparent azimuth and
// elevation (quantity 4), read on 11 November 2026.
const HORIZONS: Record<string, [number, number]> = {
  venus: [336.38344, -45.424221], mars: [36.74414, -14.294237], jupiter: [36.241067, -16.185922], saturn: [173.411271, 37.338442],
};
const WHEN = new Date(Date.UTC(2026, 10, 11, 21, 0, 0)), HERE = moment(WHEN, 53.48, -2.24);

test('Planets: within a fifth of a degree of JPL Horizons', () => {
  for (const [id, [az, alt]] of Object.entries(HORIZONS)) {
    const s = toSky(planetFromEarth(id, centuriesSinceJ2000(WHEN)).dir, HERE);
    near(s.azDeg, az, 0.2, `${id} bearing`); near(s.altDeg, alt, 0.2, `${id} height`);
  }
});

test('The Sun: within a tenth of a degree of JPL Horizons', () => {
  const s = toSky(sunFromEarth(centuriesSinceJ2000(WHEN)), HERE);
  near(s.azDeg, 300.054032, 0.1, 'bearing'); near(s.altDeg, -41.00757, 0.1, 'height');
});

test('The Moon from the ground: within a tenth of a degree of JPL Horizons, and 6 per cent lit', () => {
  const s = moonSky(HERE);
  near(s.azDeg, 265.43318, 0.1, 'bearing'); near(s.altDeg, -32.415736, 0.1, 'height');
  near(s.lit * 100, 6.23528, 0.5, 'lit per cent');
});

test('Stars with a corrected distance are drawn in 3D where their page says they are', () => {
  const bin = readFileSync('public/data/deep/stars.bin');
  for (const [slug, m] of Object.entries(MODERN)) {
    const s = pageStars().find((p) => p.slug === slug); if (!s) throw new Error(`${slug}: no star page`);
    const r = Math.hypot(bin.readFloatLE(s.index * 20), bin.readFloatLE(s.index * 20 + 4), bin.readFloatLE(s.index * 20 + 8));
    near(r, m.pc, m.pc * 0.002, `${slug} 3D distance in parsecs`);
  }
});

// Prose that says how far a named star is must agree with the star's own page (to rounding), so a figure cannot drift
// from one place to another. The first "N light years" within 70 characters after a star's name is the one checked.
test('Distances in lessons, facts, glossary and 3D captions match the star pages', () => {
  const walk = (d: string): string[] => readdirSync(d).flatMap((n) => { const p = `${d}/${n}`; return statSync(p).isDirectory() ? walk(p) : /\.(md|yaml|ts)$/.test(p) && !/\.test\./.test(p) ? [p] : []; });
  const stars = pageStars().filter((s) => s.proper && s.proper.length > 3).map((s) => ({ name: s.proper, ly: s.distPc * LY_PER_PC }));
  const names = stars.map((s) => s.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const re = new RegExp(`(?<![A-Za-z])(${names})(?![A-Za-z])[^.\\n]{0,70}?(\\d[\\d,]*(?:\\.\\d+)?) light[- ]years`, 'g');
  const bad: string[] = [];
  for (const file of [...walk('src/content'), ...walk('src/lib/learn')]) {
    for (const m of readFileSync(file, 'utf8').matchAll(re)) {
      const star = stars.find((s) => s.name === m[1])!, said = parseFloat(m[2].replace(/,/g, ''));
      if (Math.abs(said - star.ly) / star.ly > 0.02 && !(said >= 8 && Math.abs(said - star.ly) <= 0.5)) bad.push(`${file}: ${m[1]} says ${said}, its page says ${star.ly.toFixed(1)}`);
    }
  }
  if (bad.length) throw new Error(bad.join('\n'));
});


// ---- Sky this week (week.ts) ----
import { events, moonLit, planetLook, sunAt, localMidnight, day, SHOWERS } from './week';
const at = (s: string) => new Date(s);
const find = (list: ReturnType<typeof events>, title: string) => list.find((e) => e.title === title);

test('Week: Moon phases fall within 15 minutes of USNO times (New 2025-11-20 06:47 UT, Full 2025-12-04 23:14 UT)', () => {
  const e = events(at('2025-11-15T00:00:00Z'), at('2025-12-08T00:00:00Z'));
  near(find(e, 'New Moon')!.at.getTime() / 60000, at('2025-11-20T06:47:00Z').getTime() / 60000, 15, 'new moon (minutes)');
  near(find(e, 'Full Moon')!.at.getTime() / 60000, at('2025-12-04T23:14:00Z').getTime() / 60000, 15, 'full moon (minutes)');
});
test('Week: oppositions land within a day of the almanac (Mars 2025-01-16, Saturn 2025-09-21, Jupiter 2026-01-10)', () => {
  for (const [id, when, from, to] of [['Mars', '2025-01-16T00:00:00Z', '2025-01-01', '2025-02-01'], ['Saturn', '2025-09-21T00:00:00Z', '2025-09-05', '2025-10-05'], ['Jupiter', '2026-01-10T00:00:00Z', '2025-12-28', '2026-01-25']]) {
    const e = find(events(at(from), at(to)), `${id} at opposition`);
    if (!e) throw new Error(`no ${id} opposition found`);
    near(e.at.getTime() / 86400000, at(when).getTime() / 86400000, 1.5, `${id} opposition (days)`);
  }
});
test('Week: Venus greatest elongation west 2025-06-01 (45.9 degrees) within two days', () => {
  const e = find(events(at('2025-05-20'), at('2025-06-15')), 'Venus at greatest elongation west');
  if (!e) throw new Error('not found');
  near(e.at.getTime() / 86400000, at('2025-06-01T00:00:00Z').getTime() / 86400000, 2.5, 'days');
  near(planetLook('venus', e.at).elongDeg, 45.9, 0.5, 'elongation');
});
test('Week: brightness of the planets is in the right range', () => {
  near(planetLook('venus', at('2025-06-01')).mag, -4.2, 0.4, 'Venus');
  near(planetLook('jupiter', at('2025-12-07')).mag, -2.7, 0.3, 'Jupiter at opposition');
  near(planetLook('mars', at('2025-01-16')).mag, -1.4, 0.3, 'Mars at opposition');
  near(planetLook('saturn', at('2025-09-21')).mag, 0.7, 0.5, 'Saturn');
});
test('Week: the solstice is on 21 Dec 2025 at about 15:03 UT', () => {
  const e = find(events(at('2025-12-18'), at('2025-12-24')), 'December solstice')!;
  near(e.at.getTime() / 60000, at('2025-12-21T15:03:00Z').getTime() / 60000, 30, 'minutes');
});
test('Week: the equinoxes and solstices fall within fifteen minutes of USNO (2026: Mar 20 14:46, Jun 21 08:24, Sep 23 00:05, Dec 21 20:50 UT)', () => {
  for (const [name, when] of [['March equinox', '2026-03-20T14:46:00Z'], ['June solstice', '2026-06-21T08:24:00Z'], ['September equinox', '2026-09-23T00:05:00Z'], ['December solstice', '2026-12-21T20:50:00Z']]) {
    const e = find(events(new Date(new Date(when).getTime() - 3 * 86400000), new Date(new Date(when).getTime() + 3 * 86400000)), name);
    if (!e) throw new Error(`${name} not found`);
    near(e.at.getTime() / 60000, new Date(when).getTime() / 60000, 15, name);
  }
});
test('Week: Geminids 2026 within 3 hours of the IMO (14 Dec, about 14h UT) and Leonids 2026 near 17 Nov 23h UT', () => {
  const g = sunAt(SHOWERS.find((s) => s.name === 'Geminids')!.peakLon, at('2026-12-01')).getTime();
  near(g / 3600000, at('2026-12-14T14:00:00Z').getTime() / 3600000, 3, 'Geminids (hours)');
  const l = sunAt(SHOWERS.find((s) => s.name === 'Leonids')!.peakLon, at('2026-11-01')).getTime();
  near(l / 3600000, at('2026-11-17T23:45:00Z').getTime() / 3600000, 3, 'Leonids (hours)');
});
test('Week: London sunrise and sunset on 21 Dec 2025 are about 08:04 and 15:53 GMT', () => {
  const d = day(localMidnight(at('2025-12-21T12:00:00Z'), 'Europe/London'), 51.51, -0.13);
  near(d.sunrise!.getUTCHours() * 60 + d.sunrise!.getUTCMinutes(), 8 * 60 + 4, 4, 'sunrise');
  near(d.sunset!.getUTCHours() * 60 + d.sunset!.getUTCMinutes(), 15 * 60 + 53, 4, 'sunset');
});
test('Week: local midnight survives the clocks changing (London, 26 Oct 2025, 25 hours long)', () => {
  const a = localMidnight(at('2025-10-26T12:00:00Z'), 'Europe/London'), b = localMidnight(at('2025-10-26T12:00:00Z'), 'Europe/London', 1);
  near((b.getTime() - a.getTime()) / 3600000, 25, 0.001, 'hours');
});
test('Week: Moon lit fraction near 0 at new Moon and near 1 at full', () => {
  near(moonLit(at('2025-11-20T06:47:00Z')).lit, 0, 0.01, 'new'); near(moonLit(at('2025-12-04T23:14:00Z')).lit, 1, 0.01, 'full');
});
import { comingEvening, glance, moonLine, planetsLine, planetShort, topLine, planetRow, UP } from './glance';
import { moment as momentAt, toSky as skyOf, planetFromEarth as planetAt } from './place';
import { planetsWeek } from './week';
const hm = (d: Date) => d.toISOString().slice(11, 16);
test('Glance: London on the night of the new Moon (9 Dec 2026) is dark and moonless', () => {
  const g = glance(new Date('2026-12-09T12:00:00Z'), 51.5, -0.12, hm);
  if (g.tier !== 'dark' || g.moonlessHours < 3 || g.moon.lit > 0.05) throw new Error(JSON.stringify({ t: g.tier, h: g.moonlessHours, lit: g.moon.lit }));
});
test('Glance: London on the night of the full Moon (23 Dec 2026) is a Moon night', () => {
  const g = glance(new Date('2026-12-23T12:00:00Z'), 51.5, -0.12, hm);
  if (g.tier !== 'bright' || g.moon.lit < 0.95) throw new Error(JSON.stringify({ t: g.tier, h: g.moonlessHours, lit: g.moon.lit }));
});
test('Glance: Tromso at midsummer does not get dark', () => {
  const g = glance(new Date('2026-06-21T12:00:00Z'), 69.65, 18.96, hm);
  if (g.dark || g.tier !== 'light' || g.planets.length) throw new Error(JSON.stringify(g.tier));
});
test('Glance: where it never gets fully dark the verdict allows for what still shows', () => {
  const g = glance(new Date('2027-06-20T12:00:00Z'), 51.5, -0.12, hm), t = glance(new Date('2026-06-21T12:00:00Z'), 69.65, 18.96, hm);
  if (!/^It does not get properly dark here tonight, but .*the brightest stars still show\.$/.test(g.headline)) throw new Error(g.headline);
  if (g.planets.length === 0 && /planet/.test(g.headline)) throw new Error(g.headline);
  if (!t.headline.startsWith('It stays light here all night')) throw new Error(t.headline);
});
test('Glance: late in a Moon night it says when the coming evening is better', () => {
  // the Moon rises later each night after full: in the small hours of a moonlit night the next evening starts dark
  const found: string[] = [];
  for (let d = 0; d < 8; d++) {
    const from = new Date(Date.UTC(2026, 11, 26 + d, 4)), g = glance(from, 51.5, -0.12, hm), more = comingEvening(g, from, 51.5, -0.12, hm, 'Europe/London');
    if (more) found.push(more);
  }
  if (!found.length || !found.every((x) => /^ This evening is better: about [\d.]+ hours of dark sky with no Moon\.$/.test(x))) throw new Error(JSON.stringify(found));
  const noon = new Date('2026-12-28T12:00:00Z');
  if (comingEvening(glance(noon, 51.5, -0.12, hm), noon, 51.5, -0.12, hm, 'Europe/London')) throw new Error('said by day');
});
test('Glance: London in late June never gets fully dark, and still gives the Moon and planets for that night', () => {
  const from = at('2027-06-20T12:00:00Z'), g = glance(from, 51.5, -0.12, hm);
  const hours = (g.morning.getTime() - g.evening.getTime()) / 3600000;
  // the night is the coming one, not the eight hours after noon
  if (g.dark || !g.night || g.evening.getTime() - from.getTime() < 7 * 3600000 || hours > 7) throw new Error(`${g.evening.toISOString()} ${hours.toFixed(1)} h`);
  if (!g.planets.length || !moonLine(g, hm).includes('rises')) throw new Error(`${planetsLine(g)} | ${moonLine(g, hm)}`);
});
test('Glance: at Longyearbyen in June the Sun does not set, so nothing is said to rise or be up', () => {
  const g = glance(at('2027-06-20T12:00:00Z'), 78.22, 15.65, hm);
  if (g.night || g.dark || g.planets.length || !/^\d+% lit$/.test(moonLine(g, hm)) || planetsLine(g) !== 'Too much light to say.') throw new Error(`${planetsLine(g)} | ${moonLine(g, hm)}`);
});
test('Glance: planets already up are listed before those still to come', () => {
  const g = glance(at('2026-12-25T21:30:00Z'), 51.5, -0.12, hm);
  // Venus, brightest of all, comes last because it is not up until morning
  const wait = g.planets.map((p) => Math.max(0, p.from!.getTime() - g.evening.getTime() - 20 * 60000));
  if (g.planets.at(-1)?.name !== 'Venus' || wait.some((w, i) => i && w < wait[i - 1])) throw new Error(planetsLine(g));
});
test('Glance: Sydney just after astronomical dawn on the full Moon still gives one sensible night', () => {
  for (const t of ['2026-12-23T16:30:00Z', '2026-12-23T17:00:00Z', '2026-12-23T17:10:00Z', '2026-12-23T17:30:00Z']) {
    const from = new Date(t), g = glance(from, -33.87, 151.21, hm);
    const hours = (g.morning.getTime() - g.evening.getTime()) / 3600000;
    if (hours > 9 || g.evening.getTime() < from.getTime() - 1000 || g.tier === 'dark') throw new Error(`${t} ${hours.toFixed(1)} h, ${g.tier}`);
  }
});
// Home, the sky map and both halves of Sky this week must give one time for each planet (PR 402's release check)
test('Glance: every page gives each planet the same times, across places and seasons', () => {
  const places: [string, number, number, string][] = [['London', 51.5, -0.12, 'Europe/London'], ['Sydney', -33.87, 151.21, 'Australia/Sydney'], ['Honolulu', 21.31, -157.86, 'Pacific/Honolulu'], ['Tokyo', 35.68, 139.69, 'Asia/Tokyo'], ['Tromso', 69.65, 18.96, 'Europe/Oslo'], ['Longyearbyen', 78.22, 15.65, 'Arctic/Longyearbyen']];
  const dates = ['2026-12-26T18:00:00Z', '2026-12-26T04:44:00Z', '2027-03-28T17:05:00Z', '2027-06-21T12:00:00Z', '2027-07-15T21:00:00Z', '2027-09-15T10:00:00Z'];
  let checked = 0;
  for (const [name, lat, lon, zone] of places) for (const d of dates) {
    const clock = (x: Date) => x.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: zone });
    const from = at(d), g = glance(from, lat, lon, clock), where = `${name} ${d}`;
    const line = planetsLine(g), top = topLine(g, clock, false);
    // Home lists one short line a planet: it must keep every time the full words give, and nothing else
    for (const p of g.planets) { const t = (x: string) => (x.match(/\d\d:\d\d/g) ?? []).join(); if (t(planetShort(p)) !== t(p.text)) throw new Error(`${where}: home "${p.name} ${planetShort(p)}" | map "${p.text}"`); }
    if (g.night ? !top.includes(line) : !top.includes('does not get dark')) throw new Error(`${where}: ${top}`);
    for (const k of planetsWeek(from, lat, lon)) {
      const p = g.planets.find((x) => x.id === k.id), row = planetRow(g, k.id, k.mag, k.elongDeg, clock);
      const times = (t: string): string[] => t.match(/\d\d:\d\d/g) ?? [];
      if (!p) { if (times(row).length) throw new Error(`${where}: ${k.name} has a time only in its row: ${row}`); continue; }
      const extra = times(row).filter((t) => !times(p.text).includes(t) && t !== clock(p.from!));
      if (!row.toLowerCase().startsWith(p.text.toLowerCase()) || extra.length || !line.includes(`${p.name} ${p.text}`)) throw new Error(`${where}: ${p.name} row "${row}" | line "${line}"`);
      // and the time itself: ten degrees up then, and not ten minutes before unless the night had only just begun
      const alt = (x: number) => { const m = momentAt(new Date(x), lat, lon); return skyOf(planetAt(p.id, m.T).dir, m).altDeg; };
      if (alt(p.from!.getTime()) < UP || (p.from!.getTime() - g.evening.getTime() >= 10 * 60000 && alt(p.from!.getTime() - 10 * 60000) >= UP)) throw new Error(`${where}: ${p.name} from ${clock(p.from!)}`);
      checked++;
    }
  }
  if (checked < 40) throw new Error(`only ${checked} planet times were compared`);
});
test('Glance: the three pages take their planet words from here', () => {
  const src = (f: string) => readFileSync(f, 'utf8');
  const week = src('src/pages/sky/week.astro');
  if (!week.includes('topLine(night') || !week.includes('planetRow(night') || !src('src/components/Tonight.astro').includes('planetShort(q)') || !src('src/pages/sky.astro').includes('planetsLine(g)')) throw new Error('a page no longer takes its planet words from lib/sky/glance');
});
// every named star's link-preview card says the same distance as its page: the card's alt text is written beside the
// drawn card by scripts/build-star-share-images.py from the same formatter the page uses, so a stale alt means a stale card
test('star share cards give the same distance as the star pages', () => {
  const manifest = JSON.parse(readFileSync('src/data/share-images.json', 'utf8')) as Record<string, { src: string; alt: string; kind?: string }>;
  const bad: string[] = [];
  for (const s of properStars()) {
    const m = manifest['/stars/' + s.slug], want = `${fmtLy(s.distPc * LY_PER_PC)} light years away`;
    if (!m) bad.push(`${s.slug}: no card`);
    // a star that opens on a picture has that picture on its link, which gives no distance (scripts/check-link-cards.mjs reads those)
    else if (m.kind) { if (/light years away/.test(m.alt)) bad.push(`${s.slug}: a picture with a distance on it`); }
    else if (!m.alt.endsWith(', ' + want)) bad.push(`${s.slug}: card says "${m.alt.replace(/^.*, (?=[\d.,]+ light)/, '')}", page says "${want}"`);
  }
  if (bad.length) throw new Error(`${bad.length} cards differ, rerun python3 -I scripts/build-star-share-images.py and keep the changed ones:\n      ${bad.slice(0, 12).join('\n      ')}`);
});

// A star N Suns across has a radius of N Sun radii, N x 0.00465 au. The note "its surface would reach ..." once used half of that.
test('a star N Suns across reaches N x 0.00465 au, not half', () => {
  const sizes = SIZES as unknown as Record<string, [number, string, string]>;
  const au = (name: string) => {
    const s = properStars().find((x) => x.proper === name);
    if (!s || !s.hd || !sizes[String(s.hd)]) throw new Error(`${name}: no size on record`);
    return starRadiusAu(sunsAcross(sizes[String(s.hd)][0], s.distPc));
  };
  if (Math.abs(starRadiusAu(1) - 0.00465) > 0.00001) throw new Error(`one Sun across should be 0.00465 au, got ${starRadiusAu(1)}`);
  if (Math.abs(starRadiusAu(760) - 3.53) > 0.02) throw new Error(`760 Suns across should reach about 3.5 au, got ${starRadiusAu(760)}`);
  const bet = au('Betelgeuse'), ant = au('Antares');
  if (!(bet > 3 && bet < 4)) throw new Error(`Betelgeuse should reach 3 to 4 au, got ${bet.toFixed(2)}`);
  if (!(ant > 2.5 && ant < 4)) throw new Error(`Antares should reach 2.5 to 4 au, got ${ant.toFixed(2)}`);
  if (reach(bet) !== 'beyond Mars' || reach(ant) !== 'beyond Mars') throw new Error(`both lie beyond Mars and short of Jupiter: ${reach(bet)}, ${reach(ant)}`);
});
test('3D view: star-radii.json matches star-sizes.json (run node scripts/star-radii.mjs)', () => {
  const meta = JSON.parse(readFileSync('public/data/deep/stars-meta.json', 'utf8')) as { stars: [number, string, string, number, number | null, string, string, number][] };
  const radii = RADII as unknown as Record<string, [number, string]>, sizes = SIZES as unknown as Record<string, [number, string, string]>;
  let n = 0;
  for (const s of meta.stars) {
    const size = s[4] ? sizes[String(s[4])] : undefined;
    const byHip: Record<number, number> = { 70890: 0.141, 87937: 0.187 }; // measured, for stars with no HD number
    if (byHip[s[3]]) { n++; if (Math.abs((radii[s[0]]?.[0] ?? 0) - byHip[s[3]]) > 1e-6) throw new Error(`Hipparcos ${s[3]}: the measured radius is missing`); continue; }
    if (!size) continue;
    n++;
    const held = radii[s[0]];
    if (!held || held[1] !== size[1] || Math.abs(held[0] / sunsAcross(size[0], s[7]) - 1) > 0.002) throw new Error(`star ${s[0]}: the table does not match`);
  }
  if (n !== Object.keys(radii).length) throw new Error(`the table has ${Object.keys(radii).length} stars, the sizes give ${n}`);
});
test('3D view: the trip card never says you are further than the place you are flying to', () => {
  const AU = 149_597_870_700, LY = 9_460_730_472_580_800;
  const marks: [number, string][] = [[30.07 * AU, 'Neptune'], [100_000 * AU, 'the far edge of the Oort cloud'], [4.25 * LY, 'Proxima Centauri, the nearest star'], [8.6 * LY, 'Sirius']];
  const trips: [string, number][] = [['Neptune', 30.3 * AU], ['Proxima Centauri', 4.246 * LY], ['Sirius', 8.61 * LY]];
  for (const [to, end] of trips) for (let k = 0; k <= 1000; k++) {
    // to the stop, and a little past it, as when the view settles beside the place
    const way = wayWords(marks, AU, AU + (end * 1.001 - AU) * (k / 1000), end, to);
    if (way.includes(to)) throw new Error(`bound for ${to}, the card said${way}`);
  }
  const say = (at: number, from = AU, end = 100 * LY) => wayWords(marks, from, at, end, 'Vega');
  if (say(8.61 * LY) !== ' · further than Proxima Centauri, the nearest star') throw new Error(`barely past Sirius is not past it: ${say(8.61 * LY)}`);
  if (say(9 * LY) !== ' · further than Sirius') throw new Error(`well past Sirius: ${say(9 * LY)}`);
  if (say(2 * LY, 20 * LY, AU) !== ' · nearer than Proxima Centauri, the nearest star') throw new Error(`coming home: ${say(2 * LY, 20 * LY, AU)}`);
});
test('3D view: a star’s width against the Sun, in words', () => {
  const want: [number, boolean, string][] = [[0.141, false, 'about a seventh as wide as the Sun'], [0.187, false, 'about a fifth as wide as the Sun'], [1, false, 'about as wide as the Sun'], [1.7, false, '1.7 times as wide as the Sun'], [760, true, 'about 760 times as wide as the Sun'], [0.012, false, 'about 83 times narrower than the Sun']];
  for (const [n, about, words] of want) if (widthInWords(n, about) !== words) throw new Error(`${n}: ${widthInWords(n, about)}`);
});
test('3D view: no two planets beyond the Solar System are drawn from the same seed', () => {
  // add each new planet that gets a drawn look
  const names = [...'bcdefgh'].map((l) => `TRAPPIST-1 ${l}`).concat('Proxima b', 'Proxima d', '55 Cnc e', 'K2-141 b', '51 Peg b', 'HD 189733 b');
  const first = names.map((n) => chance(seedOf(n, 7))().toFixed(6));
  if (new Set(first).size !== names.length) throw new Error('two planets share a pattern');
});
test('3D view: a system you can fly to and its gold glint are in the same spot', () => {
  const glints = JSON.parse(readFileSync('public/data/deep/planet-systems.json', 'utf8')).systems as [string, number, number, number, number, number][];
  const EPS = (23.4392911 * Math.PI) / 180;
  for (const file of readdirSync('src/data/systems')) {
    const s = JSON.parse(readFileSync(`src/data/systems/${file}`, 'utf8')) as { name: string; catalogueName?: string; raDeg: number; decDeg: number; distancePc: number; planets: unknown[]; rings?: boolean; glint?: string; undrawn?: number };
    if (s.rings) continue; // not among the stars with known planets, so it has no gold glint
    const g = glints.find((x) => x[0] === (s.glint ?? s.catalogueName ?? s.name));
    if (!g) throw new Error(`${s.name}: no glint`);
    const a = (s.raDeg * Math.PI) / 180, d = (s.decDeg * Math.PI) / 180, x = Math.cos(d) * Math.cos(a), y = Math.cos(d) * Math.sin(a), z = Math.sin(d);
    const at = [x, -y * Math.sin(EPS) + z * Math.cos(EPS), -(y * Math.cos(EPS) + z * Math.sin(EPS))].map((v) => v * s.distancePc);
    if (at.some((v, i) => Math.abs(v - (g[i + 1] as number)) > 1e-5)) throw new Error(`${s.name}: the glint is at ${g.slice(1, 4)}, the system at ${at}`);
    if (g[4] !== s.planets.length + (s.undrawn ?? 0)) throw new Error(`${s.name}: the glint counts ${g[4]} planets, the view draws ${s.planets.length}`);
  }
});
test('sky map: names of crowded planets keep off each other, each other’s rings and lines', () => {
  const words = [['The Sun', 12, 22], ['The Moon', 13, 21], ['Venus', 8, 13], ['Mercury', 8, 13], ['Saturn', 8, 13], ['Neptune', 6.2, 11.2]] as const;
  const next = chance(20270802);
  let named = 0;
  for (let n = 0; n < 400; n++) {
    // six bodies within a patch far smaller than their names need
    const bodies = words.map(([t, disc, reach]) => ({ x: 130 + next() * 130, y: 300 + next() * 60, disc, reach, wide: t.length * 7.5 }));
    const spots = placeNames(bodies, (b) => (b[0] > 3 && b[2] < 387 && b[1] > 100 && b[3] < 480 ? 0 : null), () => true);
    named += spots.filter(Boolean).length;
    spots.forEach((s, i) => { if (!s) return; bodies.forEach((o, j) => {
      if (i === j) return;
      const near: [number, number] = [Math.max(s.box[0], Math.min(o.x, s.box[2])), Math.max(s.box[1], Math.min(o.y, s.box[3]))];
      if (Math.hypot(near[0] - o.x, near[1] - o.y) < o.disc) throw new Error(`crowd ${n}: ${words[i][0]} is written over ${words[j][0]}`);
      if (s.line && Math.hypot(o.x - bodies[i].x, o.y - bodies[i].y) > o.disc && lineTo(s.line, o.x, o.y) < o.disc) throw new Error(`crowd ${n}: the line to ${words[i][0]} runs through ${words[j][0]}`);
      const t = spots[j];
      if (t && meets(s.box, t.box)) throw new Error(`crowd ${n}: ${words[i][0]} meets ${words[j][0]}`);
      if (t && s.line && cuts(s.line, t.box)) throw new Error(`crowd ${n}: the line to ${words[i][0]} runs through the name of ${words[j][0]}`);
    }); });
  }
  if (named < 400 * 6 * 0.97) throw new Error(`only ${named} of 2,400 names were placed`);
});

test('Stars page: it opens on a dark sky', () => {
  const must = (ok: boolean, what: string) => { if (!ok) throw new Error(what); };
  const sunAlt = (d: Date, lat: number, lon: number) => { const m = moment(d, lat, lon); return toSky(sunFromEarth(m.T), m).altDeg; };
  // times are taken on the clock of whatever machine runs this, so only places near its own meridian are tried
  const lon = (-new Date(2026, 11, 25).getTimezoneOffset() / 60) * 15;
  const winter = evening(new Date(2026, 11, 25, 13), 51.5, lon);
  must(winter.kind === 'nine' && winter.at.getHours() === 21, 'December in London is dark at nine');
  const june = evening(new Date(2027, 5, 1, 13), 48, lon);
  must(june.kind === 'later' && sunAlt(june.at, 48, lon) < -12, 'June: the first dark time after nine');
  must(evening(new Date(2027, 5, 21, 13), 57, lon).kind === 'darkest', 'no properly dark sky in a northern June');
  must(evening(new Date(2027, 5, 21, 13), 70, lon).kind === 'light', 'midnight Sun');
});
// The opening of Sky this week: a sight that is still to come, said in words that fit the sky at that hour.
test('Sky this week opens on a sight to come, and says when in words that fit', () => {
  for (const [name, lat, lon, zone] of [['London', 51.5, -0.13, 'Europe/London'], ['Tromso', 69.65, 18.96, 'Europe/Oslo'], ['Sydney', -33.87, 151.2, 'Australia/Sydney'], ['Quito', -0.2, -78.5, 'America/Guayaquil']] as const) for (let k = 0; k < 40; k++) {
    const now = new Date(Date.UTC(2027, 0, 3 + k * 9, (k * 7) % 24)), p = { lat, lon, zone }, s = nextSight(now, p), where = `${name} ${now.toISOString()}`;
    if (!s?.look) throw new Error(`${where}: nothing in half a year`);
    const { from, until } = s.look, said = whenSaid(s, now, p), m = momentAt(from, lat, lon), sun = skyOf(sunFromEarth(m.T), m).altDeg;
    if (until <= now) throw new Error(`${where}: ${s.title} is over`);
    if (sun > -1 && !/daylight|Now/.test(said.day)) throw new Error(`${where}: ${s.title} "${said.day}" with the Sun at ${sun.toFixed(1)}`);
    if (sun <= -1 && said.day.includes('daylight')) throw new Error(`${where}: ${s.title} is called daylight in the dark`);
    if (said.soon && from.getTime() - now.getTime() > 36 * 3600000) throw new Error(`${where}: ${s.title} is called tonight's, ${from.toISOString()}`);
    // the best of tonight is never passed over for something later
    if (!said.soon && chooseSights(now, p).coming.some((x) => whenSaid(x, now, p).soon)) throw new Error(`${where}: tonight's sight was passed over`);
  }
});
// What a page says of a thing that has set, asked in the small hours: the coming night, looked at whole.
test('Tonight: a star that has set for this night is still up again the next evening', () => {
  const must = (ok: boolean, what: string) => { if (!ok) throw new Error(what); };
  const hm = (d: Date) => d.toISOString().slice(11, 16);
  const ask = (ra: number, dec: number, at: string, lat: number, lon: number) => {
    const now = new Date(at), dir = fromEquator2000(ra, dec), n = tonightAt(now, lat, lon), s = seenAt(n, dir, dec);
    return { s, words: tonightWords(n, s, 'there', hm), next: () => nextSeen(now, lat, lon, dir, dec) };
  };
  const sirius = [101.287, -16.716] as const;
  const london = ask(...sirius, '2026-12-28T04:20:00Z', 51.5, -0.12);
  must(london.s.again !== undefined && /^Not for the rest of this night from there, but up again (later )?this evening\./.test(london.words), `Sirius at 04:20 in December: ${london.words}`);
  must(london.next()!.getTime() < Date.parse('2026-12-29T00:00:00Z'), `Sirius is next seen that same evening, not ${london.next()!.toISOString()}`);
  // out of season: daylight hides it all night, and the date is months on
  const june = ask(...sirius, '2027-06-21T12:00:00Z', 51.5, -0.12);
  must(june.s.kind === 'day' && !june.s.again && /^Not tonight/.test(june.words), `Sirius in June: ${june.words}`);
  const back = june.next()!;
  must(back >= new Date('2027-08-15') && back < new Date('2027-11-01'), `Sirius comes back in the autumn, not ${back.toISOString()}`);
  // Polaris never sets from London, and Canopus never rises
  const pole = ask(37.95, 89.26, '2026-12-28T04:20:00Z', 51.5, -0.12);
  must(pole.s.kind === 'up' && pole.s.always && !pole.s.again, `Polaris: ${pole.words}`);
  const canopus = ask(95.988, -52.696, '2026-12-28T04:20:00Z', 51.5, -0.12);
  must(canopus.s.kind === 'never', `Canopus: ${canopus.words}`);
  // Sydney, 04:20 by its own clocks in March
  const sydney = ask(...sirius, '2027-03-15T17:20:00Z', -33.87, 151.21);
  must(sydney.s.again !== undefined && /up again (later )?this evening/.test(sydney.words), `Sirius from Sydney: ${sydney.words}`);
  must(whichEvening(new Date('2026-12-28T23:40:00Z'), -0.12) === 'tomorrow evening', 'before midnight the next evening is tomorrow');
  // 00:30 in London in July: by the clock it is already the 2nd, so the evening of the 2nd is this evening
  must(whichEvening(new Date('2027-07-01T23:30:00Z'), -0.12, 'Europe/London') === 'this evening', 'after midnight in summer time the coming evening is this one');
  must(whichEvening(new Date('2027-07-01T22:30:00Z'), -0.12, 'Europe/London') === 'tomorrow evening', 'at 23:30 in summer time the next evening is tomorrow');
});
test('Tonight: a planet that has set is not put off to another day', () => {
  const must = (ok: boolean, what: string) => { if (!ok) throw new Error(what); };
  const hm = (d: Date) => d.toISOString().slice(11, 16), here = { lat: 51.5, lon: -0.12, zone: 'Europe/London', from: 'London', guessed: false };
  const small = planetLine('saturn', new Date('2026-12-28T04:20:00Z'), here, hm);
  must(/^Not for the rest of this night from London\. This evening: /.test(small.long), small.long);
  const late = planetLine('saturn', new Date('2027-01-05T23:40:00Z'), here, hm);
  must(/^Not for the rest of this night from London\. Tomorrow evening: /.test(late.long), late.long);
});
test('Compare: the heading is true for any two stars, and "about" stands wherever a width is known no better than a tenth', () => {
  const must = (ok: boolean, what: string) => { if (!ok) throw new Error(what); }, of = (id: string) => compareAll.find((e) => e.id === id)!;
  const frames = [{ w: 390, h: 320, left: 0, phone: true }, { w: 1366, h: 700, left: 628, phone: false }, { w: 2560, h: 1200, left: 1178, phone: false }];
  let pairs = 0, close = 0;
  for (const [i, a] of compareAll.entries()) {
    must(isAbout(a) === (a.r > 0 && a.id !== 'sun' && (a.rUnc ? a.rUnc / a.r >= 0.1 : a.ly / LY_PER_PC > 59.98)), `${a.name}: the rule for "about"`);
    for (let j = i % 7; j < compareAll.length; j += 7) {
      const b = compareAll[j], s = say(a, b), t = s.title, back = say(b, a).title, both = `${a.name} and ${b.name}: "${t}"`, ratio = Math.max(a.r, b.r) / Math.min(a.r, b.r), rough = isAbout(a) || isAbout(b);
      pairs++;
      must(!/NaN|Infinity|undefined/.test(JSON.stringify(s)), both);
      if (a === b) { must(/^This is .* twice$/.test(t), both); continue; }
      if (!a.r || !b.r) { must(/no width on record|Neither of these/.test(t) && !/as wide/.test(t), both); continue; }
      const saysAlike = /about the same width$/.test(t);
      if (saysAlike) close++;
      must(saysAlike === (ratio < 1.05 || (rough && ratio < 1.1)), `${both} at ${ratio.toFixed(3)}`);
      if (saysAlike) continue;
      must(t === back, `${both} but the other way round "${back}"`);
      const [, wider, about, said] = t.match(/^(.*?) is (about )?([\d.,]+) times as wide as /)!;
      must(!!about === rough, `${both}: "about" ${rough ? 'missing' : 'not needed'}`);
      must(wider.toLowerCase() === (a.r > b.r ? a : b).name.toLowerCase(), `${both}: the wrong star is called wider`);
      near(Number(said.replace(/,/g, '')) / ratio, 1, 0.051, both);
      for (const e of [a, b]) { const cell = s.rows[0][e === a ? 1 : 2]; if (isAbout(e)) must(cell.startsWith('about ') && s.rows[1][e === a ? 1 : 2].startsWith('about '), `${both}: ${cell}`); }
      // drawn to one scale, with neither star over the other nor over the other's name
      for (const f of frames) {
        const p = plan(a, b, f), names = [p.hi, p.lo].map((e) => (e.name.length * p.type * 0.48) / 2), v = p.all, r = v.d / p.ratio / 2, apart = v.x < v.edge ? v.edge - v.x : v.x - v.edge - v.d;
        must(apart > Math.max(r, names[1]) - 1, `${both} at ${f.w}: ${apart.toFixed(0)} apart, ${Math.max(r, names[1]).toFixed(0)} wanted`);
        must(v.edge >= f.left && v.edge + v.d <= f.w + 0.5, `${both} at ${f.w}: off the drawing`);
        if (p.split) must(p.near.x + Math.max(p.near.d / p.ratio / 2, names[1]) < p.near.edge, `${both} at ${f.w}: the close view runs together`);
      }
    }
  }
  must(pairs > 40000 && close > 500, `only ${pairs} looked at, ${close} alike`);
  must(say(of('sun'), of('proxima-centauri')).title === 'The Sun is 6.9 times as wide as Proxima Centauri', 'the Sun and Proxima');
  must(say(of('sun'), of('betelgeuse')).title === 'Betelgeuse is about 760 times as wide as the Sun', 'the Sun and Betelgeuse');
  must(new Set(comparePairs.map(([a, b]) => say(a, b).title)).size === comparePairs.length, 'two pairs with a page say the same');
  must(!/NaN/.test(draw(plan(of('sun'), of('spica'), frames[0]), frames[0], 0)), 'a star with no width is drawn');
});

// Sky events: what can be seen from a place, and the drawing of it.
test('Sky events: a night is only offered where it can be seen, and is drawn from there', () => {
  const must = (ok: boolean, what: string) => { if (!ok) throw new Error(what); };
  const list = upcoming(new Date('2027-01-01T00:00:00Z'), new Date('2028-12-31T00:00:00Z')), sydney = { lat: -33.87, lon: 151.21, zone: 'Australia/Sydney', from: 'Sydney' }, tromso = { lat: 69.65, lon: 18.96, zone: 'Europe/Oslo', from: 'Tromsø' };
  const on = (day: string, title: string) => { const e = list.find((x) => x.at.toISOString().startsWith(day) && x.title.startsWith(title)); if (!e) throw new Error(`no ${title} on ${day}`); return e; };
  const australia = on('2028-07-22', 'Total solar'), egypt = on('2027-08-02', 'Total solar'), perseids = on('2028-08-1', 'Perseids'), pair = on('2027-05-07', 'Venus and Saturn'), july = on('2028-07-06', 'Partial lunar');
  must(seenFrom(australia, sydney).seen && !seenFrom(australia, LONDON).seen, 'the eclipse of July 2028 is Australia’s');
  must(seenFrom(egypt, LONDON).seen && !seenFrom(egypt, sydney).seen, 'the eclipse of August 2027 is part seen from London');
  must(seenFrom(july, sydney).seen && !seenFrom(july, LONDON).seen, 'the Moon is down in London on 6 July 2028');
  must(seenFrom(perseids, LONDON).seen && /does not rise there/.test(seenFrom(perseids, sydney).words), 'the Perseids are a northern shower');
  must(!seenFrom(pair, LONDON).seen && seenFrom(pair, sydney).seen, 'Venus and Saturn in May 2027 are too low from London');
  must(/dark enough/.test(seenFrom(on('2028-06-13', 'Venus and Mars'), tromso).words), 'no dark sky in Tromsø in June');
  // the first of August 2027: the Sun is part covered from London the next morning, and comes before Saturn in October
  const next = (p: typeof LONDON) => list.find((x) => x.at.getTime() > Date.parse('2027-08-01T12:00:00Z') && outing(x, p) && seenFrom(x, p).seen)!;
  must(next(LONDON) === egypt && outing(egypt, LONDON) === 'Partial eclipse of the Sun' && /^2 August\. .*deepest about 10:00\..*glasses/.test(eclipseLine(egypt, LONDON)), `London is offered ${next(LONDON).title}: ${eclipseLine(egypt, LONDON)}`);
  must(next(sydney) !== egypt, 'Sydney is offered an eclipse it cannot see');
  must(outing(egypt, { lat: 25.7, lon: 32.6, zone: 'Africa/Cairo', from: 'Luxor' }) === 'Total eclipse of the Sun', 'Luxor has it whole');
  // how much of the Sun's face is covered, and when, against figures published for each place: the Royal Museums and Sky at Night
  // tables for August 2026, and the page's own figures for Britain in August 2027
  for (const [day, lat, lon, face, time] of [['2026-08-12T17:46:00Z', 51.51, -0.13, 91.4, '18:13'], ['2026-08-12T17:46:00Z', 55.95, -3.19, 90.6, '18:05'],
    ['2027-08-02T10:07:00Z', 51.51, -0.13, 42, '09:00'], ['2027-08-02T10:07:00Z', 50.12, -5.54, 47, ''], ['2027-08-02T10:07:00Z', 55.95, -3.19, 27, ''], ['2027-08-02T10:07:00Z', 60.15, -1.14, 15, '']] as [string, number, number, number, string][]) {
    const s = solarSeen(new Date(day), lat, lon), late = time ? Math.abs(s.at.getTime() - Date.parse(`${day.slice(0, 10)}T${time}:00Z`)) / 60000 : 0;
    must(Math.abs(s.face * 100 - face) < 0.6 && late <= 2, `${day} at ${lat}: ${(s.face * 100).toFixed(1)}% at ${s.at.toISOString()}, not ${face}% at ${time}`);
  }
  // NASA's own place and time of greatest eclipse, and the size it gives, for a total and a ring eclipse
  for (const [day, lat, lon, size, kind] of [['2027-08-02T10:07:00Z', 25.505, 33.183, 1.079, 'total'], ['2028-01-26T15:08:00Z', 2.958, -51.562, 0.9208, 'ring']] as [string, number, number, number, string][]) {
    const s = solarSeen(new Date(day), lat, lon);
    must(whole(s) === kind && Math.abs(s.ratio - size) < 0.001 && Math.abs(s.at.getTime() - Date.parse(day)) < 90000, `${day}: ${whole(s)}, ${s.ratio}, ${s.at.toISOString()}`);
  }
  must(Math.abs(hidden(1, 1, 1) - 0.391) < 0.001 && hidden(1, 1, 2) === 0 && hidden(1, 2, 0) === 1 && hidden(1, 0.5, 0) === 0.25, 'the part of one disc hidden by another');
  must(/about 42% of the Sun’s face is covered/.test(eclipseLine(egypt, LONDON)) && /the whole of the Sun is covered/.test(eclipseLine(australia, sydney)), `${eclipseLine(egypt, LONDON)} ${eclipseLine(australia, sydney)}`);
  // every eclipse of the Sun in our list has its shadow, so that no place is left with the rougher sums
  for (const e of list.filter((x) => x.kind === 'eclipse' && x.title.includes('solar'))) must(e.at.toISOString().slice(0, 10) in shadows.eclipses, `no shadow for ${e.at.toISOString()}: run node scripts/build-eclipse-shadows.mjs`);
  // every eclipse on offer has a drawing of its own, so that another night's sky never stands behind its name
  for (const e of list.filter((x) => x.kind === 'eclipse')) for (const p of [LONDON, sydney, tromso]) if (outing(e, p) && seenFrom(e, p).seen) must(!!eventSky(SKY, e, p) && !/NaN|undefined/.test(eventSky(SKY, e, p)!.svg), `${e.title} has no drawing from ${p.from}`);
  // a way close to the line between two is named for the line
  must(wayOf(155) === 'south-south-east' && wayOf(158) === 'south-south-east' && wayOf(135) === 'south-east' && wayOf(178) === 'south' && wayOf(-2) === 'north' && wayOf(338) === 'north-north-west', 'the ways');
  // from London the pair is drawn from the south and says so; a place that sees it is drawn itself
  const there = eventSky(SKY, pair, LONDON)!, here = eventSky(SKY, pair, sydney)!;
  must(there.away && there.caption.includes('from Sydney') && !here.away, 'the drawing names the place it is drawn for');
  for (const e of list.filter((x) => ['elongation', 'opposition', 'pair', 'meteors'].includes(x.kind))) for (const p of [LONDON, sydney, tromso]) { const s = eventSky(SKY, e, p); must(!s || !/NaN|undefined/.test(s.svg + s.caption + s.alt), `${e.title} from ${p.from}`);
    // the page says "around 3 January" of a planet: the drawing beside it is of that same day
    const said = `${e.at.getUTCDate()} ${e.at.toLocaleDateString('en-GB', { month: 'long', timeZone: 'UTC' })}`;
    must(!s || e.kind === 'meteors' || p === tromso || s.caption.includes(` on ${said},`), `${e.title} from ${p.from}, around ${said}: ${s?.caption}`); }
});
console.log(failed.length ? `\n${failed.length} failed` : '\nall passed');
if (failed.length) throw new Error(`${failed.length} sky tests failed`);
