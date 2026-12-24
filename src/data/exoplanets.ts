// Record pages for planets round other stars. Each figure is from a source that was opened and read, and the
// picture is a drawing: no planet here has been seen as more than a dot, and most not even that.
import type { Cell } from '../lib/record';

export interface Exoplanet {
  id: string;
  name: string;
  star: string;
  constellation: string;
  summary: string;
  lead: string;
  /** what was compared with the sources below, and the day */
  checked: { what: string; on: string };
  /** the place in the 3D view */
  go?: string;
  /** a real photograph where one exists, otherwise our drawing. The caption names the licence for a photograph. */
  picture: { src: string; alt: string; width: number; height: number; kind: 'model' | 'photograph'; caption: string };
  /** its system to one scale, the Earth beside it: radius in Earths, and where each sister flies to */
  row?: { letter: string; radius: number; go: string }[];
  cells: Cell[];
  sections: { title: string; paras: string[] }[];
  lessons: string[];
  sources: { label: string; url: string }[];
}

export const EXOPLANETS: Exoplanet[] = [
  {
    id: 'trappist-1-e',
    name: 'TRAPPIST-1 e',
    star: 'TRAPPIST-1',
    constellation: 'Aquarius',
    summary: 'TRAPPIST-1 e is a planet a little smaller than the Earth that circles a small red star about 40 light years away, at a distance where liquid water could exist if it has air.',
    lead: 'A world close to the Earth in size, in the warm zone of a small red star with seven planets.',
    checked: { what: 'Distance, size, weight, year and starlight', on: '24 December 2026' },
    go: 'sys:trappist-1.e',
    picture: {
      src: '/img/exoplanets/trappist-1-e.jpg', width: 600, height: 600, kind: 'model',
      alt: 'A drawn globe in red light, with orange land, dark purple patches and thin cloud.',
      caption: '<b data-k="model">Our drawing.</b> Nobody has seen this planet. The colours and markings are guesses. Credit: Heliocodex.',
    },
    row: [['b', 1.116], ['c', 1.097], ['d', 0.788], ['e', 0.920], ['f', 1.045], ['g', 1.129], ['h', 0.755]].map(([letter, radius]) => ({ letter: letter as string, radius: radius as number, go: `sys:trappist-1.${letter}` })),
    cells: [
      { key: 'distance', label: '', value: 'About 40', unit: 'light years', note: 'NASA’s figure for the whole system.' },
      { key: 'size', label: '', value: '0.92', unit: 'Earths across', note: 'Measured from the dip in starlight as it crosses its star. About 11,700 km.' },
      { key: 'mass', label: '', value: '0.69', unit: 'Earths', note: 'Weighed by how the seven planets pull on each other’s timing.' },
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
          'Both its size and its weight are measured, which is how we know it is mostly rock and metal.',
        ],
      },
      {
        title: 'If you stood there',
        paras: [
          'Its star would look about four times as wide as our Sun does from the Earth. It is much cooler than the Sun, about 2,300 °C at its surface, so it would be a dull orange-red. Much of its light and heat would be infrared, which you cannot see.',
          'Planets this close to a star usually end up with one face always towards it. If that happened here, the star would stay in one place in your sky. This is a likely guess. Nobody has measured it.',
          'The other planets would pass as small discs. At their closest, d and f would each look about as wide as our Moon does to us, and c about three quarters as wide. b and g would be a little over half, and h about a fifth. When d is closest its dark side faces you, while f would be fully lit.',
          'You would weigh about four fifths of what you weigh on the Earth. The widths and the weight are worked out from measured sizes and orbits. Whether there is air, or ground you could stand on, is not known.',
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
    id: 'pds-70-b',
    name: 'PDS 70 b',
    star: 'PDS 70',
    constellation: 'Centaurus',
    summary: 'PDS 70 b is a giant planet about 370 light years away that has been photographed while it is still forming inside the disc of gas and dust round its young star.',
    lead: 'A giant planet photographed while it is still being made.',
    checked: { what: 'Distance, size, temperature, weight and orbit', on: '24 December 2026' },
    picture: {
      src: '/img/exoplanets/pds-70-b.jpg', width: 1100, height: 931, kind: 'photograph',
      alt: 'An orange ring of dust seen at a slant round a black disc, with a bright round point to the right of the middle: the planet.',
      caption: '<b data-k="photograph">A photograph, in infrared light.</b> The planet is the bright point right of the middle. The star is hidden behind a mask. Reduced in size. Credit: ESO/A. Müller et al., CC BY 4.0.',
    },
    cells: [
      { key: 'distance', label: '', value: 'About 370', unit: 'light years', note: 'From the measured distance of its star, 113 parsecs.' },
      { key: 'size', label: '', value: '1.4 to 3.7', unit: 'Jupiters across', note: 'A wide range, because it depends on how its light is read.' },
      { key: 'temperature', label: '', value: '700 to 1,300', unit: '°C', note: 'Still hot from its making.' },
      { key: 'mass', label: '', value: '5 to 8', unit: 'Jupiters', note: 'Worked out from its brightness using models of young planets.' },
      { key: 'orbit', label: 'From its star', value: 'About 22', unit: 'Earth distances', note: 'That is 22 times the Earth’s distance from the Sun, a little further out than Uranus.' },
      { key: 'type', label: '', value: 'Gas giant', note: 'Still forming. The system is about 5 million years old.' },
    ],
    sections: [
      {
        title: 'Why it stands out',
        paras: [
          'This was the first clear picture of a planet caught in the act of forming.',
          'It sits in a wide gap in the disc round a young orange star, where planets are expected to sweep up gas and dust as they grow.',
          'It may have a small disc of its own, from which moons could form. That is not yet certain.',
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
      { label: 'Keppler and others (2018): the discovery, distance and weight', url: 'https://arxiv.org/abs/1806.11568' },
      { label: 'Müller and others (2018): size, temperature and orbit', url: 'https://arxiv.org/abs/1806.11567' },
      { label: 'ESO, image eso1821a: the photograph', url: 'https://www.eso.org/public/images/eso1821a/' },
    ],
  },
];
