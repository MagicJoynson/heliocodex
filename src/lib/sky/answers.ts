/**
 * Search's own answers (lib/search.ts, `asked`): a date or a time worked out on the reader's device, for the place every
 * page uses. Nothing is fetched or stored. Eclipse dates are NASA GSFC's (data/eclipses.json); whether one can be seen
 * from the place is worked out from the Sun's and Moon's positions, and is not claimed when it is too close to call.
 */
import type { Asked } from '../search';
import type { Here } from './remember';
import { clockIn } from './cities';
import { moment, moonSky, toSky, sunFromEarth, planetFromEarth } from './place';
import { events, nightEdges, planetLook } from './week';
import { upcoming, showers, showerNight } from './upcoming';
import { planetLine } from './planet-tonight';
import { calendar, type Item } from './calendar';
import { ASKED_FIGURES, equator, where } from '../telescope';
import { centuriesSinceJ2000 } from '../orbit';

export interface Answer { kind: string; title: string; text: string; links: [string, string][] }
const DAY = 86400000, HOUR = 3600000, RAD = Math.PI / 180;

/** For an eclipse of the Sun: the most of the Sun's width the Moon covers while the Sun is up, and when. */
export function solarSeen(at: Date, lat: number, lon: number): { cover: number; at: Date } {
  let best = { cover: -1, at };
  for (let t = at.getTime() - 4 * HOUR; t <= at.getTime() + 4 * HOUR; t += 120000) {
    const m = moment(new Date(t), lat, lon), sun = toSky(sunFromEarth(m.T), m);
    if (sun.altDeg < 0) continue;
    const moon = moonSky(m);
    const apart = Math.acos(Math.min(1, Math.sin(moon.altDeg * RAD) * Math.sin(sun.altDeg * RAD) + Math.cos(moon.altDeg * RAD) * Math.cos(sun.altDeg * RAD) * Math.cos((moon.azDeg - sun.azDeg) * RAD))) / RAD;
    const sunR = 0.2666, cover = (sunR + Math.asin(1737.4 / moon.km) / RAD - apart) / (2 * sunR);
    if (cover > best.cover) best = { cover, at: new Date(t) };
  }
  return best;
}

/** Whether an eclipse can be seen from a place: 'no', 'unsure' or 'yes', with the sentence that says so. */
export function eclipseFrom(e: Item, here: Pick<Here, 'lat' | 'lon' | 'zone' | 'from'>): { seen: 'yes' | 'unsure' | 'no'; words: string } {
  const { lat, lon, from } = here, clock = (d: Date) => clockIn(new Date(Math.round(d.getTime() / 600000) * 600000), here.zone);
  if (/solar/i.test(e.title)) {
    const s = solarSeen(e.at, lat, lon);
    if (s.cover < -0.03) return { seen: 'no', words: `It cannot be seen from ${from}.` };
    if (s.cover < 0.05) return { seen: 'unsure', words: `From ${from} it is at most a tiny bite out of the Sun, and may not show at all.` };
    const much = s.cover > 0.95 ? 'all or nearly all of the Sun is covered; NASA’s map of the track says which' : s.cover > 0.7 ? 'most of the Sun is covered' : s.cover > 0.35 ? 'about half of the Sun is covered' : 'a small part of the Sun is covered';
    return { seen: 'yes', words: `It can be seen from ${from}: ${much}, deepest about ${clock(s.at)}. Never look at the Sun without proper eclipse glasses.` };
  }
  const up = (t: number) => moonSky(moment(new Date(t), lat, lon)).altDeg > 0;
  const at = e.at.getTime(), times = [at - 1.5 * HOUR, at, at + 1.5 * HOUR].map(up);
  const faint = e.title.startsWith('Penumbral') ? ' It is only a faint shading, easy to miss.' : '';
  if (times[1]) return { seen: 'yes', words: `It can be seen from ${from} if the sky is clear: the Moon is up at the deepest moment, about ${clock(e.at)}.${faint}` };
  if (times[0] || times[2]) return { seen: 'unsure', words: `From ${from} the Moon is below the horizon at the deepest moment, so only part of it may be seen.${faint}` };
  return { seen: 'no', words: `It cannot be seen from ${from}: the Moon is below the horizon.` };
}

