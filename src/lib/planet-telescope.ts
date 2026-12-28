/** The "At the telescope" block for a planet: its figures for this day and its next good date, worked out on the spot. */
import { figures, equator, where, magnitude, needByMagnitude, type Figure } from './telescope';
import { centuriesSinceJ2000 } from './orbit';
import { planetFromEarth } from './sky/place';
import { planetLook, type Naked } from './sky/week';
import { calendar } from './sky/calendar';
import { needWords } from './sky/tonight';
import { body } from './../data/bodies/index';

const DAY = 86400000, AU_KM = 149597870.7;
const day = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

// Uranus and Neptune are outside planetLook's formulas. Astronomical Almanac, as set out by Jean Meeus: they hardly change with phase.
const FAR: Record<string, number> = { uranus: -7.19, neptune: -6.87 };
// Neptune's brightness alone would say "binoculars", and Uranus's "by eye": both would read against the line at the top of their pages
const OWN_NOTE: Record<string, string> = { uranus: 'Binoculars pick it out. From a very dark place it is just visible by eye.', neptune: 'Binoculars show it as a point of light. A telescope is needed to tell it from a star.' };
export function look(id: string, d: Date): { mag: number; au: number } {
  if (!(id in FAR)) return planetLook(id as Naked, d);
  const p = planetFromEarth(id, centuriesSinceJ2000(d));
  return { mag: FAR[id] + 5 * Math.log10(p.sunAu * p.au), au: p.au };
}

export function planetFigures(id: string, now: Date): Figure[] {
  const name = id[0].toUpperCase() + id.slice(1), wide = (body(id)?.meanRadiusKm ?? 0) * 2;
  const across = (au: number) => ((wide / (au * AU_KM)) * 206264.8).toFixed(1);
  const today = look(id, now), [ra, dec] = equator(planetFromEarth(id, centuriesSinceJ2000(now)).dir);
  // Mercury and Venus are never opposite the Sun: they are best placed when they are farthest from it
  const inner = id === 'mercury' || id === 'venus';
  const next = calendar(now, new Date(now.getTime() + 800 * DAY)).find((e) => (inner ? e.kind === 'elongation' && e.title.startsWith(`${name} at`) : e.kind === 'opposition' && e.title === `${name} at opposition`));
  const then = next ? look(id, next.at) : null;
  const best: Figure[] = !next || !then ? [] : [inner
    ? { label: 'Next best time', value: day(next.at), note: `${next.title.endsWith('east') ? 'In the evening sky, after sunset' : 'In the morning sky, before sunrise'}, ${next.figure} at greatest elongation.` }
    : { label: 'Next opposition', value: day(next.at), note: `Then magnitude ${magnitude(then.mag)}, ${across(then.au)} arcseconds.` }];
  return [
    { label: 'Position today', value: where(ra, dec), note: 'For the year 2000.' },
    { label: 'Brightness today', value: magnitude(today.mag), unit: 'magnitude', note: id === 'mercury' ? 'By eye, but only low in the twilight.' : OWN_NOTE[id] ?? needWords(needByMagnitude(today.mag), undefined, today.mag) },
    { label: 'Size in the sky today', value: across(today.au), unit: 'arcseconds' },
    ...best,
  ];
}
export const planetAtTelescope = (id: string, now: Date): string => figures(planetFigures(id, now));
