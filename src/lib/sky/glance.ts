/**
 * "Tonight at a glance": is tonight worth going out for? Worked out from what the sky map already
 * calculates (Sun, Moon and planet places, place.ts and week.ts), for a place. Nothing is fetched, and it
 * knows nothing about cloud: the page says so.
 *
 * The dark is from the first moment the Sun is 18 degrees below the horizon (or now, if it already is)
 * to the moment it climbs back to that: astronomical night, the same depth the sky map uses for a sky that is
 * dark enough for faint stars.
 */
import { moment, moonSky, toSky, planetFromEarth } from './place';
import { nightEdges, planetsWeek, moonLit, phaseName, crossings, type Naked } from './week';

const MIN = 60000;

export interface GlancePlanet { id: Naked; name: string; mag: number; text: string; from: Date | null; to: Date | null }
export interface Glance {
  /** The Sun gets far enough down for a dark sky tonight. */
  dark: boolean;
  evening: Date; morning: Date;
  moon: { name: string; lit: number; waxing: boolean; rises: Date | null; sets: Date | null; upAtDusk: boolean };
  /** Whole hours of the dark with the Moon below the horizon, or the Moon too thin to matter. */
  moonlessHours: number;
  /** Planets bright enough to see by eye and well up at some point in the dark, brightest first. */
  planets: GlancePlanet[];
  tier: 'dark' | 'mixed' | 'bright' | 'light';
  headline: string;
}

export function glance(from: Date, lat: number, lon: number, clock: (d: Date) => string): Glance {
  const edges = nightEdges(from, lat, lon, -18, 0), { evening, morning } = edges;
  const moonAlt = (d: Date) => moonSky(moment(d, lat, lon)).altDeg;
  const { lit, waxing } = moonLit(new Date((evening.getTime() + morning.getTime()) / 2));
  const cr = crossings(moonAlt, evening, morning, 10 * MIN);
  const rises = cr.find((c) => c.up)?.at ?? null, sets = cr.find((c) => !c.up)?.at ?? null;
  // hours of the dark with the Moon down (or under a tenth lit, which hardly lights the sky)
  let down = 0, samples = 0;
  for (let t = evening.getTime(); t < morning.getTime(); t += 10 * MIN) { samples++; if (lit < 0.1 || moonAlt(new Date(t)) < 0) down++; }
  const moonlessHours = samples ? Math.round((down * 10) / 60 * 2) / 2 : 0;

  // planets: by eye (brighter than magnitude 3), away from the Sun (15 degrees or more), and more than 10 degrees up at some point
  const planets: GlancePlanet[] = [];
  if (edges.dark) {
    for (const k of planetsWeek(from, lat, lon, edges)) {
      if (k.mag > 3 || k.elongDeg < 15) continue;
      const alt = (d: Date) => { const m = moment(d, lat, lon); return toSky(planetFromEarth(k.id, m.T).dir, m).altDeg; };
      let first: Date | null = null, last: Date | null = null;
      for (let t = evening.getTime(); t <= morning.getTime(); t += 10 * MIN) { if (alt(new Date(t)) > 10) { first ??= new Date(t); last = new Date(t); } }
      if (!first || !last) continue;
      const wholeNight = first.getTime() - evening.getTime() < 20 * MIN && morning.getTime() - last.getTime() < 20 * MIN;
      const now = evening.getTime() === from.getTime();
      const text = wholeNight ? (now ? 'up for the rest of the night' : 'up all night')
        : first.getTime() - evening.getTime() < 20 * MIN ? `in the evening sky, until about ${clock(last)}`
        : morning.getTime() - last.getTime() < 20 * MIN ? `up from about ${clock(first)} until dawn`
        : `up from about ${clock(first)} to ${clock(last)}`;
      planets.push({ id: k.id, name: k.name, mag: k.mag, text, from: first, to: last });
    }
    planets.sort((a, b) => a.mag - b.mag);
  }

  const pct = Math.round(lit * 100);
  const moonPart = `The Moon is ${pct}% lit${sets && sets.getTime() > evening.getTime() && moonAlt(evening) > 0 ? ` and sets about ${clock(sets)}` : rises ? ` and rises about ${clock(rises)}` : ''}`;
  let tier: Glance['tier'], headline: string;
  if (!edges.dark) { tier = 'light'; headline = 'It does not get properly dark here tonight, so there is no dark sky to go out for.'; }
  else if (moonlessHours >= 3) { tier = 'dark'; headline = `Worth going out. There are about ${moonlessHours} hours of dark sky with no Moon in the way${planets.length ? `, and ${planets.length === 1 ? 'a planet is' : 'planets are'} up` : ''}.`; }
  else if (lit < 0.5 || moonlessHours >= 1.5) { tier = 'mixed'; headline = `Worth a look. ${moonPart}, so the faintest stars are best when it is down.`; }
  else { tier = 'bright'; headline = `A night for the Moon${planets.length ? ' and the planets' : ''}, not for faint stars. ${moonPart}, so it floods the sky for most of the night.`; }
  return { dark: edges.dark, evening, morning, moon: { name: phaseName(lit, waxing), lit, waxing, rises, sets, upAtDusk: moonAlt(evening) > 0 }, moonlessHours, planets, tier, headline };
}
