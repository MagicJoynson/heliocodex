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
import { wayOf, heightOf } from './words';
import { nightEdges, planetsWeek, moonLit, phaseName, crossings, type Naked } from './week';

const MIN = 60000;
/** A time to the nearest ten minutes, as the object pages give it, so one night has one figure. */
export const ten = (d: Date) => new Date(Math.round(d.getTime() / (10 * MIN)) * 10 * MIN);
/** One rule for every page: a planet counts as up once it is at least this many degrees above the horizon. */
export const UP = 10;

export interface GlancePlanet { id: Naked; name: string; mag: number; text: string; from: Date | null; to: Date | null; /** where it stands at `from` */ where: string; /** it is up as the night begins */ atStart: boolean }
export interface Glance {
  /** The Sun gets far enough down for a dark sky tonight. */
  dark: boolean;
  /** The Sun gets low enough (6 degrees under) for there to be a night to speak of at all. */
  night: boolean;
  evening: Date; morning: Date;
  /** The night had already begun at the moment asked about, so "evening" is that moment. */
  begun: boolean;
  moon: { name: string; lit: number; waxing: boolean; rises: Date | null; sets: Date | null; upAtDusk: boolean };
  /** Whole hours of the dark with the Moon below the horizon, or the Moon too thin to matter. */
  moonlessHours: number;
  /** Planets bright enough to see by eye and well up at some point in the dark, brightest first. */
  planets: GlancePlanet[];
  tier: 'dark' | 'mixed' | 'bright' | 'light';
  headline: string;
}

/** When a planet is well up in one night, and the words for it. Home, Sky this week, the planet pages and search all take it from here. */
export function upIn(id: string, from: Date, night: { evening: Date; morning: Date }, lat: number, lon: number, clock: (d: Date) => string): { atStart: boolean; text: string; from: Date; to: Date; where: string } | null {
  const alt = (d: Date) => { const m = moment(d, lat, lon); return toSky(planetFromEarth(id, m.T).dir, m).altDeg; };
  let first: Date | null = null, last: Date | null = null;
  // looked at on the clock's ten minutes, so that two pages opened a moment apart give the same times
  const begin = night.evening.getTime(), end = night.morning.getTime();
  for (let t = Math.ceil(begin / (10 * MIN)) * 10 * MIN; t <= end; t += 10 * MIN) { if (alt(new Date(t)) >= UP) { first ??= new Date(t); last = new Date(t); } }
  if (!first || !last) return null;
  const now = begin === from.getTime();
  // whether it is up as the night begins: asked about this very moment, a thing that rises a few minutes from now is not yet up
  const atStart = !now || alt(night.evening) >= UP;
  const early = atStart && first.getTime() - begin < 20 * MIN;
  const wholeNight = early && end - last.getTime() < 20 * MIN;
  const text = wholeNight ? (now ? 'up for the rest of the night' : 'up all night')
    : early ? `in the evening sky, well up until about ${clock(last)}`
    : end - last.getTime() < 20 * MIN ? `well up from about ${clock(first)} until dawn`
    : `well up from about ${clock(first)} to ${clock(last)}`;
  const m = moment(first, lat, lon), there = toSky(planetFromEarth(id, m.T).dir, m);
  return { text, atStart, from: first, to: last, where: `${heightOf(there.altDeg)} in the ${wayOf(there.azDeg)}` };
}

