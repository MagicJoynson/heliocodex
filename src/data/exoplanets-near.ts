// The two near worlds that go out with the planet systems: figures as the 3D view uses them, from the same papers.
import type { Exoplanet } from './exoplanets';

const ON = '24 December 2026';
const drawing = (id: string, alt: string) => ({
  src: `/img/exoplanets/globes/${id}.webp`, width: 900, height: 900, kind: 'model' as const, alt,
  caption: '<b data-k="model">Artist’s impression.</b> Nobody has seen this planet. The colours and markings are guesses. Credit: Heliocodex.',
});

export const NEAR: Exoplanet[] = [
  {
    id: 'proxima-centauri-b', name: 'Proxima Centauri b', aliases: ['Proxima b', 'GJ 551 b'], star: 'Proxima Centauri', constellation: 'Centaurus',
    summary: 'Proxima Centauri b is the nearest planet known round another star, about 4.2 light years away, and it sits where water could be liquid if it has air.',
    lead: 'The nearest world round another star that we know of.',
    checked: { what: 'Distance, least mass, year, starlight and orbit', on: ON },
    go: 'sys:proxima.b',
    picture: drawing('proxima-centauri-b', 'A drawn globe of plain brown rock, lit orange from one side, the other side in shadow.'),
    beside: { what: 'Earth', lo: 1.02, hi: 1.02 },
    cells: [
      { key: 'distance', label: '', value: 'About 4.2', unit: 'light years', note: 'The nearest star to the Sun.' },
      { key: 'mass', label: '', value: 'At least 1.06', unit: 'Earths', note: 'The wobble of its star gives only the least it can be.' },
      { key: 'light', label: 'Starlight it gets', value: '0.64', unit: 'of the Earth’s', note: 'Mostly red and infrared light.' },
      { key: 'orbit', label: 'Its year', value: '11.2', unit: 'days', note: 'About 7 million km from its star.' },
      { key: 'type', label: '', value: 'Probably rocky', note: 'Its mass suggests rock. That is not proven.' },
    ],
    gap: 'Its width has not been measured, because it is not known to pass in front of its star. The drawing takes it to be about the Earth’s size.',
    sections: [
      { title: 'Why it stands out', paras: [
        'No planet round another star is nearer. Its star is the Sun’s closest neighbour, a small red one that you cannot see without a telescope.',
        'It gets about two thirds as much energy as the Earth does. With the right air, water could stay liquid on it.',
        'A smaller planet, Proxima Centauri d, circles closer in.',
      ] },
      { title: 'If you stood there', paras: [
        'A red sun would sit about three times as wide in your sky as ours looks from the Earth.',
        'If it keeps one face to its star, as planets this close usually do, that sun would hardly move. This has not been measured.',
        'The two bright stars of Alpha Centauri would shine dazzlingly, though they are far too distant to warm you.',
        'Red stars like this one give off flares. Whether any air has survived them is not known.',
      ] },
      { title: 'What has been seen', paras: [
        'Nobody has seen this planet. It is known because it tugs its star to and fro by a walking pace or so.',
      ] },
    ],
    lessons: ['the-nearest-stars', 'the-habitable-zone'],
    sources: [
      { label: 'Suárez Mascareño and others (2025): least mass, year, orbit and starlight', url: 'https://arxiv.org/abs/2507.21751' },
    ],
  },
  {
    id: 'trappist-1-b', name: 'TRAPPIST-1 b', star: 'TRAPPIST-1', constellation: 'Aquarius',
    summary: 'TRAPPIST-1 b is the innermost of seven planets round a small red star, and the Webb telescope finds that it has little or no air.',
    lead: 'The closest of seven, and a test of whether such worlds can keep their air.',
    checked: { what: 'Distance, size, mass, year, starlight and temperature', on: ON },
    go: 'sys:trappist-1.b',
    picture: drawing('trappist-1-b', 'A drawn bare brown globe of rock in red light.'),
    beside: { what: 'Earth', lo: 1.12, hi: 1.12 },
    cells: [
      { key: 'distance', label: '', value: 'About 40', unit: 'light years', note: 'NASA’s figure for the whole system.' },
      { key: 'size', label: '', value: '1.12', unit: 'Earths across', note: 'Measured from the dip in starlight as it crosses its star.' },
      { key: 'temperature', label: '', value: 'About 220', unit: '°C', note: 'On the side facing the star, measured by the Webb telescope.' },
      { key: 'mass', label: '', value: '1.37', unit: 'Earths', note: 'Found from how the seven planets pull on each other’s timing.' },
      { key: 'light', label: 'Starlight it gets', value: '4.2', unit: 'times the Earth’s', note: 'Mostly infrared light.' },
      { key: 'orbit', label: 'Its year', value: '1.5', unit: 'days', note: 'About 1.7 million km from its star.' },
    ],
    sections: [
      { title: 'Why it stands out', paras: [
        'In 2023 the Webb telescope measured the heat of its day side, a first for a rocky planet this small and cool.',
        'Later measurements all the way round its path found a hot day and a dark night. It looks like bare rock, with no thick air to carry heat round.',
      ] },
      { title: 'If you stood there', paras: [
        'A dull red sun would hang about ten times as wide as ours looks from the Earth.',
        'When the next planet out, c, passed closest, it would look more than twice as wide as our Moon does.',
        'You would be on bare ground hotter than boiling water, with little or nothing to breathe.',
      ] },
      { title: 'What has been seen', paras: [
        'Nobody has seen this planet. Telescopes see only the light of the system, which drops a little when it passes in front of its star or behind it.',
      ] },
    ],
    lessons: ['trappist-1', 'how-planets-are-found'],
    sources: [
      { label: 'Agol and others (2021): size, mass, year, starlight and orbit', url: 'https://arxiv.org/abs/2010.01074' },
      { label: 'Greene and others (2023): the day side, measured by Webb', url: 'https://arxiv.org/abs/2303.14849' },
      { label: 'Gillon and others (2025): no thick air', url: 'https://arxiv.org/abs/2509.02128' },
      { label: 'NASA: TRAPPIST-1, the distance', url: 'https://science.nasa.gov/exoplanets/trappist1/' },
    ],
  },
];
