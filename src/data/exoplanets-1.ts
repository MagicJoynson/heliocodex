// The first batch of remarkable planets. Sizes, masses and orbits are from the papers listed on each page;
// distances are from the exoplanet.eu catalogue (CC BY 4.0), and each page says so.
import type { Exoplanet } from './exoplanets';
import type { Cell } from '../lib/record';

const ON = '24 December 2026';
const EU = 'Distance from the exoplanet.eu catalogue, downloaded 23 December 2026.';
const eu = { label: 'The Extrasolar Planets Encyclopaedia, exoplanet.eu (CC BY 4.0): the distance', url: 'https://exoplanet.eu/' };

const cell = (key: Cell['key'], value: string, unit: string, note: string, label = ''): Cell => ({ key, label, value, unit, note });
const distance = (ly: string) => cell('distance', `About ${ly}`, 'light years', 'From the exoplanet.eu catalogue.');

const drawing = (id: string, alt: string, note = 'Nobody has seen its face. The colours and markings are guesses.') => ({
  src: `/img/exoplanets/globes/${id}.webp`, width: 900, height: 900, kind: 'model' as const, alt,
  caption: `<b data-k="model">Artist’s impression.</b> ${note} Credit: Heliocodex.`,
});

export const BATCH_1: Exoplanet[] = [
  {
    id: '51-pegasi-b', name: '51 Pegasi b', aliases: ['51 Peg b'], star: '51 Pegasi', constellation: 'Pegasus',
    summary: '51 Pegasi b is the giant planet that changed astronomy: the first found round a star like the Sun, circling it in about four days.',
    lead: 'The planet that showed other solar systems could be nothing like our own.',
    go: 'sys:51-pegasi.b',
    checked: { what: 'Mass, year and orbit', on: ON }, catalogue: EU,
    picture: drawing('51-pegasi-b', 'A drawn globe banded in dusty pink and mauve.'),
    beside: { what: 'Jupiter', lo: 1.0, hi: 1.9 },
    cells: [
      distance('50'),
      cell('mass', '0.48', 'Jupiters', 'Measured in 2017 from water in its own air.'),
      cell('orbit', '4.2', 'days', 'It goes round its star in about four days.', 'Its year'),
      cell('orbit', '7.9', 'million km', 'About a seventh of Mercury’s distance from the Sun.', 'From its star'),
      cell('type', 'Gas giant', '', 'The first of the kind now called hot Jupiters.'),
    ],
    gap: 'Its width has not been measured, because it doesn’t pass in front of its star. Estimates run from about 1 to 1.9 Jupiters across.',
    sections: [
      { title: 'Why it stands out', paras: [
        'Michel Mayor and Didier Queloz announced it in October 1995. It was the first planet found round a star like the Sun, and it won them a share of the Nobel prize in physics in 2019.',
        'Nobody expected a giant so close to its star. In our own system the giants are far out in the cold.',
        'In 2017 astronomers picked out water in its air.',
      ] },
      { title: 'If you hovered beside it', paras: [
        'The star would rule your sky. It is much like the Sun, but would look more than twenty times as wide as the Sun does from the Earth.',
        'Planets this close are expected to keep one face to their star, so one half would have endless day. This has not been measured here.',
        'Below you there would be only deeper and deeper gas.',
      ] },
      { title: 'What has been seen', paras: [
        'Nobody has seen this planet. It was found because it tugs its star to and fro, and its water shows as faint lines in the light of the pair.',
      ] },
    ],
    lessons: ['how-planets-are-found', 'the-kinds-of-planet-out-there'],
    sources: [
      { label: 'Nobel prize in physics 2019: the press release', url: 'https://www.nobelprize.org/prizes/physics/2019/press-release/' },
      { label: 'Birkby and others (2017): water, mass and orbit', url: 'https://arxiv.org/abs/1701.07257' },
      eu,
    ],
  },
  {
    id: '55-cancri-e', go: 'sys:55-cancri.e', name: '55 Cancri e', aliases: ['55 Cnc e', '55 Cnc Ae', 'Janssen'], star: '55 Cancri A', constellation: 'Cancer',
    summary: '55 Cancri e is a rocky planet about twice as wide as the Earth that circles its star in under 18 hours, hot enough to have a sea of molten rock.',
    lead: 'A rocky world with a year shorter than a day, probably over a sea of molten rock.',
    checked: { what: 'Size, mass, year and temperature', on: ON }, catalogue: EU,
    picture: drawing('55-cancri-e', 'A drawn globe of glowing orange rock broken by dark crust.'),
    beside: { what: 'Earth', lo: 1.95, hi: 1.95 },
    cells: [
      distance('41'),
      cell('size', '1.95', 'Earths across', 'Measured from the dip in starlight as it crosses its star.'),
      cell('mass', '8.8', 'Earths', 'From how far it pulls its star.'),
      cell('orbit', '17.7', 'hours', 'A whole year, in less than one of our days.', 'Its year'),
      cell('temperature', 'About 1,700', '°C', 'What its starlight would give it if the heat spread evenly.'),
      cell('type', 'Rocky', '', 'Mostly rock, with some air above it.'),
    ],
    sections: [
      { title: 'Why it stands out', paras: [
        'It is one of the nearest rocky planets that crosses its star, so it can be studied closely.',
        'In 2024 the Webb telescope measured its heat. The result does not fit bare rock with only a wisp of rock vapour. It points to real air, probably rich in carbon dioxide or carbon monoxide, fed by molten rock below.',
      ] },
      { title: 'If you stood there', paras: [
        'You could not. The ground is probably molten on at least one side.',
        'Its star would look about sixty times as wide as our Sun does from the Earth, filling a great patch of sky.',
        'You would weigh about two and a third times what you weigh on the Earth. Both figures are worked out from measured sizes.',
      ] },
      { title: 'What has been seen', paras: [
        'Nobody has seen this planet. Telescopes see the star dim as it passes in front, and the total light drop a little when the planet goes behind.',
      ] },
    ],
    lessons: ['how-planets-are-found', 'three-kinds-of-planet'],
    sources: [
      { label: 'Hu and others (2024): the air, size, mass and temperature', url: 'https://arxiv.org/abs/2405.04744' },
      { label: 'von Braun and others (2011): the size of the star', url: 'https://arxiv.org/abs/1106.1152' },
      { label: 'Winn and others (2011): the length of its year', url: 'https://arxiv.org/abs/1104.5230' },
      eu,
    ],
  },
  {
    id: 'hd-189733-b', go: 'sys:hd-189733.b', name: 'HD 189733 b', aliases: ['HD 189733 Ab'], star: 'HD 189733', constellation: 'Vulpecula',
    summary: 'HD 189733 b is a hot giant planet about 63 light years away that would look deep blue, probably because of clouds in its air.',
    lead: 'A giant that would look deep blue, though not because of any sea.',
    checked: { what: 'Size, mass, year, temperature and colour', on: ON }, catalogue: EU,
    picture: drawing('hd-189733-b', 'A drawn globe in deep blue with thin pale streaks.', 'Nobody has seen its face. The blue follows a measurement; the streaks are guesses.'),
    beside: { what: 'Jupiter', lo: 1.14, hi: 1.14 },
    cells: [
      distance('63'),
      cell('size', '1.14', 'Jupiters across', 'Measured as it crosses its star.'),
      cell('mass', '1.14', 'Jupiters', 'From how far it pulls its star.'),
      cell('orbit', '2.2', 'days', 'It is about 4.6 million km from its star.', 'Its year'),
      cell('temperature', '700 to 940', '°C', 'The coolest and warmest readings round the planet, in infrared.'),
      cell('type', 'Gas giant', '', 'A hot Jupiter.'),
    ],
    sections: [
      { title: 'Why it stands out', paras: [
        'It is one of the few planets whose colour has been measured. In 2013 the Hubble telescope watched it pass behind its star and found that it reflects more blue light than other colours.',
        'In 2007 it became one of the first planets to have its temperature mapped. The warmest part is a little east of the point facing the star.',
        'Winds in its air blow eastwards at thousands of kilometres an hour.',
      ] },
      { title: 'If you hovered beside it', paras: [
        'Below you would lie a hazy blue top with nothing solid under it.',
        'Its star is smaller and more orange than the Sun, yet would look about twenty four times as wide as the Sun does from the Earth.',
        'Fierce winds would carry you round from the day side to the night side.',
      ] },
      { title: 'What has been seen', paras: [
        'Nobody has seen this planet as a shape. Its colour and warmth come from how the light of the whole system changes.',
      ] },
    ],
    lessons: ['how-planets-are-found', 'the-kinds-of-planet-out-there'],
    sources: [
      { label: 'Evans and others (2013): the blue colour', url: 'https://arxiv.org/abs/1307.3239' },
      { label: 'Torres and others (2008): size, mass, orbit and the star', url: 'https://arxiv.org/abs/0801.1841' },
      { label: 'Knutson and others (2007): the temperature map', url: 'https://arxiv.org/abs/0705.0993' },
      { label: 'Louden and Wheatley (2015): the winds', url: 'https://arxiv.org/abs/1511.03689' },
      eu,
    ],
  },
  {
    id: 'hd-209458-b', go: 'sys:hd-209458.b', name: 'HD 209458 b', aliases: ['Osiris'], star: 'HD 209458', constellation: 'Pegasus',
    summary: 'HD 209458 b was the first planet seen crossing the face of its star, and the first round another star to have its air detected.',
    lead: 'The first planet seen crossing its star, and the first whose air was detected.',
    checked: { what: 'Size, mass, year and temperature', on: ON }, catalogue: EU,
    picture: drawing('hd-209458-b', 'A drawn globe in pale lilac and cream with faint bands.'),
    beside: { what: 'Jupiter', lo: 1.36, hi: 1.36 },
    cells: [
      distance('153'),
      cell('size', '1.36', 'Jupiters across', 'Larger than Jupiter, with much less in it.'),
      cell('mass', '0.69', 'Jupiters', 'From how far it pulls its star.'),
      cell('orbit', '3.5', 'days', 'It is about 7 million km from its star.', 'Its year'),
      cell('temperature', 'About 1,200', '°C', 'Worked out from the starlight it gets.'),
      cell('type', 'Gas giant', '', 'A puffed up hot Jupiter.'),
    ],
    sections: [
      { title: 'Why it stands out', paras: [
        'In 1999 astronomers watched its star dim at the very times the planet was due to pass in front. It showed that these planets are real bodies whose size can be measured.',
        'In 2001 sodium was found in its air, the first air detected on a planet round another star.',
        'Its upper air is escaping. Hydrogen, oxygen and carbon have been seen streaming well above it.',
      ] },
      { title: 'If you hovered beside it', paras: [
        'The air around you would be slowly boiling off into space. You would not see it by eye: it shows in ultraviolet light.',
        'Its star is a little larger than the Sun and would look about twenty five times as wide as the Sun does from the Earth.',
        'Below you there is gas and no ground.',
      ] },
      { title: 'What has been seen', paras: [
        'Nobody has seen this planet itself. It shows as a small, regular dip in the light of its star.',
      ] },
    ],
    lessons: ['how-planets-are-found', 'the-kinds-of-planet-out-there'],
    sources: [
      { label: 'Charbonneau and others (1999): the first crossing', url: 'https://arxiv.org/abs/astro-ph/9911436' },
      { label: 'Charbonneau and others (2001): sodium in its air', url: 'https://arxiv.org/abs/astro-ph/0111544' },
      { label: 'Vidal-Madjar and others (2004): escaping air', url: 'https://arxiv.org/abs/astro-ph/0401457' },
      { label: 'Torres and others (2008): size, mass, orbit, temperature and the star', url: 'https://arxiv.org/abs/0801.1841' },
      eu,
    ],
  },
  {
    id: 'beta-pictoris-b', go: 'sys:beta-pictoris.b', name: 'Beta Pictoris b', aliases: ['bet Pic b', 'β Pictoris b'], star: 'Beta Pictoris', constellation: 'Pictor',
    summary: 'Beta Pictoris b is a young giant planet photographed moving round its star inside a wide disc of dust, with a day only about eight hours long.',
    lead: 'A young giant photographed on its way round its star, with a day of eight hours.',
    checked: { what: 'Mass, size and day length', on: ON }, catalogue: 'Distance, temperature and orbit from the exoplanet.eu catalogue, downloaded 23 December 2026.',
    picture: {
      src: '/img/exoplanets/beta-pictoris-b.jpg', width: 1100, height: 707, kind: 'photograph',
      alt: 'A blue disc of dust seen edge on, with the planet shown as a bright dot on one side of the hidden star and then on the other.',
      caption: '<b data-k="composite">Photographs put together, in infrared light.</b> The planet is shown on both sides of its star, in 2003 and in 2009, with its path drawn between. Reduced in size. Credit: ESO/A.-M. Lagrange, CC BY 4.0.',
    },
    beside: { what: 'Jupiter', lo: 1.5, hi: 1.5 },
    cells: [
      distance('63'),
      cell('size', 'About 1.5', 'Jupiters across', 'More than sixteen times as wide as the Earth.'),
      cell('mass', 'About 9', 'Jupiters', 'From the orbits and the pull on its star (2021).'),
      cell('temperature', 'About 1,300', '°C', 'Still hot from its making.'),
      cell('orbit', 'About 10', 'Earth distances', 'About as far out as Saturn is from the Sun. One lap takes about 24 years.', 'From its star'),
      cell('day', 'About 8', 'hours', 'Its equator moves at nearly 100,000 km an hour.', 'Its day'),
    ],
    sections: [
      { title: 'Why it stands out', paras: [
        'It was photographed inside the disc of dust round a very young star, and then seen again on the other side of the star. It showed that a giant can form inside a disc very quickly, in about ten million years or less.',
        'In 2014 it became the first planet round another star to have the length of its day measured. It spins faster than any planet of ours.',
        'It has a sister, Beta Pictoris c, closer in.',
      ] },
      { title: 'If you hovered beside it', paras: [
        'Sunrise would follow sunset very quickly, because the planet turns once in about eight hours.',
        'Its star is white, hotter and brighter than the Sun, and from here would be a dazzling point much smaller than the Sun looks to us.',
        'The sky would hold a band of dust: the disc the planets came from. How bright it would look to the eye is not known.',
        'Below you the clouds would glow by their own heat.',
      ] },
      { title: 'What has been seen', paras: [
        'The planet itself, as a point of light. No telescope can show its face.',
      ] },
    ],
    lessons: ['how-the-planets-formed', 'how-planets-are-found'],
    sources: [
      { label: 'Lagrange and others (2010): the planet in the disc', url: 'https://arxiv.org/abs/1006.3314' },
      { label: 'Brandt and others (2021): the masses of both planets', url: 'https://arxiv.org/abs/2011.06215' },
      { label: 'ESO, news eso1414: the length of its day and its size', url: 'https://www.eso.org/public/news/eso1414/' },
      { label: 'ESO, image eso1024a: the photographs', url: 'https://www.eso.org/public/images/eso1024a/' },
      { label: 'The Extrasolar Planets Encyclopaedia, exoplanet.eu (CC BY 4.0): distance, temperature and orbit', url: 'https://exoplanet.eu/' },
    ],
  },
  {
    id: 'hr-8799-b', go: 'sys:hr-8799.b', name: 'HR 8799 b', star: 'HR 8799', constellation: 'Pegasus',
    summary: 'HR 8799 b is the outermost of four giant planets photographed round a young star about 133 light years away.',
    lead: 'The outermost of four giants photographed circling one star.',
    checked: { what: 'Distance, size, mass, temperature, year and orbit', on: ON },
    picture: {
      src: '/img/exoplanets/hr-8799-b.jpg', width: 1100, height: 1088, kind: 'photograph',
      alt: 'A blue field with a blank disc where the star is and three bright dots round it: the farthest out, on the left, is this planet.',
      caption: '<b data-k="photograph">A photograph, in infrared light, from 2008.</b> This planet is the point on the left. The star’s light has been removed. The other two points are sisters. Trimmed and reduced in size. Credit: International Gemini Observatory, CC BY 4.0.',
    },
    beside: { what: 'Jupiter', lo: 1.2, hi: 1.2 },
    cells: [
      cell('distance', 'About 133', 'light years', 'From the measured distance of its star, 40.8 parsecs.'),
      cell('size', 'About 1.2', 'Jupiters across', 'From models fitted to its light (2008).'),
      cell('mass', '5 to 11', 'Jupiters', 'From its brightness, using models of young planets (2008).'),
      cell('temperature', '600 to 850', '°C', 'Studies in 2008 and 2011 read its light differently.'),
      cell('orbit', 'About 68', 'Earth distances', 'More than twice as far out as Neptune is from the Sun.', 'From its star'),
      cell('orbit', 'About 450', 'years', 'Only a small part of one lap has been watched.', 'Its year'),
    ],
    sections: [
      { title: 'Why it stands out', paras: [
        'In 2008 three planets were photographed round one star, the first picture of a family of planets. A fourth, closer in, was found by 2010.',
        'Pictures taken over the years show them moving round.',
        'Its air holds water and, as the Webb telescope showed, carbon dioxide, under thick clouds.',
      ] },
      { title: 'If you hovered beside it', paras: [
        'You would share the sky with three sister giants, though from here each would be only a point of light.',
        'Its star is white and brighter than the Sun, but so far off that it too would be only a fierce point.',
        'Below you the clouds would glow a dull red by their own heat. These are worked out from the distances.',
      ] },
      { title: 'What has been seen', paras: [
        'The planet itself, as a point of light. No telescope can show its face.',
      ] },
    ],
    lessons: ['how-planets-are-found', 'how-the-planets-formed'],
    sources: [
      { label: 'Marois and others (2008): the first three planets, size, mass and year', url: 'https://arxiv.org/abs/0811.2606' },
      { label: 'Marois and others (2010): the fourth planet', url: 'https://arxiv.org/abs/1011.4918' },
      { label: 'Barman and others (2011): water, clouds and temperature', url: 'https://arxiv.org/abs/1103.3895' },
      { label: 'Balmer and others (2025): carbon dioxide and the distance', url: 'https://arxiv.org/abs/2503.13608' },
      { label: 'Gemini Observatory, image gemini0808a: the photograph', url: 'https://noirlab.edu/public/images/gemini0808a/' },
    ],
  },
  {
    id: 'pso-j318.5-22', name: 'PSO J318.5-22', star: '', kindLine: 'A planet with no star, in Capricornus', constellation: 'Capricornus',
    summary: 'PSO J318.5-22 is a body the size of a giant planet that drifts alone about 72 light years away, circling no star.',
    lead: 'A world the size of a giant planet, drifting with no star at all.',
    checked: { what: 'Distance, size, mass, temperature, age and day length', on: ON }, 
    picture: drawing('pso-j318.5-22', 'A drawn globe glowing dull orange through dark cloud.', 'It has been seen only as a faint dot, and we have no picture of it that we may use. The patches are guesses.'),
    beside: { what: 'Jupiter', lo: 1.4, hi: 1.53 },
    cells: [
      cell('distance', 'About 72', 'light years', 'Measured in 2016 from its own slight shift as the Earth goes round the Sun.'),
      cell('size', '1.4 to 1.5', 'Jupiters across', 'Two sets of models of young bodies give slightly different widths.'),
      cell('mass', 'About 6.5', 'Jupiters', 'From models of young bodies (2013).'),
      cell('temperature', 'About 890', '°C', 'Its own heat: there is no star to warm it.'),
      cell('day', '8.6', 'hours', 'From the way its brightness rises and falls as it turns.', 'Its day'),
      cell('type', 'Free floating', '', 'About 20 million years old, by the group of young stars it moves with.'),
    ],
    sections: [
      { title: 'Why it stands out', paras: [
        'It was found in 2013 in pictures from the Pan-STARRS telescope in Hawaii. It has the mass of a planet but no star.',
        'It looks much like the young giants photographed round other stars, and with no glare beside it, it is far easier to study.',
        'Its brightness changes as it turns, most likely because its clouds are patchy.',
        'It drifts with the same family of young stars as Beta Pictoris.',
      ] },
      { title: 'If you hovered beside it', paras: [
        'There would be no sunrise, ever. It has no sun.',
        'Above you would be the stars, and below you only the dull glow of its own heat through the clouds.',
      ] },
      { title: 'What has been seen', paras: [
        'A faint, very red point of light. Everything else comes from splitting and timing that light.',
      ] },
    ],
    lessons: ['brown-dwarfs', 'how-planets-are-found'],
    sources: [
      { label: 'Liu and others (2013): the discovery, size, mass and temperature', url: 'https://arxiv.org/abs/1310.0457' },
      { label: 'Liu and others (2016): the distance', url: 'https://arxiv.org/abs/1612.02426' },
      { label: 'Biller and others (2018): the length of its day and its clouds', url: 'https://arxiv.org/abs/1712.03746' },
    ],
  },
  {
    id: 'k2-18-b', name: 'K2-18 b', star: 'K2-18', constellation: 'Leo',
    summary: 'K2-18 b is a planet between the Earth and Neptune in size that gets about as much energy from its red star as the Earth does from the Sun.',
    lead: 'A world with about the Earth’s share of starlight, under a thick sky.',
    checked: { what: 'Distance, size, mass, starlight, year and air', on: ON }, 
    picture: drawing('k2-18-b', 'A drawn globe wrapped in soft tan haze.', 'Nobody has seen its face. The haze is a guess.'),
    beside: { what: 'Earth', lo: 2.6, hi: 2.6 },
    cells: [
      cell('distance', 'About 124', 'light years', 'From the measured distance of its star, 38 parsecs.'),
      cell('size', '2.6', 'Earths across', 'Measured as it crosses its star.'),
      cell('mass', '8.6', 'Earths', 'From how far it pulls its star.'),
      cell('light', '1.0', 'of the Earth’s', 'Mostly red and infrared light.', 'Starlight it gets'),
      cell('orbit', '33', 'days', 'Its star is a small red one.', 'Its year'),
      cell('type', 'Not settled', '', 'It may be a small gas world or a water world.'),
    ],
    sections: [
      { title: 'Why it stands out', paras: [
        'It sits where water could be liquid with the right air. Its air is thick and mostly hydrogen, so what lies below is not known.',
        'In 2019 water vapour and probably clouds were reported in its air. In 2023 the Webb telescope found methane and carbon dioxide.',
        'One team has also reported signs of a gas that on the Earth comes from living things. Others who studied the same data found the evidence is not there. There is no sign of life that astronomers agree on.',
      ] },
      { title: 'If you hovered beside it', paras: [
        'A red sun would hang in the sky, about three times as wide as our Sun looks from the Earth.',
        'Whether there is any ground you could reach is not known. If there is a surface at the size we measure, you would weigh about a quarter more there than on the Earth.',
      ] },
      { title: 'What has been seen', paras: [
        'Nobody has seen this planet. Its air is read from the starlight that filters through its edge as it crosses its star.',
      ] },
    ],
    lessons: ['the-habitable-zone', 'how-planets-are-found'],
    sources: [
      { label: 'Benneke and others (2019): water, size, mass and starlight', url: 'https://arxiv.org/abs/1909.04642' },
      { label: 'Madhusudhan and others (2023): methane and carbon dioxide', url: 'https://arxiv.org/abs/2309.05566' },
      { label: 'Madhusudhan and others (2025): the claimed sign', url: 'https://arxiv.org/abs/2504.12267' },
      { label: 'Luque and others (2025): why the evidence is not enough', url: 'https://arxiv.org/abs/2505.13407' },
    ],
  },
  {
    id: 'kelt-9-b', name: 'KELT-9 b', aliases: ['KELT-9 Ab', 'HD 195689 b'], star: 'KELT-9', constellation: 'Cygnus',
    summary: 'KELT-9 b is a giant planet whose day side is about as hot as the surface of an orange star.',
    lead: 'A planet with a day side as hot as some stars.',
    checked: { what: 'Size, mass, year and temperature', on: ON }, catalogue: EU,
    picture: drawing('kelt-9-b', 'A drawn globe glowing white to pale yellow with soft bands.'),
    beside: { what: 'Jupiter', lo: 1.89, hi: 1.89 },
    cells: [
      distance('670'),
      cell('size', '1.89', 'Jupiters across', 'Swollen by the heat.'),
      cell('mass', 'About 2.9', 'Jupiters', 'From how far it pulls its star.'),
      cell('temperature', 'About 4,300', '°C', 'On the side facing the star.'),
      cell('orbit', '1.5', 'days', 'It is about 5 million km from its star.', 'Its year'),
      cell('type', 'Gas giant', '', 'An ultra hot Jupiter.'),
    ],
    sections: [
      { title: 'Why it stands out', paras: [
        'Its day side is so hot that molecules there are torn into single atoms. Iron and titanium float in its air as gas.',
        'Its star is a blue white one far hotter than the Sun, and its fierce ultraviolet light may be stripping the planet away.',
        'Its path carries it across its star nearly from pole to pole, not round the middle.',
      ] },
      { title: 'If you hovered beside it', paras: [
        'A blue white star would fill much of the sky, looking nearly seventy times as wide as our Sun does from the Earth.',
        'Below you the day side would shine like the surface of a star.',
        'No spacecraft we could build would last here.',
      ] },
      { title: 'What has been seen', paras: [
        'Nobody has seen this planet as a shape. It is known from how the light of its star changes.',
      ] },
    ],
    lessons: ['how-planets-are-found', 'the-kinds-of-planet-out-there'],
    sources: [
      { label: 'Gaudi and others (2017): the discovery, size, mass, temperature and star', url: 'https://arxiv.org/abs/1706.06723' },
      { label: 'Hoeijmakers and others (2018): iron and titanium in its air', url: 'https://arxiv.org/abs/1808.05653' },
      eu,
    ],
  },
  {
    id: 'wasp-76-b', go: 'sys:wasp-76.b', name: 'WASP-76 b', aliases: ['WASP-76 Ab'], star: 'WASP-76', constellation: 'Pisces',
    summary: 'WASP-76 b is a giant planet so hot that iron drifts through its air as vapour. It may condense again on the night side.',
    lead: 'A giant so hot that its air carries iron as a gas.',
    checked: { what: 'Size, mass, year and iron', on: ON }, catalogue: 'Distance and temperature from the exoplanet.eu catalogue, downloaded 23 December 2026.',
    picture: drawing('wasp-76-b', 'A drawn globe glowing orange with a bright band of cloud.'),
    beside: { what: 'Jupiter', lo: 1.85, hi: 1.85 },
    cells: [
      distance('640'),
      cell('size', '1.85', 'Jupiters across', 'Swollen by the heat.'),
      cell('mass', '0.89', 'Jupiters', 'From how far it pulls its star.'),
      cell('temperature', 'About 1,900', '°C', 'Worked out from the starlight it gets. The day side is hotter.'),
      cell('orbit', '1.8', 'days', 'It is about 5 million km from its star.', 'Its year'),
      cell('type', 'Gas giant', '', 'An ultra hot Jupiter.'),
    ],
    sections: [
      { title: 'Why it stands out', paras: [
        'In 2020 astronomers saw iron vapour in the air along the edge where day turns to night, blowing towards the night side.',
        'On the other edge, where night turns to day, the iron signal was missing. The discoverers concluded that iron condenses on the way across the dark side, which is where the idea of iron rain comes from.',
        'Rain is not the only explanation. Later studies found that a difference in temperature between the two edges, or thick high clouds, could give much the same signal.',
      ] },
      { title: 'If you hovered beside it', paras: [
        'Flying from day into night, you would leave a glare under a star that looks about fifty times as wide as our Sun does from the Earth.',
        'If iron does condense over there, you might pass through clouds of iron droplets. Nobody has seen them.',
      ] },
      { title: 'What has been seen', paras: [
        'Nobody has seen this planet as a shape. The iron shows as faint lines in starlight passing through its air.',
      ] },
    ],
    lessons: ['how-planets-are-found', 'the-kinds-of-planet-out-there'],
    sources: [
      { label: 'Ehrenreich and others (2020): the iron, size, mass, orbit and star', url: 'https://arxiv.org/abs/2003.05528' },
      { label: 'Wardenier and others (2021): a temperature difference could explain it', url: 'https://arxiv.org/abs/2105.11034' },
      { label: 'Savel and others (2021): clouds could explain it', url: 'https://arxiv.org/abs/2109.00163' },
      { label: 'The Extrasolar Planets Encyclopaedia, exoplanet.eu (CC BY 4.0): distance and temperature', url: 'https://exoplanet.eu/' },
    ],
  },
];
