import type { Figure, PlateSpec } from './types';
import { AU_KM } from '../sun';

/** The lists under the drawings. Every body that goes round the Sun is in exactly one. */
export const groups: { id: string; name: string; note: string; ids: string[] }[] = [
  {
    id: 'planets', name: 'The planets',
    note: 'Eight worlds, each large enough to have cleared its own path round the Sun. They all go round the same way and keep close to one flat sheet.',
    ids: ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'],
  },
  {
    id: 'dwarf-planets', name: 'Dwarf planets',
    note: 'Round like a planet, but sharing their part of space with many other bodies. These five are the ones the International Astronomical Union has named as dwarf planets.',
    ids: ['ceres', 'pluto', 'haumea', 'makemake', 'eris'],
  },
  {
    id: 'likely-dwarf-planets', name: 'Likely dwarf planets',
    note: 'Large, far-off worlds that most astronomers who study them expect to be round. The International Astronomical Union has not ruled on them.',
    ids: ['orcus', 'quaoar', 'gonggong', 'sedna'],
  },
];

/** Which bodies each drawing shows. */
export const shown: Record<string, string[]> = {
  inner: ['mercury', 'venus', 'earth', 'mars', 'ceres'],
  outer: ['jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'orcus', 'haumea', 'quaoar', 'makemake', 'gonggong', 'eris'],
  sedna: ['neptune', 'sedna'],
};

const figures: Figure[] = [
  {
    id: 'inner', title: 'The inner Solar System',
    families: [], spanKm: 3.4 * AU_KM, view: 'ecliptic', unit: 'au',
    names: ['mercury', 'venus', 'earth', 'mars', 'ceres'],
    say: 'The four rocky planets, and Ceres in the asteroid belt, the faint band. Millions of small rocky bodies go round there; only Ceres, by far the largest, is drawn.',
  },
  {
    id: 'outer', title: 'The outer Solar System',
    families: [], spanKm: 76 * AU_KM, centreKm: [25.5 * AU_KM, -3.5 * AU_KM], view: 'ecliptic', unit: 'au', marks: 'inner',
    names: ['jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'orcus', 'haumea', 'quaoar', 'makemake', 'gonggong', 'eris'],
    say: 'The four giant planets and seven worlds beyond. All of the drawing above fits in the small square. The faint band is the main part of the Kuiper belt, a ring of icy bodies of which these seven are among the largest.',
    phone: ['jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'eris'],
  },
  {
    id: 'sedna', title: 'Out to Sedna',
    families: [], spanKm: 560 * AU_KM, centreKm: [47 * AU_KM, 461 * AU_KM], view: 'ecliptic', unit: 'au', marks: 'outer',
    names: ['sedna'],
    say: 'Sedna takes about 12,700 years to go round once, and at its furthest is over a thousand times the Earth’s distance from the Sun. The square is the whole of the drawing above, and the small ring inside it is Neptune’s path.',
  },
];

export const solarSystem: PlateSpec = {
  parent: 'sun',
  title: 'The Solar System from above',
  lead: 'Eight planets and nine dwarf planets, each on its real path round the Sun. One drawing cannot hold them all: at a scale that fits Neptune, the Earth’s orbit is three hundredths of the width. So there are three.',
  equatorKm: 695_700,
  rings: [
    { name: 'Asteroid belt', innerKm: 2.06 * AU_KM, outerKm: 3.27 * AU_KM, faint: true, only: 'inner' },
    { name: 'Kuiper belt', innerKm: 39.4 * AU_KM, outerKm: 47.8 * AU_KM, faint: true, only: 'outer' },
  ],
  families: [],
  figures,
  dots: 'Worlds',
  sources: [
    { label: 'NASA/JPL, approximate positions of the planets (orbits of the eight planets, good from 1800 to 2050)', url: 'https://ssd.jpl.nasa.gov/planets/approx_pos.html' },
    { label: 'NASA/JPL Small-Body Database (orbits of the dwarf planets, as measured for mid 2026)', url: 'https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html' },
    { label: 'International Astronomical Union, Pluto and the Solar System (which bodies are named dwarf planets)', url: 'https://www.iau.org/public/themes/pluto/' },
    { label: 'NASA, dwarf planets (the moons of Haumea, Makemake, Eris and the others)', url: 'https://science.nasa.gov/dwarf-planets/' },
    { label: 'NASA, Kuiper belt facts', url: 'https://science.nasa.gov/solar-system/kuiper-belt/facts/' },
    { label: 'NASA, asteroid facts', url: 'https://science.nasa.gov/solar-system/asteroids/facts/' },
  ],
};
