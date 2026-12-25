// The spacecraft pages: each is a short, sourced account of one NASA mission. Every figure and date below is
// from the mission's own NASA pages (the sources listed on each entry), and each picture's credit is printed
// under it and listed on the sources page. "Status" is tied to a dated NASA statement,
// and `asOf` is that date: a live figure such as a distance is never written here, because it would go stale.
import type { Cell } from '../lib/record';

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
  chapters: { title: string; paras: string[] }[];
  /** Pages on this site that go with it: [label, href]. */
  more: [string, string][];
  sources: { label: string; url: string }[];
  /** What was compared with those sources, and when. Name only what was matched. */
  checked?: { what: string; on: string };
}

export const CRAFT: Craft[] = [
  {
    id: 'voyager-1',
    checked: { what: 'The launch date, mass and light-day date', on: '24 December 2026' },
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
      { key: 'seen', label: 'Status', value: 'Sending science data again', note: 'Science data began to arrive again on 19 December (NASA, 22 December 2026).' },
      { key: 'distance', label: 'A milestone', value: '1 light-day', note: 'On 18 November 2026 it became the first human-made object to be one light-day from the Earth. A radio message now takes a whole day to reach it.' },
      { key: 'type', label: 'Kind', value: 'Flyby probe', note: 'It never orbited anything. It flew past each planet once.' },
    ],
    picture: {
      src: '/img/learn/voyager-1-encapsulation-1977.jpg', width: 864, height: 1100,
      alt: 'A spacecraft with a large white dish and dark booms standing in a white hall beside tall work platforms.',
      caption: '<b data-k="photograph">A photograph.</b> Voyager 1 being put back into its cover at Kennedy Space Center, August 1977. Credit: NASA/KSC.',
    },
    also: {
      src: '/img/learn/pale-blue-dot-voyager.jpg', width: 1100, height: 1088,
      alt: 'A grainy dark picture crossed by pale bands of light, with one tiny pale speck in the right-hand band.',
      caption: '<b data-k="photograph">A photograph, reprocessed in 2020 from the 1990 frames.</b> The Earth from 40 au away. Voyager 1 took the original on 14 February 1990 from beyond Neptune, 6 billion km out. The Earth is the pale speck in the right-hand band of light, which is sunlight scattered inside the camera. Credit: NASA/JPL-Caltech.',
    },
    chapters: [
      { title: 'What it was built to do', paras: [
        'Voyager 1 and its twin, Voyager 2, were planned as a close look at Jupiter and Saturn. They replaced a much larger plan for four spacecraft that would have toured all the outer planets, which NASA cancelled in January 1972 because of the cost. The two were launched in 1977 instead, to Jupiter and Saturn.',
        'Voyager 1 left after Voyager 2, on 5 September. It took a faster route, left the asteroid belt first, and overtook its twin on 15 December 1977.',
      ] },
      { title: 'What it found', paras: [
        'It flew past Jupiter in March 1979 and Saturn in November 1980. At Jupiter it found a thin ring and two new moons, Thebe and Metis. At Saturn it found five new moons and a new ring, the G ring. It also showed active volcanoes on Io, one of the surprises of the mission.',
        'On 14 February 1990 it turned its camera back and photographed the Earth from 6 billion km away. The picture above is part of that portrait, known as the Pale Blue Dot.',
      ] },
      { title: 'Where it is now', paras: [
        'Voyager 1 crossed the edge of the Sun’s bubble of wind and magnetic field, the heliopause, in August 2012, and was the first spacecraft to reach interstellar space. On 14 November 2026 the team found that it had stopped sending science and engineering data. For three weeks only a carrier signal, a plain radio tone, arrived. On 8 December engineering data returned, after engineers reset the onboard computer that packages the data and corrected settings in it that had become wrong. Its science data began to arrive again on 19 December. NASA’s instruments page, updated on 17 April 2026, listed two instruments still switched on: the magnetometer and the plasma wave instrument.',
        'It carries a Golden Record, a 12-inch gold-plated copper disc of sounds and pictures chosen to show the variety of life and culture on the Earth. The record is a greeting for anyone who finds it, and it will be a very long time before anyone could.',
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
    also: {
      src: '/img/learn/neptune-voyager-2.jpg', width: 1100, height: 1098,
      alt: 'The deep blue globe of Neptune with a dark oval storm and thin white clouds.',
      caption: '<b data-k="photograph">A photograph, in made-up colours.</b> Neptune from Voyager 2 in August 1989, the only spacecraft to have been there. NASA made the picture from images taken through green and orange filters, and the blue is stronger than the eye would see. Credit: NASA/JPL.',
    },
    chapters: [
      { title: 'What it was built to do', paras: [
        'Voyager 2 was launched first, on 20 August 1977, on a slower path than its twin. It was built for Jupiter and Saturn, but in 1974 mission planners saw that if the first Voyager did well, the second could be sent on to Uranus and Neptune, using each planet’s gravity as a slingshot. That is what happened.',
      ] },
      { title: 'What it found', paras: [
        'The dates of its close passes were Jupiter on 9 July 1979, Saturn on 25 August 1981, Uranus on 24 January 1986 and Neptune on 25 August 1989. Nothing has been back to Uranus or Neptune since, so nearly everything close up that we know about those two worlds comes from these few days.',
        'At Uranus it found 10 new moons and two new rings. At Neptune it found new moons, four of its five rings and a huge dark storm, the Great Dark Spot. It also found Adrastea, one of Jupiter’s small inner moons.',
      ] },
      { title: 'Where it is now', paras: [
        'Voyager 2 crossed the termination shock, where the solar wind slows down, in August 2007, and left the Sun’s bubble, the heliopause, on 5 November 2018. NASA announced the crossing in December that year. NASA’s instruments page, updated on 17 April 2026, listed three instruments still switched on: the cosmic ray instrument, the magnetometer and the plasma wave instrument. It said the cosmic ray instrument was due to be switched off during 2026 to save power. NASA said on 19 November 2026 that the latest energy-saving effort should keep its science instruments running until at least the 50th anniversary of its launch next year.',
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
    also: {
      src: '/img/learn/io-galileo-1999.jpg', width: 900, height: 900,
      alt: 'Io as a yellow, orange and pale green globe dotted with black spots and red rings.',
      caption: '<b data-k="photograph">A photograph, joined from many.</b> Io, from NASA’s Galileo spacecraft on 3 July 1999, in colours close to what the eye would see. Credit: NASA/JPL/University of Arizona.',
    },
    chapters: [
      { title: 'What it was built to do', paras: [
        'Galileo was named for the man who found Jupiter’s four big moons in 1610. It was meant to stay with Jupiter for years, which none of the four spacecraft that had flown past before it could do, and to look at the planet, its moons and its magnetic bubble in far more detail.',
        'It was meant to fly straight there, but when the rocket planned for it was cancelled, a weaker one had to be used. Galileo took a long way round instead, passing Venus once and the Earth twice to gain speed, and reached Jupiter in December 1995. On the way it became the first spacecraft to meet an asteroid, Gaspra, in October 1991, and then Ida in August 1993, where it found the first moon known to circle an asteroid. It also watched the pieces of comet Shoemaker-Levy 9 hit Jupiter in July 1994.',
        'One thing went wrong: its big main antenna, 4.8 metres across, never opened fully, because probably three of its 18 ribs stuck in the closed position. Between 1993 and 1996 the team wrote new software and improved the ground stations so that the mission could be flown through the craft’s small low-gain antennas instead.',
      ] },
      { title: 'What it found', paras: [
        'The probe it released in July 1995 hit Jupiter’s atmosphere on 7 December 1995 at 47.6 km a second and measured it as it fell. The mix of gases was not the same as in the Sun, which tells us something about how Jupiter formed.',
        'At the moons, Galileo found that Io’s volcanic activity may be about 100 times greater than the Earth’s. It found that Ganymede has a magnetic field of its own, the first moon known to have one. Its magnetic readings give evidence for a layer of salty liquid water inside Europa, Ganymede and Callisto, and support the idea of an ocean under the ice of Europa.',
      ] },
      { title: 'How it ended', paras: [
        'By 2003 Galileo was nearly out of fuel. NASA sent it into Jupiter on 21 September, at 48.2 km a second, on purpose, to protect a possible ocean under the ice of Europa, one of Galileo’s own discoveries. It took radio signals about 52 minutes to cross the gap between it and the Earth on that day.',
      ] },
    ],
    more: [['Jupiter', '/jupiter'], ['Europa', '/worlds/europa'], ['Io', '/worlds/io'], ['Fly to Jupiter in 3D', '/explore?go=jupiter']],
    sources: [
      { label: 'NASA, Galileo mission page (overview, quick facts and results)', url: 'https://science.nasa.gov/mission/galileo/' },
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
    also: {
      src: '/img/learn/saturn-backlit-cassini-2013.jpg', width: 1400, height: 544,
      alt: 'The dark disc of Saturn with the Sun hidden behind it, circled by its glowing golden rings and by faint pale blue outer rings.',
      caption: '<b data-k="photograph">A photograph, joined from many.</b> Saturn from behind, with the Sun hidden by the planet, taken by the Cassini spacecraft on 19 July 2013. The colours are close to what the eye would see. Credit: NASA/JPL-Caltech/SSI.',
    },
    // the list of spacecraft opens on the picture above, so its row shows the jets
    close: {
      src: '/img/learn/enceladus-jets-cassini.jpg', width: 1100, height: 680,
      alt: 'The dark edge of a moon with bright jets of spray rising from it into space.',
      caption: '<b data-k="photograph">A photograph.</b> Jets of water from the hidden ocean of Enceladus, lit from behind by the Sun. Two pictures by NASA’s Cassini spacecraft joined together. Credit: NASA/JPL/Space Science Institute.',
    },
    chapters: [
      { title: 'What it was built to do', paras: [
        'Cassini–Huygens was a joint mission of NASA, the European Space Agency and the Italian Space Agency. It was two craft in one: the Cassini orbiter, to study Saturn, its rings and its moons for years, and Huygens, a probe built by Europe to go down through the thick air of Titan, Saturn’s biggest moon.',
        'It needed gravity from other planets to get there: two passes of Venus, one of the Earth and one of Jupiter. It reached Saturn on 1 July 2004 (UTC), and the planet’s family became its home for 13 years.',
      ] },
      { title: 'What it found', paras: [
        'Huygens was released on 24 December 2004 and went down through Titan’s air on 14 January 2005, the most distant landing any spacecraft had made. Later, Cassini’s radar showed Titan has three seas and hundreds of smaller lakes, filled not with water but with liquid methane.',
        'Cassini found that the small moon Enceladus sprays jets of water ice and vapour from cracks near its south pole, from an ocean of liquid water below the ice. NASA calls both Enceladus and Titan ocean worlds. The mission also discovered six named moons.',
      ] },
      { title: 'How it ended', paras: [
        'Cassini’s fuel was nearly gone by 2017. Its team ended the mission with a series called the Grand Finale and then plunged it into the planet on 15 September 2017. That way the craft could never reach Enceladus or Titan one day, and the moons stay unspoiled for future missions to explore.',
      ] },
    ],
    more: [['Saturn', '/saturn'], ['Enceladus', '/worlds/enceladus'], ['Titan', '/worlds/titan'], ['Fly to Saturn in 3D', '/explore?go=saturn']],
    sources: [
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
    also: {
      src: '/img/learn/pluto-new-horizons.jpg', width: 1100, height: 1100,
      alt: 'The globe of Pluto: a large pale, smooth, heart-shaped plain on the right, dark reddish ground at the lower left, and cratered country round the edges.',
      caption: '<b data-k="photograph">A photograph.</b> Pluto on 14 July 2015, by NASA’s New Horizons spacecraft. The colours have been strengthened to bring out the differences across the surface, so this is not quite what the eye would see. Credit: NASA/Johns Hopkins University Applied Physics Laboratory/Southwest Research Institute.',
    },
    chapters: [
      { title: 'What it was built to do', paras: [
        'No spacecraft had ever visited Pluto when New Horizons set off. The mission, run by NASA and the Johns Hopkins Applied Physics Laboratory, was to fly past it and its moons, and then on to whatever else it could reach in the Kuiper belt, the ring of icy bodies beyond Neptune.',
        'It left the Earth at about 58,500 km an hour, the fastest launch speed of any human-made object relative to the Earth. A pass of Jupiter on 28 February 2007 added another 14,000 km an hour and cut three years off the journey. Its power comes from a spare generator from the Cassini mission.',
      ] },
      { title: 'What it found', paras: [
        'On 14 July 2015 it passed within 12,500 km of Pluto, after a journey of more than nine years. It showed a world with icy mountains, a bright plain about 1,000 km across shaped like a heart, and a thin blue haze. Its biggest moon, Charon, has a reddish cap at its pole and a canyon that wraps round its middle.',
        'On 1 January 2019 it flew past a second target, a small Kuiper belt object called Arrokoth, the most distant world explored up close. On the way it had also photographed Jupiter’s moons Io, Europa and Ganymede.',
      ] },
      { title: 'Where it is now', paras: [
        'On 1 October 2024 New Horizons reached 60 times the Earth’s distance from the Sun, nearly twice as far out as Pluto was on the day of the flyby. On 23 June 2026 it woke in good health from 321 days of hibernation. NASA put it about 9.5 billion km from the Earth then, still heading out through the Kuiper belt.',
      ] },
    ],
    more: [['Pluto', '/worlds/pluto'], ['Charon', '/worlds/charon'], ['Arrokoth', '/worlds/arrokoth']],
    sources: [
      { label: 'NASA, New Horizons', url: 'https://science.nasa.gov/mission/new-horizons/' },
      { label: 'NASA, New Horizons wakes from hibernation, 7 July 2026', url: 'https://science.nasa.gov/missions/new-horizons/nasas-new-horizons-spacecraft-wakes-from-hibernation-in-good-health/' },
      { label: 'NASA, 10 things: looking back at Pluto', url: 'https://science.nasa.gov/missions/new-horizons/10-things-looking-back-at-pluto/' },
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
    also: {
      src: '/img/learn/jupiter-juno-2019.jpg', width: 900, height: 900,
      alt: 'Jupiter as a banded ball of cream, tan and white swirling cloud, with the Great Red Spot near its upper right edge.',
      caption: '<b data-k="photograph">A photograph, with boosted colours.</b> Jupiter from NASA’s Juno spacecraft on 12 February 2019. Everything in view is cloud. The Great Red Spot, at upper right, is a storm wider than the Earth. Credit: NASA/JPL-Caltech/SwRI/MSSS, processed by Kevin M. Gill (CC BY).',
    },
    chapters: [
      { title: 'What it was built to do', paras: [
        'Juno was launched on 5 August 2011 to look beneath Jupiter’s clouds, which no earlier spacecraft could do. Where the Galileo craft ran on nuclear generators, Juno’s power comes from three large solar panels, even though Jupiter gets far less sunlight than the Earth.',
        'It reached Jupiter on 4 July 2016 and has passed close to the planet again and again since. The team counts each close pass as an orbit, and the first, long orbits were later shortened to 33 days.',
      ] },
      { title: 'What it found', paras: [
        'Jupiter’s bands of cloud are not only on the surface. NASA reports that the belts and zones reach about 3,000 km below the cloud tops. Deeper down, the core is larger than expected but partly dissolved, described as dilute, or “fuzzy”.',
        'Round each pole there are storms of a kind nobody had seen: a central cyclone at the north pole surrounded by eight more, each more than 4,000 km across. The Great Red Spot has roots that run about 320 km deep, and it has shrunk from twice the Earth’s width in 1979 to about 1.3 times now.',
        'Juno has also been a visitor to the moons. It flew by Ganymede on 7 June 2021 and Europa on 29 September 2022, and by Io in December 2023 and February 2024, where it showed fresh lava fields.',
      ] },
      { title: 'Where it is now', paras: [
        'The first, main mission ended in July 2021. NASA then extended it with 42 more orbits. NASA’s own page still gives September 2025 as the planned end of that extension, and says the spacecraft’s orbit would then decay on its own. It has carried on past that date: it passed the moon Thebe on 1 May 2026, and on 22 December 2026 NASA’s Deep Space Network was receiving data from it.',
      ] },
    ],
    more: [['Jupiter', '/jupiter'], ['Europa', '/worlds/europa'], ['Io', '/worlds/io'], ['Ganymede', '/worlds/ganymede'], ['Fly to Jupiter in 3D', '/explore?go=jupiter']],
    sources: [
      { label: 'NASA, Juno', url: 'https://science.nasa.gov/mission/juno/' },
      { label: 'NASA, Juno orbits', url: 'https://science.nasa.gov/mission/juno/juno-orbits/' },
      { label: 'NASA, Juno stories', url: 'https://science.nasa.gov/mission/juno/stories/' },
      { label: 'NASA, Deep Space Network Now, a live page, seen 22 December 2026', url: 'https://eyes.nasa.gov/apps/dsn-now/dsn.html' },
      { label: 'NASA, Juno and the moon Thebe, May 2026', url: 'https://science.nasa.gov/photojournal/nasas-juno-misson-captures-jupiter-moon-thebe/' },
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
    chapters: [
      { title: 'What it was built to do', paras: [
        'The Sun’s outer atmosphere, the corona, is far hotter than the Sun’s visible surface, and the solar wind pours out of it. Nobody could tell where the wind really begins without going there. Parker Solar Probe was built to fly into it.',
        'It is named for Dr Eugene N. Parker, who pioneered the modern understanding of the Sun. NASA says it was the first of its missions to be named for a living researcher. Parker died on 15 March 2022, aged 94.',
        'It was launched on 12 August 2018. A carbon-composite heat shield 11.43 cm thick, built to withstand temperatures of nearly 1,377 °C, stands between the spacecraft and the Sun. NASA says the craft has no temperature sensor on the front of the shield, but that models put it at about 930 °C at closest approach.',
      ] },
      { title: 'What it found', paras: [
        'On 14 December 2021 NASA announced that Parker had flown through the Sun’s upper atmosphere, the first time a spacecraft had touched the Sun.',
        'It has set records for speed and for closeness: about 690,000 km/h at its closest approach on 24 December 2024, within about 6.1 million km of the Sun’s surface. NASA says it has come as close again on eight passes since then, most recently on 1 December 2026.',
      ] },
      { title: 'Where it is now', paras: [
        'NASA said on 10 September 2026 that, after a review of its heliophysics missions that year, Parker Solar Probe’s mission has been extended into 2029. Its 30th close pass was on 1 December 2026, and a beacon tone on 5 December showed that its systems were working normally.',
      ] },
    ],
    more: [['The Sun', '/sun'], ['The Sun in 3D', '/explore?go=sun']],
    sources: [
      { label: 'NASA, Parker Solar Probe', url: 'https://science.nasa.gov/mission/parker-solar-probe/' },
      { label: 'NASA Parker blog, 9 December 2026', url: 'https://science.nasa.gov/blogs/parker-solar-probe/2026/12/09/nasas-parker-solar-probe-marks-30th-solar-encounter/' },
      { label: 'NASA Parker blog, 10 September 2026', url: 'https://science.nasa.gov/blogs/parker-solar-probe/2026/09/10/after-latest-swing-past-sun-nasas-parker-solar-probe-checks-in/' },
      { label: 'NASA Parker blog, 11 June 2026', url: 'https://science.nasa.gov/blogs/parker-solar-probe/2026/06/11/parker-solar-probe-makes-28th-close-pass-of-sun/' },
    ],
  },
];
