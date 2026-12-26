// Record pages for planets round other stars. Each figure is from a source that was opened and read, and the
// picture is a drawing: no planet here has been seen as more than a dot, and most not even that.
import type { Cell } from '../lib/record';
import { BATCH_1 } from './exoplanets-1';
import { BATCH_2 } from './exoplanets-2';
import { BATCH_3 } from './exoplanets-3';
import { BATCH_4 } from './exoplanets-4';
import { NEAR } from './exoplanets-near';

export interface Exoplanet {
  id: string;
  name: string;
  star: string;
  constellation: string;
  summary: string;
  lead: string;
  /** what was compared with the sources below, and the day */
  checked: { what: string; on: string };
  /** the place in the 3D view; shown only once that flight is in LIVE_FLIGHTS */
  go?: string;
  /** catalogue forms of the name, for search */
  aliases?: string[];
  /** drawn beside Jupiter or the Earth, from the smallest to the largest size the sources allow */
  beside?: { what: 'Jupiter' | 'Earth'; lo: number; hi: number };
  /** figures taken from a catalogue and not compared with a paper */
  catalogue?: string;
  /** replaces "Planet of the star ..." */
  kindLine?: string;
  /** a real photograph where one exists, otherwise our drawing. The caption names the licence for a photograph. */
  picture: { src: string; alt: string; width: number; height: number; kind: 'model' | 'photograph'; caption: string };
  /** its system to one scale, the Earth beside it: radius in Earths, and where each sister flies to */
  row?: { letter: string; radius: number; go: string }[];
  cells: Cell[];
  /** what has not been measured, and why: one sentence under the figures, which give only what is known */
  gap?: string;
  sections: { title: string; paras: string[] }[];
  lessons: string[];
  sources: { label: string; url: string }[];
}

/** Flights that are live in the 3D view. A planet page shows its fly button only for these. */
export const LIVE_FLIGHTS = new Set<string>([...'bcdefgh'].map((l) => `sys:trappist-1.${l}`).concat('sys:proxima.b', 'sys:51-pegasi.b', 'sys:gj-436.b', 'sys:kepler-16.b', 'sys:hd-80606.b', 'sys:wd-1856.b', 'sys:hr-8799.b', 'sys:kepler-90.h', 'sys:55-cancri.e', 'sys:kepler-11.b', 'sys:hd-189733.b', 'sys:hd-209458.b', 'sys:wasp-12.b', 'sys:wasp-76.b', 'sys:kepler-186.f', 'sys:beta-pictoris.b', 'sys:pds-70.b', 'sys:psr-b1257-12.b'));

