// The spacecraft pages: each is a short, sourced account of one NASA mission. Every figure and date below is
// from the mission's own NASA pages (the sources listed on each entry), and each picture's credit is printed
// under it and listed on the sources page. "Status" is tied to a dated NASA statement,
// and `asOf` is that date: a live figure such as a distance is never written here, because it would go stale.
import type { Cell } from '../lib/record';
import type { CloseView } from './deep-sky';

export interface Craft {
  id: string;
  name: string;
  /** One line under the name: what kind of craft it is. */
  kind: string;
  launched: string; // ISO date
  /** Where it went, for the index. */
  to: string;
  /** 'Ended' with its date, or what it is doing now. */
  status: 'active' | 'ended';
  asOf: string;
  lead: string;
  cells: Cell[];
  picture?: { src: string; width: number; height: number; alt: string; caption: string };
  /** For the list of spacecraft, where the picture is shown small: a closer crop, if the whole one would lose its subject. */
  close?: Craft['picture'];
  /** A second picture, shown with the first chapter: what the craft saw. */
  also?: Craft['picture'];
  /** What the page's opening picture shows, said before the lead, where the picture needs it. */
  shows?: string;
  /** The words on the small picture of the craft that stands on the page's opening photograph, which the craft took (CRAFT_OPENINGS). */
  tookIt?: string;
  /** How it got there, beside its path (src/data/craft-routes.ts). */
  way?: string[];
  /** How many parts of the story come before the path: none, unless the path is not where the story starts. */
  wayAfter?: number;
  chapters: { title: string; paras: string[]; view?: CloseView }[];
  /** Pages on this site that go with it: [label, href]. */
  more: [string, string][];
  sources: { label: string; url: string }[];
  /** What was compared with those sources, and when. Name only what was matched. */
  checked?: { what: string; on: string };
}

