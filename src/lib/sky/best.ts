// When to look: for something in the week's list, the best time from the reader's place to go out and see it,
// with its direction and height in plain words. Null when the event is only a date, with nothing to look at.
import { moment, toSky, sunFromEarth, planetFromEarth, moonSky, equatorToSky, type Moment } from './place';
import { NAME, NAKED, SHOWERS, type Event } from './week';
import { wayOf, heightOf } from './words';

export type Look =
  | { seen: true; from: Date; /** when daylight comes or it sinks too low */ until: Date; alt: number; az: number; where: string }
  | { seen: false; why: string };

type At = (m: Moment) => { altDeg: number; azDeg: number };
const STEP = 10 * 60000, HOUR = 3600000, RAD = Math.PI / 180;

const planet = (id: string): At => (m) => toSky(planetFromEarth(id, m.T).dir, m);
const moon: At = (m) => moonSky(m);

/** What has to be in the sky for this event to be seen. */
function targets(e: Event): { list: At[]; name: string } | null {
  if (e.kind === 'meteors') {
    const s = SHOWERS.find((x) => e.title.startsWith(x.name));
    if (!s) return null;
    const a = s.ra * RAD, d = s.dec * RAD;
    return { list: [(m) => equatorToSky([Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d)], m)], name: 'the point they stream from' };
  }
  if (e.kind === 'moon') return e.title === 'New Moon' ? null : { list: [moon], name: 'the Moon' };
  if (e.kind !== 'planets') return null;
  const ids = NAKED.filter((id) => e.title.includes(NAME[id]));
  // a planet passing the Sun is lost in its glare: a date, not something to look for
  if (!ids.length || e.text.includes("lost in its glare")) return null;
  const list = ids.map(planet), withMoon = e.title.startsWith('Moon near');
  if (withMoon) list.push(moon);
  return { list, name: [withMoon ? 'the Moon' : '', ...ids.map((i) => NAME[i])].filter(Boolean).join(' and ') };
}

export function bestLook(e: Event, lat: number, lon: number, now: Date): Look | null {
  const t = targets(e);
  if (!t) return null;
  // the nights either side of the event, from now on
  const start = Math.max(now.getTime(), e.at.getTime() - 30 * HOUR), end = Math.max(e.at.getTime() + 30 * HOUR, now.getTime() + 24 * HOUR);
  // a shower wants a properly dark sky; a bright planet or the Moon shows in twilight
  const sunMax = e.kind === 'meteors' ? -12 : /Mercury|Venus/.test(e.title) ? -4 : -6;
  type Step = { at: number; low: number; az: number };
  let darkSeen = false;
  // the Moon's phase shows by day too, so where no night holds it, daylight will do; a shower needs its point well up
  const tries: [number, boolean][] = e.kind === 'meteors' ? [[10, true]] : e.kind === 'moon' ? [[10, true], [4, true], [10, false]] : [[10, true], [4, true]];
  for (const [floor, wantsDark] of tries) {
    const windows: Step[][] = [];
    let open: Step[] | null = null;
    for (let at = Math.ceil(start / STEP) * STEP; at <= end; at += STEP) {
      const m = moment(new Date(at), lat, lon);
      const dark = toSky(sunFromEarth(m.T), m).altDeg < sunMax;
      darkSeen ||= dark;
      const pos = t.list.map((f) => f(m)), low = Math.min(...pos.map((p) => p.altDeg));
      if ((dark || !wantsDark) && low >= floor) { if (!open) windows.push((open = [])); open.push({ at, low, az: pos[0].azDeg }); }
      else open = null;
    }
    if (!windows.length) continue;
    // the night nearest the event's own moment
    const gap = (w: Step[]) => Math.max(0, w[0].at - e.at.getTime(), e.at.getTime() - w[w.length - 1].at);
    const night = windows.sort((a, b) => gap(a) - gap(b))[0];
    // a shower is best while its radiant is near its highest, which for most is the last hours before dawn: give those
    // hours, not the moment of the top, which often comes minutes before daylight. The rest: from the first good moment
    const top = night.reduce((a, b) => (b.low > a.low ? b : a)), good = Math.sin(top.low * RAD) * 0.8;
    const span = e.kind === 'meteors' ? night.filter((s) => Math.sin(s.low * RAD) >= good) : night;
    // the direction is the one at the hour given, which is also how the sight is drawn
    const pick = span[0];
    return { seen: true, from: new Date(span[0].at), until: new Date(span[span.length - 1].at + STEP), alt: pick.low, az: pick.az, where: `${heightOf(pick.low)} in the ${wayOf(pick.az)}` };
  }
  const are = t.list.length > 1 ? 'are' : 'is';
  return { seen: false, why: e.kind === 'moon' ? 'the Moon stays too low there, or below the horizon' : !darkSeen ? 'the sky does not get dark enough there just now' : e.kind === 'meteors' ? 'the point they stream from stays too low there, or below the horizon' : `the sky is not dark at any time when ${t.name} ${are} high enough to see` };
}
