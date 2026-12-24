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
  go: string;
  picture: { src: string; alt: string };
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
    picture: { src: '/img/exoplanets/trappist-1-e.jpg', alt: 'A drawn globe in red light, with orange land, dark purple patches and thin cloud.' },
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
          'Its size and weight are both measured. That is rare for a planet this small in the warm zone of its star.',
        ],
      },
      {
        title: 'Does it have air?',
        paras: [
          'Nobody knows yet. The Webb telescope watched it cross its star four times in 2023. Those results rule out a thick air made mostly of hydrogen with clouds in it.',
          'A thinner air rich in nitrogen is still possible. So is bare rock. Spots on the star muddle the signal, and more observations are under way.',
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
];