export function answer(a: Asked, now: Date, here: Here): Answer | null {
  const day = (d: Date) => d.toLocaleDateString('en-GB', { timeZone: here.zone, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).replace(',', '');
  const place = `${here.guessed ? ` ${here.name} is a guess from your device’s clock.` : ''}`;
  const change: [string, string] = ['/sky#where', 'Change place'];
  if (a.what === 'bright') return { kind: 'In the sky', title: 'The brightest things up now', text: `The sky map lists them in order, the Moon, planets and stars, each with its direction and height from ${here.from}.${place}`, links: [['/sky#brightest', 'See the list and the sky map'], change] };
  if (a.what === 'station') return { kind: 'The space station', title: 'We can’t show where the space station is', text: 'Its orbit changes often, and we hold no current one, so we cannot work out when it passes over you. To the eye it is like an aeroplane or a very bright star crossing the sky in a few minutes, with a steady light and no flashing.', links: [['https://www.nasa.gov/spot-the-station/', 'NASA’s Spot the Station'], ['/sky', 'What we can show in tonight’s sky']] };
  if (a.what === 'figure') {
    const label = { size: 'Size in the sky', brightness: 'Brightness', position: 'Position' }[a.figure];
    if (a.of === 'mars') {
      const look = planetLook('mars', now), [ra, dec] = equator(planetFromEarth('mars', centuriesSinceJ2000(now)).dir), at = where(ra, dec);
      const title = a.figure === 'position' ? `${at.value}, ${at.unit}` : `Magnitude ${look.mag.toFixed(1).replace(/^-(?=0\.0$)/, '').replace('-', '−')}`;
      return { kind: `${label} of Mars today`, title, text: a.figure === 'position' ? 'Right ascension and declination for the year 2000.' : 'A smaller number is brighter.', links: [['/mars#telescope', 'At the telescope'], ['/sky', 'Sky map']] };
    }
    const f = ASKED_FIGURES[a.of];
    return { kind: `${label} of ${a.of === 'albireo' ? '' : 'the '}${f.name}`, title: f[a.figure].split('. ')[0], text: a.figure === 'position' ? 'Right ascension and declination for the year 2000.' : f[a.figure].split('. ').slice(1).map((w) => `${w}.`).join(' '), links: [[`${f.href}#telescope`, 'At the telescope']] };
  }
  if (a.what === 'opposition') {
    const name = a.id[0].toUpperCase() + a.id.slice(1);
    const from = a.year ? new Date(Math.max(now.getTime() - DAY, Date.UTC(a.year, 0, 1))) : new Date(now.getTime() - DAY);
    // within the year asked about, or the next one from now: Mars has none in some years
    const next = calendar(from, new Date(from.getTime() + (a.year ? 366 : 800) * DAY)).find((e) => e.title === `${name} at opposition` && (!a.year || e.at.getUTCFullYear() === a.year));
    const links: [string, string][] = [[`/${a.id}`, `About ${name}`], ['/sky/events', 'Sky events']];
    if (!next) return a.year ? { kind: `${name} at opposition`, title: a.year < now.getUTCFullYear() ? `We do not list ${a.year}` : `None in ${a.year}`, text: `${a.year < now.getUTCFullYear() ? 'Only oppositions still to come are worked out here.' : `${name} is not opposite the Sun at any time in ${a.year}.`}`, links } : null;
    return { kind: `${name} at opposition`, title: day(next.at), text: `It is then opposite the Sun, highest at midnight and at or near its closest: ${(next.figure ?? '').replace(' au from Earth', ' au from the Earth')}.`, links };
  }
  if (a.what === 'planet') {
    const l = planetLine(a.id, now, here, (d) => clockIn(d, here.zone)), name = a.id[0].toUpperCase() + a.id.slice(1);
    return { kind: `${name} tonight`, title: l.long.replace(/^Tonight from [^:]+: /, '').replace(/^./, (c) => c.toUpperCase()).replace(/\.$/, ''), text: `${here.guessed ? place : `From ${here.from}.`} ${l.needs}`.trim(), links: [[l.href, 'Show it on the sky map'], [`/${a.id}`, name], change] };
  }
  if (a.what === 'eclipse') {
    // one going on now is still the next one
    const all = upcoming(new Date(now.getTime() - 3 * HOUR), new Date(now.getTime() + 5 * 365 * DAY)).filter((e) => e.kind === 'eclipse' && (!a.of || e.title.toLowerCase().includes(a.of)));
    if (!all.length) return null;
    const next = all[0], v = eclipseFrom(next, here);
    let later = '';
    if (v.seen !== 'yes') {
      // a penumbral eclipse is easily missed, so the next one worth going out for is named too
      const seen = all.slice(1).filter((e) => eclipseFrom(e, here).seen === 'yes'), // an eclipse of the Sun that is total or ringed elsewhere may be only partial here, and the words must not promise more
      one = (e: Item) => /^(Total|Annular|Hybrid).*solar/.test(e.title) && solarSeen(e.at, here.lat, here.lon).cover <= 0.95 ? `part of the ${e.title.toLowerCase()} on ${day(e.at)}` : `${/^[AEIOU]/.test(e.title) ? 'an' : 'a'} ${e.title.toLowerCase()} on ${day(e.at)}`;
      if (seen[0]) later = ` The next one you can see from ${here.from} is ${one(seen[0])}.`;
      const plain = seen.find((e) => !e.title.startsWith('Penumbral'));
      if (plain && seen[0] !== plain) later = ` The next one you can see from ${here.from} is ${one(seen[0])}, a faint shading that is easy to miss. The next you would notice is ${one(plain)}.`;
    }
    return { kind: 'The next eclipse', title: `${next.title}, ${day(next.at)}`, text: `${v.words}${later}${place}`, links: [['/sky/events', 'All eclipses on Sky events'], change] };
  }
  if (a.what === 'shower') {
    const next = showers(new Date(now.getTime() - 2 * DAY), new Date(now.getTime() + 370 * DAY)).find((e) => showerNight(e.at, here.zone).ends > now && (!a.name || e.title.toLowerCase().includes(a.name.slice(0, 6))));
    if (!next) return null;
    const night = showerNight(next.at, here.zone);
    return { kind: a.name ? 'Meteor shower' : 'The next meteor shower', title: `${next.title.replace(' meteor shower', '')}, night of ${night.words} ${night.ends.toLocaleDateString('en-GB', { timeZone: here.zone, year: 'numeric' })}`, text: `${night.best} ${next.text} The peak is known to within about a day.${nightEdges(new Date(night.ends.getTime() - 14 * HOUR), here.lat, here.lon, -12, 0).dark ? '' : ` From ${here.from} the sky stays light that night, so few will show.`}`, links: [['/sky/events', 'All showers on Sky events'], ['/sky/week', 'Sky this week']] };
  }
  const next = events(now, new Date(now.getTime() + 40 * DAY)).find((e) => e.title === a.phase);
  if (!next) return null;
  return { kind: `The next ${a.phase.toLowerCase()}`, title: day(next.at), text: `The exact moment is about ${clockIn(next.at, here.zone)} in ${here.from === 'where you are' ? 'your time' : here.from === 'the place you chose' ? 'that place’s time' : `${here.from}’s time`}. ${next.text}${place}`, links: [['/sky/week', 'Sky this week'], change] };
}
