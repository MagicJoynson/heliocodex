/** Everything on the Sky events page, as one list: the planet and Moon events from calendar.ts plus NASA GSFC's eclipses. Shared by that page and the home page. */
import { calendar, type Item } from './calendar';
import { events, moonLit, SHOWERS } from './week';
import eclipseData from '../../data/eclipses.json';

const KIND: Record<string, string> = { 'Annular Solar': 'Annular solar eclipse', 'Total Solar': 'Total solar eclipse', 'Partial Solar': 'Partial solar eclipse', 'Hybrid Solar': 'Hybrid solar eclipse', 'Total Lunar': 'Total lunar eclipse', 'Partial Lunar': 'Partial lunar eclipse', 'Penumbral Lunar': 'Penumbral lunar eclipse' };
// eclipses, from NASA Goddard's predictions (src/data/eclipses.json): the moment of greatest eclipse
const eclipses: Item[] = eclipseData.eclipses.map((e) => ({ at: new Date(e.at), kind: 'eclipse' as const, title: KIND[e.kind] ?? `${e.kind} eclipse`, text: `At the moment of greatest eclipse. Whether you can see it, and how much of it, depends on where you are on Earth.`, figure: `Magnitude ${e.magnitude.toFixed(3)}` }));
// a penumbral eclipse of the Moon below magnitude 0.1 cannot be noticed by eye: leave it out
const visibleEclipses = eclipses.filter((e) => !(e.title.startsWith('Penumbral') && parseFloat((e.figure ?? '').replace('Magnitude ', '')) < 0.1));
/** The main meteor showers' peaks, from the one list Sky this week uses (week.ts), with what the Moon does that night. */
/**
 * A shower's peak is a moment, but it is watched over a night that crosses two dates, best in the hours before dawn.
 * The night meant is the one whose morning is the peak's own date, counted from eight hours after it (so a peak in the
 * afternoon or evening belongs to the night that follows). Checked against the IMO's 2027 calendar (page reviews).
 */
export function showerNight(at: Date, zone = 'UTC'): { words: string; short: string; best: string; ends: Date } {
  const morning = new Date(at.getTime() + 8 * 3600000), evening = new Date(morning.getTime() - 86400000);
  const day = (d: Date) => Number(d.toLocaleDateString('en-GB', { timeZone: zone, day: 'numeric' }));
  const month = (d: Date, how: 'long' | 'short') => d.toLocaleDateString('en-GB', { timeZone: zone, month: how });
  const a = day(evening), b = day(morning), one = month(evening, 'long') === month(morning, 'long');
  const nth = `${b}${b % 100 > 10 && b % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][b % 10] ?? 'th'}`;
  return {
    words: `${a}${one ? '' : ` ${month(evening, 'long')}`} to ${b} ${month(morning, 'long')}`,
    short: `${a}${one ? '' : ` ${month(evening, 'short')}`}–${b} ${month(morning, 'short')}`,
    best: `Best before dawn on the ${nth}.`,
    ends: new Date(morning.getTime() + 6 * 3600000),
  };
}

export function showers(start: Date, end: Date): Item[] {
  return events(start, end).filter((e) => e.kind === 'meteors').map((e) => {
    const s = SHOWERS.find((x) => e.title === `${x.name} peak`)!, lit = moonLit(e.at).lit, pct = Math.round(lit * 100);
    const moon = pct < 2 ? 'There is no Moon that night.' : lit < 0.3 ? `The Moon, ${pct}% lit, will hardly get in the way.` : lit < 0.65 ? `The Moon, ${pct}% lit, may hide the fainter ones while it is up.` : `The Moon, ${pct}% lit, will hide all but the brighter ones.`;
    const north = s.dec > 30 ? ' Far better seen from north of the equator.' : '';
    return { at: e.at, kind: 'meteors' as const, title: `${s.name} meteor shower`, text: `Up to about ${s.zhr} an hour under a perfect dark sky; most people see far fewer. ${moon}${north}`, figure: 'Peak known to within about a day' };
  });
}
export function upcoming(start: Date, end: Date): Item[] {
  return [...calendar(start, end), ...showers(start, end), ...visibleEclipses.filter((e) => e.at >= start && e.at <= end)].sort((a, b) => a.at.getTime() - b.at.getTime());
}
