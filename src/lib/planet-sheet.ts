// The data sheet for the Sun and the eight planets, in the same order as every other record:
// distance, size, temperature, then mass, the year, the day, density and moons.
// Figures from the NASA NSSDC planetary fact sheets (src/data/facts.json) and JPL; moon counts from the one dated list.
import facts from '../data/facts.json';
import { moonCount, MOONS_AS_OF_TEXT } from '../data/moon-counts';
import { fmt, daysToYear, hoursToDay } from './format';
import { ratio, massBeside, type Cell, type Prov } from './record';

// the four giants have no ground, so "sunrise to sunrise" would promise a surface that is not there
const GIANT_DAY_NOTE = 'No ground, so no sunrise as such: this is how long the planet takes to turn once, as NASA lists it.';
const GIANT_DAY: Record<string, string> = {
  jupiter: GIANT_DAY_NOTE + ' The cloud tops near the equator turn faster: 9 h 50 min against 9 h 55 min for the interior.',
  saturn: GIANT_DAY_NOTE,
  uranus: GIANT_DAY_NOTE + ' It spins backwards.',
  neptune: GIANT_DAY_NOTE,
};

/** Temperatures, from the NSSDC fact sheets (Mercury's range from NASA Science's "Mercury facts"): for the giants, the air where its pressure is the same as at sea level here. */
export const TEMPS: Record<string, { value: string; note: string; short: string; kind: string }> = {
  sun: { value: 'About 5,500\u00a0°C', short: 'about 5,500 °C', note: 'At the visible surface. The core is about 15 million °C.', kind: 'visible surface' },
  mercury: { value: '−180 to 430\u00a0°C', short: '−180 to 430 °C', note: 'Night to day at the ground. With almost no air, the heat escapes as soon as the Sun sets.', kind: 'ground, night to day' },
  venus: { value: '464 °C', short: '464 °C', note: 'At the ground, day and night: hotter than Mercury, under its thick air.', kind: 'ground' },
  earth: { value: '15 °C', short: '15 °C', note: 'Averaged over the whole surface and the whole year.', kind: 'mean surface' },
  mars: { value: '−59 °C', short: '−59 °C', note: 'Averaged over the surface. A summer afternoon at the equator can pass 20 °C.', kind: 'mean surface' },
  jupiter: { value: '−108 °C', short: '−108 °C', note: 'In the clouds, where the air presses as hard as it does at sea level on the Earth.', kind: 'at 1 bar' },
  saturn: { value: '−139 °C', short: '−139 °C', note: 'In the clouds, where the air presses as hard as it does at sea level on the Earth.', kind: 'at 1 bar' },
  uranus: { value: '−197 °C', short: '−197 °C', note: 'In the clouds, where the air presses as hard as it does at sea level on the Earth.', kind: 'at 1 bar' },
  neptune: { value: '−201 °C', short: '−201 °C', note: 'In the clouds, where the air presses as hard as it does at sea level on the Earth.', kind: 'at 1 bar' },
};

