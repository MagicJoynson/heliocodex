/**
 * The bar under an object's name: the same choices in the same order on every object's page, and only the ones that
 * exist for it. Worked out from the data here, so no page keeps its own list of what an object has.
 */
import { plates } from './v2/atlas/plates/index';
import { landmarks } from './v2/atlas/landmarks';
import { allBodies } from '../data/bodies/index';
import { moonCount } from '../data/moon-counts';

/** The chart an object is drawn on, or null when no chart shows it. */
export function chartFor(id: string): string | null {
  const b = allBodies.find((x) => x.id === id);
  if (b) {
    if (id === 'sun') return '/atlas/solar-system';
    if (b.kind === 'moon') return b.parent && b.parent in plates ? `/atlas/${b.parent}` : null;
    if (b.kind === 'asteroid' || b.kind === 'comet') return '/atlas/small-bodies';
    // a planet or dwarf planet with moons has a chart of its own; without, it is on the chart of the Solar System
    return id in plates && (id === 'earth' || moonCount(id) > 0) ? `/atlas/${id}` : '/atlas/solar-system';
  }
  return landmarks.some((l) => l.id === id) ? `/atlas#mark-${id}` : null;
}

export { barHtml, barItems, type Home } from './object-bar';
