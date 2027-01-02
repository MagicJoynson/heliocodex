/**
 * Places people ask Go to for that the 3D view does not draw, each with its page on the site where there is one. Go to
 * says "not in the 3D view yet" for these instead of offering something with a similar name. Made when the site is built;
 * take a line out when the place is drawn (names-and-notes.test.ts checks that none of these is also a place in Go to).
 */
import { DEEP_SKY } from '../../data/deep-sky';
import { EXOPLANETS } from '../../data/exoplanets';
import { NEBULAE_3D } from '../../data/nebulae-3d';
import type { NotDrawn } from './search-names';

/** the galaxies and nebulae with a page that the view does draw, or has a view centred on */
const DRAWN = new Set(['andromeda-galaxy', 'triangulum-galaxy', 'large-magellanic-cloud', 'small-magellanic-cloud', 'orion-nebula', 'messier-45', 'messier-32', 'messier-110', 'sagittarius-a-star', ...NEBULAE_3D.flatMap((n) => (n.page ? [n.page.replace('/deep-sky/', '')] : []))]);

const others: NotDrawn[] = [
  [['Hubble', 'Hubble Space Telescope'], '/telescopes/hubble'],
  [['Chandra'], '/telescopes/chandra'],
  [['Gaia'], '/telescopes/gaia'],
  [['Rubin Observatory', 'Vera Rubin Observatory', 'Vera C. Rubin Observatory'], '/telescopes/vera-rubin-observatory'],
  [['New Horizons'], '/spacecraft/new-horizons'],
  [['Parker Solar Probe', 'Parker'], '/spacecraft/parker-solar-probe'],
  [['Galileo'], '/spacecraft/galileo'],
  [['International Space Station', 'ISS', 'space station'], '/atlas#mark-space-station'],
  [['Olympus Mons'], '/mars'], [['Valles Marineris'], '/mars'], [['Jezero'], '/mars'],
  [['Tycho'], '/worlds/moon'], [['Tranquility Base', 'Sea of Tranquility', 'Tranquility'], '/worlds/moon'],
  [['Caloris'], '/mercury'],
  [['M87*'], '/deep-sky/messier-87'],
  [['Hyades'], ''], [['Omega Centauri'], ''], [['Coma Cluster'], ''], [['Rosetta'], ''], [['Pioneer'], ''],
];

export const missingPlaces: NotDrawn[] = [
  ...DEEP_SKY.filter((d) => !DRAWN.has(d.id)).map((d): NotDrawn => {
    const names = [d.name.replace(/^The /, ''), ...(d.m ? [`M${d.m}`, `Messier ${d.m}`] : []), ...(d.also.match(/NGC ?\d+/g) ?? [])];
    return [names, `/deep-sky/${d.id}`];
  }),
  ...// (a planet's star may be one the view does have, Barnard's for one: then only the planet is missing)
  EXOPLANETS.filter((p) => !p.go).map((p): NotDrawn => [[p.name, ...(p.star === 'Barnard’s Star' ? [] : [p.star]), ...(p.aliases ?? [])], `/exoplanets/${p.id}`]),
  ...others,
];