const EARTH = facts.planets.earth.physical as unknown as Record<string, number>;
const sup = (n: number) => `<sup>${String(n).replace('-', '−')}</sup>`;
function sci(kg: number) { const ex = Math.floor(Math.log10(kg)); return `${(kg / 10 ** ex).toFixed(2)} × 10${sup(ex)}`; }
const ORDINAL = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'];
const DENSITY_SAYS: Record<string, string> = {
  mercury: 'Rock round a very large core of iron.', venus: 'Rock round a core of iron, much like the Earth.', earth: 'Rock round a core of iron: the densest planet.', mars: 'Rock round a smaller core of iron.',
  jupiter: 'Mostly hydrogen and helium.', saturn: 'Less than water: mostly hydrogen and helium.', uranus: 'Usually said to be mostly water, ammonia and methane; one 2025 study allows mostly rock.', neptune: 'Usually said to be mostly water, ammonia and methane; one 2025 study allows mostly rock.',
};
// When each NASA NSSDC fact sheet says it was last updated, read from the page itself on the day the figures were checked.
const SHEET_UPDATED: Record<string, string> = { sun: '9 May 2024', mercury: '11 January 2024', venus: '11 January 2024', earth: '15 November 2024', mars: '19 May 2025', jupiter: '2 October 2024', saturn: '18 March 2025', uranus: '2 October 2024', neptune: '3 October 2024' };
// The day the data sheets' figures were last compared with the fact sheets. Change it only after comparing them again.
export const SHEET_CHECKED = '4 December 2026';
const CHECKED = SHEET_CHECKED;
// The reference the fact sheet itself gives for the rotation period (its footnote), where it gives one.
const SPIN_FRAME: Record<string, string> = {
  jupiter: 'System III (1965.0) coordinates, the rotation of its magnetic field',
  saturn: 'Saturnian System III coordinates, the rotation of its magnetic field',
  uranus: 'Magnetic coordinates, from the Voyager 2 radio science experiment',
  neptune: 'Magnetic coordinates, from the Voyager 2 radio science experiment',
  sun: 'The adopted period at 16 degrees of latitude',
};
const NO_UNC = 'Not stated by the source.';
/** The provenance of one figure on a data sheet. The kinds of figure are named plainly: measured, worked out from measurements, or fitted to many observations. */
function prov(world: string, key: Cell['key']): Prov | undefined {
  const name = world.charAt(0).toUpperCase() + world.slice(1);
  const base = { source: `NASA NSSDC ${name} Fact Sheet`, url: `https://nssdc.gsfc.nasa.gov/planetary/factsheet/${world}fact.html`, updated: `Page updated ${SHEET_UPDATED[world]}`, checked: CHECKED, unc: NO_UNC };
  const giant = ['jupiter', 'saturn', 'uranus', 'neptune'].includes(world);
  const ph = world === 'sun' ? null : (facts.planets as unknown as Record<string, { physical: Record<string, number> }>)[world].physical;
  switch (key) {
    case 'distance':
      return world === 'sun' ? { ...base, measure: 'One astronomical unit, about the average distance between the Earth and the Sun', kind: 'A defined length: the astronomical unit is fixed at exactly 149,597,870,700 m, so the real mean distance is close to it but not defined by it', unc: 'None: it is a definition.', source: 'NASA/JPL Solar System Dynamics glossary: astronomical unit (as defined by the IAU)', url: 'https://ssd.jpl.nasa.gov/glossary/au.html', updated: 'A definition, not a dated measurement' }
        : { ...base, measure: 'Mean distance from the Sun (semimajor axis of the orbit)', frame: 'Heliocentric orbit, mean elements', kind: 'Fitted to observations: the orbit is solved from many positions of the planet over centuries', also: `Nearest ${fmt(ph!.perihelion_1e6km)} million km, farthest ${fmt(ph!.aphelion_1e6km)} million km`, source: 'NASA/JPL Solar System Dynamics, approximate positions of the planets', url: 'https://ssd.jpl.nasa.gov/planets/approx_pos.html', updated: 'Elements valid for the years 1800 to 2050' };
    case 'size':
      return world === 'sun' ? { ...base, measure: 'Diameter of the visible surface (the photosphere)', kind: 'Observationally derived', also: 'Twice the nominal solar radius, 695,700 km, as in the fact sheet' }
        : { ...base, measure: 'Volumetric mean radius, doubled', frame: 'Radius of a sphere with the same volume as the planet', kind: 'Observationally derived: from spacecraft, radio occultations and imaging', also: `Equatorial radius ${fmt(ph!.radius_equatorial_km)} km${giant ? ', taken at the 1 bar level of the clouds' : ''}; polar radius ${fmt(ph!.radius_polar_km)} km` };
    case 'temperature':
      return { ...base, measure: world === 'sun' ? 'Effective temperature of the visible surface (the photosphere)' : TEMPS[world].kind.charAt(0).toUpperCase() + TEMPS[world].kind.slice(1), kind: world === 'sun' ? 'Observationally derived: the effective temperature, that of a perfect radiator giving out the same light as the visible surface' : world === 'mercury' ? 'Observationally derived. The night-to-day range is from NASA Science, not the fact sheet' : 'Observationally derived. It is one level or one average, not a single number for the whole planet', frame: giant ? 'At 1 bar of pressure, the pressure at sea level on the Earth: the planet has no ground to measure from' : undefined, ...(world === 'mercury' ? { source: 'NASA Science, Mercury facts and the NSSDC Mercury Fact Sheet', url: 'https://science.nasa.gov/mercury/facts/' } : {}) };
    case 'mass':
      return { ...base, measure: world === 'sun' ? 'Mass of the Sun' : 'Mass', kind: world === 'sun' ? 'Observationally derived: worked out from how strongly it pulls on the planets (its GM)' : 'Observationally derived: worked out from how strongly it pulls on moons and spacecraft (its GM)' };
    case 'orbit':
      return { ...base, measure: 'Sidereal orbit period', frame: 'One full turn round the Sun against the fixed stars', kind: 'Fitted to observations', also: world === 'earth' ? 'Tropical year, the cycle of the seasons: 365.242 days' : undefined };
    case 'day': {
      const spin = world === 'sun' ? 609.12 : ph!.rotation_hours;
      return { ...base, measure: world === 'sun' ? 'Rotation period: it varies with latitude, shorter at the equator (about 25 days) and longer near the poles (about 36)' : giant ? 'Length of day, from the rotation period' : 'Length of day, sunrise to sunrise', frame: SPIN_FRAME[world], kind: world === 'sun' ? 'Observationally derived: timed from features that move with the visible surface' : 'Observationally derived: from timing the planet’s turn', also: `Sidereal rotation period ${Math.abs(spin)} hours${spin < 0 ? ', backwards' : ''}${world === 'sun' ? ' (25.4 days), the value NASA adopts for 16 degrees of latitude' : ''}` };
    }
    case 'density':
      return { ...base, measure: 'Mean density', kind: 'Worked out: mass divided by volume, so it carries the errors of both' };
    case 'moons':
      return { measure: 'Number of known natural satellites', kind: 'Counted: the list grows as moons are confirmed', unc: 'Exact for the date given; new small moons are still being found.', source: 'NASA/JPL Solar System Dynamics, planetary satellites', url: 'https://ssd.jpl.nasa.gov/sats/', updated: 'Counted as of ' + MOONS_AS_OF_TEXT, checked: CHECKED };
    default: return undefined;
  }
}
const ORDER = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];

