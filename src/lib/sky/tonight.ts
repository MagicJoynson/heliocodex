/**
 * What can be seen tonight of something that keeps its place among the stars: a galaxy, a nebula, a cluster, a star
 * or the middle of a constellation. The same sums as the sky map (place.ts) and the same night as Home, the map and
 * Sky this week (week.ts, nightEdges). Nothing is fetched or stored.
 */
import { fromEquator2000, moment, moonSky, toSky, type Vec } from './place';
import { nightEdges, moonLit } from './week';
import { wayOf } from './words';

const MIN = 60000, STEP = 10 * MIN;
/** Lower than this and roofs and thick air hide it: the same rule as for the planets. */
const UP = 10;

/** Right ascension and declination in degrees, for the year 2000. */
export type Pos = [number, number];
/** 'edge': at the limit of sight. 'nasa': a telescope by our rule, but NASA says binoculars show it. The rule is in src/data/what-it-takes.ts. */
export type Need = 'eye' | 'edge' | 'binoculars' | 'nasa' | 'telescope' | 'radio';

/** Large and spread thin: the magnitude makes these sound much easier than they are. */
export const LARGE_FAINT = new Set(['triangulum-galaxy', 'southern-pinwheel', 'messier-74', 'helix-nebula']);

export interface Night {
  now: Date; evening: Date; morning: Date;
  /** 'dark': the Sun gets 18 degrees under. 'dim': only 12. 'light': not even that. */
  level: 'dark' | 'dim' | 'light';
  /** the night had already begun at the moment asked about */
  begun: boolean;
  lat: number; lon: number;
  moon: number;
}

export function tonightAt(now: Date, lat: number, lon: number): Night {
  let edges = nightEdges(now, lat, lon, -18, 0), level: Night['level'] = 'dark';
  if (!edges.dark) { edges = nightEdges(now, lat, lon, -12, 0); level = edges.dark ? 'dim' : 'light'; }
  if (!edges.dark) edges = nightEdges(now, lat, lon, -6, 0);
  const { evening, morning } = edges;
  return { now, evening, morning, level, begun: evening.getTime() === now.getTime(), lat, lon, moon: moonLit(new Date((evening.getTime() + morning.getTime()) / 2)).lit };
}

export interface Look { at: Date; alt: number; az: number }
export interface Seen {
  /** 'never': never rises here. 'horizon': never gets 10 degrees up here. 'light': no dark sky tonight. 'day': well up only by daylight or twilight. 'up': can be looked for. */
  kind: 'never' | 'horizon' | 'light' | 'day' | 'up';
  /** never goes below the horizon */
  always: boolean;
  first?: Look; best?: Look; last?: Look;
  /** the Moon while the thing is up: 'no' (down, or too thin to matter), 'yes', or it rises or sets part way */
  moon: 'no' | 'yes' | 'rises' | 'sets'; moonAt?: Date;
  /** asked part way through a night in which it is over: the night that comes next, where it can be looked for again */
  again?: { night: Night; seen: Seen };
}

const DAY = 864e5;
/** The next local midday: the night that follows it is looked at whole, from dusk to dawn. */
export const noonAfter = (d: Date, lon: number) => new Date((Math.floor((d.getTime() + (lon / 360) * DAY - DAY / 2) / DAY) + 1.5) * DAY - (lon / 360) * DAY);
/** Whether the night that follows that midday is this evening's or tomorrow's, by the date on the place's own clocks
 * (`zone`): after midnight in summer time the Sun's clock is still on the day before. */
export function whichEvening(now: Date, lon: number, zone?: string): string {
  const day = (d: Date) => (zone ? d.toLocaleDateString('en-GB', { timeZone: zone }) : Math.floor((d.getTime() + (lon / 360) * DAY) / DAY));
  return day(noonAfter(now, lon)) === day(now) ? 'this evening' : 'tomorrow evening';
}

export const seen = (n: Night, pos: Pos): Seen => seenAt(n, fromEquator2000(...pos), pos[1]);

/** The same for a direction in the frame `toSky` takes, with its declination in degrees. */
export function seenAt(n: Night, dir: Vec, dec: number): Seen {
  const s = seenIn(n, dir, dec);
  // "not while it is dark" can only be said of a whole night, so one already under way is followed by the next
  if (s.kind === 'day' && n.begun) {
    const night = tonightAt(noonAfter(n.now, n.lon), n.lat, n.lon), seen = seenIn(night, dir, dec);
    if (seen.kind === 'up') return { ...s, again: { night, seen } };
  }
  return s;
}
function seenIn(n: Night, dir: Vec, dec: number): Seen {
  const top = 90 - Math.abs(n.lat - dec), always = n.lat >= 0 ? dec > 90 - n.lat : dec < -90 - n.lat;
  const none = (kind: Seen['kind']): Seen => ({ kind, always, moon: 'no' });
  if (top < 0) return none('never');
  if (top < UP) return none('horizon');
  if (n.level === 'light') return none('light');
  const look = (t: number): Look => { const at = new Date(t), m = moment(at, n.lat, n.lon), s = toSky(dir, m); return { at, alt: s.altDeg, az: s.azDeg }; };
  let first: Look | undefined, last: Look | undefined, best: Look | undefined;
  // on the clock's ten minutes, so two pages opened a moment apart give the same times
  const times = [n.evening.getTime()];
  for (let t = Math.ceil((n.evening.getTime() + 1) / STEP) * STEP; t <= n.morning.getTime(); t += STEP) times.push(t);
  for (const t of times) {
    const l = look(t);
    if (l.alt < UP) continue;
    first ??= l; last = l;
    if (!best || l.alt > best.alt) best = l;
  }
  if (!first || !last || !best) return none('day');
  const moonUp = (t: Date) => n.moon >= 0.4 && moonSky(moment(t, n.lat, n.lon)).altDeg > 0;
  let moon: Seen['moon'] = moonUp(first.at) ? 'yes' : 'no', moonAt: Date | undefined;
  for (const t of times) {
    if (t <= first.at.getTime() || t > last.at.getTime()) continue;
    const up = moonUp(new Date(t));
    if (up !== (moon === 'yes')) { moon = up ? 'rises' : 'sets'; moonAt = new Date(t); break; }
  }
  return { kind: 'up', always, first, best, last, moon, moonAt };
}

