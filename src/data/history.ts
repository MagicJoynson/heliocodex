// The history pages: short, sourced accounts of moments when astronomers found something out. A date or figure is
// only here if a page listed under `sources` states it, and every page was read before it was used. Where the sources we could
// reach give only part of a story, the page gives only that part and points to further reading.
import type { Craft } from './spacecraft';

export type Episode = Omit<Craft, 'launched' | 'to' | 'status' | 'asOf' | 'kind'> & {
  /** One line under the name. */
  kind: string;
  /** The year, for ordering the index. */
  year: number;
  /** The date or years as shown on the index. */
  when: string;
};

export const EPISODES: Episode[] = [
  {
    id: 'galileo-1610',
    checked: { what: 'The year and the four moons', on: '24 December 2026' },
    name: 'Galileo and the moons of Jupiter',
    kind: 'Observation, 1610',
    year: 1610,
    when: '1610',
    lead: 'With a small telescope he made himself, Galileo found four moons going round Jupiter: the first moons discovered beyond Earth, as NASA puts it.',
    cells: [
      { key: 'found', label: 'When', value: '1610', note: 'NASA gives 1610 as the year Galileo Galilei first observed Jupiter’s four largest moons.' },
      { key: 'type', label: 'Instrument', value: 'A small telescope', note: 'NASA’s Jupiter page calls it a small, homemade telescope, and its page on the moons calls it an early version of the telescope.' },
      { key: 'seen', label: 'Found', value: 'Four moons', note: 'Io, Europa, Ganymede and Callisto, which NASA says are called the Galilean satellites after him.' },
    ],
    picture: {
      src: '/img/learn/galileo-moon-etchings-1610.jpg', width: 937, height: 1300,
      alt: 'Two round etchings of the Moon, one above the other on an old page, each half light and half dark with a ragged edge between.',
      caption: '<b data-k="diagram">Drawings, not photographs.</b> The Moon as Galileo drew it from what he saw through his telescope, on a page of his book of 1610. Smithsonian Libraries and Archives, CC0, cropped.',
    },
    chapters: [
      { title: 'What he saw', paras: [
        'In 1610 Galileo Galilei looked at Jupiter through a small telescope and saw that it had companions. NASA says the four largest moons, Io, Europa, Ganymede and Callisto, were first observed by him that year, and that they are called the Galilean satellites after him.',
      ] },
      { title: 'What came after', paras: [
        'NASA named its Jupiter orbiter Galileo after him, and says the craft was named for the Italian Renaissance scientist who discovered Jupiter’s major moons in 1610.',
        'NASA’s page on Neptune adds a footnote: in 1612 Galileo recorded Neptune, which he took for a fixed star. He did not know it was a planet.',
      ] },
      { title: 'Further reading', paras: [
        'The links under the data sheet go to Jupiter, to the Galileo spacecraft and to a lesson on how the Earth came to be seen as a planet that moves. NASA’s pages on Jupiter’s moons, listed at the foot of this page, give each moon’s own details. The drawings of the Moon above are from Galileo’s book of 1610, as credited under them.',
      ] },
    ],
    more: [['Jupiter', '/jupiter'], ['Galileo, the spacecraft', '/spacecraft/galileo'], ['From a still Earth to a moving one (lesson)', '/learn/from-a-still-earth-to-a-moving-one']],
    sources: [
      { label: 'NASA, Jupiter’s moons', url: 'https://science.nasa.gov/jupiter/moons/' },
      { label: 'NASA, Jupiter', url: 'https://science.nasa.gov/jupiter/' },
      { label: 'NASA, Galileo mission', url: 'https://science.nasa.gov/mission/galileo/' },
      { label: 'NASA, Neptune exploration', url: 'https://science.nasa.gov/neptune/exploration/' },
    ],
  },
  {
    id: 'transits-of-venus-1761-1769',
    checked: { what: 'The transit dates and times', on: '24 December 2026' },
    name: 'The transits of Venus, 1761 and 1769',
    kind: 'Measurement, 1761 to 1769',
    year: 1761,
    when: '1761 and 1769',
    lead: 'Astronomers mounted expeditions to time Venus crossing the Sun, as a way of finding how far away the Sun is.',
    cells: [
      { key: 'found', label: 'When', value: '6 June 1761 and 3 June 1769', note: 'NASA’s catalogue gives the middle of the first transit at 05:19 universal time and of the second at 22:25 universal time.' },
      { key: 'type', label: 'Idea', value: 'Halley, 1716', note: 'Edmond Halley published a paper in 1716 describing how transits could be used to measure the Sun’s distance.' },
      { key: 'seen', label: 'Next', value: '11 December 2117', note: 'The next transit of Venus, then another on 8 December 2125. The last pair were in 2004 and 2012.' },
    ],
    picture: {
      src: '/img/learn/venus-transit-2012-sdo.jpg', width: 1300, height: 731,
      alt: 'The Sun in orange with a small black disc at its edge, which is Venus, and a few small dark sunspots.',
      caption: '<b data-k="photograph">A photograph, from 2012.</b> Venus, the black disc, at the edge of the Sun on 6 June 2012, seen by NASA’s Solar Dynamics Observatory. It is not from 1761 or 1769. The orange colour was chosen. Credit: NASA/SDO, HMI.',
    },
    chapters: [
      { title: 'The idea', paras: [
        'NASA says that in 1716 Edmond Halley published a paper describing exactly how transits could be used to measure the Sun’s distance. In his paper he explains that the clock times at which Venus enters and leaves the Sun’s disc differ between places far apart, and that only telescopes and good clocks are needed.',
        'He also pointed out that such a transit was very rarely seen, and that the next would be in 1761.',
      ] },
      { title: 'The two transits', paras: [
        'Venus crossed the Sun on 6 June 1761 and again on 3 June 1769. NASA’s catalogue gives the middle of the first at 05:19 universal time and of the second at 22:25 universal time.',
        'NASA says the expeditions of 1761 and 1769 gave astronomers their first good value for the Sun’s distance. It also says that many expeditions were mounted but the results were disappointing, and that Halley’s method proved somewhat impractical because contact timings of the accuracy needed are difficult to make.',
      ] },
      { title: 'The black drop', paras: [
        'Just before Venus is fully inside the Sun’s edge it seems attached to it by a thin thread, which is called the black drop effect. NASA says modern analyses show it is a result of seeing effects due to the Earth’s turbulent atmosphere, and that it limited the precision of the timings.',
      ] },
      { title: 'Further reading', paras: [
        'The lesson on finding the size of everything puts the transits in the longer story of measuring the Solar System. NASA’s eclipse pages, listed at the foot of this page, give the dates of every transit of Venus, past and future, and Halley’s 1716 paper in translation.',
      ] },
    ],
    more: [['Finding the size of everything (lesson)', '/learn/finding-the-size-of-everything'], ['Venus', '/venus']],
    sources: [
      { label: 'NASA, Planetary transits across the Sun', url: 'http://eclipse.gsfc.nasa.gov/transit/transit.html' },
      { label: 'NASA, Six millennium catalogue of Venus transits', url: 'https://eclipse.gsfc.nasa.gov/transit/catalog/VenusCatalog.html' },
      { label: 'NASA, Halley’s 1716 paper (translated)', url: 'http://eclipse.gsfc.nasa.gov/transit/HalleyParallax.html' },
      { label: 'NASA, The 2012 transit of Venus', url: 'http://eclipse.gsfc.nasa.gov/OH/transit12.html' },
      { label: 'NASA, 2004 and 2012 transits of Venus', url: 'http://eclipse.gsfc.nasa.gov/transit/venus0412.html' },
    ],
  },
  {
    id: 'herschel-uranus-1781',
    checked: { what: 'The date and the house in Bath', on: '24 December 2026' },
    name: 'Herschel and Uranus, 1781',
    kind: 'Discovery, 1781',
    year: 1781,
    when: '13 March 1781',
    lead: 'From a house in Bath, William Herschel discovered the planet Uranus, and doubled the size of the known Solar System.',
    cells: [
      { key: 'found', label: 'When', value: '13 March 1781', note: 'The date the Herschel Museum of Astronomy gives.' },
      { key: 'type', label: 'Where', value: 'Bath, England', note: '19 New King Street, where the museum says the Herschels lived at different times from 1777 to 1782.' },
      { key: 'seen', label: 'Result', value: 'The known Solar System doubled', note: 'The museum’s words are that he doubled the size of the known solar system.' },
    ],
    chapters: [
      { title: 'The discovery', paras: [
        'The Herschel Museum of Astronomy in Bath says that William Herschel discovered the planet Uranus on 13 March 1781, from 19 New King Street, and that in doing so he doubled the size of the known solar system.',
        'The museum says he was awarded the title of King’s Astronomer in 1782.',
      ] },
      { title: 'The planet today', paras: [
        'NASA describes Uranus as the seventh planet from the Sun and the third largest in the Solar System. See the planet’s own page here for its measurements and pictures.',
      ] },
      { title: 'Further reading', paras: [
        'The page on Uranus has its measurements and pictures, and the lesson on finding Neptune tells what followed the discovery. The Herschel Museum’s own pages, listed at the foot of this page, tell the story of the house.',
      ] },
    ],
    more: [['Uranus', '/uranus'], ['Finding Neptune (lesson)', '/learn/finding-neptune']],
    sources: [
      { label: 'Herschel Museum of Astronomy', url: 'https://herschelmuseum.org.uk/' },
      { label: 'Herschel Museum of Astronomy, history of the house', url: 'https://herschelmuseum.org.uk/about/history/' },
      { label: 'NASA, Uranus', url: 'https://science.nasa.gov/uranus/' },
      { label: 'NASA, exploration of Uranus (the date)', url: 'https://science.nasa.gov/uranus/exploration/' },
    ],
  },
  {
    id: 'neptune-1846',
    checked: { what: 'The year and how Neptune was found', on: '24 December 2026' },
    name: 'The finding of Neptune, 1846',
    kind: 'Discovery, 1846',
    year: 1846,
    when: '1846',
    lead: 'Neptune was the first planet located by mathematics: astronomers worked out where it must be, and it was found there.',
    cells: [
      { key: 'found', label: 'When', value: '1846', note: 'NASA’s timeline gives 1846 for the discovery of Neptune.' },
      { key: 'type', label: 'How', value: 'By mathematics', note: 'NASA says it was the first planet located through mathematical predictions rather than through observations of the sky.' },
      { key: 'seen', label: 'Planets known', value: 'Eight', note: 'NASA says the discovery raised the number of known planets to eight.' },
    ],
    picture: {
      src: '/img/learn/neptune-voyager-2.jpg', width: 1100, height: 1098,
      alt: 'The deep blue globe of Neptune with a dark oval storm and thin white clouds.',
      caption: '<b data-k="photograph">A photograph, with chosen colours.</b> Neptune from Voyager 2 in August 1989, the only spacecraft to have been there. It is made from images taken through green and orange filters, and the blue is stronger than the eye would see. Credit: NASA/JPL.',
    },
    chapters: [
      { title: 'A planet found with sums', paras: [
        'NASA says Neptune was the first planet located using math. NASA says it was located through mathematical predictions rather than through observations of the sky.',
        'NASA’s timeline dates this to 1846, when the number of known planets rose to eight. NASA adds that Neptune’s largest moon, Triton, was found the same year. The English brewer and astronomer William Lassell found it on 10 October 1846, 17 days after a Berlin observatory discovered Neptune.',
      ] },
      { title: 'Seen before', paras: [
        'NASA’s timeline notes that in 1612 Galileo recorded Neptune as a fixed star, without knowing what it was.',
      ] },
      { title: 'Further reading', paras: [
        'The lesson on finding Neptune tells the story of the search, and the page on Neptune gives its measurements and its moons.',
      ] },
    ],
    more: [['Neptune', '/neptune'], ['Finding Neptune (lesson)', '/learn/finding-neptune']],
    sources: [
      { label: 'NASA, Neptune', url: 'https://science.nasa.gov/neptune/' },
      { label: 'NASA, Neptune exploration', url: 'https://science.nasa.gov/neptune/exploration/' },
    ],
  },
  {
    id: 'leavitt-1912',
    checked: { what: 'The figures from the paper', on: '25 December 2026' },
    name: 'Leavitt’s rule for measuring the sky, 1912',
    kind: 'Discovery, 1912',
    year: 1912,
    when: '3 March 1912',
    lead: 'Henrietta Leavitt found a kind of star whose slow beat gives away how bright it really is. Compare that with how bright it looks, and you know how far away it is.',
    cells: [
      { key: 'found', label: 'When', value: '3 March 1912', note: 'The date on Harvard College Observatory Circular 173.' },
      { key: 'type', label: 'Stars measured', value: '25', note: 'All in the Small Magellanic Cloud.' },
      { key: 'seen', label: 'Their periods', value: '1.25 to 127', unit: 'days', note: 'The time from one brightest moment to the next.' },
      { key: 'size', label: 'Where', value: 'Harvard College Observatory', note: 'Leavitt measured the stars on glass photographs.' },
    ],
    chapters: [
      { title: 'What she saw', paras: [
        'Leavitt had already listed 1,777 stars that change in brightness in the two Magellanic Clouds. In the Small Cloud she noticed that the brighter ones had the longer periods, but felt that there were too few to be sure.',
        'By 1912 she had eight more periods, making 25, and they followed the same rule. The slowest star took 127 days and the fastest just over one.',
      ] },
      { title: 'Why it mattered', paras: [
        'The stars of the Small Cloud are all at nearly the same distance from us. So the ones that look brighter really are brighter, and the period of a star tells you how much light it gives out. Compare that with how bright it looks, and you have its distance.',
        'One thing was still missing: the true distance of at least one such star, to set the scale. The paper hopes that someone will measure it.',
      ] },
      { title: 'Whose name is on it', paras: [
        'The paper is signed by the observatory’s director, Edward Pickering. Its first sentence says that the statement “has been prepared by Miss Leavitt”.',
        'In 1923 Edwin Hubble found one of these stars in Andromeda. Her rule showed that Andromeda was far outside the Milky Way, a galaxy of its own.',
      ] },
    ],
    more: [['The people who changed the picture (lesson)', '/learn/the-people-who-changed-the-picture'], ['Who found it out', '/discovery']],
    sources: [
      { label: 'Leavitt and Pickering, Periods of 25 variable stars in the Small Magellanic Cloud (Harvard College Observatory Circular 173, 1912)', url: 'https://articles.adsabs.harvard.edu/pdf/1912HarCi.173....1L' },
      { label: 'Carnegie Institution, 1912: Henrietta Leavitt Discovers the Distance Key', url: 'https://cosmology.carnegiescience.edu/timeline/1912.html' },
    ],
  },
  {
    id: 'eclipse-1919',
    checked: { what: 'The dates, places and figures', on: '25 December 2026' },
    name: 'The eclipse that tested Einstein, 1919',
    kind: 'Expedition, 1919',
    year: 1919,
    when: '29 May 1919',
    lead: 'Two teams photographed the stars beside the hidden Sun. The stars were out of place, by about as much as Einstein had said they would be.',
    cells: [
      { key: 'found', label: 'When', value: '29 May 1919', note: 'The day of the eclipse. The results were read to the Royal Society on 6 November 1919.' },
      { key: 'size', label: 'Where', value: 'Sobral and Príncipe', note: 'A town in the north of Brazil, and an island off West Africa.' },
      { key: 'type', label: 'Einstein’s figure', value: '1.75', unit: 'seconds of arc', note: 'For a star at the very edge of the Sun. It is how wide a one pound coin looks from about 2.8 km. Newton’s law of gravity gives half, 0.87.' },
      { key: 'seen', label: 'Measured at Sobral', value: '1.98 ± 0.12', unit: 'seconds of arc', note: 'With the 4-inch lens. Príncipe gave 1.61 ± 0.30. Both are the paper’s own “probable errors”.' },
    ],
    chapters: [
      { title: 'The question', paras: [
        'Does gravity bend light? The paper sets out three possible answers. Light might not be bent at all. It might be bent as Newton’s law of gravity would bend anything with weight, which would shift a star at the Sun’s edge by 0.87 seconds of arc. Or it might follow Einstein’s new theory, which gives twice that, 1.75.',
        'Stars beside the Sun can be photographed only while the Moon covers it. The eclipse of 29 May 1919 was a rare chance, because the Sun stood in front of an unusual number of bright stars, in Taurus.',
      ] },
      { title: 'Two expeditions', paras: [
        'Andrew Crommelin and Charles Davidson went to Sobral in Brazil. Arthur Eddington and Edwin Cottingham went to the island of Príncipe. Both teams left Liverpool on the same ship on 8 March 1919.',
        'On Príncipe there was a thunderstorm that morning, and the Sun was seen only through drifting cloud. At Sobral, seven of the eight plates taken with a 4-inch lens showed seven stars each. The same stars were photographed again when the Sun had moved away, and the two sets were compared.',
      ] },
      { title: 'What they found', paras: [
        'The 4-inch plates from Sobral gave 1.98 seconds of arc at the Sun’s edge, and the plates from Príncipe gave 1.61. Both are nearer to Einstein’s figure than to Newton’s.',
        'A third set did not agree. The larger telescope at Sobral gave 0.93, close to Newton’s figure. Its pictures were blurred, and the astronomers thought the Sun’s heat had changed its mirror, so they gave that result little weight. They said so in the paper, and people have argued about the choice since.',
      ] },
    ],
    more: [['Gravity as bent space and time (lesson)', '/learn/gravity-as-bent-space-and-time'], ['Gravity as a lens (lesson)', '/learn/gravity-as-a-lens']],
    sources: [
      { label: 'Dyson, Eddington and Davidson, A determination of the deflection of light by the Sun’s gravitational field (Philosophical Transactions, 1920), scan at the Internet Archive', url: 'https://archive.org/details/philtrans06337895' },
      { label: 'Kennefick, Not only because of theory: Dyson, Eddington and the competing myths of the 1919 eclipse expedition (2007)', url: 'https://arxiv.org/abs/0709.0685' },
    ],
  },
  {
    id: 'hubble-1929',
    checked: { what: 'The year and the figures from the paper', on: '24 December 2026' },
    name: 'Hubble and the expanding Universe, 1929',
    kind: 'Discovery, 1929',
    year: 1929,
    when: '1929',
    lead: 'Edwin Hubble found that the more distant a galaxy is, the faster it is moving away: the Universe is expanding.',
    cells: [
      { key: 'found', label: 'When', value: '1929', note: 'The paper, in volume 15 of the Proceedings of the National Academy of Sciences, says it was communicated on 17 January 1929.' },
      { key: 'type', label: 'Distances measured', value: '24 nebulae', note: 'The paper says that individual distances were estimated for only 24 of the 46 nebulae with known velocities.' },
      { key: 'seen', label: 'The rule', value: '500', unit: 'km/s per megaparsec', note: 'For every 3.26 million light years of distance, a galaxy moves away 500 km a second faster. He took this round number from his two solutions, which gave 465 ± 50 and 513 ± 60.' },
      { key: 'size', label: 'Where', value: 'Mount Wilson Observatory', note: 'The paper gives the Mount Wilson Observatory of the Carnegie Institution of Washington. NASA says Hubble worked with the 100-inch Hooker telescope there.' },
    ],
    chapters: [
      { title: 'What the paper showed', paras: [
        'In 1929 the Proceedings of the National Academy of Sciences printed Edwin Hubble’s paper, A relation between distance and radial velocity among extra-galactic nebulae. The paper uses the word nebulae for what we now call galaxies.',
        'The paper says radial velocities were known for 46 extra-galactic nebulae, and that distances could be estimated for only 24. For those, he wrote that the data indicate a linear correlation between distances and velocities. He called it a roughly linear relation and a first approximation, good over a restricted range of distance.',
        'He adopted a rate of 500 kilometres a second for each million parsecs of distance.',
      ] },
      { title: 'The man and the telescope', paras: [
        'NASA says that by 1929 Hubble had completely reimagined our place in the universe, and that he showed that galaxies farther from us are receding faster than those nearby, now known as Hubble’s Law. It says he worked with the 100-inch Hooker telescope at Mount Wilson Observatory in California.',
        'NASA also credits him with showing that Cepheid variable stars in Andromeda were much farther away than those in the Milky Way.',
      ] },
      { title: 'Further reading', paras: [
        'The lesson on the expanding Universe explains what the rule means, and the lesson on redshift explains how the velocities are measured. Hubble’s paper itself can be read in the scan at the Internet Archive, listed at the foot of this page.',
      ] },
    ],
    more: [['The expanding Universe (lesson)', '/learn/the-expanding-universe'], ['Redshift and the Doppler effect (lesson)', '/learn/redshift-and-the-doppler-effect']],
    sources: [
      { label: 'Hubble, A relation between distance and radial velocity among extra-galactic nebulae (PNAS, 1929), scan at the Internet Archive', url: 'https://archive.org/details/hubble736874' },
      { label: 'NASA, Edwin Hubble', url: 'https://science.nasa.gov/people/edwin-hubble/' },
    ],
  },
  {
    id: 'waves-2015',
    checked: { what: 'The date and the figures from the paper', on: '25 December 2026' },
    name: 'The first gravitational wave, 2015',
    kind: 'Detection, 2015',
    year: 2015,
    when: '14 September 2015',
    lead: 'Two black holes circled each other, faster and faster, and became one. Around a billion years later, the ripple in space reached the Earth and was measured.',
    cells: [
      { key: 'found', label: 'When', value: '14 September 2015', note: 'At 09:50:45 Universal Time. The paper was published on 11 February 2016.' },
      { key: 'size', label: 'Where', value: 'Hanford and Livingston', note: 'The two LIGO detectors, in Washington State and Louisiana. Each has two arms 4 km long.' },
      { key: 'type', label: 'The black holes', value: '36 and 29', unit: 'times the Sun’s mass', note: 'They left one of 62. The missing 3 Suns went out as gravitational waves.' },
      { key: 'seen', label: 'Largest stretch', value: '1 part in 10²¹', note: 'Over an arm 4 km long, that is about 4 billion-billionths of a metre, hundreds of times less than the width of a proton.' },
    ],
    chapters: [
      { title: 'What was measured', paras: [
        'In 1916 Albert Einstein worked out that moving masses should send ripples through space. He understood that they would be remarkably small.',
        'A gravitational wave stretches space in one direction while it squeezes it in the other. Each LIGO detector sends light down two arms at right angles, 4 km long, and compares them. On 14 September 2015 both detectors saw the same pattern. It reached Livingston first, and Hanford 6.9 thousandths of a second later.',
      ] },
      { title: 'What the wave says', paras: [
        'In a fifth of a second the wave rose from 35 to 150 beats a second and grew stronger, over about eight beats. Two heavy things were circling closer and closer. At the end they were going round each other 75 times a second, which only black holes are small enough and heavy enough to do.',
        'Then the wave died away, as one black hole settled into shape. The paper puts the distance at about 1.3 billion light years, though it could be as little as 750 million or as much as 1.9 billion.',
      ] },
      { title: 'Why it mattered', paras: [
        'The paper calls it the first direct detection of gravitational waves, and the first time two black holes had been seen to merge. Chance noise would make a signal like it less than once in 203,000 years.',
      ] },
    ],
    more: [['Gravitational waves (lesson)', '/learn/gravitational-waves'], ['What a black hole is (lesson)', '/learn/what-a-black-hole-is']],
    sources: [
      { label: 'Abbott and others, Observation of gravitational waves from a binary black hole merger (Physical Review Letters, 2016)', url: 'https://doi.org/10.1103/PhysRevLett.116.061102' },
      { label: 'Gravitational Wave Open Science Center, data for GW150914', url: 'https://gwosc.org/eventapi/html/GWTC-1-confident/GW150914/v3/' },
    ],
  },
];
