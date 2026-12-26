/**
 * "Is it up tonight?" for one planet, for a place: the planet pages and search. The five bright planets are judged by
 * the same sums as Home and Sky this week (glance.ts, upIn), so no two pages give different times. Mercury and Venus
 * are often low in twilight only, which is said as that. Uranus and Neptune are judged the same way and say what you
 * need. Nothing is fetched or stored.
 */
import { moment, toSky, planetFromEarth, sunFromEarth } from './place';
import { wayOf } from './words';
import { nightEdges, planetLook, T_, type Naked } from './week';
import { upIn } from './glance';

const MIN = 60000, DAY = 86400000, RAD = Math.PI / 180;
export const SEVEN = ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'] as const;
export type Seven = typeof SEVEN[number];
const inner = (id: Seven) => id === 'mercury' || id === 'venus';
// the same on a phone's one line
const WITH: Partial<Record<Seven, string>> = { uranus: 'binoculars, ', neptune: 'telescope, ' };
const NEEDS: Partial<Record<Seven, string>> = { uranus: 'You need binoculars to pick it out.', neptune: 'You need a telescope to tell it from a star.' };

/** Degrees between the planet and the Sun as seen from the Earth. */
function fromSun(id: Seven, at: Date): number {
  if (id !== 'uranus' && id !== 'neptune') return planetLook(id as Naked, at).elongDeg;
  const T = T_(at), a = planetFromEarth(id, T).dir, b = sunFromEarth(T);
  return Math.acos((a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (Math.hypot(...a) * Math.hypot(...b))) / RAD;
}

export type Sight =
  | { kind: 'up'; from: Date; to: Date; text: string; where: string; begins: boolean }
  /** Mercury or Venus, above the horizon only while the sky is still light */
  | { kind: 'twilight'; at: Date; where: string; evening: boolean; alt: number }
  /** too close to the Sun, or not well up while it is dark */
  | { kind: 'sun' | 'low' };

/** What can be seen of a planet in the night that starts at (or holds) `now`. */
export function sight(id: Seven, now: Date, lat: number, lon: number, clock: (d: Date) => string): Sight {
  const dark = nightEdges(now, lat, lon, -18, 0), night = dark.dark ? dark : nightEdges(now, lat, lon, -6, 0);
  if (fromSun(id, night.evening) < 15) return { kind: 'sun' };
  if (night.dark) {
    const w = upIn(id, now, night, lat, lon, clock);
    if (w) return { kind: 'up', ...w, begins: w.from.getTime() - night.evening.getTime() < 20 * MIN };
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
  return { kind: 'low' };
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
  const { lat, lon, from, guessed } = here, s = sight(id, now, lat, lon, clock), ten = (d: Date) => clock(new Date(Math.round(d.getTime() / (10 * MIN)) * 10 * MIN));
  const who = from === 'where you are' || from === 'the place you chose' ? 'Here' : from, lead = `Tonight from ${from}${guessed ? ' (a guess)' : ''}: `;
  const short = `${who}${guessed ? ' (a guess)' : ''}: `;
  const tool = WITH[id] ?? '';
  const at = (t: Date | null) => `/sky#${t && t.getTime() - now.getTime() > 15 * MIN ? `t=${stamp(t)}&` : ''}pick=${id}`;
  const needs = NEEDS[id] ?? '';
  if (s.kind === 'up') {
    const later = s.from.getTime() - now.getTime() > 15 * MIN;
    return {
      long: `${lead}${s.text}, ${s.where} ${s.begins && !later ? 'now' : s.begins ? 'as the dark begins' : 'at first'}.`,
      short: `${short}${tool}${(tool ? '' : 'up ') + s.text.replace('in the evening sky, ', '').replace(/about /g, '').replace(/^up (from )?/, '').replace('until dawn', 'to dawn').replace(/^(for the rest of the night|all night)$/, 'all night')}`,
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
  const why = s.kind === 'sun' ? 'too close to the Sun to see' : 'not well up while the sky is dark';
  if (!next) return { long: `${lead}${why}.`, short: `${short}not visible`, href: at(null), needs };
  const n = next.s, when = n.kind === 'twilight' ? n.at : n.kind === 'up' ? n.from : next.at;
  const side = n.kind === 'twilight' ? (n.evening ? ', in the evening twilight' : ', in the morning twilight') : '';
  return { long: `${lead}${why}. Next from about ${date(when)}${side}.`, short: `${short}not till ${date(when)}`, href: at(when), needs };
}