export const CRAFT: Craft[] = [
  {
    id: 'voyager-1',
    checked: { what: 'The launch date, mass, distance and light-day date', on: '26 December 2026' },
    name: 'Voyager 1',
    kind: 'Flyby probe, NASA',
    launched: '1977-09-05',
    to: 'Jupiter, Saturn, then interstellar space',
    status: 'active',
    asOf: '22 December 2026',
    lead: 'Launched in 1977 to fly past Jupiter and Saturn, and now the most distant human-made object, out in the space between the stars.',
    cells: [
      { key: 'found', label: 'Launched', value: '5 September 1977', note: 'From Cape Canaveral, on a Titan IIIE-Centaur rocket.' },
      { key: 'mass', label: 'Mass', value: '722', unit: 'kg', note: 'At launch.' },
      { key: 'seen', label: 'Status', value: 'Still sending data', note: 'For five weeks in late 2026 no science data came. It began to arrive again on 19 December (NASA, 22 December 2026).' },
      { key: 'distance', label: 'How far away', value: 'About 26 billion', unit: 'km from Earth', note: 'On 18 November 2026 it became the first human-made object to be one light-day away, 25.9 billion km. A radio message now takes a whole day to reach it.' },
      { key: 'type', label: 'Kind', value: 'Flyby probe', note: 'It never orbited anything. It flew past each planet once.' },
    ],
    picture: {
      src: '/img/learn/voyager-1-encapsulation-1977.jpg', width: 864, height: 1100,
      alt: 'A spacecraft with a large white dish and dark booms standing in a white hall beside tall work platforms.',
      caption: '<b data-k="photograph">A photograph.</b> Voyager 1 being put back into its cover at Kennedy Space Center, August 1977. Credit: NASA/KSC.',
    },
    tookIt: 'Voyager 1, which took this picture, in 1977',
    way: [
      'Voyager 1 and its twin, Voyager 2, replaced a much larger plan for four spacecraft that would have toured all the outer planets, which NASA cancelled in January 1972 because of the cost. The two were sent to Jupiter and Saturn instead.',
      'Voyager 1 left second, on a faster route, and overtook its twin on 15 December 1977. After Saturn there was nothing ahead of it but space.',
    ],
    chapters: [
      { title: 'Two planets, close up', paras: [
        'It flew past Jupiter in March 1979. It showed active volcanoes on the moon Io, one of the surprises of the mission. It also found a thin ring and two new moons, Thebe and Metis.',
        'At Saturn, in November 1980, it found five new moons and a new ring, the G ring.',
      ], view: {
        src: '/img/learn/jupiter-io-europa-voyager-1-1979.jpg', width: 820, height: 540,
        alt: 'Part of Jupiter with its bands of cloud. A small orange moon stands in front of the Great Red Spot and a white one to its right.',
        caption: '<b data-k="photograph">A photograph.</b> Jupiter from Voyager 1 in February 1979, from about 20 million km. Io is in front of the Great Red Spot, and Europa is to its right. Credit: <a href="https://science.nasa.gov/photojournal/jupiter-with-satellites-io-and-europa/">NASA/JPL</a>.',
        link: ['/worlds/io', 'More about Io'],
      } },
      { title: 'One last look back', paras: [
        'On 14 February 1990 Voyager 1 turned its camera round and photographed the planets it had left behind. The last 60 pictures it took made a portrait of the Sun’s family, with six of the planets in it.',
        'The picture at the top of this page is part of that portrait. The Earth is a speck, 6 billion km away. It is known as the Pale Blue Dot.',
      ] },
      { title: 'A record for anyone who finds it', paras: [
        'Voyager 1 carries a Golden Record, a 12-inch gold-plated copper disc of sounds and pictures chosen to show the variety of life and culture on the Earth.',
        'It is a greeting for anyone who finds it, and it will be a very long time before anyone could.',
      ], view: {
        src: '/img/learn/voyager-golden-record-1977.jpg', width: 1024, height: 1280, flip: true, short: 'bottom',
        alt: 'A man in white overalls and cap holds a small American flag beside a table on which lie a golden disc and its golden cover. Behind him a spacecraft stands in a white gantry.',
        caption: '<b data-k="photograph">A photograph.</b> The Golden Record (left) and its cover (right) at Cape Canaveral on 4 August 1977, with John Casani of the Voyager team. Behind him is Voyager 2, which carries the same record. Credit: <a href="https://science.nasa.gov/image-detail/john-casani-8-4-77-30584323590-o/">NASA/JPL-Caltech</a>.',
      } },
      { title: 'Where it is now', paras: [
        'In August 2012 it crossed the edge of the Sun’s bubble of wind and magnetic field, the heliopause. It was the first spacecraft to reach the space between the stars.',
        'On 14 November 2026 it stopped sending science and engineering data, and for three weeks only a plain radio tone arrived. Engineers reset the computer that packages the data and corrected settings in it that had become wrong. Engineering data came back on 8 December and science data on 19 December.',
        'NASA’s instruments page, updated on 17 April 2026, listed two instruments still switched on: the magnetometer and the plasma wave instrument.',
      ] },
    ],
    more: [['Voyager 2', '/spacecraft/voyager-2'], ['See it in 3D, as we draw it', '/explore?go=craft:voyager-1'], ['Jupiter', '/jupiter'], ['Saturn', '/saturn'], ['Robot explorers (lesson)', '/learn/robot-explorers']],
    sources: [
      { label: 'NASA, Voyager 1 returns science data to Earth again (22 December 2026)', url: 'https://science.nasa.gov/blogs/voyager/2026/12/22/nasas-voyager-1-returns-science-data-to-earth-again/' },
      { label: 'NASA, Voyager mission pages', url: 'https://science.nasa.gov/mission/voyager/' },
      { label: 'NASA, Voyager instruments', url: 'https://science.nasa.gov/mission/voyager/instruments/' },
      { label: 'NASA space science data archive, Voyager 1', url: 'https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=1977-084A' },
      { label: 'NASA, Voyager 1', url: 'https://science.nasa.gov/mission/voyager/voyager-1/' },
      { label: 'NASA, Voyager mission overview', url: 'https://science.nasa.gov/mission/voyager/mission-overview/' },
      { label: 'NASA Voyager blog, 18 November 2026', url: 'https://science.nasa.gov/blogs/voyager/2026/11/18/voyager-1-engineers-analyze-data-issue-ready-to-confirm-light-day/' },
      { label: 'NASA Voyager blog, 10 December 2026', url: 'https://science.nasa.gov/blogs/voyager/2026/12/10/nasas-voyager-1-sending-data-to-earth-again/' },
      { label: 'NASA news release, 19 November 2026', url: 'https://www.nasa.gov/news-release/nasas-voyager-1-makes-history-reaching-one-light-day-from-earth/' },
      { label: 'NASA, Jupiter with Io and Europa', url: 'https://science.nasa.gov/photojournal/jupiter-with-satellites-io-and-europa/' },
    ],
  },
  {
    id: 'voyager-2',
    checked: { what: 'The launch date and mass', on: '24 December 2026' },
    name: 'Voyager 2',
    kind: 'Flyby probe, NASA',
    launched: '1977-08-20',
    to: 'Jupiter, Saturn, Uranus, Neptune, then interstellar space',
    status: 'active',
    asOf: '22 December 2026',
    lead: 'The only spacecraft to have visited Uranus and Neptune, and the second to reach interstellar space.',
    cells: [
      { key: 'found', label: 'Launched', value: '20 August 1977', note: 'From Cape Canaveral, a little before its twin.' },
      { key: 'mass', label: 'Mass', value: '722', unit: 'kg', note: 'At launch, the same as Voyager 1.' },
      { key: 'seen', label: 'Status', value: 'Extended mission', note: 'NASA said on 19 November 2026 that its science should run into at least 2027.' },
      { key: 'distance', label: 'Planets visited', value: '4', note: 'Jupiter, Saturn, Uranus and Neptune. It is the only craft to have studied all four close up.' },
      { key: 'type', label: 'Kind', value: 'Flyby probe', note: 'Each planet was one pass, and gravity bent its path on to the next.' },
    ],
    picture: {
      src: '/img/learn/voyager-2-encapsulation-1977.jpg', width: 869, height: 1100,
      alt: 'A spacecraft with a white dish and dark booms being lowered into a clear protective cover, with tall work platforms round it.',
      caption: '<b data-k="photograph">A photograph.</b> Voyager 2 being closed into its cover at Kennedy Space Center, August 1977. Credit: NASA/JPL-Caltech/KSC.',
    },
    tookIt: 'Voyager 2, which took this picture, in 1977',
    way: [
      'Voyager 2 was built for Jupiter and Saturn. But in 1974 mission planners saw that if the first Voyager did well, the second could be sent on to Uranus and Neptune, using each planet’s gravity as a slingshot. That is what happened.',
      'It is the only craft to have visited all four. At Jupiter it also found Adrastea, one of the small inner moons.',
    ],
    chapters: [
      { title: 'Uranus, January 1986', paras: [
        'Voyager 2 passed Uranus on 24 January 1986. It found 10 new moons and two new rings.',
        'Nothing has been back since. Nearly everything close up that we know about Uranus and Neptune comes from a few days with each.',
      ], view: {
        src: '/img/uranus/voyager-1986.jpg', width: 1000, height: 1000,
        alt: 'Uranus as a plain, pale blue-green sphere against black space, with almost no visible markings.',
        caption: '<b data-k="photograph">A photograph.</b> Uranus in roughly true colour, as Voyager 2 saw it in January 1986. Credit: NASA/JPL-Caltech.',
        link: ['/uranus', 'More about Uranus'],
      } },
      { title: 'Neptune, August 1989', paras: [
        'On 25 August 1989 it reached Neptune, twelve years after it left the Earth. It found new moons, four of the planet’s five rings and a huge dark storm, the Great Dark Spot.',
        'The picture at the top of this page was taken three days later, as it left.',
      ], view: {
        src: '/img/learn/neptune-voyager-2.jpg', width: 1100, height: 1098, flip: true,
        alt: 'The deep blue globe of Neptune with a dark oval storm and thin white clouds.',
        caption: '<b data-k="photograph">A photograph, in made-up colours.</b> Neptune from Voyager 2 in August 1989. NASA made it from pictures taken through green and orange filters, and the blue is stronger than the eye would see. Credit: NASA/JPL.',
        link: ['/neptune', 'More about Neptune'],
      } },
      { title: 'Where it is now', paras: [
        'It crossed the termination shock, where the solar wind slows down, in August 2007, and left the Sun’s bubble, the heliopause, on 5 November 2018. NASA announced that crossing in December.',
        'NASA’s instruments page, updated on 17 April 2026, listed three instruments still switched on: the cosmic ray instrument, the magnetometer and the plasma wave instrument. It said the cosmic ray instrument was due to be switched off during 2026 to save power.',
        'NASA said on 19 November 2026 that the latest energy saving should keep its science running until at least the 50th anniversary of its launch next year.',
      ] },
    ],
    more: [['Voyager 1', '/spacecraft/voyager-1'], ['See it in 3D, as we draw it', '/explore?go=craft:voyager-2'], ['Jupiter', '/jupiter'], ['Saturn', '/saturn'], ['Uranus', '/uranus'], ['Neptune', '/neptune'], ['Fly to Neptune in 3D', '/explore?go=neptune']],
    sources: [
      { label: 'NASA, Voyager instruments', url: 'https://science.nasa.gov/mission/voyager/instruments/' },
      { label: 'NASA space science data archive, Voyager 2', url: 'https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=1977-076A' },
      { label: 'NASA, Voyager 2', url: 'https://science.nasa.gov/mission/voyager/voyager-2/' },
      { label: 'NASA, Voyager mission overview', url: 'https://science.nasa.gov/mission/voyager/mission-overview/' },
      { label: 'NASA news release, 10 December 2018', url: 'https://www.nasa.gov/news-release/nasas-voyager-2-probe-enters-interstellar-space/' },
      { label: 'NASA news release, 19 November 2026', url: 'https://www.nasa.gov/news-release/nasas-voyager-1-makes-history-reaching-one-light-day-from-earth/' },
      { label: 'NASA, Crescents of Neptune and Triton', url: 'https://science.nasa.gov/photojournal/crescents-of-neptune-and-triton/' },
    ],
  },
  {
    id: 'galileo',
    checked: { what: 'The launch and end dates, mass and number of orbits', on: '24 December 2026' },
    name: 'Galileo',
    kind: 'Orbiter and atmospheric probe, NASA',
    launched: '1989-10-18',
    to: 'Jupiter and its moons',
    status: 'ended',
    asOf: '21 September 2003',
    lead: 'The first spacecraft to orbit an outer planet, and the one that found good signs of an ocean under the ice of Europa.',
    cells: [
      { key: 'found', label: 'Launched', value: '18 October 1989', note: 'From the cargo bay of the space shuttle Atlantis.' },
      { key: 'mass', label: 'Mass', value: '2,223', unit: 'kg', note: 'The orbiter alone at launch, with 925 kg of fuel. The probe weighed extra.' },
      { key: 'seen', label: 'Ended', value: '21 September 2003', note: 'It was steered into Jupiter on purpose, to protect Europa.' },
      { key: 'distance', label: 'Orbits of Jupiter', value: '34', note: 'Over almost eight years, with 35 close passes of moons.' },
      { key: 'type', label: 'Kind', value: 'Orbiter and probe', note: 'It also dropped a probe into Jupiter’s atmosphere.' },
    ],
    picture: {
      src: '/img/learn/galileo-checkout-1989.jpg', width: 880, height: 1100,
      alt: 'A tall spacecraft topped by a dark dish, with workers in white suits round its base.',
      caption: '<b data-k="photograph">A photograph.</b> Technicians at work on Galileo at Kennedy Space Center, July 1989, before it was joined to the rocket stage that sent it on from orbit. Credit: NASA/KSC.',
    },
    tookIt: 'Galileo, which took these pictures, in 1989',
    way: [
      'Galileo was meant to fly straight to Jupiter, but the rocket planned for it was cancelled and a weaker one had to be used. So it took a long way round, passing Venus once and the Earth twice to gain speed.',
      'On the way it became the first spacecraft to meet an asteroid, Gaspra. At Ida it found the first moon known to circle an asteroid. It also watched the pieces of comet Shoemaker-Levy 9 hit Jupiter in July 1994.',
    ],
    wayAfter: 2,
    chapters: [
      { title: 'An ocean under the ice', paras: [
        'Galileo was named for the man who found Jupiter’s four big moons in 1610. Four spacecraft had flown past Jupiter before it. Galileo was the first to stay, and it passed close to the moons 35 times.',
        'Its magnetic readings give evidence for a layer of salty liquid water inside Europa, Ganymede and Callisto, and support the idea of an ocean under the ice of Europa. It also found that Ganymede has a magnetic field of its own, the first moon known to have one.',
      ], view: {
        src: '/img/learn/europa-conamara-colour-galileo.jpg', width: 1259, height: 556,
        alt: 'Broken plates of ice, white and blue on the left and brown on the right, with fine parallel ridges running across them.',
        caption: '<b data-k="photograph">Photographs combined, with the colours strengthened.</b> Broken plates of ice on Europa. The white and blue parts are dusted with fine ice thrown from a crater about 1,000 km away, and minerals stain the rest brown. Credit: <a href="https://science.nasa.gov/photojournal/europa-ice-rafting-view/">NASA/JPL/University of Arizona</a>.',
        link: ['/worlds/europa', 'More about Europa'],
      } },
      { title: 'Volcanoes on Io', paras: [
        'Io is the most active of the moons. Galileo found that its volcanic activity may be about 100 times greater than the Earth’s.',
      ], view: {
        src: '/img/learn/io-galileo-1999.jpg', width: 900, height: 900, flip: true,
        alt: 'Io as a yellow, orange and pale green globe dotted with black spots and red rings.',
        caption: '<b data-k="photograph">A photograph, joined from many.</b> Io, from Galileo on 3 July 1999, in colours close to what the eye would see. Credit: NASA/JPL/University of Arizona.',
        link: ['/worlds/io', 'More about Io'],
      } },
      { title: 'The antenna that would not open', paras: [
        'Its big main antenna, 4.8 metres across, never opened fully, probably because three of its 18 ribs stuck in the closed position.',
        'Between 1993 and 1996 the team wrote new software and improved the ground stations, so that the mission could be flown through the craft’s small low-gain antennas instead.',
      ] },
      { title: 'A probe into Jupiter', paras: [
        'Galileo let go of a probe in July 1995. It hit Jupiter’s atmosphere on 7 December at 47.6 km a second and measured it as it fell.',
        'The mix of gases was not the same as in the Sun, which tells us something about how Jupiter formed.',
      ] },
      { title: 'How it ended', paras: [
        'By 2003 Galileo was nearly out of fuel. On 21 September NASA sent it into Jupiter on purpose, at 48.2 km a second, to protect a possible ocean under the ice of Europa, one of Galileo’s own discoveries. Radio signals took about 52 minutes to reach the Earth that day.',
      ] },
    ],
    more: [['Jupiter', '/jupiter'], ['Europa', '/worlds/europa'], ['Io', '/worlds/io'], ['Fly to Jupiter in 3D', '/explore?go=jupiter']],
    sources: [
      { label: 'NASA, Galileo mission page (overview, quick facts and results)', url: 'https://science.nasa.gov/mission/galileo/' },
      { label: 'NASA, Ruddy freckles on Europa', url: 'https://science.nasa.gov/photojournal/ruddy-freckles-on-europa/' },
      { label: 'NASA, Europa: ice rafting view', url: 'https://science.nasa.gov/photojournal/europa-ice-rafting-view/' },
    ],
  },
  {
    id: 'cassini-huygens',
    checked: { what: 'The launch and end dates, masses, orbits and moon flybys', on: '24 December 2026' },
    name: 'Cassini–Huygens',
    kind: 'Orbiter and Titan probe, NASA with ESA and ASI',
    launched: '1997-10-15',
    to: 'Saturn and Titan',
    status: 'ended',
    asOf: '15 September 2017',
    lead: 'Thirteen years at Saturn: the first spacecraft to orbit it, and the one that found jets of water on Enceladus and seas on Titan.',
    cells: [
      { key: 'found', label: 'Launched', value: '15 October 1997', note: 'From Cape Canaveral, on a Titan IVB-Centaur rocket.' },
      { key: 'mass', label: 'Mass', value: '5,712', unit: 'kg', note: 'At launch, with fuel and the Huygens probe. At the end it weighed 2,125 kg.' },
      { key: 'seen', label: 'Ended', value: '15 September 2017', note: 'Deliberately flown into Saturn.' },
      { key: 'distance', label: 'Orbits of Saturn', value: '294', note: 'Including 127 close passes of Titan and 23 of Enceladus.' },
      { key: 'type', label: 'Kind', value: 'Orbiter and probe', note: 'The Cassini orbiter, and Huygens, a European lander for Titan.' },
    ],
    picture: {
      src: '/img/learn/cassini-assembly-1997.jpg', width: 733, height: 1100,
      alt: 'A very large spacecraft with a white dish on top, with technicians in white suits gathered round its lower half.',
      caption: '<b data-k="photograph">A photograph.</b> Technicians preparing part of the Cassini orbiter to be joined to its engine section at Kennedy Space Center, July 1997. Credit: NASA/KSC.',
    },
    tookIt: 'Cassini, which took this picture, being built in 1997',
    way: ['It needed gravity from other planets to get there: two passes of Venus, one of the Earth and one of Jupiter. It reached Saturn on 1 July 2004 (UTC), and the planet’s family became its home for 13 years.'],
    chapters: [
      { title: 'What it was built to do', paras: [
        'Cassini–Huygens was a joint mission of NASA, the European Space Agency and the Italian Space Agency. It was two craft in one.',
        'The Cassini orbiter was to study Saturn, its rings and its moons for years. Huygens, a probe built by Europe, was to go down through the thick air of Titan, Saturn’s biggest moon.',
      ], view: {
        src: '/img/learn/huygens-heat-shield-1997.jpg', width: 1100, height: 733, flip: true,
        alt: 'A person in white overalls beside a large round shield covered in copper-coloured foil, held upright in a white frame, with a silver drum at its centre.',
        caption: '<b data-k="photograph">A photograph.</b> The Huygens probe with its heat shield just fitted, at Kennedy Space Center in July 1997. Credit: <a href="https://images.nasa.gov/details/KSC-97PC1025">NASA/KSC</a>.',
      } },
      { title: 'Titan, under its haze', paras: [
        'Huygens was released on 24 December 2004 and went down through Titan’s air on 14 January 2005, the most distant landing any spacecraft had made.',
        'Later, Cassini’s radar showed that Titan has three seas and hundreds of smaller lakes. They are filled not with water but with liquid methane.',
      ], view: {
        src: '/img/learn/titan-lakes-cassini-radar-2006.jpg', width: 1100, height: 1143, short: 'center',
        alt: 'Flat tan ground scattered with irregular dark blue lakes, the largest filling the lower right corner.',
        caption: '<b data-k="composite">A radar picture, with the colours added.</b> Lakes near Titan’s north pole, mapped through the haze on 22 July 2006. The strip this is cut from is about 140 km across. Credit: NASA/JPL-Caltech/USGS.',
        link: ['/worlds/titan', 'More about Titan'],
      } },
      { title: 'Water from Enceladus', paras: [
        'The small moon Enceladus sprays jets of water ice and vapour from cracks near its south pole. They come from an ocean of liquid water below the ice. Titan was thought to hide an ocean too, but a study of Cassini’s signals in 2025 doubts it.',
      ], view: {
        src: '/img/learn/enceladus-jets-cassini.jpg', width: 1100, height: 680, flip: true,
        alt: 'The dark edge of a moon with bright jets of spray rising from it into space.',
        caption: '<b data-k="photograph">A photograph.</b> Jets from the hidden ocean of Enceladus, lit from behind by the Sun. Two of Cassini’s pictures joined together. Credit: NASA/JPL/Space Science Institute.',
        link: ['/worlds/enceladus', 'More about Enceladus'],
      } },
      { title: 'How it ended', paras: [
        'Cassini’s fuel was nearly gone by 2017. Its team ended the mission with a series of close orbits called the Grand Finale, and then plunged it into the planet on 15 September 2017. The picture at the top of this page was taken two days before.',
        'That way the craft could never reach Enceladus or Titan one day, and the moons stay unspoiled for future missions to explore. In its 13 years at Saturn the mission also discovered six named moons.',
      ] },
    ],
    more: [['Saturn', '/saturn'], ['Enceladus', '/worlds/enceladus'], ['Titan', '/worlds/titan'], ['See it in 3D, as we draw it', '/explore?go=craft:cassini']],
    sources: [
      { label: 'NASA, A Farewell to Saturn', url: 'https://science.nasa.gov/photojournal/a-farewell-to-saturn/' },
      { label: 'NASA, Cassini–Huygens', url: 'https://science.nasa.gov/mission/cassini/' },
      { label: 'NASA, Cassini quick facts', url: 'https://science.nasa.gov/mission/cassini/quick-facts/' },
    ],
  },
  {
    id: 'new-horizons',
    checked: { what: 'The launch date, mass and Pluto flyby', on: '24 December 2026' },
    name: 'New Horizons',
    kind: 'Flyby probe, NASA',
    launched: '2006-01-19',
    to: 'Pluto, then the Kuiper belt',
    status: 'active',
    asOf: '7 July 2026',
    lead: 'The first spacecraft to visit Pluto, and the second to explore a world of the Kuiper belt, still travelling outward.',
    cells: [
      { key: 'found', label: 'Launched', value: '19 January 2006', note: 'From Cape Canaveral, on an Atlas V rocket.' },
      { key: 'mass', label: 'Mass', value: '478', unit: 'kg', note: 'At launch.' },
      { key: 'seen', label: 'Status', value: 'Travelling on', note: 'NASA said on 7 July 2026 that the craft woke in good health on 23 June from 321 days of hibernation, heading out through the Kuiper belt.' },
      { key: 'distance', label: 'Pluto flyby', value: '14 July 2015', note: 'Passing 12,500 km from the surface.' },
      { key: 'type', label: 'Kind', value: 'Flyby probe', note: 'Far too fast to stop or to orbit anything.' },
    ],
    picture: {
      src: '/img/learn/new-horizons-assembly-2005.jpg', width: 730, height: 1100,
      alt: 'A gold-covered spacecraft hanging from a crane while workers in white clean-room suits guide it.',
      caption: '<b data-k="photograph">A photograph.</b> New Horizons, wrapped in gold insulation, being moved onto its upper rocket stage at Kennedy Space Center, December 2005. Credit: NASA/KSC.',
    },
    tookIt: 'New Horizons, which took this picture, in 2005',
    way: [
      'New Horizons left the Earth at about 58,500 km an hour, the fastest launch speed of any human-made object relative to the Earth. A pass of Jupiter on 28 February 2007 added another 14,000 km an hour and cut three years off the trip. On the way past it photographed the moons Io, Europa and Ganymede.',
      'Its power comes from a spare generator from the Cassini mission.',
    ],
    wayAfter: 2,
    chapters: [
      { title: 'One day at Pluto', paras: [
        'No spacecraft had ever visited Pluto. After more than nine years on the way, New Horizons had one day there. It was going far too fast to stop.',
        'On 14 July 2015 it passed 12,500 km from the surface. It showed icy mountains, and a bright plain about 1,000 km across shaped like a heart. Pluto’s biggest moon, Charon, has a reddish cap at its pole and a canyon that wraps round its middle.',
      ], view: {
        src: '/img/learn/pluto-new-horizons.jpg', width: 1100, height: 1100,
        alt: 'The globe of Pluto: a large pale, smooth, heart-shaped plain on the right, dark reddish ground at the lower left, and cratered country round the edges.',
        caption: '<b data-k="photograph">A photograph, with the colours strengthened.</b> Pluto on 14 July 2015, by New Horizons. The stronger colours bring out the differences across the surface, so this is not quite what the eye would see. Credit: NASA/Johns Hopkins University Applied Physics Laboratory/Southwest Research Institute.',
        link: ['/worlds/pluto', 'More about Pluto'],
      } },
      { title: 'A blue sky on the way out', paras: [
        'Three and a half hours later it looked back once more. The Sun was behind Pluto, and its light came through a thin blue haze.',
        'The haze reaches more than 200 km up. Scientists think it is a kind of smog, made when sunlight acts on methane and other gases in Pluto’s thin air.',
      ], view: {
        src: '/img/learn/pluto-haze-new-horizons-2015.jpg', width: 1280, height: 720, flip: true,
        alt: 'A thin glowing blue arc, the lit haze round the dark edge of Pluto, on black.',
        caption: '<b data-k="photograph">Photographs combined, close to true colour.</b> Pluto with the Sun behind it, from 200,000 km. Credit: <a href="https://science.nasa.gov/photojournal/blue-rays-new-horizons-high-res-farewell-to-pluto/">NASA/Johns Hopkins University Applied Physics Laboratory/Southwest Research Institute</a>.',
      } },
      { title: 'Arrokoth, and on', paras: [
        'On 1 January 2019 it flew past a second target, a small body of the Kuiper belt called Arrokoth. It is the most distant world explored up close. The Kuiper belt is the ring of icy bodies beyond Neptune.',
        'On 1 October 2024 New Horizons was 60 times as far from the Sun as the Earth is, nearly twice as far out as Pluto was on the day of the flyby. On 23 June 2026 it woke in good health from 321 days of hibernation, about 9.5 billion km from the Earth and still heading out.',
      ], view: {
        src: '/img/learn/arrokoth-new-horizons-2019.jpg', width: 1100, height: 816,
        alt: 'A small grey body made of two rounded lumps joined at a narrow bright neck, the left one smaller.',
        caption: '<b data-k="photograph">A photograph, in black and white.</b> Arrokoth from New Horizons on 1 January 2019. It is about 35 km long. Credit: NASA/Johns Hopkins Applied Physics Laboratory/Southwest Research Institute/National Optical Astronomy Observatory.',
        link: ['/worlds/arrokoth', 'More about Arrokoth'],
      } },
    ],
    more: [['Pluto', '/worlds/pluto'], ['Charon', '/worlds/charon'], ['Arrokoth', '/worlds/arrokoth']],
    sources: [
      { label: 'NASA, New Horizons', url: 'https://science.nasa.gov/mission/new-horizons/' },
      { label: 'NASA, New Horizons wakes from hibernation, 7 July 2026', url: 'https://science.nasa.gov/missions/new-horizons/nasas-new-horizons-spacecraft-wakes-from-hibernation-in-good-health/' },
      { label: 'NASA, 10 things: looking back at Pluto', url: 'https://science.nasa.gov/missions/new-horizons/10-things-looking-back-at-pluto/' },
      { label: 'NASA, Pluto’s majestic mountains, frozen plains and foggy hazes', url: 'https://science.nasa.gov/photojournal/plutos-majestic-mountains-frozen-plains-and-foggy-hazes/' },
      { label: 'NASA, New Horizons’ farewell to Pluto', url: 'https://science.nasa.gov/photojournal/blue-rays-new-horizons-high-res-farewell-to-pluto/' },
    ],
  },
  {
    id: 'juno',
    checked: { what: 'The launch and arrival dates, first orbit and closest height', on: '24 December 2026' },
    name: 'Juno',
    kind: 'Orbiter, NASA',
    launched: '2011-08-05',
    to: 'Jupiter',
    status: 'active',
    asOf: '22 December 2026',
    lead: 'A solar-powered spacecraft that has been circling Jupiter since 2016, looking at what lies beneath the clouds: the core, the magnetic field and the storms.',
    cells: [
      { key: 'found', label: 'Launched', value: '5 August 2011', note: 'From Cape Canaveral, on an Atlas V rocket.' },
      { key: 'mass', label: 'Solar arrays', value: '3', note: 'Each reaches about 9 metres from the craft. Juno is the first solar-powered spacecraft NASA designed to work so far from the Sun.' },
      { key: 'seen', label: 'Status', value: 'Still in orbit', note: 'It was sending data on 22 December 2026 (NASA’s Deep Space Network).' },
      { key: 'distance', label: 'Arrived', value: '4 July 2016', note: 'It slowed with a 35-minute engine burn. Its orbit began at 53 days long and had been shortened to 33 days by February 2024.' },
      { key: 'type', label: 'Kind', value: 'Orbiter', note: 'It stays in orbit round Jupiter, swinging in to about 3,500 km above the cloud tops and out again.' },
    ],
    picture: {
      src: '/img/learn/juno-solar-array-test-2011.jpg', width: 1100, height: 733,
      alt: 'People in white clean-room suits beside a long, tall wing of dark solar panels joined to a spacecraft.',
      caption: '<b data-k="photograph">A photograph.</b> One of Juno’s three solar wings being tested at Titusville, Florida, May 2011. Credit: NASA/Jack Pfaller.',
    },
    tookIt: 'One of Juno’s three solar wings, in 2011',
    way: [
      'Juno was launched too slowly to reach Jupiter in one go, so it went out past Mars and came back past the Earth for a push.',
      'The Galileo craft ran on nuclear generators. Juno’s power comes from three large solar panels, even though Jupiter gets far less sunlight than the Earth.',
    ],
    wayAfter: 3,
    chapters: [
      { title: 'Storms round the poles', paras: [
        'Round each of Jupiter’s poles Juno found storms of a kind nobody had seen. At the north pole one cyclone sits in the middle with eight more round it, each more than 4,000 km across.',
        'Juno can see them because it flies over the poles, passing close to the planet again and again.',
      ], view: {
        src: '/img/learn/jupiter-north-cyclones-juno-2022.jpg', width: 1280, height: 903,
        alt: 'Dark green-blue cloud with four large round storms framing part of a fifth at the bottom edge.',
        caption: '<b data-k="photograph">A photograph, with the colours and contrast strengthened.</b> Four of the eight cyclones, and part of the one in the middle at the bottom, on 29 September 2022. Credit: <a href="https://science.nasa.gov/photojournal/nasas-juno-views-northern-cyclones-on-jupiter/">NASA/JPL-Caltech/SwRI/MSSS, processed by Navaneeth Krishnan S</a>, <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>, cropped and cut down in size.',
      } },
      { title: 'Under the clouds', paras: [
        'Juno was sent to look beneath the clouds, which no earlier spacecraft could do. The bands go deep: NASA reports that they reach about 3,000 km below the cloud tops. Deeper down, the core is larger than expected but partly dissolved, described as dilute, or “fuzzy”.',
        'The Great Red Spot has roots that run about 320 km deep. It has shrunk from twice the Earth’s width in 1979 to about 1.3 times now.',
      ], view: {
        src: '/img/learn/jupiter-juno-2019.jpg', width: 900, height: 900, flip: true,
        alt: 'Jupiter as a banded ball of cream, tan and white swirling cloud, with the Great Red Spot near its upper right edge.',
        caption: '<b data-k="photograph">A photograph, with boosted colours.</b> Jupiter from Juno on 12 February 2019. Everything in view is cloud. The Great Red Spot is at upper right. Credit: NASA/JPL-Caltech/SwRI/MSSS, processed by Kevin M. Gill (CC BY).',
        link: ['/jupiter', 'More about Jupiter'],
      } },
      { title: 'Close to the moons', paras: [
        'Juno flew by Ganymede on 7 June 2021 and Europa on 29 September 2022. It passed Io in December 2023 and February 2024, where it showed fresh lava fields.',
      ], view: {
        src: '/img/learn/ganymede-juno-2021.jpg', width: 898, height: 1050, short: 'center',
        alt: 'Part of a large grey globe with dark old ground, paler grooved bands and bright craters with rays.',
        caption: '<b data-k="photograph">A photograph.</b> Ganymede from Juno on 7 June 2021. It was taken through one filter, so it is in black and white. Credit: NASA/JPL-Caltech/SwRI/MSSS.',
        link: ['/worlds/ganymede', 'More about Ganymede'],
      } },
      { title: 'Where it is now', paras: [
        'The team counts each close pass of Jupiter as an orbit. The first main mission ended in July 2021, and NASA then extended it with 42 more orbits.',
        'NASA’s own page still gives September 2025 as the planned end of that extension, and says the orbit would then decay on its own. Juno has carried on past that date. It passed the moon Thebe on 1 May 2026, and on 22 December 2026 NASA’s Deep Space Network was receiving data from it.',
      ] },
    ],
    more: [['Jupiter', '/jupiter'], ['Europa', '/worlds/europa'], ['Io', '/worlds/io'], ['Ganymede', '/worlds/ganymede'], ['See it in 3D, as we draw it', '/explore?go=craft:juno']],
    sources: [
      { label: 'NASA, Juno', url: 'https://science.nasa.gov/mission/juno/' },
      { label: 'NASA, Juno orbits', url: 'https://science.nasa.gov/mission/juno/juno-orbits/' },
      { label: 'NASA, Juno stories', url: 'https://science.nasa.gov/mission/juno/stories/' },
      { label: 'NASA, Deep Space Network Now, a live page, seen 22 December 2026', url: 'https://eyes.nasa.gov/apps/dsn-now/dsn.html' },
      { label: 'NASA, Juno and the moon Thebe, May 2026', url: 'https://science.nasa.gov/photojournal/nasas-juno-misson-captures-jupiter-moon-thebe/' },
      { label: 'NASA, Juno and vortices near the north pole', url: 'https://science.nasa.gov/photojournal/nasas-juno-mission-spies-vortices-near-jupiters-north-pole/' },
      { label: 'NASA, Juno views northern cyclones', url: 'https://science.nasa.gov/photojournal/nasas-juno-views-northern-cyclones-on-jupiter/' },
    ],
  },
  {
    id: 'parker-solar-probe',
    checked: { what: 'The launch date, mass and top speed', on: '24 December 2026' },
    name: 'Parker Solar Probe',
    kind: 'Sun probe, NASA',
    launched: '2018-08-12',
    to: 'The Sun’s outer atmosphere',
    status: 'active',
    asOf: '9 December 2026',
    lead: 'The first spacecraft to fly through the Sun’s outer atmosphere, and the fastest human-made object.',
    cells: [
      { key: 'found', label: 'Launched', value: '12 August 2018', note: 'From Cape Canaveral, on a Delta IV Heavy rocket.' },
      { key: 'mass', label: 'Mass', value: '685', unit: 'kg', note: 'At launch.' },
      { key: 'seen', label: 'Status', value: 'Extended to 2029', note: 'NASA said on 9 December 2026 that the probe made its 30th close pass of the Sun on 1 December and reported on 5 December that its systems were working normally.' },
      { key: 'distance', label: 'Fastest', value: '690,000 km/h', note: 'The record speed, set on 24 December 2024, at its closest approach, about 6.1 million km above the Sun’s surface.' },
      { key: 'type', label: 'Kind', value: 'Sun probe', note: 'It flies through the Sun’s outer atmosphere, the corona, and out again, on an orbit that brings it back again and again.' },
    ],
    picture: {
      src: '/img/learn/parker-heat-shield-2018.jpg', width: 733, height: 1100,
      alt: 'Workers on ladders lowering a large flat shield onto a tall spacecraft in a white room.',
      caption: '<b data-k="photograph">A photograph.</b> The heat shield being fitted to Parker Solar Probe, June 2018. Credit: NASA/Glenn Benson.',
    },
    tookIt: 'Parker Solar Probe, which took this picture, getting its heat shield in 2018',
    way: [
      'The probe loses speed each time it passes Venus, and falls closer to the Sun. Venus did this seven times.',
    ],
    wayAfter: 2,
    chapters: [
      { title: 'Into the Sun’s atmosphere', paras: [
        'On 14 December 2021 NASA announced that Parker had flown through the Sun’s upper atmosphere, the corona. It was the first time a spacecraft had touched the Sun.',
        'On 24 December 2024 it came within about 6.1 million km of the Sun’s surface, at about 690,000 km/h. Both are records. NASA says it has come as close again on eight passes since then, most recently on 1 December 2026.',
      ], view: {
        src: '/img/learn/parker-corona-december-2024.jpg', width: 952, height: 989,
        alt: 'A black and white view of glowing gas streaming in from the left and curling into a bright loop, with stars beyond.',
        caption: '<b data-k="photograph">A photograph, in black and white.</b> Clouds of gas thrown out by the Sun, which is off to the left, taken by the probe on 25 December 2024. Credit: <a href="https://science.nasa.gov/science-research/heliophysics/nasas-parker-solar-probe-snaps-closest-ever-images-to-sun/">NASA/Johns Hopkins APL/Naval Research Lab</a>, its edges cropped.',
        link: ['/sun', 'More about the Sun'],
      } },
      { title: 'How it survives', paras: [
        'The corona is far hotter than the Sun’s visible surface, and the solar wind pours out of it. Nobody could tell where the wind really begins without going there.',
        'A carbon-composite heat shield 11.43 cm thick stands between the spacecraft and the Sun. It was built to withstand nearly 1,377 °C. There is no temperature sensor on the front of it, but NASA’s models put it at about 930 °C at closest approach.',
      ] },
      { title: 'The person it is named for', paras: [
        'Dr Eugene N. Parker pioneered the modern understanding of the Sun. NASA says this was the first of its missions to be named for a living researcher. Parker died on 15 March 2022, aged 94.',
      ] },
      { title: 'Where it is now', paras: [
        'NASA said on 10 September 2026 that, after a review of its heliophysics missions that year, the mission has been extended into 2029. A beacon tone on 5 December showed that its systems were working normally after its 30th close pass.',
      ] },
    ],
    more: [['The Sun', '/sun'], ['The Sun in 3D', '/explore?go=sun']],
    sources: [
      { label: 'NASA, Parker Solar Probe', url: 'https://science.nasa.gov/mission/parker-solar-probe/' },
      { label: 'NASA Parker blog, 9 December 2026', url: 'https://science.nasa.gov/blogs/parker-solar-probe/2026/12/09/nasas-parker-solar-probe-marks-30th-solar-encounter/' },
      { label: 'NASA Parker blog, 10 September 2026', url: 'https://science.nasa.gov/blogs/parker-solar-probe/2026/09/10/after-latest-swing-past-sun-nasas-parker-solar-probe-checks-in/' },
      { label: 'NASA Parker blog, 11 June 2026', url: 'https://science.nasa.gov/blogs/parker-solar-probe/2026/06/11/parker-solar-probe-makes-28th-close-pass-of-sun/' },
      { label: 'NASA, Parker Solar Probe snaps closest-ever images to the Sun', url: 'https://science.nasa.gov/science-research/heliophysics/nasas-parker-solar-probe-snaps-closest-ever-images-to-sun/' },
      { label: 'NASA, Parker Solar Probe spots a coronal streamer', url: 'https://science.nasa.gov/resource/parker-solar-probe-spots-coronal-streamer/' },
    ],
  },
];
