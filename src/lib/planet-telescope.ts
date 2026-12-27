/** The "At the telescope" block for a planet: its figures for this day and its next opposition, worked out on the spot. */
import { figures, equator, where } from './telescope';
import { centuriesSinceJ2000 } from './orbit';
import { planetFromEarth } from './sky/place';
import { planetLook, type Naked } from './sky/week';
import { calendar } from './sky/calendar';
import { body } from './../data/bodies/index';

const DAY = 86400000, AU_KM = 149597870.7;
const day = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

export function planetAtTelescope(id: string, now: Date): string {
  const name = id[0].toUpperCase() + id.slice(1), wide = (body(id)?.meanRadiusKm ?? 0) * 2;
  const across = (au: number) => ((wide / (au * AU_KM)) * 206264.8).toFixed(1);
  const look = planetLook(id as Naked, now), [ra, dec] = equator(planetFromEarth(id, centuriesSinceJ2000(now)).dir);
  const next = calendar(now, new Date(now.getTime() + 800 * DAY)).find((e) => e.kind === 'opposition' && e.title === `${name} at opposition`);
  const then = next ? planetLook(id as Naked, next.at) : null;
  const mag = (m: number) => m.toFixed(1).replace(/^-(?=0\.0$)/, '').replace('-', '−');
  return figures([
    { label: 'Position today', ...where(ra, dec), note: 'For the year 2000.' },
    { label: 'Brightness today', value: mag(look.mag), unit: 'magnitude' },
    { label: 'Size in the sky today', value: across(look.au), unit: 'arcseconds' },
    ...(next && then ? [{ label: 'Next opposition', value: day(next.at), note: `Then magnitude ${mag(then.mag)}, ${across(then.au)} arcseconds.` }] : []),
  ]);
}