export const EXOPLANETS: Exoplanet[] = [
  {
    id: 'trappist-1-e',
    name: 'TRAPPIST-1 e',
    star: 'TRAPPIST-1',
    constellation: 'Aquarius',
    summary: 'TRAPPIST-1 e is a planet a little smaller than the Earth that circles a small red star about 40 light years away, at a distance where liquid water could exist if it has air.',
    lead: 'A world close to the Earth in size, in the warm zone of a small red star with seven planets.',
    checked: { what: 'Distance, size, mass, year and starlight', on: '24 December 2026' },
    go: 'sys:trappist-1.e',
    picture: {
      src: '/img/exoplanets/globes/trappist-1-e.webp', width: 900, height: 900, kind: 'model',
      alt: 'A drawn globe in red light, with orange land, dark purple patches and thin cloud.',
      caption: '<b data-k="model">Artist’s impression.</b> Nobody has seen this planet. The colours and markings are guesses. Credit: Heliocodex.',
    },
    row: [['b', 1.116], ['c', 1.097], ['d', 0.788], ['e', 0.920], ['f', 1.045], ['g', 1.129], ['h', 0.755]].map(([letter, radius]) => ({ letter: letter as string, radius: radius as number, go: `sys:trappist-1.${letter}` })),
    cells: [
      { key: 'distance', label: '', value: 'About 40', unit: 'light years', note: 'NASA’s figure for the whole system.' },
      { key: 'size', label: '', value: '0.92', unit: 'Earths across', note: 'Measured from the dip in starlight as it crosses its star. About 11,700 km.' },
      { key: 'mass', label: '', value: '0.69', unit: 'Earths', note: 'Found from how the seven planets pull on each other’s timing.' },
      { key: 'light', label: 'Starlight it gets', value: '0.65', unit: 'of the Earth’s', note: 'Mostly red and infrared light.' },
      { key: 'orbit', label: 'Its year', value: '6.1', unit: 'days', note: 'It is about 4.4 million km from its star, a thirteenth of Mercury’s distance from the Sun.' },
      { key: 'type', label: '', value: 'Rocky', note: 'Its density is 0.89 of the Earth’s, so it is made mostly of rock and metal.' },
    ],
    sections: [
      {
        title: 'Why it stands out',
        paras: [
          'Seven planets close to the Earth in size circle one small star, all nearer to it than Mercury is to the Sun. TRAPPIST-1 e is the fourth out.',
          'It gets about two thirds as much energy from its star as the Earth does from the Sun. With the right air, water could stay liquid on it.',
          'Both its size and its mass are measured, which is how we know it is mostly rock and metal.',
        ],
      },
      {
        title: 'If you stood there',
        paras: [
          'Its star would look about four times as wide as our Sun does from the Earth. It is much cooler than the Sun, about 2,300 °C at its surface, so it would be a dull orange-red. Much of its light and heat would be infrared, which you cannot see.',
          'Planets this close to a star usually end up with one face always towards it. If that happened here, the star would stay in one place in your sky. This is a likely guess. Nobody has measured it.',
          'The other planets would pass as small discs. At their closest, d and f would each look about as wide as our Moon does to us, and c about three quarters as wide. b and g would be a little over half, and h about a fifth. When d is closest its dark side faces you, while f would be fully lit.',
          'You would weigh about four fifths of what you weigh on the Earth. The widths and your weight are worked out from measured sizes and orbits. Whether there is air, or ground you could stand on, is not known.',
        ],
      },
      {
        title: 'Does it have air?',
        paras: [
          'Nobody knows yet. The Webb telescope watched it cross its star four times in 2023. Those results rule out a thick air made mostly of hydrogen with clouds in it.',
          'An air rich in nitrogen is still possible. So is bare rock. Spots on the star muddle the signal, and more observations are under way.',
        ],
      },
      {
        title: 'What has been seen',
        paras: [
          'Nobody has seen this planet. Telescopes see only its star, which dims a little each time the planet passes in front.',
          'The picture at the top is our drawing. Its colours, clouds and land are guesses made from its size and the light it gets.',
        ],
      },
    ],
    lessons: ['trappist-1', 'the-habitable-zone', 'how-planets-are-found'],
    sources: [
      { label: 'Agol and others (2021), Planetary Science Journal 2, 1: sizes, masses, years and starlight', url: 'https://arxiv.org/abs/2010.01074' },
      { label: 'NASA: TRAPPIST-1, the distance', url: 'https://science.nasa.gov/exoplanets/trappist1/' },
      { label: 'Espinoza and others (2025): the first Webb observations', url: 'https://arxiv.org/abs/2509.05414' },
      { label: 'Glidden and others (2025): what air is still possible', url: 'https://arxiv.org/abs/2509.05407' },
    ],
  },
  {
    id: 'pds-70-b', go: 'sys:pds-70.b',
    name: 'PDS 70 b',
    star: 'PDS 70',
    constellation: 'Centaurus',
    summary: 'PDS 70 b is a giant planet about 370 light years away that has been photographed while it is still forming inside the disc of gas and dust round its young star.',
    lead: 'A giant planet photographed while it is still being made.',
    checked: { what: 'Distance, size, temperature, mass and orbit', on: '24 December 2026' },
    picture: {
      src: '/img/exoplanets/pds-70-b.jpg', width: 1100, height: 931, kind: 'photograph',
      alt: 'An orange ring of dust seen at a slant round a black disc, with a bright round point to the right of the middle: the planet.',
      caption: '<b data-k="photograph">A photograph, in infrared light.</b> The planet is the bright point right of the middle. The star is hidden behind a mask. Reduced in size. Credit: ESO/A. Müller et al., CC BY 4.0.',
    },
    beside: { what: 'Jupiter', lo: 1.4, hi: 3.7 },
    cells: [
      { key: 'distance', label: '', value: 'About 370', unit: 'light years', note: 'From the measured distance of its star, 113 parsecs.' },
      { key: 'size', label: '', value: '1.4 to 3.7', unit: 'Jupiters across', note: 'Studies disagree: 1.4 to 3.7 (2018), about 3 (2020) and 1.8 to 3.6 (2021). Some of this may be dust round the planet.' },
      { key: 'temperature', label: '', value: 'About 900', unit: '°C', note: 'Readings of its light range from about 800 to 1,100 °C.' },
      { key: 'mass', label: '', value: 'Under 10', unit: 'Jupiters', note: 'Models of its brightness suggest about 3. The orbits of the two planets give only the upper limit (2021).' },
      { key: 'orbit', label: 'From its star', value: 'About 21', unit: 'Earth distances', note: 'That is 21 times the Earth’s distance from the Sun, a little further out than Uranus. Its path is slightly oval.' },
      { key: 'type', label: '', value: 'Gas giant', note: 'Still forming. The star is about 5 to 8 million years old.' },
    ],
    sections: [
      {
        title: 'Why it stands out',
        paras: [
          'This was the first clear picture of a planet caught in the act of forming.',
          'It sits in a wide gap in the disc round a young orange star, and gas is still falling onto it.',
          'It is not alone. A second planet, PDS 70 c, was found further out in the same gap in 2019. This planet goes round close to twice for each once of its sister.',
          'It may be wrapped in dust, perhaps with a small disc of its own from which moons could form. One study of its light found signs of such a disc. Sharper radio pictures in 2021 showed a clear disc round its sister, but not round this planet.',
        ],
      },
      {
        title: 'If you hovered beside it',
        paras: [
          'Everything round you would still be coming together. Below, the cloud tops, or the dust above them, would be hot enough to glow a dull orange by their own heat.',
          'Its star would look about a sixteenth as wide as our Sun does from the Earth: a tiny, fierce orange point. It would still light the planet several hundred times more brightly than the full Moon lights the Earth.',
          'Even at its closest, the sister planet would be only a point of light. These are worked out from the measured sizes and distances. Nobody has seen the view.',
        ],
      },
      {
        title: 'What has been seen',
        paras: [
          'The planet itself. The picture above was taken with the SPHERE camera on the Very Large Telescope in Chile. The planet is only a point of light: no telescope can show its face.',
        ],
      },
    ],
    lessons: ['how-the-planets-formed', 'how-planets-are-found'],
    sources: [
      { label: 'Keppler and others (2018): the discovery and the distance', url: 'https://arxiv.org/abs/1806.11568' },
      { label: 'Müller and others (2018): the planet’s orbit, size and temperature', url: 'https://arxiv.org/abs/1806.11567' },
      { label: 'Wang and others (2021): mass, orbit, size, temperature and age', url: 'https://arxiv.org/abs/2101.04187' },
      { label: 'Stolker and others (2020): a wide, dusty outer layer', url: 'https://arxiv.org/abs/2009.04483' },
      { label: 'Haffert and others (2019): the second planet, and gas falling onto both', url: 'https://arxiv.org/abs/1906.01486' },
      { label: 'Christiaens and others (2019): signs of a disc round this planet', url: 'https://arxiv.org/abs/1905.06370' },
      { label: 'Benisty and others (2021): the disc round its sister', url: 'https://arxiv.org/abs/2108.07123' },
      { label: 'ESO, image eso1821a: the photograph', url: 'https://www.eso.org/public/images/eso1821a/' },
    ],
  },
  ...BATCH_1,
  ...BATCH_2, ...BATCH_3, ...BATCH_4,
  ...NEAR,
];