export function planetCells(world: string): Cell[] {
  const cells = planetCellsRaw(world);
  for (const c of cells) c.prov = prov(world, c.key);
  return cells;
}

function planetCellsRaw(world: string): Cell[] {
  const t = TEMPS[world];
  if (world === 'sun') {
    return [
      { key: 'distance', label: 'From the Earth', value: '1', unit: 'au on average', note: 'About 150 million km. Its light takes 8 minutes 19 seconds to reach us.' },
      { key: 'size', label: 'Size', value: '1,391,400', unit: 'km across', note: '109 times the Earth’s width.' },
      { key: 'temperature', label: `Temperature, ${t.kind}`, value: t.value, note: t.note },
      { key: 'mass', label: 'Mass', value: '333,000', unit: 'times the Earth’s', note: `${sci(1.989e30)} kg, 99.8 per cent of the whole Solar System.` },
      { key: 'day', label: 'Turns once in', value: 'About 25', unit: 'days', note: 'At its equator. Near the poles it takes about 36, because it is not solid.' },
      { key: 'density', label: 'Density', value: '1.41', unit: 'times water', note: 'Hot gas, packed tightest at the centre.' },
    ];
  }
  const p = (facts.planets as unknown as Record<string, { physical: Record<string, number>; elements: { a_au: number; e: number } }>)[world];
  const ph = p.physical, a = p.elements.a_au, n = moonCount(world), km = ph.radius_mean_km * 2, kg = ph.mass_1e24kg * 1e24;
  const isEarth = world === 'earth';
  return [
    { key: 'distance', label: 'From the Sun', value: a < 10 ? a.toFixed(2) : a.toFixed(1), unit: 'au on average', note: `From ${fmt(ph.perihelion_1e6km)} to ${fmt(ph.aphelion_1e6km)} million km. The ${ORDINAL[ORDER.indexOf(world)]} planet out.` },
    { key: 'size', label: 'Size', value: fmt(km), unit: 'km across', note: isEarth ? 'The yardstick for the other planets.' : `${ratio(km / (EARTH.radius_mean_km * 2), 'the Earth’s width')}.` },
    { key: 'temperature', label: `Temperature, ${t.kind}`, value: t.value, note: t.note },
    { key: 'mass', label: 'Mass', ...(isEarth ? { value: sci(kg), unit: 'kg', note: 'The yardstick for the other planets.' } : { ...massBeside(ph.mass_1e24kg / EARTH.mass_1e24kg), note: `${sci(kg)} kg.` }) },
    { key: 'orbit', label: 'A year (sidereal)', value: daysToYear(ph.orbit_period_days).split(' ')[0], unit: daysToYear(ph.orbit_period_days).split(' ').slice(1).join(' '), note: isEarth ? 'Once round the Sun against the stars: 365.256 days. The seasons repeat a little sooner, every 365.242 days (the tropical year).' : 'Once round the Sun against the stars, in the Earth’s days or years.' },
    { key: 'day', label: 'A day', value: hoursToDay(ph.day_hours).split(' ')[0], unit: hoursToDay(ph.day_hours).split(' ').slice(1).join(' '), note: GIANT_DAY[world] ?? (ph.rotation_hours < 0 ? 'Sunrise to sunrise. It spins backwards.' : 'Sunrise to sunrise.') },
    { key: 'density', label: 'Density', value: fmt(ph.density_kgm3 / 1000, 2), unit: 'times water', note: DENSITY_SAYS[world] },
    { key: 'moons', label: 'Moons', value: n === 0 ? 'None' : String(n), note: n === 0 ? undefined : `Known, as of ${MOONS_AS_OF_TEXT}, from NASA JPL.` },
  ];
}
