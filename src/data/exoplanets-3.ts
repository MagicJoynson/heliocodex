// The third batch of remarkable planets. Figures are from the papers listed on each page; where one is from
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

export const BATCH_3: Exoplanet[] = [
  {
    id: 'gj-436-b', name: 'GJ 436 b', aliases: ['Gliese 436 b'], star: 'GJ 436', constellation: 'Leo', go: 'sys:gj-436.b',
    summary: 'GJ 436 b is a planet about the size of Neptune, 33 light years away, that trails a vast cloud of hydrogen boiled off by its star.',
    lead: 'A Neptune-sized planet with a tail, like a comet.',
    checked: { what: 'The hydrogen cloud, size, mass, year and orbit', on: ON }, catalogue: from('Distance and temperature'),
    picture: drawing('gj-436-b', 'A drawn blue-green globe with soft bands and small streaks of white cloud.'),
    beside: { what: 'Earth', lo: 4.1, hi: 4.1 },
    cells: [
      distance('33'),
      cell('size', '4.1', 'Earths across', 'A little wider than Neptune.'),
      cell('mass', 'About 25', 'Earths', 'About half as much again as Neptune.'),
      cell('orbit', '2.6', 'days', 'About 4.6 million km from its star, on a slightly oval path.', 'Its year'),
      cell('temperature', 'About 310', '°C', 'Worked out from the starlight it gets.'),
      cell('type', 'Warm Neptune', '', 'A thick envelope of gas and no ground.'),
    ],
    sections: [
      { title: 'Why it stands out', paras: [
        'In visible light the planet covers less than one per cent of its star. In ultraviolet light something covers more than half of it: a cloud of hydrogen around and behind the planet.',
        'The star’s light is heating the planet’s upper air until it escapes. Later observations with Hubble saw the tail still crossing the star 10 to 25 hours after the planet had gone by.',
        'At today’s rate the planet is in no danger of losing all its air. It would have lost gas far faster when the star was young.',
      ] },
      { title: 'If you hovered beside it', paras: [
        'A red star would look about fifteen times as wide as our Sun does from the Earth.',
        'The hydrogen streaming away would be all round you, but your eyes would hardly see it. It shows up in ultraviolet light, and its shape and colour in any picture are guesses.',
      ] },
      { title: 'What has been seen', paras: [
        'Nobody has seen this planet. Its star sways as it goes round, it dips as the planet crosses, and the ultraviolet light dips far more deeply and for longer.',
      ] },
    ],
    lessons: ['the-kinds-of-planet-out-there', 'red-dwarfs'],
    sources: [
      { label: 'Lanotte and others (2014): size, mass and orbit', url: 'https://arxiv.org/abs/1409.4038' },
      { label: 'Ehrenreich and others (2015): the hydrogen cloud', url: 'https://arxiv.org/abs/1506.07541' },
      { label: 'Lavie and others (2017): the length of the tail', url: 'https://arxiv.org/abs/1709.04686' },
      eu('distance and temperature'),
    ],
  },
  {
    id: 'hd-80606-b', name: 'HD 80606 b', star: 'HD 80606', constellation: 'Ursa Major',
    summary: 'HD 80606 b is a giant planet on a very stretched orbit that swings close to its star and far out again every 111 days.',
    lead: 'A giant that dives at its star and swings away again, every 111 days.',
    go: 'sys:hd-80606.b',
    checked: { what: 'Distance, orbit, temperature swing and star size', on: ON }, catalogue: from('Size and mass'),
    picture: drawing('hd-80606-b', 'A drawn globe banded in brown and pale pink, with a few orange spots.'),
    beside: { what: 'Jupiter', lo: 1.03, hi: 1.03 },
    cells: [
      distance('215', 'From the measured distance of its star, 66 parsecs.'),
      cell('size', 'About 1', 'Jupiters across', 'About as wide as Jupiter.'),
      cell('mass', 'About 4', 'Jupiters', 'Four times Jupiter’s mass.'),
      cell('orbit', '111', 'days', 'Most of it spent far from the star.', 'Its year'),
      cell('light', '0.03 to 0.88', 'Earth distances', 'At its closest it is nearly thirty times nearer than at its furthest.', 'From its star'),
      cell('temperature', 'About 620 to 1,040', '°C', 'Measured by Webb before and after one close pass.'),
    ],
    sections: [
      { title: 'Why it stands out', paras: [
        'Most planets go round in something near a circle. This one follows a long thin oval, with an eccentricity of 0.93 where a circle is 0.',
        'As it falls in, the light it gets grows by nearly a thousand times. In 2024 the Webb telescope watched a close pass and saw the planet warm by about 400 degrees in a matter of hours.',
        'Its path is also tilted well away from the way its star spins, a sign that something once disturbed it.',
      ] },
      { title: 'If you hovered beside it', paras: [
        'Far out, its Sun-like star would look about as wide as ours does from the Earth. A few weeks later it would look about thirty times wider, and the cloud tops would be heating fast.',
        'Storms and changing cloud in any picture of it are guesses. Its temperature is measured. Its weather has not been seen.',
      ] },
      { title: 'What has been seen', paras: [
        'Nobody has seen this planet. It was found from the sway of its star, and later it was seen to pass both in front of the star and behind it.',
      ] },
    ],
    lessons: ['keplers-laws', 'how-planets-are-found'],
    sources: [
      { label: 'Naef and others (2001): the discovery', url: 'https://arxiv.org/abs/astro-ph/0106256' },
      { label: 'Hébrard and others (2010): the tilted path and the star’s size', url: 'https://arxiv.org/abs/1004.0790' },
      { label: 'Sikora and others (2025): Webb watches a close pass', url: 'https://arxiv.org/abs/2407.12456' },
      { label: 'Buelens and others (2026): the distance, from Gaia', url: 'https://arxiv.org/abs/2611.40212' },
      eu('size and mass'),
    ],
  },
  {
    id: 'wd-1856-b', name: 'WD 1856+534 b', aliases: ['WD 1856+534 Ab', 'WD 1856 b'], star: 'WD 1856+534', constellation: 'Draco',
    summary: 'WD 1856+534 b is a planet the size of Jupiter circling a dead white dwarf star far smaller than itself, every 34 hours.',
    lead: 'A giant planet far bigger than the dead star it circles.',
    go: 'sys:wd-1856.b',
    checked: { what: 'Distance, orbit, temperature, mass limit and star size', on: ON }, catalogue: from('Size'),
    picture: drawing('wd-1856-b', 'A drawn globe with wavy bands of white and slate blue.'),
    beside: { what: 'Jupiter', lo: 0.93, hi: 0.93 },
    cells: [
      distance('81', 'From the measured distance of its star, 24.75 parsecs.'),
      cell('size', 'About 0.9', 'Jupiters across', 'About seven times as wide as its star.'),
      cell('mass', 'No more than 6', 'Jupiters', 'The limit Webb set in 2025.'),
      cell('orbit', '1.4', 'days', 'About 3 million km from its star.', 'Its year'),
      cell('temperature', 'About −87', '°C', 'Measured by Webb from its own faint warmth.'),
      cell('type', 'Gas giant', '', 'The first intact planet found close round a white dwarf.'),
    ],
    sections: [
      { title: 'Why it stands out', paras: [
        'A white dwarf is the small hot core left when a star like the Sun dies. This one is only about the size of the Earth, and the planet beside it is far larger.',
        'When it crosses, it blocks more than half the light for about eight minutes.',
        'It cannot have been here while the star swelled into a red giant, or it would have been swallowed. It must have moved in later.',
      ] },
      { title: 'If you hovered beside it', paras: [
        'The star would be a small fierce white point, a little smaller in your sky than our Sun looks from the Earth, and far fainter in total.',
        'The cloud tops would be very cold. Their bands and colours in any picture are guesses.',
      ] },
      { title: 'What has been seen', paras: [
        'Nobody has seen this planet. It was found because it dims its tiny star so deeply. In 2025 Webb picked up its warmth mixed with the star’s light, not as a separate picture.',
      ] },
    ],
    lessons: ['white-dwarfs', 'how-stars-live-and-die'],
    sources: [
      { label: 'Vanderburg and others (2020): the discovery and the star’s size', url: 'https://arxiv.org/abs/2009.07282' },
      { label: 'Limbach and others (2025): Webb measures its warmth', url: 'https://arxiv.org/abs/2504.16982' },
      eu('size'),
    ],
  },
  {
    id: 'gj-1214-b', name: 'GJ 1214 b', aliases: ['Gliese 1214 b'], star: 'GJ 1214', constellation: 'Ophiuchus',
    summary: 'GJ 1214 b is a planet between the Earth and Neptune in size, 48 light years away, wrapped in a thick bright haze that hides what lies below.',
    lead: 'A world wrapped in haze so thick that nothing below it can be seen.',
    checked: { what: 'Distance, haze, day and night temperatures', on: ON }, catalogue: from('Size, mass and year'),
    picture: drawing('gj-1214-b', 'A drawn smooth tan globe with no clear markings.'),
    beside: { what: 'Earth', lo: 2.74, hi: 2.74 },
    cells: [
      distance('48', 'From the measured distance of its star, 14.6 parsecs.'),
      cell('size', '2.7', 'Earths across', 'Between the Earth and Neptune.'),
      cell('mass', 'About 8', 'Earths', 'Less than half Neptune’s.'),
      cell('orbit', '1.6', 'days', 'About 2.1 million km from its star.', 'Its year'),
      cell('temperature', 'About 280 by day', '°C', 'About 165 °C by night. Measured by Webb.'),
      cell('type', 'Sub-Neptune', '', 'A kind of planet the Solar System does not have.'),
    ],
    sections: [
      { title: 'Why it stands out', paras: [
        'Planets of this size are among the commonest found, and we have none. GJ 1214 b is one of the best studied.',
        'For years its air gave no clear fingerprints at all. Hubble showed in 2014 that high cloud or haze was hiding them.',
        'In 2023 Webb mapped its heat through a whole orbit. The planet reflects about half the light that reaches it, and there are signs of water vapour.',
      ] },
      { title: 'If you hovered beside it', paras: [
        'A small red star would look about fifteen times as wide as our Sun does from the Earth.',
        'Below you there would be haze from edge to edge. What is under it is not known.',
      ] },
      { title: 'What has been seen', paras: [
        'Nobody has seen this planet. Its star dims as it passes in front, and Webb has measured how its total heat changes as it goes round.',
      ] },
    ],
    lessons: ['the-kinds-of-planet-out-there', 'air-and-the-greenhouse'],
    sources: [
      { label: 'Charbonneau and others (2009): the discovery and star', url: 'https://arxiv.org/abs/0912.3229' },
      { label: 'Kreidberg and others (2014): cloud or haze', url: 'https://arxiv.org/abs/1401.0022' },
      { label: 'Kempton and others (2023): Webb’s heat map', url: 'https://arxiv.org/abs/2305.06240' },
      { label: 'Cloutier and others (2021): the distance, from Gaia', url: 'https://arxiv.org/abs/2107.14732' },
      eu('size, mass and year'),
    ],
  },
  {
    id: 'kepler-186-f', go: 'sys:kepler-186.f', name: 'Kepler-186 f', star: 'Kepler-186', constellation: 'Cygnus',
    summary: 'Kepler-186 f was the first planet about the size of the Earth found in the zone round another star where water could be liquid.',
    lead: 'The first Earth-sized world found where water could stay liquid.',
    checked: { what: 'Year, starlight and the mass range', on: ON }, catalogue: from('Distance and size'),
    picture: drawing('kepler-186-f', 'A drawn pale stony globe with dark brown patches and craters.'),
    beside: { what: 'Earth', lo: 1.17, hi: 1.17 },
    cells: [
      distance('560'),
      cell('size', 'About 1.2', 'Earths across', 'A little wider than the Earth.'),
      cell('orbit', '130', 'days', 'Round a small red star.', 'Its year'),
      cell('light', 'About 0.32', 'of the Earth’s', 'About a third of the starlight we get.', 'Starlight it gets'),
      cell('type', 'Probably rocky', '', 'A planet this size is likely to be rock, but this is not measured.'),
    ],
    gap: 'It has not been weighed. Depending on what it is made of, it could be from about 0.3 to 4 times as heavy as the Earth.',
    sections: [
      { title: 'Why it stands out', paras: [
        'When it was announced in 2014 it was the first planet close to the Earth in size to be found in the habitable zone of another star.',
        'It is the outermost of five planets, all roughly the size of the Earth, round a star about half the Sun’s width.',
        'The habitable zone only means that water could be liquid with the right air. Nobody knows whether it has any air or water.',
      ] },
      { title: 'If you stood there', paras: [
        'An orange-red sun would look a little wider than ours does from the Earth.',
        'The light would be dimmer, with about a third of the energy we get. The ground and sky in any picture are guesses.',
      ] },
      { title: 'What has been seen', paras: [
        'Nobody has seen this planet. Its star dims as it passes in front, and that is all.',
      ] },
    ],
    lessons: ['the-habitable-zone', 'how-planets-are-found'],
    sources: [
      { label: 'Quintana and others (2014): the discovery, year, starlight and mass range', url: 'https://arxiv.org/abs/1404.5667' },
      eu('distance and size'),
    ],
  },
  {
    id: 'wasp-39-b', name: 'WASP-39 b', star: 'WASP-39', constellation: 'Virgo',
    summary: 'WASP-39 b is a puffed-up giant planet where the Webb telescope made the first clear detection of carbon dioxide beyond the Solar System.',
    lead: 'Where carbon dioxide was first clearly found on a world round another star.',
    checked: { what: 'Size, mass, year, temperature and gases', on: ON }, catalogue: from('Distance'),
    picture: drawing('wasp-39-b', 'A drawn globe with slanting bands of dusty red and pink.'),
    beside: { what: 'Jupiter', lo: 1.27, hi: 1.27 },
    cells: [
      distance('750'),
      cell('size', 'About 1.3', 'Jupiters across', 'Wider than Jupiter.'),
      cell('mass', 'About 0.28', 'Jupiters', 'About Saturn’s mass, so it is very light for its size.'),
      cell('orbit', '4.1', 'days', 'About 7 million km from its star.', 'Its year'),
      cell('temperature', 'About 850', '°C', 'Worked out from the starlight it gets.'),
      cell('type', 'Gas giant', '', 'Puffed up by its star’s heat.'),
    ],
    sections: [
      { title: 'Why it stands out', paras: [
        'In 2022 the Webb telescope found a sharp mark of carbon dioxide in the starlight that had passed through this planet’s air.',
        'The same data showed sulphur dioxide, made when the star’s light breaks up other molecules. It was the first clear sign of chemistry driven by light on a planet round another star.',
      ] },
      { title: 'If you hovered beside it', paras: [
        'A yellow star much like the Sun would look about eighteen times as wide as ours does from the Earth.',
        'Around the planet’s edge the thick air would catch the light. Its colours and bands in any picture are guesses.',
      ] },
      { title: 'What has been seen', paras: [
        'Nobody has seen this planet. Its star dims as it passes in front, and the light that skims through its air carries the marks of the gases.',
      ] },
    ],
    lessons: ['reading-starlight', 'air-and-the-greenhouse'],
    sources: [
      { label: 'Faedi and others (2011): the discovery, size and mass', url: 'https://arxiv.org/abs/1102.1375' },
      { label: 'JWST Early Release Science Team (2022): carbon dioxide', url: 'https://arxiv.org/abs/2208.11692' },
      { label: 'Tsai and others (2023): sulphur dioxide', url: 'https://arxiv.org/abs/2211.10490' },
      eu('distance'),
    ],
  },
  {
    id: 'wasp-121-b', name: 'WASP-121 b', aliases: ['Tylos'], star: 'WASP-121', constellation: 'Puppis',
    summary: 'WASP-121 b is a scorched giant planet so close to its star that magnesium and iron gas are escaping from it into space.',
    lead: 'So close to its star that metal is streaming off into space.',
    checked: { what: 'Size, mass, year, temperatures, escaping metals and orbit', on: ON }, catalogue: from('Distance'),
    picture: drawing('wasp-121-b', 'A drawn globe banded in orange and dark red, with a bright stripe round the middle.'),
    beside: { what: 'Jupiter', lo: 1.87, hi: 1.87 },
    cells: [
      distance('880'),
      cell('size', 'About 1.9', 'Jupiters across', 'Swollen by heat.'),
      cell('mass', 'About 1.2', 'Jupiters', 'A little more than Jupiter.'),
      cell('orbit', '1.3', 'days', 'About 3.8 million km from its star.', 'Its year'),
      cell('temperature', 'Over 2,700 by day', '°C', 'The night side falls to around 900 °C.'),
      cell('type', 'Ultra-hot giant', '', 'Circling almost over its star’s poles.'),
    ],
    sections: [
      { title: 'Why it stands out', paras: [
        'Hubble saw magnesium and iron gas far above the planet, higher than its gravity can hold.',
        'It circles so close that it is near the distance at which its star’s pull would tear it apart, and it is probably drawn out into an egg shape.',
        'Its path runs nearly over the poles of its star.',
        'On the day side water is broken apart by the heat, and it forms again on the night side.',
      ] },
      { title: 'If you hovered beside it', paras: [
        'Its star would fill a great part of the sky, about fifty times as wide as our Sun looks from the Earth.',
        'The day side would glow of its own heat. The wisps of escaping gas in any picture are guesses.',
      ] },
      { title: 'What has been seen', paras: [
        'Nobody has seen this planet. Its star dims as it passes in front, and its heat has been followed all the way round its orbit.',
      ] },
    ],
    lessons: ['the-kinds-of-planet-out-there', 'tides'],
    sources: [
      { label: 'Delrez and others (2016): the discovery, size, mass and orbit', url: 'https://arxiv.org/abs/1506.02471' },
      { label: 'Sing and others (2019): escaping magnesium and iron', url: 'https://arxiv.org/abs/1908.00619' },
      { label: 'Mikal-Evans and others (2022): day and night temperatures', url: 'https://arxiv.org/abs/2202.09884' },
      eu('distance'),
    ],
  },
  {
    id: 'k2-141-b', name: 'K2-141 b', star: 'K2-141', constellation: 'Pisces',
    summary: 'K2-141 b is a rocky planet that circles its star in under seven hours, hot enough for its day side to be molten.',
    lead: 'A rocky world where a year lasts less than seven hours.',
    checked: { what: 'Size, mass, year, temperature and star size', on: ON }, catalogue: from('Distance'),
    picture: drawing('k2-141-b', 'A drawn globe of glowing orange lava with grey islands of crust.'),
    beside: { what: 'Earth', lo: 1.51, hi: 1.51 },
    cells: [
      distance('200'),
      cell('size', '1.5', 'Earths across', 'Half as wide again as the Earth.'),
      cell('mass', 'About 5', 'Earths', 'Its density is what you would expect of rock.'),
      cell('orbit', '6.7', 'hours', 'About 1.1 million km from its star.', 'Its year'),
      cell('temperature', 'About 1,800 by day', '°C', 'Uncertain by a few hundred degrees.'),
      cell('type', 'Lava world', '', 'Rock, with a day side that is probably molten.'),
    ],
    sections: [
      { title: 'Why it stands out', paras: [
        'It goes round its star nearly four times in an Earth day.',
        'The day side is hot enough to melt rock and boil a little of it away. The Spitzer telescope’s readings fit a very thin air of rock vapour, though they do not prove it.',
      ] },
      { title: 'If you stood there', paras: [
        'An orange star would fill a great part of the sky, about a hundred times as wide as our Sun looks from the Earth.',
        'Under it there would probably be a sea of molten rock. Rock rain on the cooler side has been suggested by models. Nobody has seen it.',
      ] },
      { title: 'What has been seen', paras: [
        'Nobody has seen this planet. Its star dims as it passes in front, and the total light changes slightly as it goes round.',
      ] },
    ],
    lessons: ['three-kinds-of-planet', 'how-planets-are-found'],
    sources: [
      { label: 'Malavolta and others (2018): the size, mass, year and star', url: 'https://arxiv.org/abs/1801.03502' },
      { label: 'Zieba and others (2022): temperatures and the thin air', url: 'https://arxiv.org/abs/2203.00370' },
      eu('distance'),
    ],
  },
  {
    id: 'kepler-1520-b', name: 'Kepler-1520 b', aliases: ['KIC 12557548 b'], star: 'Kepler-1520', constellation: 'Cygnus',
    summary: 'Kepler-1520 b appears to be a small planet crumbling into a tail of dust as it circles its star in under 16 hours.',
    lead: 'A small world that seems to be crumbling into dust.',
    checked: { what: 'Year, size limit, the changing dips and distance from its star', on: ON }, catalogue: from('Distance'),
    picture: drawing('kepler-1520-b', 'A small drawn globe of glowing rock with a faint tail of dust streaming off to the right.'),
    cells: [
      distance('2,100'),
      cell('size', 'Under 0.72', 'Earths across', 'Too small for its own shadow to be picked out.'),
      cell('orbit', '15.7', 'hours', 'About 2 million km from its star.', 'Its year'),
      cell('type', 'Disintegrating rock', '', 'The best explanation so far, not a picture anyone has taken.'),
    ],
    gap: 'It has not been weighed, though it is probably lighter than Mercury.',
    sections: [
      { title: 'Why it stands out', paras: [
        'Kepler saw its star dim every 15.7 hours, but never by the same amount. Some passes took more than one per cent of the light and others almost none.',
        'A solid planet cannot do that. The best explanation is a small rocky world boiling away, trailing dust that changes from one orbit to the next.',
        'If so it will not last: the first estimate was about 200 million years for a world a tenth of the Earth’s mass.',
      ] },
      { title: 'If you stood there', paras: [
        'An orange star would look about fifty times as wide as our Sun does from the Earth.',
        'Dust would be lifting off round you. The shape of the tail in any picture is a guess.',
      ] },
      { title: 'What has been seen', paras: [
        'Nobody has seen this planet. Only the uneven dips in its star’s light.',
      ] },
    ],
    lessons: ['how-planets-are-found', 'the-kinds-of-planet-out-there'],
    sources: [
      { label: 'Rappaport and others (2012): the discovery and the explanation', url: 'https://arxiv.org/abs/1201.2662' },
      { label: 'van Werkhoven and others (2014): the dust tail and the size limit', url: 'https://arxiv.org/abs/1311.5688' },
      eu('distance'),
    ],
  },
  {
    id: 'ogle-2005-blg-390l-b', name: 'OGLE-2005-BLG-390L b', aliases: ['OGLE-390Lb'], star: 'OGLE-2005-BLG-390L', constellation: 'Scorpius',
    summary: 'OGLE-2005-BLG-390L b is a frozen planet of a few Earth masses, about 21,000 light years away, found when its star bent the light of a more distant one.',
    lead: 'A frozen world found by the way its star’s gravity bent light.',
    checked: { what: 'Mass, orbit, distance and temperature', on: ON },
    picture: drawing('ogle-2005-blg-390l-b', 'A drawn pale tan globe crossed by long reddish cracks.'),
    cells: [
      distance('21,500', 'From the paper’s estimate, 6.6 thousand parsecs, give or take about a sixth.'),
      cell('mass', 'About 5.5', 'Earths', 'It could be about half or double that.'),
      cell('orbit', 'About 2.6', 'Earth distances', 'Between where Mars and Jupiter would be.', 'From its star'),
      cell('temperature', 'About −220', '°C', 'Its star is small and dim.'),
      cell('type', 'Icy or rocky', '', 'Which of the two is not known.'),
    ],
    gap: 'Its width has not been measured, because it was not seen to cross anything.',
    sections: [
      { title: 'Why it stands out', paras: [
        'A star passed almost exactly in front of a more distant one, and its gravity gathered the far star’s light like a lens. A short extra blip showed a planet beside it.',
        'It was one of the first cool planets of only a few Earth masses to be found, and it suggested that such worlds are common.',
        'The lining up happens once. We are unlikely to see this planet’s signal again.',
      ] },
      { title: 'If you stood there', paras: [
        'A faint red star would be a small point of light, and the ground would be colder than any place on the Earth.',
        'Ice and rock in any picture are guesses.',
      ] },
      { title: 'What has been seen', paras: [
        'Nobody has seen this planet. Its light has never been detected. It is known only from one brightening in 2005.',
      ] },
    ],
    lessons: ['gravity-as-a-lens', 'how-planets-are-found'],
    sources: [
      { label: 'Beaulieu and others (2006): the discovery, mass, orbit, distance and temperature', url: 'https://arxiv.org/abs/astro-ph/0601563' },
    ],
  },
  {
    id: 'wasp-107-b', name: 'WASP-107 b', star: 'WASP-107', constellation: 'Virgo',
    summary: 'WASP-107 b is nearly as wide as Jupiter but has only about a tenth of its mass, making it one of the puffiest planets known.',
    lead: 'Almost as wide as Jupiter, with a tenth of its mass.',
    checked: { what: 'Size, mass, temperature, gases and helium', on: ON }, catalogue: from('Distance and year'),
    picture: drawing('wasp-107-b', 'A drawn soft globe in pale pink and cream.'),
    beside: { what: 'Jupiter', lo: 0.94, hi: 0.94 },
    cells: [
      distance('210'),
      cell('size', 'About 0.94', 'Jupiters across', 'Nearly as wide as Jupiter.'),
      cell('mass', 'About 31', 'Earths', 'About a tenth of Jupiter’s.'),
      cell('orbit', '5.7', 'days', 'About 8 million km from its star.', 'Its year'),
      cell('temperature', 'About 480', '°C', 'Worked out from the starlight it gets.'),
      cell('type', 'Puffy giant', '', 'Mostly a deep envelope of gas.'),
    ],
    sections: [
      { title: 'Why it stands out', paras: [
        'It is so light for its size that its average density is a small fraction of water’s.',
        'In 2018 it gave the first detection of helium in a planet’s air, escaping into space.',
        'Webb has since found water, methane, carbon dioxide, sulphur dioxide and more. The mix points to a hot interior, perhaps kept warm by tides.',
      ] },
      { title: 'If you hovered beside it', paras: [
        'An orange star would look about twelve times as wide as our Sun does from the Earth.',
        'The edge of the planet would be soft and deep. Its haze and colour in any picture are guesses.',
      ] },
      { title: 'What has been seen', paras: [
        'Nobody has seen this planet. Its star dims as it passes in front, and the light that skims through its air shows the gases.',
      ] },
    ],
    lessons: ['the-kinds-of-planet-out-there', 'tides'],
    sources: [
      { label: 'Anderson and others (2017): the discovery and size', url: 'https://arxiv.org/abs/1701.03776' },
      { label: 'Piaulet and others (2021): the mass', url: 'https://arxiv.org/abs/2011.13444' },
      { label: 'Spake and others (2018): escaping helium', url: 'https://arxiv.org/abs/1805.01298' },
      { label: 'Welbanks and others (2024): Webb and the hot interior', url: 'https://arxiv.org/abs/2405.11018' },
      { label: 'Sing and others (2024): methane and the core', url: 'https://arxiv.org/abs/2405.11027' },
      eu('distance and year'),
    ],
  },
];
