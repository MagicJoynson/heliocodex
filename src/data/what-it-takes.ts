// What it takes to see each galaxy, nebula and cluster: one rule from its brightness, so that two alike never ask for different things.
// The tonight lines, the openings, the Messier list, the sky map and the constellation pages all read it from here.
import type { DeepSky } from './deep-sky';
import type { Need } from '../lib/sky/tonight';
import PLACES from './deep-sky-places.json';

// Brightness is OpenNGC's figure (CC BY-SA 4.0), to one decimal place. For these five clusters it is far too bright, so what NASA's page for each says is used instead.
const NOT_BY_BRIGHTNESS: Record<string, Need> = { 'messier-10': 'binoculars', 'messier-12': 'binoculars', 'messier-14': 'telescope', 'messier-19': 'binoculars', 'messier-71': 'binoculars' };
// too faint for binoculars by the rule, but NASA's page for each says that binoculars show it
const NASA_SAYS = new Set(['messier-49', 'messier-69', 'messier-75', 'messier-79', 'messier-86', 'messier-90', 'messier-95', 'messier-107', 'cigar-galaxy']);

export function needOf(d: Pick<DeepSky, 'id' | 'kind'>): Need {
  if (d.id === 'sagittarius-a-star') return 'radio';
  // a small part of the Eagle Nebula, whose magnitude is that of the whole
  if (d.id === 'pillars-of-creation') return 'telescope';
  if (NOT_BY_BRIGHTNESS[d.id]) return NOT_BY_BRIGHTNESS[d.id];
  const mag = Math.round((PLACES as unknown as Record<string, number[]>)[d.id][2] * 10) / 10;
  if (mag <= 5) return 'eye';
  // a glowing cloud's light is spread out, so the edge of sight is for clusters and galaxies, and for the Lagoon Nebula, whose page says the eye can see it
  if (mag <= 6.5 && (!/nebula/i.test(d.kind) || d.id === 'lagoon-nebula')) return 'edge';
  return mag <= 8 ? 'binoculars' : NASA_SAYS.has(d.id) ? 'nasa' : 'telescope';
}
