/**
 * Search's own answers (lib/search.ts, `asked`): a date or a time worked out on the reader's device, for the place every
 * page uses. Nothing is fetched or stored. Eclipse dates are NASA GSFC's (data/eclipses.json); whether one can be seen
 * from the place is worked out from the Sun's and Moon's positions, and is not claimed when it is too close to call.
 */
import type { Asked } from '../search';
import type { Here } from './remember';
import { clockIn } from './cities';
import { moment, moonSky, toSky, sunFromEarth } from './place';
import { events, nightEdges } from './week';
import { upcoming, showers, showerNight } from './upcoming';
import { planetLine } from './planet-tonight';
import { calendar, type Item } from './calendar';
import shadows from '../../data/eclipse-shadows.json';
import { planetFigures } from '../planet-telescope';

export interface Answer { kind: string; title: string; text: string; links: [string, string][] }
const DAY = 86400000, HOUR = 3600000, RAD = Math.PI / 180;

/** The part of a disc of radius `a` hidden by one of radius `b` whose middle is `d` away. */
export function hidden(a: number, b: number, d: number): number {
  if (d >= a + b) return 0;
  if (d <= Math.abs(a - b)) return Math.min(1, (b / a) ** 2);
  const p = Math.acos((d * d + a * a - b * b) / (2 * d * a)), q = Math.acos((d * d + b * b - a * a) / (2 * d * b));
  return (a * a * (p - Math.sin(2 * p) / 2) + b * b * (q - Math.sin(2 * q) / 2)) / (Math.PI * a * a);
}
/** How the Sun looks at its most covered from a place, while it is up. The lengths are in half-widths of the Sun. */
export interface Bite {
  /** The part of the Sun's width that is covered, below nothing where the Moon misses it; and the part of its face, which is less. */
  cover: number; face: number; at: Date;
  /** The Moon's width against the Sun's, how far its middle stands from the Sun's middle, and which way: degrees clockwise from straight up. */
  ratio: number; gap: number; turn: number;
}
type Shadow = { t0: number; deltaT: number; f1: number; f2: number; x: number[]; y: number[]; d: number[]; l1: number[]; l2: number[]; mu: number[] };
/** From NASA Goddard's Besselian elements for that eclipse (data/eclipse-shadows.json): the usual sums, as in the Explanatory Supplement. */
function fromShadow(b: Shadow, at: Date, lat: number, lon: number): Omit<Bite, 'at'> | null {
  const midnight = Math.floor(at.getTime() / DAY) * DAY, near = (h: number) => ((h + 36) % 24) - 12;
  const t = near((at.getTime() - midnight) / HOUR + b.deltaT / 3600 - b.t0 + 24), of = (k: number[]) => k.reduceRight((s, v) => s * t + v, 0);
  const d = of(b.d) * RAD, H = (of(b.mu) + lon - 0.00417807 * b.deltaT) * RAD, phi = lat * RAD;
  // the Earth is a little flat, so the place is not quite as far from its axis and equator as on a ball
  const flat = 0.99664719, u = Math.atan(flat * Math.tan(phi)), c = Math.cos(u), s = flat * Math.sin(u);
  if (Math.sin(d) * Math.sin(phi) + Math.cos(d) * Math.cos(phi) * Math.cos(H) < 0) return null;
  const dx = of(b.x) - c * Math.sin(H), dy = of(b.y) - (s * Math.cos(d) - c * Math.cos(H) * Math.sin(d)), up = s * Math.sin(d) + c * Math.cos(H) * Math.cos(d);
  const l1 = of(b.l1) - up * b.f1, l2 = of(b.l2) - up * b.f2, m = Math.hypot(dx, dy), ratio = (l1 - l2) / (l1 + l2), gap = (2 * m) / (l1 + l2);
  const north = Math.atan2(Math.sin(H), Math.tan(phi) * Math.cos(d) - Math.sin(d) * Math.cos(H));
  return { cover: (l1 - m) / (l1 + l2), face: hidden(1, ratio, gap), ratio, gap, turn: (north - Math.atan2(dx, dy)) / RAD };
}
/** The same from this site's own shorter sums, good to about a twentieth of the Sun's face: only for an eclipse NASA's file does not hold. */
function fromOurs(at: Date, lat: number, lon: number): Omit<Bite, 'at'> | null {
  const m = moment(at, lat, lon), s = sunFromEarth(m.T), sun = toSky(s, m), moon = moonSky(m);
  if (sun.altDeg < 0) return null;
  const half = 0.26656 / Math.hypot(...s), ratio = Math.asin(1737.4 / moon.km) / RAD / half;
  const dx = ((((moon.azDeg - sun.azDeg + 540) % 360) - 180) * Math.cos(sun.altDeg * RAD)) / half, dy = (moon.altDeg - sun.altDeg) / half, gap = Math.hypot(dx, dy);
  return { cover: (1 + ratio - gap) / 2, face: hidden(1, ratio, gap), ratio, gap, turn: Math.atan2(dx, dy) / RAD };
}
/** For an eclipse of the Sun: the most the Moon covers from a place while the Sun is up, and when. */
export function solarSeen(at: Date, lat: number, lon: number, ours = false): Bite {
  const shadow = ours ? undefined : (shadows.eclipses as Record<string, Shadow>)[at.toISOString().slice(0, 10)];
  let best: Bite = { cover: -1, face: 0, at, ratio: 1, gap: 3, turn: 0 };
  for (let t = at.getTime() - (shadow ? 3 : 4) * HOUR; t <= at.getTime() + (shadow ? 3 : 4) * HOUR; t += 60000) {
    const when = new Date(t), b = shadow ? fromShadow(shadow, when, lat, lon) : fromOurs(when, lat, lon);
    if (b && b.cover > best.cover) best = { ...b, at: when };
  }
  return best;
}
/** Whether the Sun is wholly hidden, or left as a ring. */
export const whole = (b: Bite) => (b.gap < Math.abs(b.ratio - 1) ? (b.ratio > 1 ? 'total' : 'ring') : 'part');

