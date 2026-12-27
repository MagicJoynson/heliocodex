import type { PlateSpec } from './types';
import { moonCount, MOONS_AS_OF_TEXT } from '../../../../data/moon-counts';

const JPL = [
  { label: 'NASA/JPL Solar System Dynamics, planetary satellites: orbits fitted to JPL Horizons positions, 2000 to 2040', url: 'https://ssd.jpl.nasa.gov/sats/elem/' },
  { label: 'NASA/JPL, planetary satellite physical parameters', url: 'https://ssd.jpl.nasa.gov/sats/phys_par/' },
  { label: 'NASA/JPL, planetary satellite discovery circumstances', url: 'https://ssd.jpl.nasa.gov/sats/discovery.html' },
];

/** The regular moons, close in; every other moon in JPL's list is a captured one, far out. */
const FAR = moonCount('saturn') - 25;

// The outer moons fall into three loose groups, named after the mythologies their members are
// named from. The limits below are ours, chosen to split JPL's list cleanly.
export const saturn: PlateSpec = {
  parent: 'saturn',
  title: 'The moons of Saturn',
  lead: `Saturn has ${moonCount('saturn')} known moons in JPL’s list as of ${MOONS_AS_OF_TEXT}, more than every other planet put together. Twenty-five keep close, among and beyond the rings. The other ${FAR} are small captured bodies far out, and most of them go round backwards.`,
  uncounted: 'One more, S/2009 S 1, is in the count of Saturn’s moons but not on a drawing. It was seen in a single Cassini picture, about 117,000 km out, and JPL has published no path for it. S/2009 S 2 goes round at almost the same distance, but it was found in four other pictures, and both JPL and the Minor Planet Center list the two as separate moons.',
  equatorKm: 60268,
  rings: [
    { name: 'D ring', innerKm: 66900, outerKm: 74510, faint: true },
    { name: 'C ring', innerKm: 74658, outerKm: 92000, faint: true },
    { name: 'B ring', innerKm: 92000, outerKm: 117580 },
    { name: 'A ring', innerKm: 122170, outerKm: 136775 },
    { name: 'F ring', innerKm: 140130, outerKm: 140230 },
    { name: 'G ring', innerKm: 166000, outerKm: 175000, faint: true },
    { name: 'E ring', innerKm: 180000, outerKm: 480000, faint: true },
  ],
  families: [
    { id: 'ring-moons', name: 'Moons among the rings', note: 'Small moons inside the rings or just outside them. Some hold the ring edges in place, and two of them, Janus and Epimetheus, share one orbit and swap places every four years.', has: (a) => a < 180_000 },
    { id: 'mid', name: 'The mid-sized moons', note: 'Five round, icy moons from Mimas to Rhea, with the small companions that share the orbits of Tethys and Dione or keep close to Mimas.', has: (a) => a >= 180_000 && a < 600_000 },
    { id: 'large', name: 'Titan, Hyperion and Iapetus', note: 'Titan is larger than Mercury and has a thick atmosphere. Iapetus is far out, on an orbit tilted well away from the rings.', has: (a) => a >= 600_000 && a < 5_000_000 },
    { id: 'inuit', name: 'The Inuit group', note: 'Going the usual way round, on orbits tilted about 45° to 50°.', has: (a, t) => a >= 5_000_000 && a < 20_000_000 && t < 90 && !(t < 42.5 && a >= 14_000_000) },
    { id: 'gallic', name: 'The Gallic group', note: 'Going the usual way round, 16 to 19 million km out, tilted about 35° to 40°.', has: (a, t) => a >= 14_000_000 && a < 20_000_000 && t < 42.5 },
    { id: 's-2004-s-24', name: 'S/2004 S 24', note: 'Goes the usual way round, out where everything else goes backwards.', has: (a, t) => a >= 20_000_000 && t < 90 },
    { id: 'norse', name: 'The Norse group', note: 'Every one goes round backwards. Phoebe, the largest by far, was visited by the Cassini spacecraft in 2004.', has: (a, t) => a >= 5_000_000 && t >= 90 },
  ],
  figures: [
    {
      id: 'large', title: 'Out to Iapetus',
      families: ['ring-moons', 'mid', 'large'], spanKm: 3_750_000, marks: 'mid',
      names: { titan: 30, hyperion: 300, iapetus: 335 },
      say: 'Titan is larger than Mercury and has a thick atmosphere. Iapetus is far out, on a path tilted away from the rings. The widest faint band is the E ring, made of ice sprayed out by Enceladus. The small square is the next drawing.',
      lists: ['large'], phone: { names: { titan: 30, iapetus: 335, hyperion: 210 } },
    },
    {
      id: 'mid', title: 'The mid-sized moons',
      families: ['ring-moons', 'mid'], spanKm: 560_000, marks: 'rings',
      names: { mimas: 180, enceladus: 40, tethys: 320, dione: 30, rhea: 330 },
      say: 'Five round, icy moons, from Mimas to Rhea. Telesto and Calypso share the path of Tethys, and Helene and Polydeuces share the path of Dione. The small square is the next drawing.',
      lists: ['mid'], phone: { names: { mimas: 200, enceladus: 90, tethys: 320, dione: 30, rhea: 330 } },
    },
    {
      id: 'rings', title: 'Among the rings',
      families: ['ring-moons', 'mid'], spanKm: 215_000,
      names: { pan: 250, daphnis: 215, atlas: 180, prometheus: 145, pandora: 110, epimetheus: 70, janus: 30, aegaeon: 350, mimas: 315, methone: 285, pallene: 20 },
      say: 'Small moons inside the rings or just outside them. Pan and Daphnis each keep a gap clear in the A ring. Janus and Epimetheus share one path and swap places every four years.',
      lists: ['ring-moons'], phone: { names: { mimas: 315, janus: 30, pandora: 160, pan: 250 } },
    },
    {
      id: 'outer', title: 'The outer moons',
      families: ['inuit', 'gallic', 's-2004-s-24', 'norse'], spanKm: 39_500_000, marks: 'large', view: 'ecliptic',
      names: { phoebe: 330, kiviuq: 30, siarnaq: 120, albiorix: 200, ymir: 250 },
      say: `Small captured bodies, ${FAR} of them, seen from above the plane of the planets. A steeply tilted path looks narrower from above than it is. The first drawing fits in the small square.`,
      lists: ['norse', 'inuit', 'gallic', 's-2004-s-24'], fold: true, phone: { names: { phoebe: 330, siarnaq: 120, ymir: 240 } },
    },
  ],
  sources: [...JPL, { label: 'NASA NSSDC, Saturn rings fact sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/satringfact.html' }, { label: 'NASA, Saturn’s moons', url: 'https://science.nasa.gov/saturn/moons/' }],
};
