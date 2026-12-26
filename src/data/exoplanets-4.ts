// The fourth batch of remarkable planets. Figures are from the papers listed on each page; where one is from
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

export const BATCH_4: Exoplanet[] = [
  {
    id: 'lhs-1140-b', name: 'LHS 1140 b', star: 'LHS 1140', constellation: 'Cetus',
    summary: 'LHS 1140 b is a planet larger than the Earth, 49 light years away, that may be rich in water or wrapped in a thin envelope of hydrogen.',
    lead: 'A nearby temperate world that may hold a great deal of water.',
    checked: { what: 'Distance, size, mass and what it may be made of', on: ON }, catalogue: from('Year and temperature'),
    picture: drawing('lhs-1140-b', 'A drawn globe, plain and brown, lit orange from one side with the other side in shadow.'),
    beside: { what: 'Earth', lo: 1.73, hi: 1.73 },
    cells: [
      distance('49', 'From the measured distance of its star, 14.96 parsecs.'),
      cell('size', '1.73', 'Earths across', 'Known to within two per cent.'),
      cell('mass', '5.6', 'Earths', 'Known to within a few per cent.'),
      cell('orbit', '24.7', 'days', 'Round a small red star.', 'Its year'),
      cell('temperature', 'About −40', '°C', 'Worked out from the starlight it gets, without any air.'),
      cell('type', 'Water world or small Neptune', '', 'Probably not plain rock.'),
    ],
    sections: [
      { title: 'Why it stands out', paras: [
        'Its size and mass are among the best known of any small planet. Together they say it is too light for its width to be bare rock and iron.',
        'It could be a world where water makes up a tenth or more of the mass, perhaps with liquid under the spot facing its star. Or it could have a thin envelope of hydrogen, which would make it no place for life. Which it is, is not known.',
      ] },
      { title: 'If you stood there', paras: [
        'A red sun would hang in the sky. If the planet keeps one face to it, as is likely, it would hardly move.',
        'Sea, ice and cloud in any picture are guesses.',
      ] },
      { title: 'What has been seen', paras: [
        'Nobody has seen this planet. Its star dims as it passes in front, and sways as it goes round.',
      ] },
    ],
    lessons: ['the-habitable-zone', 'red-dwarfs'],
    sources: [
      { label: 'Cadieux and others (2024): distance, size, mass and what it may be', url: 'https://arxiv.org/abs/2310.15490' },
      eu('year and temperature'),
    ],
  },
  {
    id: 'toi-700-d', name: 'TOI-700 d', star: 'TOI-700', constellation: 'Dorado',
    summary: 'TOI-700 d is a planet about the size of the Earth, 100 light years away, in the zone round its star where water could be liquid.',
    lead: 'An Earth-sized world in the mild zone, found by the TESS telescope.',
    checked: { what: 'Size, year and starlight', on: ON }, catalogue: from('Distance and mass'),
    picture: drawing('toi-700-d', 'A drawn globe of dark purple seas and orange land.'),
    beside: { what: 'Earth', lo: 1.14, hi: 1.14 },
    cells: [
      distance('100'),
      cell('size', '1.14', 'Earths across', 'A little wider than the Earth.'),
      cell('mass', 'About 2.4', 'Earths', 'From the catalogue, not firmly measured.'),
      cell('orbit', '37.4', 'days', 'Round a small red star.', 'Its year'),
      cell('light', 'About 0.86', 'of the Earth’s', 'A little less starlight than we get.', 'Starlight it gets'),
      cell('type', 'Probably rocky', '', 'Its mass is not firm enough to be sure.'),
    ],
    sections: [
      { title: 'Why it stands out', paras: [
        'It was the first planet of the Earth’s size in a habitable zone to be found by NASA’s TESS telescope, in 2020.',
        'The Spitzer telescope saw it cross its star again, which removed any remaining doubt that it is real.',
        'Three more planets circle closer in.',
      ] },
      { title: 'If you stood there', paras: [
        'A red sun would look larger than ours does from the Earth.',
        'If it keeps one face to its star, one side would have day without end. Land and sea in any picture are guesses.',
      ] },
      { title: 'What has been seen', paras: [
        'Nobody has seen this planet. Its star dims as it passes in front.',
      ] },
    ],
    lessons: ['the-habitable-zone', 'how-planets-are-found'],
    sources: [
      { label: 'Gilbert and others (2020): the discovery and starlight', url: 'https://arxiv.org/abs/2001.00952' },
      { label: 'Rodriguez and others (2020): size and year from Spitzer', url: 'https://arxiv.org/abs/2001.00954' },
      { label: 'Gilbert and others (2023): the fourth planet', url: 'https://arxiv.org/abs/2301.03617' },
      eu('distance and mass'),
    ],
  },
  {
    id: 'kepler-452-b', name: 'Kepler-452 b', star: 'Kepler-452', constellation: 'Cygnus',
    summary: 'Kepler-452 b is a planet wider than the Earth that circles a star much like the Sun once in about a year.',
    lead: 'A year much like ours, round a star much like the Sun.',
    checked: { what: 'Size, year, starlight and the star', on: ON }, catalogue: from('Distance'),
    picture: drawing('kepler-452-b', 'A drawn globe wrapped in pale blue-grey haze and cloud.'),
    beside: { what: 'Earth', lo: 1.63, hi: 1.63 },
    cells: [
      distance('1,800'),
      cell('size', 'About 1.6', 'Earths across', 'Give or take about a seventh.'),
      cell('orbit', '385', 'days', 'About as far from its star as we are from ours.', 'Its year'),
      cell('light', 'About 1.1', 'of the Earth’s', 'A tenth more than we get.', 'Starlight it gets'),
      cell('type', 'Perhaps rocky', '', 'About an even chance, its discoverers said.'),
    ],
    gap: 'It has not been weighed, because it is too far off to weigh its star’s sway.',
    sections: [
      { title: 'Why it stands out', paras: [
        'Most mild planets found so far circle small red stars. This one circles a yellow star like ours, on a year only three weeks longer.',
        'Its star is older than the Sun, about 6 billion years, so the planet has had the warmth for longer than the Earth has existed.',
        'Whether it has ground, air or water is not known.',
      ] },
      { title: 'If you stood there', paras: [
        'The sun in the sky would look a little like ours.',
        'Everything else in any picture, from ground to cloud, is a guess.',
      ] },
      { title: 'What has been seen', paras: [
        'Nobody has seen this planet. Its star dims slightly once a year as it passes in front.',
      ] },
    ],
    lessons: ['the-habitable-zone', 'how-planets-are-found'],
    sources: [
      { label: 'Jenkins and others (2015): the discovery, size, year and star', url: 'https://arxiv.org/abs/1507.06723' },
      eu('distance'),
    ],
  },
  {
    id: 'kepler-10-b', name: 'Kepler-10 b', star: 'Kepler-10', constellation: 'Draco',
    summary: 'Kepler-10 b was the first rocky planet found by the Kepler telescope, circling its star in 20 hours.',
    lead: 'Kepler’s first rocky planet, with a year of 20 hours.',
    checked: { what: 'Year and discovery', on: ON }, catalogue: from('Distance, size, mass and temperature'),
    picture: drawing('kepler-10-b', 'A drawn globe of bright yellow and orange lava with dark patches of crust.'),
    beside: { what: 'Earth', lo: 1.47, hi: 1.47 },
    cells: [
      distance('610'),
      cell('size', 'About 1.5', 'Earths across', 'Half as wide again as the Earth.'),
      cell('mass', 'About 3.2', 'Earths', 'Heavy enough for its size to be rock and iron.'),
      cell('orbit', '20', 'hours', 'Very close to its star.', 'Its year'),
      cell('temperature', 'About 1,900', '°C', 'Worked out from the starlight it gets.'),
      cell('type', 'Scorched rock', '', 'Its day side is probably molten.'),
    ],
    sections: [
      { title: 'Why it stands out', paras: [
        'Kepler was built to find small planets, and this was its first that is plainly rock, announced in 2011.',
        'It is so close to its star that rock on the day side would melt.',
      ] },
      { title: 'If you stood there', paras: [
        'Its star would fill a large part of the sky.',
        'Seas of lava in any picture are a fair guess from the heat, but nobody has seen them.',
      ] },
      { title: 'What has been seen', paras: [
        'Nobody has seen this planet. Its star dims by a tiny amount each time it passes in front.',
      ] },
    ],
    lessons: ['how-planets-are-found', 'three-kinds-of-planet'],
    sources: [
      { label: 'Batalha and others (2011): the discovery and year', url: 'https://arxiv.org/abs/1102.0605' },
      eu('distance, size, mass and temperature'),
    ],
  },
  {
    id: 'corot-7-b', name: 'CoRoT-7 b', star: 'CoRoT-7', constellation: 'Monoceros',
    summary: 'CoRoT-7 b was the first planet smaller than the giants to have its width measured, and it circles its star in under a day.',
    lead: 'The first small planet beyond the Sun to have its width measured.',
    checked: { what: 'Year and discovery', on: ON }, catalogue: from('Distance, size and mass'),
    picture: drawing('corot-7-b', 'A drawn globe with glowing lava on one side and dark, cracked rock on the other.'),
    beside: { what: 'Earth', lo: 1.52, hi: 1.52 },
    cells: [
      distance('490'),
      cell('size', 'About 1.5', 'Earths across', 'The discovery paper made it 1.7.'),
      cell('mass', 'About 6', 'Earths', 'Spots on its star make this hard to pin down.'),
      cell('orbit', '20.5', 'hours', 'Very close to its star.', 'Its year'),
      cell('type', 'Rocky', '', 'Dense enough to be rock.'),
    ],
    sections: [
      { title: 'Why it stands out', paras: [
        'In 2009 the French-led CoRoT telescope caught a very shallow dip that came back every 20 hours. It was the first planet of its kind with a measured width.',
        'Its star is spotted and restless, which is why its mass took longer and is still argued over.',
      ] },
      { title: 'If you stood there', paras: [
        'Its star would be very large in the sky and the day side fiercely hot.',
        'Molten rock in any picture is a guess from the heat.',
      ] },
      { title: 'What has been seen', paras: [
        'Nobody has seen this planet. Its star dims by about three parts in ten thousand as it passes in front.',
      ] },
    ],
    lessons: ['how-planets-are-found', 'three-kinds-of-planet'],
    sources: [
      { label: 'Léger and others (2009): the discovery, year and first width', url: 'https://arxiv.org/abs/0908.0241' },
      eu('distance, size and mass'),
    ],
  },
  {
    id: 'gj-367-b', name: 'GJ 367 b', star: 'GJ 367', constellation: 'Vela',
    summary: 'GJ 367 b is a planet smaller than the Earth and unusually dense, 31 light years away, whose year lasts under eight hours.',
    lead: 'A small, heavy world that seems to be mostly iron.',
    checked: { what: 'Size, mass, year and density', on: ON }, catalogue: from('Distance and temperature'),
    picture: drawing('gj-367-b', 'A drawn dark brown globe, cratered and slightly lopsided.'),
    beside: { what: 'Earth', lo: 0.72, hi: 0.72 },
    cells: [
      distance('31'),
      cell('size', '0.72', 'Earths across', 'Between Mars and Venus in width.'),
      cell('mass', 'About 0.55', 'Earths', 'About half the Earth’s.'),
      cell('orbit', '7.7', 'hours', 'Round a small red star.', 'Its year'),
      cell('temperature', 'About 1,100', '°C', 'Hot enough to soften or melt rock.'),
      cell('type', 'Iron-rich', '', 'Its density is close to that of iron.'),
    ],
    sections: [
      { title: 'Why it stands out', paras: [
        'It is small but heavy. A model of its inside gives it an iron core reaching most of the way to the surface, like Mercury’s only more so.',
        'One idea is that it is what is left of a larger world that lost its outer rock. That is not settled.',
      ] },
      { title: 'If you stood there', paras: [
        'A red star would fill a great part of the sky, and a whole year would pass in less than a working day.',
        'The colour of the ground in any picture is a guess.',
      ] },
      { title: 'What has been seen', paras: [
        'Nobody has seen this planet. It was found by the dip in its star’s light and weighed by the star’s sway.',
      ] },
    ],
    lessons: ['three-kinds-of-planet', 'red-dwarfs'],
    sources: [
      { label: 'Lam and others (2021): size, mass, year and iron core', url: 'https://arxiv.org/abs/2112.01309' },
      eu('distance and temperature'),
    ],
  },
  {
    id: 'ltt-9779-b', name: 'LTT 9779 b', star: 'LTT 9779', constellation: 'Sculptor',
    summary: 'LTT 9779 b is a very hot planet a little wider than Neptune with a very reflective day side.',
    lead: 'A scorched world with very bright clouds.',
    checked: { what: 'Year and reflectivity', on: ON }, catalogue: from('Distance, size, mass and temperature'),
    picture: drawing('ltt-9779-b', 'A drawn bright white globe with silvery bands of cloud.'),
    beside: { what: 'Earth', lo: 4.72, hi: 4.72 },
    cells: [
      distance('260'),
      cell('size', 'About 4.7', 'Earths across', 'Somewhat wider than Neptune.'),
      cell('mass', 'About 29', 'Earths', 'Less than twice Neptune’s.'),
      cell('orbit', '19', 'hours', 'Very close to its Sun-like star.', 'Its year'),
      cell('temperature', 'About 1,700', '°C', 'Worked out from the starlight it gets.'),
      cell('type', 'Ultra-hot Neptune', '', 'A kind of planet that is very seldom found.'),
    ],
    sections: [
      { title: 'Why it stands out', paras: [
        'Planets of this size are hardly ever found this close to a star, because the heat should strip their gas away. This one still has some.',
        'It is very reflective, probably because of bright clouds. The figures disagree on how much. A 2025 study of light measured by Europe’s CHEOPS telescope gives about 73 per cent. A study with the James Webb telescope, in redder light, gives about 50 per cent for the whole day side, and more for one half of it than the other.',
      ] },
      { title: 'If you hovered beside it', paras: [
        'Its star would be huge, and the clouds below you dazzling.',
        'What the clouds are made of, and how they look up close, are guesses.',
      ] },
      { title: 'What has been seen', paras: [
        'Nobody has seen this planet. Its star dims as it passes in front, and dims very slightly again as the planet slips behind.',
      ] },
    ],
    lessons: ['the-kinds-of-planet-out-there', 'how-planets-are-found'],
    sources: [
      { label: 'Jenkins and others (2020): the discovery and year', url: 'https://arxiv.org/abs/2009.12832' },
      { label: 'Saha and others (2025): how much light it reflects', url: 'https://arxiv.org/abs/2506.17550' },
      { label: 'Coulombe and others (2025): the James Webb measurement', url: 'https://arxiv.org/abs/2501.14016' },
      eu('distance, size, mass and temperature'),
    ],
  },
  {
    id: 'toi-849-b', name: 'TOI-849 b', star: 'TOI-849', constellation: 'Fornax',
    summary: 'TOI-849 b may be the bare core of a giant planet, as heavy as 39 Earths and circling its star in under a day.',
    lead: 'Perhaps the exposed core of a giant planet.',
    checked: { what: 'Mass, density and the core explanation', on: ON }, catalogue: from('Distance, size, year and temperature'),
    picture: drawing('toi-849-b', 'A drawn dark globe covered in glowing orange cracks.'),
    beside: { what: 'Earth', lo: 3.44, hi: 3.44 },
    cells: [
      distance('740'),
      cell('size', 'About 3.4', 'Earths across', 'Smaller than Neptune.'),
      cell('mass', 'About 39', 'Earths', 'More than twice Neptune’s.'),
      cell('orbit', '18', 'hours', 'Very close to its star.', 'Its year'),
      cell('temperature', 'About 1,500', '°C', 'Worked out from the starlight it gets.'),
      cell('type', 'Stripped core', '', 'The discoverers’ explanation.'),
    ],
    sections: [
      { title: 'Why it stands out', paras: [
        'It is far heavier than planets of its width usually are, as dense as the Earth on average.',
        'Its discoverers concluded it is the leftover core of a giant planet. It may have lost its gas, or never gathered it. If so, it is a chance to study the inside of a giant.',
      ] },
      { title: 'If you hovered beside it', paras: [
        'Its Sun-like star would fill a large part of the sky.',
        'Nobody knows what its surface is like, or whether it has one. Any picture is a guess.',
      ] },
      { title: 'What has been seen', paras: [
        'Nobody has seen this planet. It was found from the dip in its star’s light and weighed by the sway.',
      ] },
    ],
    lessons: ['the-kinds-of-planet-out-there', 'how-the-planets-formed'],
    sources: [
      { label: 'Armstrong and others (2020): mass, density and the core', url: 'https://arxiv.org/abs/2003.10314' },
      eu('distance, size, year and temperature'),
    ],
  },
  {
    id: 'au-mic-b', name: 'AU Mic b', star: 'AU Microscopii', constellation: 'Microscopium',
    summary: 'AU Mic b is a young planet circling a restless red star only 22 million years old, inside a disc of dust seen edge on.',
    lead: 'A newborn planet inside a disc of dust.',
    checked: { what: 'Distance, year, size, the mass limit, age and disc', on: ON }, catalogue: from('Temperature'),
    picture: drawing('au-mic-b', 'A drawn dusty mauve globe with small streaks of white cloud.'),
    beside: { what: 'Earth', lo: 4.2, hi: 4.2 },
    cells: [
      distance('32'),
      cell('size', 'About 4.2', 'Earths across', 'A little wider than Neptune.'),
      cell('mass', 'Under 57', 'Earths', 'The limit at discovery. The catalogue now gives about 9.'),
      cell('orbit', '8.5', 'days', 'About a fifth of Mercury’s distance from the Sun.', 'Its year'),
      cell('temperature', 'About 300', '°C', 'Worked out from the starlight it gets.'),
      cell('type', 'Young gas world', '', 'Still settling after its birth.'),
    ],
    sections: [
      { title: 'Why it stands out', paras: [
        'Its star is one of the youngest nearby, about 22 million years old, and a broad disc of dust and clumps still circles it, out to about 210 times the Earth’s distance from the Sun.',
        'Few planets have been caught this young with their disc still there to study.',
      ] },
      { title: 'If you hovered beside it', paras: [
        'A red star with large dark spots and frequent flares would dominate the sky.',
        'The disc would stretch across it as a band. How bright that band would look to the eye is not known.',
      ] },
      { title: 'What has been seen', paras: [
        'Nobody has seen this planet. Its star dims as it passes in front, in among the dimming from the star’s own spots.',
      ] },
    ],
    lessons: ['how-the-planets-formed', 'red-dwarfs'],
    sources: [
      { label: 'Plavchan and others (2020): the planet, its star and disc', url: 'https://arxiv.org/abs/2006.13248' },
      eu('temperature'),
    ],
  },
  {
    id: 'wasp-12-b', go: 'sys:wasp-12.b', name: 'WASP-12 b', star: 'WASP-12', constellation: 'Auriga',
    summary: 'WASP-12 b is a hot giant planet whose orbit is measurably shrinking, so that it is on course to fall into its star.',
    lead: 'A giant spiralling slowly into its star.',
    checked: { what: 'The shrinking orbit', on: ON }, catalogue: from('Distance, size and mass'),
    picture: drawing('wasp-12-b', 'A drawn globe glowing by its own heat, pale gold on the day side and deep red towards the dark night side.'),
    beside: { what: 'Jupiter', lo: 1.9, hi: 1.9 },
    cells: [
      distance('1,400'),
      cell('size', 'About 1.9', 'Jupiters across', 'Swollen by heat.'),
      cell('mass', 'About 1.5', 'Jupiters', 'Half as much again as Jupiter.'),
      cell('orbit', '1.1', 'days', 'Getting shorter by about 29 thousandths of a second a year.', 'Its year'),
      cell('temperature', 'About 2,700', '°C', 'Measured on the day side, from the heat it gives off.'),
      cell('type', 'Hot Jupiter', '', 'On a shrinking path.'),
    ],
    sections: [
      { title: 'Why it stands out', paras: [
        'Timing its passes over ten years showed each one coming a little sooner. In 2019 this was pinned on the orbit itself decaying, the first time that could be said with confidence.',
        'At the present rate the orbit shrinks away in about three million years, a short time for a planet.',
        'The cause is tides: the planet and star pull on each other, and energy is slowly lost inside the star.',
      ] },
      { title: 'If you hovered beside it', paras: [
        'Its star would fill a great part of the sky.',
        'Any stretching of the planet or streams of gas in a picture are guesses.',
      ] },
      { title: 'What has been seen', paras: [
        'Nobody has seen this planet. Its star dims as it passes in front, a touch earlier each year than a steady clock would say.',
      ] },
    ],
    lessons: ['tides', 'the-kinds-of-planet-out-there'],
    sources: [
      { label: 'Yee and others (2020): the orbit is decaying', url: 'https://arxiv.org/abs/1911.09131' },
      { label: 'Schwartz and others (2017): the day-side temperature', url: 'https://arxiv.org/abs/1707.05790' },
      eu('distance, size and mass'),
    ],
  },
  {
    id: 'wasp-33-b', name: 'WASP-33 b', star: 'WASP-33', constellation: 'Andromeda',
    summary: 'WASP-33 b is a very hot giant planet that circles a hot, fast-spinning star backwards.',
    lead: 'A blazing giant that goes round its star backwards.',
    checked: { what: 'Year, the backward orbit, the star and the mass limit', on: ON }, catalogue: from('Distance, size, mass and temperature'),
    picture: drawing('wasp-33-b', 'A drawn pale yellow globe, deep orange along one side.'),
    beside: { what: 'Jupiter', lo: 1.6, hi: 1.6 },
    cells: [
      distance('380'),
      cell('size', 'About 1.6', 'Jupiters across', 'Swollen by heat.'),
      cell('mass', 'About 2.8', 'Jupiters', 'The discovery set an upper limit of 4.1.'),
      cell('orbit', '1.2', 'days', 'Opposite to the way its star spins.', 'Its year'),
      cell('temperature', 'About 2,500', '°C', 'Measured. Among the hottest planets known.'),
      cell('type', 'Ultra-hot giant', '', 'Round a star hotter than the Sun.'),
    ],
    sections: [
      { title: 'Why it stands out', paras: [
        'Most planets go round the same way their star turns. This one goes against it, and at a steep slant.',
        'Its star spins so fast that the planet’s shadow can be followed across the lines in its spectrum, which is how the direction was found.',
      ] },
      { title: 'If you hovered beside it', paras: [
        'A white star, hotter than the Sun, would fill much of the sky.',
        'The day side would glow with its own heat. Patterns on it in any picture are guesses.',
      ] },
      { title: 'What has been seen', paras: [
        'Nobody has seen this planet. Its star dims as it passes in front, and its shadow shows in the starlight’s spectrum.',
      ] },
    ],
    lessons: ['tides', 'reading-starlight'],
    sources: [
      { label: 'Collier Cameron and others (2010): the backward orbit', url: 'https://arxiv.org/abs/1004.4551' },
      eu('distance, size, mass and temperature'),
    ],
  },
];
