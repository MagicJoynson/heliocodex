// The history pages: short, sourced accounts of moments when astronomers found something out. A date or figure is
<<<<<<< HEAD
// only here if a page listed under `sources` states it, and every page was read before it was used. Where the sources we could
// reach give only part of a story, the page gives only that part and points to further reading.
=======
// only here if a page listed under `sources` states it, and every page was read before it was used. Where a source
// we could reach gives only part of a story, the page gives only that part and says what it leaves out.
>>>>>>> 8c4e4339f6b5fdcde5f5d4229c0d84d0f5b1cbff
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
      src: '/img/learn/galileo-moon-drawings-1610.jpg', width: 937, height: 1300,
      alt: 'Five ink-wash drawings of the Moon in different phases, each with a ragged boundary between light and dark.',
      caption: '<b>Drawings, not photographs.</b> The Moon as Galileo drew it from what he saw through his telescope, printed in his book of 1610. Public domain, by way of Wikimedia Commons.',
    },
    chapters: [
      { title: 'What he saw', paras: [
        'In 1610 Galileo Galilei looked at Jupiter through a small telescope and saw that it had companions. NASA says the four largest moons, Io, Europa, Ganymede and Callisto, were first observed by him that year, and that they are called the Galilean satellites after him.',
      ] },
      { title: 'What came after', paras: [
        'NASA named its Jupiter orbiter Galileo after him, and says the craft was named for the Italian Renaissance scientist who discovered Jupiter’s major moons in 1610.',
        'NASA’s page on Neptune adds a footnote: in 1612 Galileo recorded Neptune, which he took for a fixed star. He did not know it was a planet.',
      ] },
<<<<<<< HEAD
      { title: 'Further reading', paras: [
        'The links under the data sheet go to Jupiter, to the Galileo spacecraft and to a lesson on how the Earth came to be seen as a planet that moves. NASA’s pages on Jupiter’s moons, listed at the foot of this page, give each moon’s own details. The drawings of the Moon above are from Galileo’s book of 1610, as credited under them.',
=======
      { title: 'What this page leaves out', paras: [
        'The day he first saw the moons, and what he reported about the Moon’s mountains, are not on the NASA pages we could read, so we have not written them here. The drawings of the Moon above are from his book of 1610, as credited under them, and we say nothing more about the book.',
>>>>>>> 8c4e4339f6b5fdcde5f5d4229c0d84d0f5b1cbff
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
      caption: '<b>A real picture, from 2012.</b> Venus, the black disc, at the edge of the Sun on 6 June 2012, seen by NASA’s Solar Dynamics Observatory. It is not from 1761 or 1769. The orange colour was chosen. Credit: NASA/SDO, HMI.',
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
<<<<<<< HEAD
      { title: 'Further reading', paras: [
        'The lesson on finding the size of everything puts the transits in the longer story of measuring the Solar System. NASA’s eclipse pages, listed at the foot of this page, give the dates of every transit of Venus, past and future, and Halley’s 1716 paper in translation.',
=======
      { title: 'What this page leaves out', paras: [
        'The NASA pages we could read do not name the places the observers went, or give a number for the distance found, so we have not written them. The lesson on finding the size of everything gives the scale of the Solar System, and the transit of 2012 is shown above only to show what the event looks like.',
>>>>>>> 8c4e4339f6b5fdcde5f5d4229c0d84d0f5b1cbff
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
<<<<<<< HEAD
      { title: 'Further reading', paras: [
        'The page on Uranus has its measurements and pictures, and the lesson on finding Neptune tells what followed the discovery. The Herschel Museum’s own pages, listed at the foot of this page, tell the story of the house.',
=======
      { title: 'What this page leaves out', paras: [
        'We could not read Herschel’s own report to the Royal Society, so we do not say here what he first took the object to be, what telescope he used, or how it came to be recognised as a planet and named. The lesson on finding Neptune says a little more, with a different source.',
>>>>>>> 8c4e4339f6b5fdcde5f5d4229c0d84d0f5b1cbff
      ] },
    ],
    more: [['Uranus', '/uranus'], ['Finding Neptune (lesson)', '/learn/finding-neptune']],
    sources: [
      { label: 'Herschel Museum of Astronomy', url: 'https://herschelmuseum.org.uk/' },
      { label: 'Herschel Museum of Astronomy, history of the house', url: 'https://herschelmuseum.org.uk/about/history/' },
      { label: 'NASA, Uranus', url: 'https://science.nasa.gov/uranus/' },
    ],
  },
  {
    id: 'neptune-1846',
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
      caption: '<b>A photograph, with chosen colours.</b> Neptune from Voyager 2 in August 1989, the only spacecraft to have been there. It is made from images taken through green and orange filters, so the colours are not exactly what the eye would see. Credit: NASA/JPL.',
    },
    chapters: [
      { title: 'A planet found with sums', paras: [
        'NASA says Neptune was the first planet located using math. NASA says it was located through mathematical predictions rather than through observations of the sky.',
        'NASA’s timeline dates this to 1846, when the number of known planets rose to eight. NASA adds that Neptune’s largest moon, Triton, was found the same year, by the English merchant and astronomer William Lassell on 10 October 1846, 17 days after a Berlin observatory discovered Neptune.',
      ] },
      { title: 'Seen before', paras: [
        'NASA’s timeline notes that in 1612 Galileo recorded Neptune as a fixed star, without knowing what it was.',
      ] },
<<<<<<< HEAD
      { title: 'Further reading', paras: [
        'The lesson on finding Neptune tells the story of the search, and the page on Neptune gives its measurements and its moons.',
=======
      { title: 'What this page leaves out', paras: [
        'The NASA pages we could read do not name the astronomers who made the prediction, and give the date of the discovery only through the Triton sentence above, so we leave them out of this page. The lesson on finding Neptune tells the full story, with its own sources.',
>>>>>>> 8c4e4339f6b5fdcde5f5d4229c0d84d0f5b1cbff
      ] },
    ],
    more: [['Neptune', '/neptune'], ['Finding Neptune (lesson)', '/learn/finding-neptune']],
    sources: [
      { label: 'NASA, Neptune', url: 'https://science.nasa.gov/neptune/' },
      { label: 'NASA, Neptune exploration', url: 'https://science.nasa.gov/neptune/exploration/' },
    ],
  },
  {
    id: 'hubble-1929',
    name: 'Hubble and the expanding Universe, 1929',
    kind: 'Discovery, 1929',
    year: 1929,
    when: '1929',
    lead: 'Edwin Hubble found that the more distant a galaxy is, the faster it is moving away: the Universe is expanding.',
    cells: [
      { key: 'found', label: 'When', value: '1929', note: 'The paper, in volume 15 of the Proceedings of the National Academy of Sciences, says it was communicated on 17 January 1929.' },
      { key: 'type', label: 'Distances measured', value: '24 nebulae', note: 'The paper says that individual distances were estimated for only 24 of the 46 nebulae with known velocities.' },
      { key: 'seen', label: 'The rule', value: '500', unit: 'km/s per megaparsec', note: 'He took this round number from his two solutions, which gave 465 ± 50 and 513 ± 60.' },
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
<<<<<<< HEAD
      { title: 'Further reading', paras: [
        'The lesson on the expanding Universe explains what the rule means, and the lesson on redshift explains how the velocities are measured. Hubble’s paper itself can be read in the scan at the Internet Archive, listed at the foot of this page.',
=======
      { title: 'What this page leaves out', paras: [
        'The paper uses velocities that others had measured, and it names Lundmark in the text. It does not name Slipher in the text we read, and it does not mention Lemaître’s earlier work. We have not added the story of who measured what first, because we have not read a source that tells it.',
>>>>>>> 8c4e4339f6b5fdcde5f5d4229c0d84d0f5b1cbff
      ] },
    ],
    more: [['The expanding Universe (lesson)', '/learn/the-expanding-universe'], ['Redshift and the Doppler effect (lesson)', '/learn/redshift-and-the-doppler-effect']],
    sources: [
      { label: 'Hubble, A relation between distance and radial velocity among extra-galactic nebulae (PNAS, 1929), scan at the Internet Archive', url: 'https://archive.org/details/hubble736874' },
      { label: 'NASA, Edwin Hubble', url: 'https://science.nasa.gov/people/edwin-hubble/' },
    ],
  },
];