/** The first night in the year ahead, looked at week by week and each from dusk to dawn, when it stands well up in a dark sky for an hour or more. */
export function nextSeen(from: Date, lat: number, lon: number, dir: Vec, dec: number): Date | null {
  const first = noonAfter(from, lon).getTime();
  for (let week = 0; week < 53; week++) {
    const night = tonightAt(new Date(first + week * 7 * DAY), lat, lon), s = seenIn(night, dir, dec);
    if (s.kind === 'up' && s.last!.at.getTime() - s.first!.at.getTime() >= 60 * MIN) return s.first!.at;
  }
  return null;
}
/** "early March" */
export const partOfMonth = (d: Date): string => `${d.getUTCDate() <= 10 ? 'early' : d.getUTCDate() <= 20 ? 'the middle of' : 'late'} ${d.toLocaleDateString('en-GB', { month: 'long', timeZone: 'UTC' })}`;

/** "about 3 fists up": a fist held at arm's length covers about 10 degrees. */
export const fists = (alt: number) => (alt >= 75 ? 'almost overhead' : alt < 15 ? 'about a fist up' : `about ${Math.round(alt / 10)} fists up`);
const where = (l: Look) => (l.alt >= 75 ? 'almost overhead' : `${fists(l.alt)} in the ${wayOf(l.az)}`);

/** A time to the nearest ten minutes: the sums are not good for more, and 18:01 looks as if they were. */
export const toTen = (d: Date) => new Date(Math.round(d.getTime() / STEP) * STEP);

/** The sentences about tonight. `from` is "London" or "where you are"; `clock` writes a time there. */
export function tonightWords(n: Night, s: Seen, from: string, write: (d: Date) => string, zone?: string): string {
  const clock = (d: Date) => write(toTen(d));
  if (s.kind === 'never') return `It never rises above the horizon from ${from}, so it cannot be seen from there.`;
  if (s.kind === 'horizon') return `It never gets more than a fist above the horizon from ${from}, so it is not worth looking for there.`;
  if (s.kind === 'light') return `The sky does not get dark enough tonight from ${from} to look for it.`;
  if (s.again) {
    const when = whichEvening(n.now, n.lon, zone);
    return tonightWords(s.again.night, s.again.seen, from, write, zone).replace(/^Up (later )?tonight from [^.]*\./, (_, later) => `Not for the rest of this night from ${from}, but up again ${later ? 'later ' : ''}${when}.`);
  }
  if (s.kind === 'day') return `Not tonight from ${from}: it is only well up while the sky is light.`;
  const first = s.first!, best = s.best!, last = s.last!, out: string[] = [];
  const atStart = first.at.getTime() - n.evening.getTime() < 20 * MIN, toEnd = n.morning.getTime() - last.at.getTime() < 20 * MIN;
  if (atStart) out.push(n.begun ? `Up now from ${from}: look ${where(first)}.` : `Up tonight from ${from}. As the dark begins, about ${clock(n.evening)}, look ${where(first)}.`);
  else out.push(`Up later tonight from ${from}. From about ${clock(first.at)} look ${where(first)}.`);
  const climbs = best.alt - first.alt >= 7 && best.at.getTime() - first.at.getTime() > 30 * MIN;
  if (climbs) out.push(n.morning.getTime() - best.at.getTime() < 20 * MIN ? `It climbs until dawn, to ${where(best)}.` : `It is highest about ${clock(best.at)}, ${where(best)}.`);
  if (!toEnd) out.push(`By about ${clock(new Date(last.at.getTime() + STEP))} it is too low.`);
  if (s.always && toEnd) out.push('It never sets there.');
  if (n.level === 'dim') out.push('The sky does not get fully dark tonight, so faint things are harder.');
  const lit = `${Math.round(n.moon * 100)}% lit`;
  if (s.moon === 'yes') out.push(`The Moon, ${lit}, is up too and will wash out faint things.`);
  else if (s.moon === 'rises') out.push(s.moonAt!.getTime() - first.at.getTime() > 90 * MIN ? `Best before about ${clock(s.moonAt!)}, when the Moon rises, ${lit}.` : `The Moon, ${lit}, rises about ${clock(s.moonAt!)} and will wash out faint things after that.`);
  else if (s.moon === 'sets') out.push(`It is better after about ${clock(s.moonAt!)}, when the Moon sets.`);
  return out.join(' ');
}

/** `mag` is for a star or a planet: a bright one needs no dark place, and nor do the Pleiades. */
export function needWords(need: Need, id?: string, mag?: number): string {
  if (need === 'radio') return 'Only radio telescopes can see it.';
  if (id && LARGE_FAINT.has(id)) return 'It is large and faint, much harder than its magnitude suggests: it needs a really dark sky and no Moon.';
  if (need === 'eye' && (id === 'messier-45' || (mag !== undefined && mag <= 3))) return 'You can see it by eye.';
  return { eye: 'You can see it by eye from a dark place.', edge: 'It is just visible by eye from a very dark place, and easier in binoculars.', binoculars: 'You need binoculars.',
    nasa: 'A telescope is best, but NASA says binoculars will do.', telescope: 'You need a telescope.' }[need];
}
