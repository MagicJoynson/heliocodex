// The chart of small bodies: a chosen few asteroids and comets on their real orbits, and a diagram
// of where the known asteroids are thick and thin. The body list is src/data/bodies/small.json.
import type { Figure, PlateSpec } from './types';
import { AU_KM } from '../sun';

/** The lists, each beside the drawing its bodies are easiest to see on. Every chosen small body is in exactly one. */
export const lists: Record<string, { name?: string; ids: string[] }[]> = {
  near: [{ ids: ['apophis', 'bennu', 'ryugu', 'itokawa', 'eros', 'didymos'] }],
  belt: [{ ids: ['gaspra', 'vesta', 'lutetia', 'mathilde', 'juno', 'pallas', 'ida', 'psyche', 'hygiea', 'hektor'] }],
  comets: [{ ids: ['encke', 'tempel-1', 'wild-2', 'churyumov-gerasimenko', 'hartley-2', 'borrelly'] }],
  far: [{ ids: ['chiron', 'halley', 'arrokoth'] }, { name: 'Too far out to draw', ids: ['2012-vp113', 'leleakuhonua', 'hale-bopp'] }],
};

/** Which bodies each drawing shows. Planets are there for scale. */
export const shown: Record<string, string[]> = {
  near: ['earth', 'mars', 'apophis', 'bennu', 'ryugu', 'itokawa', 'eros', 'didymos'],
  belt: ['mars', 'jupiter', 'gaspra', 'vesta', 'lutetia', 'mathilde', 'juno', 'pallas', 'ida', 'psyche', 'hygiea', 'hektor'],
  comets: ['earth', 'jupiter', 'encke', 'tempel-1', 'wild-2', 'churyumov-gerasimenko', 'hartley-2', 'borrelly'],
  far: ['jupiter', 'saturn', 'neptune', 'chiron', 'halley', 'arrokoth'],
};
/** Chosen bodies whose orbits fit on no drawing here, and why. */
export const offChart: Record<string, string> = {
  '2012-vp113': 'Its path reaches about 455 au from the Sun, nine times as far as the widest drawing here.',
  leleakuhonua: 'Its path reaches about 2,600 au from the Sun, more than fifty times as far as the widest drawing here.',
  'hale-bopp': 'Its path reaches about 354 au from the Sun, seven times as far as the widest drawing here.',
};

const figures: Figure[] = [
  {
    id: 'near', title: 'Asteroids near the Earth',
    say: 'Six asteroids whose paths come close to the Earth’s, close enough for spacecraft to reach them and bring pieces home. Some cross the Earth’s path on the page, but their tilts take them above or below it almost every time.',
    families: [], spanKm: 2.45 * AU_KM, view: 'ecliptic', unit: 'au',
    names: { earth: 200, mars: 20, apophis: 150, bennu: 250, ryugu: 300, itokawa: 60, eros: 110, didymos: 265 },
  },
  {
    id: 'belt', title: 'The asteroid belt',
    say: 'Nine asteroids of the main belt, and Hektor, which shares Jupiter’s path. The faint band is where most of the belt lies. It is mostly empty space: spacecraft cross it without steering round anything. Ceres, the largest body in it, is a dwarf planet and is on the <a href="/atlas/solar-system#ceres">Solar System chart</a>.',
    families: [], spanKm: 5.75 * AU_KM, view: 'ecliptic', unit: 'au', marks: 'near',
    names: { mars: 200, jupiter: 20, gaspra: 100, vesta: 310, lutetia: 240, mathilde: 255, juno: 215, pallas: 60, ida: 135, psyche: 292, hygiea: 85, hektor: 160 },
  },
  {
    id: 'comets', title: 'Comets that stay close',
    say: 'Six comets that go round in three to seven years. All but Encke swing out to about Jupiter’s distance, because it is Jupiter’s pull that holds them on such short paths.',
    families: [], spanKm: 6.3 * AU_KM, view: 'ecliptic', unit: 'au',
    names: { earth: 200, jupiter: 20, encke: 95, 'tempel-1': 170, 'wild-2': 110, 'churyumov-gerasimenko': 235, 'hartley-2': 275, borrelly: 160 },
  },
  {
    id: 'far', title: 'Among the giant planets and beyond',
    say: 'Chiron goes round among the giant planets, and Arrokoth in the Kuiper belt. Halley’s Comet goes round backwards, on a path steeply tilted against the planets’. The small square is the whole of the drawing before this one.',
    families: [], spanKm: 50 * AU_KM, view: 'ecliptic', unit: 'au', marks: 'comets',
    names: { saturn: 150, neptune: 60, chiron: 100, halley: 350, arrokoth: 200 },
    leaders: { jupiter: { at: 135, to: [-70, 100] } },
  },
];

export const smallBodiesPlate: PlateSpec = {
  parent: 'sun',
  title: 'Asteroids and comets',
  lead: 'More than a million and a half small bodies are known to go round the Sun, too many for any drawing. Here are the real paths of 25 worth knowing by name, most of them visited by a spacecraft, and then a count of where all the rest are.',
  equatorKm: 695_700,
  rings: [
    { name: 'Asteroid belt', innerKm: 2.06 * AU_KM, outerKm: 3.27 * AU_KM, faint: true, only: 'belt' },
    { name: 'Kuiper belt', innerKm: 39.4 * AU_KM, outerKm: 47.8 * AU_KM, faint: true, only: 'far' },
  ],
  families: [],
  figures,
  dots: 'Bodies',
  sources: [
    { label: 'NASA/JPL Small-Body Database (orbits and sizes of the asteroids and comets, and the count of every known asteroid)', url: 'https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html' },
    { label: 'NASA/JPL, approximate positions of the planets', url: 'https://ssd.jpl.nasa.gov/planets/approx_pos.html' },
    { label: 'NASA, asteroid facts', url: 'https://science.nasa.gov/solar-system/asteroids/facts/' },
    { label: 'NASA, comet facts', url: 'https://science.nasa.gov/solar-system/comets/facts/' },
    { label: 'NASA, Kuiper belt facts', url: 'https://science.nasa.gov/solar-system/kuiper-belt/facts/' },
  ],
};

/**
 * Where a body going round the Sun would keep step with a planet: p of its orbits to q of the
 * planet's. From Kepler's third law, its orbit is the planet's times (q / p) to the power 2/3.
 */
export const inStep = (planetAu: number, p: number, q: number) => planetAu * Math.pow(q / p, 2 / 3);