/** Whether an eclipse can be seen from a place: 'no', 'unsure' or 'yes', with the sentence that says so. */
export function eclipseFrom(e: Item, here: Pick<Here, 'lat' | 'lon' | 'zone' | 'from'>): { seen: 'yes' | 'unsure' | 'no'; words: string } {
  const { lat, lon, from } = here, clock = (d: Date) => clockIn(new Date(Math.round(d.getTime() / 600000) * 600000), here.zone);
  if (/solar/i.test(e.title)) {
    const s = solarSeen(e.at, lat, lon);
    if (s.cover < -0.03) return { seen: 'no', words: `It cannot be seen from ${from}.` };
    if (s.cover < 0.05) return { seen: 'unsure', words: `From ${from} it is at most a tiny bite out of the Sun, and may not show at all.` };
    // close to the edge of the track a few kilometres decide it, so the map has the last word there
    const how = whole(s), much = s.ratio > 1 && s.cover > 0.99 && s.cover < 1.003 ? 'all or nearly all of the Sun is covered; NASA’s map of the track says which' : how === 'total' ? 'the whole of the Sun is covered' : `${how === 'ring' ? 'a ring of the Sun is left and ' : ''}about ${Math.min(99, Math.round(s.face * 100))}% of ${how === 'ring' ? 'its' : 'the Sun’s'} face is covered`;
    return { seen: 'yes', words: `It can be seen from ${from}: ${much}, deepest about ${clock(s.at)}. Never look at the Sun without proper eclipse glasses.` };
  }
  const up = (t: number) => moonSky(moment(new Date(t), lat, lon)).altDeg > 0;
  const at = e.at.getTime(), times = [at - 1.5 * HOUR, at, at + 1.5 * HOUR].map(up);
  const faint = e.title.startsWith('Penumbral') ? ' It is only a faint shading, easy to miss.' : '';
  if (times[1]) return { seen: 'yes', words: `It can be seen from ${from} if the sky is clear: the Moon is up at the deepest moment, about ${clock(e.at)}.${faint}` };
  if (times[0] || times[2]) return { seen: 'unsure', words: `From ${from} the Moon is below the horizon at the deepest moment, so only part of it may be seen.${faint}` };
  return { seen: 'no', words: `It cannot be seen from ${from}: the Moon is below the horizon.` };
}

