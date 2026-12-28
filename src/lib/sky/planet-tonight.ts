/**
 * "Is it up tonight?" for one planet, for a place: the planet pages and search. The five bright planets are judged by
 * the same sums as Home and Sky this week (glance.ts, upIn), so no two pages give different times. Mercury and Venus
 * are often low in twilight only, which is said as that. Uranus and Neptune are judged the same way and say what you
 * need. Nothing is fetched or stored.
 */
import { moment, toSky, planetFromEarth, sunFromEarth } from './place';
import { wayOf } from './words';
import { nightEdges, planetLook, crossings, T_, type Naked } from './week';
import { upIn } from './glance';

import { noonAfter, whichEvening } from './tonight';

const MIN = 60000, DAY = 86400000, RAD = Math.PI / 180;
export const SEVEN = ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'] as const;
export type Seven = typeof SEVEN[number];
const inner = (id: Seven) => id === 'mercury' || id === 'venus';
// the same on a phone's one line
const WITH: Partial<Record<Seven, string>> = { uranus: 'needs binoculars, ', neptune: 'needs a telescope, ' };
const NEEDS: Partial<Record<Seven, string>> = { uranus: 'You need binoculars to pick it out.', neptune: 'You need a telescope to tell it from a star.' };

/** Degrees between the planet and the Sun as seen from the Earth. */
function fromSun(id: Seven, at: Date): number {
  if (id !== 'uranus' && id !== 'neptune') return planetLook(id as Naked, at).elongDeg;
  const T = T_(at), a = planetFromEarth(id, T).dir, b = sunFromEarth(T);
  return Math.acos((a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (Math.hypot(...a) * Math.hypot(...b))) / RAD;
}

export type Sight =
  /** `from` and `to` are when it is well up (10 degrees); `rises` and `sets` are at the horizon, given only when that is another time */
  | { kind: 'up'; from: Date; to: Date; where: string; begins: boolean; ends: boolean; rises: Date | null; sets: Date | null; riseWay: string }
  /** Mercury or Venus, above the horizon only while the sky is still light */
  | { kind: 'twilight'; at: Date; where: string; evening: boolean; alt: number }
  /** too close to the Sun, not well up while it is dark, or the sky does not get dark at all (a northern summer) */
  | { kind: 'sun' | 'low' | 'light' };

/** What can be seen of a planet in the night that starts at (or holds) `now`. */
export function sight(id: Seven, now: Date, lat: number, lon: number, clock: (d: Date) => string): Sight {
  const dark = nightEdges(now, lat, lon, -18, 0), night = dark.dark ? dark : nightEdges(now, lat, lon, -6, 0);
  if (fromSun(id, night.evening) < 15) return { kind: 'sun' };
  if (night.dark) {
    const w = upIn(id, now, night, lat, lon, clock);
    if (w) {
      const begins = w.from.getTime() - night.evening.getTime() < 20 * MIN, ends = night.morning.getTime() - w.to.getTime() < 20 * MIN;
      // the same horizon as the rise and set times on Sky this week
      const over = (d: Date) => { const m = moment(d, lat, lon); return toSky(planetFromEarth(id, m.T).dir, m).altDeg + 0.57; };
      const rises = begins ? null : crossings(over, new Date(w.from.getTime() - 12 * 60 * MIN), w.from, 10 * MIN).filter((c) => c.up).pop()?.at ?? null;
      const sets = ends ? null : crossings(over, w.to, new Date(w.to.getTime() + 12 * 60 * MIN), 10 * MIN).find((c) => !c.up)?.at ?? null;
      const riseWay = rises ? wayOf(toSky(planetFromEarth(id, moment(rises, lat, lon).T).dir, moment(rises, lat, lon)).azDeg) : '';
      return { kind: 'up', from: w.from, to: w.to, where: w.where, begins, ends, rises, sets, riseWay };
    }
  }
  if (inner(id)) {
    const dusk = nightEdges(now, lat, lon, -6, 0);
    if (dusk.dark) {
      for (const [at, evening] of [[dusk.evening, true], [dusk.morning, false]] as const) {
        const m = moment(at, lat, lon), s = toSky(planetFromEarth(id, m.T).dir, m);
        if (s.altDeg >= 5 && at >= now) return { kind: 'twilight', at, where: wayOf(s.azDeg), evening, alt: s.altDeg };
      }
    }
  }
  return { kind: night.dark ? 'low' : 'light' };
}

/** The first night after this one when it can be looked for, up to fourteen months on. Mercury wants a fair height. */
export function nextSight(id: Seven, now: Date, lat: number, lon: number, clock: (d: Date) => string): { at: Date; s: Sight } | null {
  const good = (s: Sight) => s.kind === 'up' || (s.kind === 'twilight' && s.alt >= 8);
  // from midday, so each step is one whole night
  const noon = Math.floor(now.getTime() / DAY) * DAY + DAY * 1.5 - (lon / 360) * DAY;
  for (let d = 0; d < 430; d += 3) {
    if (!good(sight(id, new Date(noon + d * DAY), lat, lon, clock))) continue;
    for (let back = Math.max(0, d - 2); back <= d; back++) {
      const at = new Date(noon + back * DAY), s = sight(id, at, lat, lon, clock);
      if (good(s)) return { at, s };
    }
  }
  return null;
}

export interface Line {
  /** the whole sentence, and the short one a phone shows */
  long: string; short: string;
  /** the sky map, turned to it at the moment the words are about */
  href: string;
  needs: string;
}

const stamp = (d: Date) => d.toISOString().slice(0, 16) + 'Z';

export function planetLine(id: Seven, now: Date, here: { lat: number; lon: number; zone: string; from: string; guessed: boolean }, clock: (d: Date) => string): Line {
  // part way through a night in which it is over, the next night is looked at whole before anything says "not"
  const dark = nightEdges(now, here.lat, here.lon, -18, 0), under = (dark.dark ? dark : nightEdges(now, here.lat, here.lon, -6, 0)).evening.getTime() === now.getTime();
  if (under && sight(id, now, here.lat, here.lon, clock).kind === 'low') {
    const noon = noonAfter(now, here.lon), next = sight(id, noon, here.lat, here.lon, clock);
    if (next.kind === 'up' || next.kind === 'twilight') {
      const line = planetLine(id, noon, here, clock), when = whichEvening(now, here.lon, here.zone);
      return { ...line, long: line.long.replace(/^Tonight from [^:]*: /, `Not for the rest of this night from ${here.from}${here.guessed ? ' (a guess)' : ''}. ${when[0].toUpperCase()}${when.slice(1)}: `), short: line.short.replace(': ', `: ${when}, `) };
    }
  }
  const { lat, lon, from, guessed } = here, s = sight(id, now, lat, lon, clock), ten = (d: Date) => clock(new Date(Math.round(d.getTime() / (10 * MIN)) * 10 * MIN));
  const who = from === 'where you are' || from === 'the place you chose' ? 'Here' : from, lead = `Tonight from ${from}${guessed ? ' (a guess)' : ''}: `;
  const short = `${who}${guessed ? ' (a guess)' : ''}: `;
  const tool = WITH[id] ?? '';
  const at = (t: Date | null) => `/sky#${t && t.getTime() - now.getTime() > 15 * MIN ? `t=${stamp(t)}&` : ''}pick=${id}`;
  const needs = NEEDS[id] ?? '';
  if (s.kind === 'up') {
    const later = s.from.getTime() - now.getTime() > 15 * MIN;
    const a = ten(s.from), b = ten(s.to), whole = s.begins && s.ends;
    const words = whole ? (later ? 'up all night' : 'up for the rest of the night')
      : s.begins ? `in the evening sky, well up until about ${b}${s.sets ? `, sets about ${ten(s.sets)}` : ''}`
      : `${s.rises ? `rises about ${ten(s.rises)} in the ${s.riseWay}, ` : ''}well up from about ${a} ${s.ends ? 'until dawn' : `to ${b}`}`;
    const phone = whole ? 'all night' : s.begins ? `until ${b}` : s.ends ? `from ${a}` : `${a} to ${b}`;
    return {
      // (where it rises says the low end already: "well up" and "low" in one sentence would pull two ways)
      long: `${lead}${words}${s.rises ? '' : `, ${s.where} ${s.begins && !later ? 'now' : s.begins ? 'as the dark begins' : 'at first'}`}.`,
      short: `${short}${tool || (whole ? 'up ' : 'well up ')}${phone}`,
      href: at(s.from), needs,
    };
  }
  if (s.kind === 'twilight') {
    return {
      long: `${lead}hard to see, only low in the ${s.where} in bright twilight, about ${ten(s.at)}.`,
      short: `${short}low in twilight ${ten(s.at)}`, href: at(s.at), needs: 'Never look for it with binoculars while the Sun is up.',
    };
  }
  const next = nextSight(id, now, lat, lon, clock);
  const date = (d: Date) => d.toLocaleDateString('en-GB', { timeZone: here.zone, day: 'numeric', month: 'long', ...(d.getTime() - now.getTime() > 300 * DAY ? { year: 'numeric' } : {}) });
  const why = s.kind === 'sun' ? 'too close to the Sun to see' : s.kind === 'light' ? 'the sky does not get dark enough to look for it' : 'not well up while the sky is dark';
  const held = s.kind === 'sun' ? 'too near the Sun' : s.kind === 'light' ? 'too light to see it' : 'too low to see';
  if (!next) return { long: `${lead}${why}.`, short: `${short}${held}`, href: at(null), needs };
  const n = next.s, when = n.kind === 'twilight' ? n.at : n.kind === 'up' ? n.from : next.at;
  const side = n.kind === 'twilight' ? (n.evening ? ', in the evening twilight' : ', in the morning twilight') : '';
  return { long: `${lead}${why}. Next from about ${date(when)}${side}.`, short: `${short}${held} until ${date(when)}`, href: at(when), needs };
}
