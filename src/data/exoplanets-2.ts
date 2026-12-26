// The second batch of remarkable planets. Figures are from the papers listed on each page; where one is from
// the exoplanet.eu catalogue (CC BY 4.0) the page says so.
import type { Exoplanet } from './exoplanets';
import type { Cell } from '../lib/record';

const ON = '24 December 2026';
const from = (what: string) => `${what} from the exoplanet.eu catalogue, downloaded 23 December 2026.`;
const eu = (what: string) => ({ label: `The Extrasolar Planets Encyclopaedia, exoplanet.eu (CC BY 4.0): ${what}`, url: 'https://exoplanet.eu/' });
const cell = (key: Cell['key'], value: string, unit: string, note: string, label = ''): Cell => ({ key, label, value, unit, note });
const distance = (ly: string, note = 'From the exoplanet.eu catalogue.') => cell('distance', `About ${ly}`, 'light years', note);
const drawing = (id: string, alt: string) => ({
  src: `/img/exoplanets/globes/${id}.webp`, width: 900, height: 900, kind: 'model' as const, alt,
  caption: '<b data-k="model">Artist’s impression.</b> Nobody has seen this planet. The colours and markings are guesses. Credit: Heliocodex.',
});
const lost = 'Nobody has seen this planet.';

export const BATCH_2: Exoplanet[] = [
  {
    id: 'barnards-star-b', name: 'Barnard’s Star b', aliases: ['Barnard b', 'GJ 699 b'], star: 'Barnard’s Star', constellation: 'Ophiuchus',
    summary: 'Barnard’s Star b is a small planet circling one of the Sun’s nearest neighbours, about six light years away.',
    lead: 'A world probably smaller than the Earth, six light years from home.',
    checked: { what: 'Distance, least mass, year, temperature and orbit', on: ON },
    picture: drawing('barnard-s-star-b', 'A drawn grey brown cratered globe.'),
    cells: [
      distance('6', 'From the measured distance of its star, 1.83 parsecs.'),
      cell('mass', 'At least 0.3', 'Earths', 'The wobble of its star gives only the least it can be.'),
      cell('orbit', '3.15', 'days', 'About 3.4 million km from its star.', 'Its year'),
      cell('temperature', 'About 130', '°C', 'Worked out from the starlight it gets.'),
      cell('type', 'Probably rocky', '', 'A body this light is likely to be rock.'),
    ],
    gap: 'Its width has not been measured, because it is not known to pass in front of its star.',
    sections: [
      { title: 'Why it stands out', paras: [
        'Barnard’s Star is the nearest star after the three of Alpha Centauri. Planets there had been claimed many times and had not held up.',
        'In 2024 one was found, and in 2025 a second team confirmed it along with three more, all smaller than the Earth.',
      ] },
      { title: 'If you stood there', paras: [
        'A red sun would look about eight times as wide as ours does from the Earth.',
        'Three small neighbours circle close by, on years of a few days.',
        'It is too hot here for water to stay liquid in the open.',
      ] },
      { title: 'What has been seen', paras: [ `${lost} Its star sways by about half a metre a second as the planet goes round.` ] },
    ],
    lessons: ['the-nearest-stars', 'red-dwarfs'],
    sources: [
      { label: 'González Hernández and others (2024): the discovery, temperature, orbit and star', url: 'https://arxiv.org/abs/2410.00569' },
      { label: 'Basant and others (2025): four planets and their least masses', url: 'https://arxiv.org/abs/2503.08095' },
    ],
  },
  {
    id: 'teegardens-b', name: 'Teegarden’s Star b', aliases: ['Teegarden b', 'Teegarden’s b'], star: 'Teegarden’s Star', constellation: 'Aries',
    summary: 'Teegarden’s Star b is a planet of about the Earth’s mass or a little more, getting about as much energy from its faint star as the Earth does from the Sun.',
    lead: 'An Earth-sized mass with an Earth-sized share of warmth, round a very faint star.',
    checked: { what: 'Least mass, year, starlight, temperature and orbit', on: ON }, catalogue: from('Distance'),
    picture: drawing('teegarden-s-b', 'A drawn rusty brown cratered globe.'),
    cells: [
      distance('12.5'),
      cell('mass', 'At least 1.16', 'Earths', 'The wobble of its star gives only the least it can be.'),
      cell('light', '1.08', 'of the Earth’s', 'Mostly infrared light.', 'Starlight it gets'),
      cell('orbit', '4.9', 'days', 'About 3.9 million km from its star.', 'Its year'),
      cell('temperature', 'About 4', '°C', 'An estimate that assumes it reflects some light and has no air warming it.'),
    ],
    gap: 'Its width has not been measured, because it is not known to pass in front of its star.',
    sections: [
      { title: 'Why it stands out', paras: [
        'Its star has about a tenth of the Sun’s width and is very dim, so the warm zone lies very close in.',
        'With the right air, water could stay liquid on it. Whether it has any air is not known.',
        'Its star has at least two more planets, c and d, further out.',
      ] },
      { title: 'If you stood there', paras: [
        'A deep red sun would look about five times as wide as ours does from the Earth, and most of its warmth would reach you as infrared.',
        'If it keeps one face to its star, as planets this close usually do, that sun would hardly move. This has not been measured.',
      ] },
      { title: 'What has been seen', paras: [ `${lost} It was found from the sway of its star.` ] },
    ],
    lessons: ['the-habitable-zone', 'red-dwarfs'],
    sources: [
      { label: 'Zechmeister and others (2019): the discovery', url: 'https://arxiv.org/abs/1906.07196' },
      { label: 'Dreizler and others (2024): least mass, year, starlight, temperature and star', url: 'https://arxiv.org/abs/2402.00923' },
      eu('the distance'),
    ],
  },
  {
    id: 'nu-octantis-b', name: 'Nu Octantis b', aliases: ['nu Oct b', 'ν Octantis b'], star: 'Nu Octantis A', constellation: 'Octans',
    summary: 'Nu Octantis b is a giant planet that circles one star of a close pair the opposite way to the pair itself.',
    lead: 'A giant that goes round backwards, between two stars.',
    checked: { what: 'Mass, year and the backwards orbit', on: ON }, catalogue: from('Distance and distance from the star'),
    picture: drawing('nu-octantis-b', 'A drawn globe banded in tan and cream.'),
    cells: [
      distance('72'),
      cell('mass', 'About 2', 'Jupiters', 'From the sway of its star.'),
      cell('orbit', 'About 400', 'days', 'About 1.25 times the Earth’s distance from the Sun.', 'Its year'),
      cell('type', 'Gas giant', '', 'It goes round the larger star of the pair.'),
    ],
    gap: 'Its width has not been measured, because it doesn’t pass in front of its star.',
    sections: [
      { title: 'Why it stands out', paras: [
        'Its star has a partner that circles it every 1,050 days, not far beyond the planet’s own path. A planet there should be thrown out.',
        'It can only stay if it goes round the other way to the two stars. A signal seen in 2004 was doubted for years. A study published in 2025 found that only a backwards path fits the new measurements.',
        'The partner is now known to be a white dwarf, the remains of a star. That changes how the planet may have come to be there.',
      ] },
      { title: 'If you hovered beside it', paras: [
        'One sun, much larger than ours, would rule the day, and a small fierce white point would circle it the opposite way to you.',
        'Below you there would be gas and no ground.',
      ] },
      { title: 'What has been seen', paras: [ `${lost} It is known from the sway of its star, measured over 18 years.` ] },
    ],
    lessons: ['double-and-multiple-stars', 'white-dwarfs'],
    sources: [
      { label: 'The University of Hong Kong (2025): the backwards orbit and the white dwarf', url: 'https://hku.hk/press/news_detail_28340.html' },
      eu('the distances'),
    ],
  },
  {
    id: 'kepler-1649-c', name: 'Kepler-1649 c', aliases: ['Kepler-1649 Ac'], star: 'Kepler-1649', constellation: 'Cygnus',
    summary: 'Kepler-1649 c is a planet almost the size of the Earth in the warm zone of a small red star, first thrown out as a false alarm.',
    lead: 'An Earth-sized world that was nearly lost as a false alarm.',
    checked: { what: 'Distance, size, year, starlight and temperature', on: ON },
    picture: drawing('kepler-1649-c', 'A drawn tan cratered globe with faint yellow patches.'),
    beside: { what: 'Earth', lo: 1.06, hi: 1.06 },
    cells: [
      distance('300', 'From the measured distance of its star, 92.5 parsecs.'),
      cell('size', '1.06', 'Earths across', 'Measured from the dip in starlight as it crosses its star.'),
      cell('light', '0.74', 'of the Earth’s', 'Mostly red and infrared light.', 'Starlight it gets'),
      cell('orbit', '19.5', 'days', 'Its star is a small red one.', 'Its year'),
      cell('temperature', 'About −40', '°C', 'Before any warming by air, which is not known.'),
    ],
    gap: 'It has not been weighed, because its pull on its star is too small to measure so far.',
    sections: [
      { title: 'Why it stands out', paras: [
        'The computer that sorted the Kepler telescope’s signals marked this one as false. People checking the rejects by eye rescued it in 2020.',
        'It is close to the Earth in size and gets about three quarters as much energy. With the right air, water could stay liquid on it.',
      ] },
      { title: 'If you stood there', paras: [
        'A red sun would look between three and four times as wide as ours does from the Earth.',
        'An inner planet, about the size of Venus, circles every nine days and would pass between you and that sun.',
      ] },
      { title: 'What has been seen', paras: [ `${lost} Telescopes see its star dim as it passes in front.` ] },
    ],
    lessons: ['the-habitable-zone', 'how-planets-are-found'],
    sources: [ { label: 'Vanderburg and others (2020): the rescue and every figure here', url: 'https://arxiv.org/abs/2004.06725' } ],
  },
  {
    id: 'kepler-22-b', name: 'Kepler-22 b', star: 'Kepler-22', constellation: 'Cygnus',
    summary: 'Kepler-22 b was the first planet with a measured size found in the warm zone of a star other than the Sun.',
    lead: 'The first planet of known size found in another star’s warm zone.',
    checked: { what: 'Size, mass limit, year and temperature', on: ON }, catalogue: from('Distance'),
    picture: { ...drawing('kepler-22-b', 'A drawn pale globe wrapped in grey blue haze and cloud.'), caption: '<b data-k="model">Artist’s impression.</b> Nobody has seen this planet. The haze and cloud are only one possibility: it may have no surface at all. Credit: Heliocodex.' },
    beside: { what: 'Earth', lo: 2.1, hi: 2.1 },
    cells: [
      distance('635'),
      cell('size', '2.1', 'Earths across', 'Measured from the dip in starlight, as revised in 2023.'),
      cell('mass', 'Probably under 9', 'Earths', 'Its pull on its star was too small to measure in 2023, so this limit is not firm.'),
      cell('orbit', '290', 'days', 'A year not far off ours, round a star much like the Sun.', 'Its year'),
      cell('temperature', 'About −11', '°C', 'Before any warming by air, which is not known.'),
      cell('type', 'Not settled', '', 'There is no evidence that it is rocky.'),
    ],
    sections: [
      { title: 'Why it stands out', paras: [
        'Announced in 2011, it showed that planets with measured sizes could be found where water might be liquid round a star like ours.',
        'At about twice the Earth’s width it may be a water world or a small gas world. Which of the two is not known.',
      ] },
      { title: 'If you hovered beside it', paras: [
        'Its sun would look a little wider than ours does from the Earth, and much the same colour.',
        'Whether there is a sea, a rocky floor or only deepening air below is not known.',
      ] },
      { title: 'What has been seen', paras: [ `${lost} Its star dims slightly once every 290 days.` ] },
    ],
    lessons: ['the-habitable-zone', 'how-planets-are-found'],
    sources: [ { label: 'Borucki and others (2012): the discovery, year, temperature and star', url: 'https://arxiv.org/abs/1112.1640' }, { label: 'Bonomo and others (2023): the size and the mass limit', url: 'https://arxiv.org/abs/2304.05773' }, eu('the distance') ],
  },
  {
    id: 'tres-2-b', name: 'TrES-2 b', aliases: ['TrES-2 Ab', 'Kepler-1 b'], star: 'TrES-2', constellation: 'Draco',
    summary: 'TrES-2 b is a hot giant planet that reflects less than about one per cent of the light that reaches it.',
    lead: 'A giant darker than coal.',
    checked: { what: 'Darkness, year and the star', on: ON }, catalogue: from('Distance, size, mass and temperature'),
    picture: drawing('tres-2-b', 'A drawn near black globe with faint red patches.'),
    beside: { what: 'Jupiter', lo: 1.19, hi: 1.19 },
    cells: [
      distance('718'),
      cell('size', '1.19', 'Jupiters across', 'From the exoplanet.eu catalogue.'),
      cell('mass', '1.25', 'Jupiters', 'From the exoplanet.eu catalogue.'),
      cell('orbit', '2.47', 'days', 'About 5.3 million km from its star.', 'Its year'),
      cell('temperature', 'About 1,200', '°C', 'Worked out from the starlight it gets.'),
      cell('light', 'Under 1', 'per cent', 'The share of light it reflects (2011).', 'Light reflected'),
    ],
    sections: [
      { title: 'Why it stands out', paras: [
        'In 2011 astronomers measured how little its brightness changes between night and day and concluded that it reflects less than about one per cent of its starlight. It was then the darkest planet known.',
        'Why it is so dark is not settled. Something in its air soaks up the light.',
      ] },
      { title: 'If you hovered beside it', paras: [
        'Under a glaring sun about twenty eight times as wide as ours looks from the Earth, the planet below would look almost black.',
        'Its heat might give a faint deep red glow. That is how we have drawn it.',
      ] },
      { title: 'What has been seen', paras: [ `${lost} It is known from the light of its star.` ] },
    ],
    lessons: ['how-planets-are-found', 'the-kinds-of-planet-out-there'],
    sources: [
      { label: 'Kipping and Spiegel (2011): how dark it is', url: 'https://arxiv.org/abs/1108.2297' },
      { label: 'Torres and others (2008): the star and the orbit', url: 'https://arxiv.org/abs/0801.1841' },
      eu('distance, size, mass and temperature'),
    ],
  },
  {
    id: 'kepler-11-b', go: 'sys:kepler-11.b', name: 'Kepler-11 b', star: 'Kepler-11', constellation: 'Cygnus',
    summary: 'Kepler-11 b is the innermost of six planets packed close round one star much like the Sun.',
    lead: 'The first of six planets packed close round one sun.',
    checked: { what: 'Size, mass, year and orbit', on: ON }, catalogue: from('Distance'),
    picture: drawing('kepler-11-b', 'A drawn mauve globe with white streaks.'),
    beside: { what: 'Earth', lo: 1.8, hi: 1.8 },
    cells: [
      distance('2,150'),
      cell('size', '1.8', 'Earths across', 'Measured from the dip in starlight as it crosses its star.'),
      cell('mass', '1.9', 'Earths', 'From how the six planets pull on each other’s timing.'),
      cell('orbit', '10.3', 'days', 'About 14 million km from its star.', 'Its year'),
      cell('type', 'Not rock alone', '', 'Too light for its width to be solid rock.'),
    ],
    sections: [
      { title: 'Why it stands out', paras: [
        'When it was announced in 2011, no star was known to have more than three planets crossing it. This one had six.',
        'Five of them go round in under fifty days. All six have low densities, so much of their width must be something lighter than rock.',
      ] },
      { title: 'If you hovered beside it', paras: [
        'A sun much like ours would look about twelve times as wide.',
        'Five sisters share the sky, the nearest passing close. Below you there may be deep air and no firm ground.',
      ] },
      { title: 'What has been seen', paras: [ `${lost} Its star dims each time it passes in front.` ] },
    ],
    lessons: ['how-planets-are-found', 'three-kinds-of-planet'],
    sources: [
      { label: 'Lissauer and others (2011): the six planets', url: 'https://arxiv.org/abs/1102.0291' },
      { label: 'Lissauer and others (2013): sizes, masses and the star', url: 'https://arxiv.org/abs/1303.0227' },
      eu('the distance'),
    ],
  },
  {
    id: 'psr-b1257-12-b', go: 'sys:psr-b1257-12.b', name: 'PSR B1257+12 b', aliases: ['Draugr', 'PSR B1257+12 A'], star: 'PSR B1257+12', constellation: 'Virgo',
    summary: 'PSR B1257+12 b is a tiny planet circling a pulsar, the spinning core left by an exploded star.',
    lead: 'A tiny world circling the corpse of a star.',
    checked: { what: 'The two larger planets and the discovery', on: ON }, catalogue: from('This planet’s mass, year, distance from its star and distance from us'),
    picture: drawing('psr-b1257-12-b', 'A drawn dark grey cratered globe.'),
    cells: [
      distance('2,300'),
      cell('mass', '0.022', 'Earths', 'A little under twice the mass of our Moon.'),
      cell('orbit', '25', 'days', 'About 28 million km from the pulsar.', 'Its year'),
    ],
    gap: 'Its width has not been measured, because it is known only by its pull.',
    sections: [
      { title: 'Why it stands out', paras: [
        'In 1992 two planets were announced round this pulsar, the first planets found beyond the Sun. This third one, the smallest, is closest in.',
        'The pulsar flashes radio pulses about 160 times a second. Tiny changes in their arrival times betray the planets.',
        'The two larger planets are each about four times the Earth’s mass.',
      ] },
      { title: 'If you stood there', paras: [
        'There would be no sunrise as we know it. The pulsar is only about 20 km wide and would be a point.',
        'It pours out radiation and particles that nothing living could be expected to bear.',
      ] },
      { title: 'What has been seen', paras: [ `${lost} All that is seen is the timing of the pulsar’s pulses.` ] },
    ],
    lessons: ['neutron-stars-and-pulsars', 'how-planets-are-found'],
    sources: [
      { label: 'Konacki and Wolszczan (2003): the two larger planets and the discovery', url: 'https://arxiv.org/abs/astro-ph/0305536' },
      eu('this planet'),
    ],
  },
  {
    id: 'kepler-90-h', go: 'sys:kepler-90.h', name: 'Kepler-90 h', star: 'Kepler-90', constellation: 'Draco',
    summary: 'Kepler-90 h is a giant planet, the outermost of eight round a star about 2,500 light years away.',
    lead: 'The outermost of eight, a system as full as our own.',
    checked: { what: 'Distance, size and the number of planets', on: ON }, catalogue: from('Mass, year, temperature and distance from the star'),
    picture: drawing('kepler-90-h', 'A drawn globe banded in pink and brown.'),
    beside: { what: 'Jupiter', lo: 1.03, hi: 1.03 },
    cells: [
      distance('2,500', 'From a distance of about 780 parsecs, with a wide uncertainty.'),
      cell('size', '11.3', 'Earths across', 'About the width of Jupiter.'),
      cell('mass', 'About 0.64', 'Jupiters', 'From the exoplanet.eu catalogue.'),
      cell('orbit', '332', 'days', 'About as far from its star as the Earth is from the Sun.', 'Its year'),
      cell('temperature', 'About 20', '°C', 'Worked out from the starlight it gets.'),
      cell('type', 'Gas giant', '', 'With small planets far inside it.'),
    ],
    sections: [
      { title: 'Why it stands out', paras: [
        'An eighth planet, found with a computer that had learnt to spot them, gave this star as many known planets as the Sun.',
        'All eight lie within about the Earth’s distance from the Sun, small ones inside and giants outside.',
      ] },
      { title: 'If you hovered beside it', paras: [
        'The light might be much like a day on the Earth, from a sun somewhat like ours.',
        'Seven sister planets circle inside your path. Below you is gas with no ground. A large moon, if it had one, could be mild, but none is known.',
      ] },
      { title: 'What has been seen', paras: [ `${lost} Its star dims once a year or so as it passes.` ] },
    ],
    lessons: ['how-planets-are-found', 'the-kinds-of-planet-out-there'],
    sources: [
      { label: 'Cabrera and others (2014): the system, the size and the distance', url: 'https://arxiv.org/abs/1310.6248' },
      { label: 'Shallue and Vanderburg (2018): the eighth planet', url: 'https://arxiv.org/abs/1712.05044' },
      eu('mass, year, temperature and orbit'),
    ],
  },
  {
    id: 'psr-b1620-26-b', name: 'PSR B1620-26 b', aliases: ['PSR B1620-26 (AB)b', 'Methuselah'], star: 'PSR B1620-26', constellation: 'Scorpius',
    summary: 'PSR B1620-26 b is a giant planet circling a pulsar and a white dwarf together, inside an ancient cluster of stars.',
    lead: 'A planet perhaps nearly as old as the galaxy, circling two dead stars.',
    checked: { what: 'Distance, the two dead stars, the orbit and the cluster’s age', on: ON }, catalogue: from('Mass and year'),
    picture: drawing('psr-b1620-26-b', 'A drawn pale blue banded globe.'),
    cells: [
      distance('6,000', 'The distance of the cluster M4, 1.85 kiloparsecs.'),
      cell('mass', 'About 2.5', 'Jupiters', 'From the timing of the pulsar.'),
      cell('orbit', 'About 100', 'years', 'About 23 times the Earth’s distance from the Sun.', 'Its year'),
      cell('type', 'Gas giant', '', 'In the globular cluster M4.'),
    ],
    gap: 'Its width has not been measured, because it is known only by its pull.',
    sections: [
      { title: 'Why it stands out', paras: [
        'It lies in M4, a globular cluster about 12 billion years old. If the planet formed with the cluster, planets were being made very early in the life of the universe.',
        'It circles a pulsar and a white dwarf, both remains of stars. In 2003 the Hubble telescope picked out the white dwarf, which settled that the third body is small enough to be a planet.',
      ] },
      { title: 'If you hovered beside it', paras: [
        'The sky would be crowded with the bright old stars of the cluster.',
        'At the centre of your orbit two faint points circle each other: a white dwarf and a pulsar.',
      ] },
      { title: 'What has been seen', paras: [ `${lost} Its pull shows in the timing of the pulsar.` ] },
    ],
    lessons: ['neutron-stars-and-pulsars', 'star-clusters'],
    sources: [
      { label: 'Sigurdsson and others (2003): the white dwarf and the orbit', url: 'https://arxiv.org/abs/astro-ph/0307339' },
      { label: 'Bedin and others (2009): the age of the cluster', url: 'https://arxiv.org/abs/0903.2839' },
      { label: 'Baumgardt and Vasiliev (2021): the distance of the cluster M4 (NGC 6121)', url: 'https://arxiv.org/abs/2105.09526' },
      eu('mass and year'),
    ],
  },
  {
    id: 'kepler-16-b', name: 'Kepler-16 b', aliases: ['Kepler-16 (AB)b'], star: 'Kepler-16', constellation: 'Cygnus',
    summary: 'Kepler-16 b is a planet about the size of Saturn that circles two stars at once.',
    lead: 'A planet with two suns in its sky.',
    go: 'sys:kepler-16.b',
    checked: { what: 'Distance, size, mass and year', on: ON },
    picture: drawing('kepler-16-b', 'A drawn globe banded in cream and grey.'),
    beside: { what: 'Jupiter', lo: 0.75, hi: 0.75 },
    cells: [
      distance('245', 'NASA’s figure.'),
      cell('size', '0.75', 'Jupiters across', 'Close to Saturn’s width.'),
      cell('mass', '0.33', 'Jupiters', 'About Saturn’s mass.'),
      cell('orbit', '229', 'days', 'Round both stars together.', 'Its year'),
      cell('type', 'Gas giant', '', 'With no ground to stand on.'),
    ],
    sections: [
      { title: 'Why it stands out', paras: [
        'Announced in 2011, it was the first planet seen without doubt to go round a pair of stars, because it crosses both.',
        'The two stars circle each other every 41 days, well inside the planet’s path.',
      ] },
      { title: 'If you hovered beside it', paras: [
        'Two suns would rise and set together, an orange one and a smaller, much fainter red one, changing places over a few weeks.',
        'Below you there would be only deeper gas.',
      ] },
      { title: 'What has been seen', paras: [ `${lost} It was found because both stars dimmed in turn as it passed in front of each. Its path slowly tilts, and its discoverers worked out that from 2018 to about 2042 it would miss both stars as seen from here.` ] },
    ],
    lessons: ['double-and-multiple-stars', 'how-planets-are-found'],
    sources: [
      { label: 'Doyle and others (2011): the discovery, size, mass, year and stars', url: 'https://arxiv.org/abs/1109.3432' },
      { label: 'NASA: Kepler-16 b, the distance', url: 'https://science.nasa.gov/exoplanets/other-stars-other-worlds/kepler-16-b-almost-a-real-life-tatooine/' },
    ],
  },
];