export function glance(from: Date, lat: number, lon: number, clock: (d: Date) => string): Glance {
  const edges = nightEdges(from, lat, lon, -18, 0);
  // on a summer night far from the equator it never gets astronomically dark: the Moon and planets are then taken over the twilight night
  const night = edges.dark ? edges : nightEdges(from, lat, lon, -6, 0), { evening, morning } = night;
  // up from the moment its top edge shows, as Sky this week and the almanacs have it
  const moonAlt = (d: Date) => moonSky(moment(d, lat, lon)).altDeg + 0.83;
  const { lit, waxing } = moonLit(new Date((evening.getTime() + morning.getTime()) / 2));
  const cr = crossings(moonAlt, evening, morning, 10 * MIN);
  const rises = cr.find((c) => c.up)?.at ?? null, sets = cr.find((c) => !c.up)?.at ?? null;
  // hours of the dark with the Moon down (or under a tenth lit, which hardly lights the sky)
  let down = 0, samples = 0;
  for (let t = evening.getTime(); t < morning.getTime(); t += 10 * MIN) { samples++; if (lit < 0.1 || moonAlt(new Date(t)) < 0) down++; }
  const moonlessHours = samples ? Math.round((down * 10) / 60 * 2) / 2 : 0;

  // planets: by eye (brighter than magnitude 3), away from the Sun (15 degrees or more), and more than 10 degrees up at some point
  const planets: GlancePlanet[] = [];
  if (night.dark) {
    for (const k of planetsWeek(from, lat, lon, night)) {
      if (k.mag > 3 || k.elongDeg < 15) continue;
      const w = upIn(k.id, from, night, lat, lon, clock);
      if (w) planets.push({ id: k.id, name: k.name, mag: k.mag, ...w });
    }
    // those up as the night begins come first, brightest first; then the ones still to come, in the order they arrive
    const later = (p: GlancePlanet) => (p.from!.getTime() - night.evening.getTime() < 20 * MIN ? 0 : p.from!.getTime());
    planets.sort((a, b) => later(a) - later(b) || a.mag - b.mag);
  }

  const pct = Math.round(lit * 100);
  const moonPart = `The Moon is ${pct}% lit${sets && sets.getTime() > evening.getTime() && moonAlt(evening) > 0 ? ` and sets about ${clock(ten(sets))}` : rises ? ` and rises about ${clock(ten(rises))}` : ''}`;
  let tier: Glance['tier'], headline: string;
  if (!edges.dark) { tier = 'light'; headline = 'It does not get properly dark here tonight, so there is no dark sky to go out for.'; }
  else if (moonlessHours >= 3) { tier = 'dark'; headline = `Worth going out. There are about ${moonlessHours} hours of dark sky with no Moon in the way${planets.length ? `, and ${planets.length === 1 ? 'a planet is' : 'planets are'} up` : ''}.`; }
  else if (lit < 0.5 || moonlessHours >= 1.5) { tier = 'mixed'; headline = `Worth a look. ${moonPart}, so the faintest stars are best when it is down.`; }
  else { tier = 'bright'; headline = `A night for the Moon${planets.length ? ' and the planets' : ''}, not for faint stars. ${moonPart}, so it floods the sky for most of the night.`; }
  return { dark: edges.dark, night: night.dark, evening, morning, begun: evening.getTime() === from.getTime(), moon: { name: phaseName(lit, waxing), lit, waxing, rises, sets, upAtDusk: moonAlt(evening) > 0 }, moonlessHours, planets, tier, headline };
}

/** The Moon and planets lines, in the words the sky map and the home page both use. */
export function moonLine(g: Glance, clock: (d: Date) => string): string {
  const m = g.moon;
  const when = m.upAtDusk ? (m.sets ? `, sets about ${clock(ten(m.sets))}` : ', up all night') : m.rises ? `, rises about ${clock(ten(m.rises))}` : ', down all night';
  // where the Sun never gets down there is no night to say the Moon rises or sets in
  return `${Math.round(m.lit * 100)}% lit${g.night ? when : ''}`;
}
export function planetsLine(g: Glance): string {
  if (g.planets.length) return g.planets.map((p) => `${p.name} ${p.text}`).join('. ') + '.';
  return g.dark ? 'None bright enough to be easy to see by eye are well up tonight.' : 'Too much light to say.';
}

/* Every page that says when a planet is up takes its words from here, so no two can give different times. */

const names = (a: string[]) => (a.length < 2 ? a[0] ?? '' : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);
const soon = (g: Glance, p: GlancePlanet) => p.from!.getTime() - g.evening.getTime() < 20 * MIN;

/** When the planets that open the night are up from: said the same way everywhere on the home page. */
export const upFrom = (g: Glance, now: Date, clock: (d: Date) => string) => (g.evening.getTime() - now.getTime() < MIN ? 'now' : `from about ${clock(ten(g.evening))}`);

/** The large line and the line under it on the home page. */
export function planetsHead(g: Glance, now: Date, clock: (d: Date) => string): { head: string; sub: string } {
  // those up as the dark begins are named large; the line under it is the sky map's own, word for word
  const when = upFrom(g, now, clock);
  const first = g.planets.filter((p) => soon(g, p) && (when !== 'now' || p.atStart)).map((p) => p.name);
  // (one already above the horizon when dark comes is "in view" from then: "up from" is kept for one that rises later)
  const head = first.length ? `${names(first)} ${first.length > 1 ? 'are' : 'is'} ${when === 'now' ? 'up now' : `in view ${when}`}` : g.planets.length ? 'The planets come up later tonight' : g.night ? 'No bright planet tonight' : 'It does not get dark tonight';
  return { head, sub: planetsLine(g) };
}

/** The line at the top of Sky this week. */
export function topLine(g: Glance, clock: (d: Date) => string, beforeDawn: boolean): string {
  if (!g.night) return 'Tonight the sky does not get dark here.';
  return `${beforeDawn ? 'Before dawn' : 'Tonight'}: ${planetsLine(g)} Moon ${moonLine(g, clock)}.`;
}

/** One planet's row on Sky this week. */
export function planetRow(g: Glance, id: Naked, mag: number, elongDeg: number, clock: (d: Date) => string): string {
  const p = g.planets.find((x) => x.id === id);
  if (p) return `${p.text.charAt(0).toUpperCase()}${p.text.slice(1)}. ${g.begun && p.from!.getTime() - g.evening.getTime() < 10 * MIN ? 'Now' : !g.begun && soon(g, p) ? 'As the dark begins' : `At ${clock(p.from!)}`}, ${p.where}.`;
  if (elongDeg < 15) return 'Close to the Sun, so hard to see.';
  if (mag > 3) return 'Too faint to see by eye.';
  return 'Not well up in the dark hours.';
}