/** Figures for the galaxies, nebulae, clusters and named stars, built with the pages (pages/figures.json.ts). */
export type Figures = Record<string, { name: string; href: string; star?: boolean; position: string; brightness: string; size: string; why?: string }>;
const PLANETS = ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
const POSITION = 'Right ascension and declination for the year 2000.';

/** The answer to a name and a figure, or nothing where we hold none. */
export function figureAnswer(a: Extract<Asked, { what: 'figure' }>, now: Date, list: Figures): Answer | null {
  const label = { size: 'Size in the sky', brightness: 'Brightness', position: 'Position' }[a.figure];
  if (PLANETS.includes(a.name)) {
    if (a.figure === 'size' && !a.sky) return null;
    const name = a.name[0].toUpperCase() + a.name.slice(1), f = planetFigures(a.name, now).find((x) => x.label === `${label} today`)!;
    const title = a.figure === 'brightness' ? `Magnitude ${f.value}` : `${f.value}${f.unit ? ` ${f.unit}` : ''}`;
    return { kind: `${label} of ${name} today`, title, text: a.figure === 'position' ? POSITION : a.figure === 'brightness' ? `${f.note} A smaller number is brighter.` : '', links: [[`/${a.name}#telescope`, 'At the telescope'], ['/sky', 'Sky map']] };
  }
  const f = list[a.name];
  if (!f || !f[a.figure] || (f.star && a.figure === 'size' && !a.sky)) return null;
  return { kind: `${label} of ${f.name.replace(/^The /, 'the ')}`, title: f[a.figure], text: a.figure === 'position' ? POSITION : a.figure === 'size' ? f.why ?? '' : 'A smaller number is brighter.', links: [[`${f.href}#telescope`, 'At the telescope']] };
}

export function answer(a: Asked, now: Date, here: Here): Answer | null {
  const day = (d: Date) => d.toLocaleDateString('en-GB', { timeZone: here.zone, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).replace(',', '');
  const place = `${here.guessed ? ` ${here.name} is a guess from your device’s clock.` : ''}`;
  const change: [string, string] = ['/sky#where', 'Change place'];
  // a name and a figure has its own answer, figureAnswer above
  if (a.what === 'figure') return null;
  if (a.what === 'bright') return { kind: 'In the sky', title: 'The brightest things up now', text: `The sky map lists them in order, the Moon, planets and stars, each with its direction and height from ${here.from}.${place}`, links: [['/sky#brightest', 'See the list and the sky map'], change] };
  if (a.what === 'station') return { kind: 'The space station', title: 'We can’t show where the space station is', text: 'Its orbit changes often, and we hold no current one, so we cannot work out when it passes over you. To the eye it is like an aeroplane or a very bright star crossing the sky in a few minutes, with a steady light and no flashing.', links: [['https://www.nasa.gov/spot-the-station/', 'NASA’s Spot the Station'], ['/sky', 'What we can show in tonight’s sky']] };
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
      one = (e: Item) => /^(Total|Annular|Hybrid).*solar/.test(e.title) && whole(solarSeen(e.at, here.lat, here.lon)) === 'part' ? `part of the ${e.title.toLowerCase()} on ${day(e.at)}` : `${/^[AEIOU]/.test(e.title) ? 'an' : 'a'} ${e.title.toLowerCase()} on ${day(e.at)}`;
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
