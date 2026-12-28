import type { CloseView } from './deep-sky';
// Full pages for worlds that began as outlines. Each chapter matches a heading in CHAPTERS (src/lib/worlds.ts).
// Every figure is from the sources listed with it. Counts carry their date. No first person.
export interface WorldPage {
  /** One sentence under the name. */
  lead: string;
  /** Only where a figure is published for it. */
  temperature?: { value: string; note: string };
  /** Said beside the time it takes to go round, where today's orbit gives a figure that a real trip round will not match. */
  roundNote?: string;
  /** The lead picture, where a photograph can be shown under our licence rule; a page without one leads with its drawings. Where it is a close view, `globe` (the whole world) leads and this moves into the first chapter. */
  picture?: { src: string; alt: string; caption: string; width: number; height: number };
  /** A spacecraft close view of the ground, set beside the first chapter. */
  near?: { src: string; alt: string; caption: string; width: number; height: number };
  globe?: { src: string; alt: string; caption: string; width: number; height: number };
  /** What the opening picture shows, said before the lead. */
  shows?: string;
  /** This world's page is laid out for its own story: `src/components/worlds` holds the layout, and `part` names the drawing or picture each chapter goes with. The figures come after the story. */
  own?: boolean;
  /** `view`: a close picture of the place this part describes. `from`: the source of a claim that needs it beside the words, on a page of its own layout. */
  chapters: { title: string; paras: string[]; view?: CloseView; part?: string; says?: string[]; dates?: [when: string, what: string][]; from?: { label: string; url: string }[] }[];
  sources: { label: string; url: string }[];
}

export const WORLD_PAGES: Record<string, WorldPage> = {
  titan: {
    shows: 'This is all your eyes would ever see: haze.', own: true,
    lead: 'Saturn’s largest moon, the only moon with thick air, and the only world besides the Earth known to have rivers, lakes and seas on its surface.',
    temperature: { value: '−179 °C', note: 'At the ground, measured by the Huygens probe in 2005.' },
    picture: {
      src: '/img/learn/titan-cassini-2012.jpg', width: 900, height: 900,
      alt: 'A smooth, hazy orange ball with a darker cap of haze at the top and a faint blue rim.',
      caption: '<b data-k="photograph">A photograph.</b> Titan in natural colour, from NASA’s Cassini spacecraft, released in April 2012. The haze hides the ground; the darker cap at the top is a hood of haze over the north pole. Credit: NASA/JPL-Caltech/Space Science Institute.',
    },
    near: {
      src: '/img/learn/titan-lakes-cassini-radar-2006.jpg', width: 1100, height: 1143,
      alt: 'Flat tan ground scattered with irregular dark blue lakes, the largest filling the lower right corner.',
      caption: '<b data-k="composite">A radar picture.</b> Lakes of liquid near Titan’s north pole, mapped through the haze by NASA’s Cassini spacecraft on 22 July 2006. The colours are added: smooth liquid returns little radar and is tinted blue. The strip this is cut from is about 140 km across. Credit: NASA/JPL-Caltech/USGS.',
    },
    chapters: [
      { part: 'looks', title: 'Under the haze', paras: [
        'In ordinary light Titan is a blank orange ball. Its air is thick with a haze of carbon-rich dust, and the haze hides the ground completely.',
        'The Cassini spacecraft saw through it in infrared light and by radar, and found a world that looks surprisingly like the Earth: dunes, lakes and seas, mountains and plains, and channels that must have been cut by rain and rivers. The dunes circle the moon near its equator, and the biggest stand about 100 metres high.',
      ] },
      { part: 'sea', title: 'A sea, beside a lake you may know', paras: [
        'Ligeia Mare is the second largest of Titan’s seas, and it is half as big again as Lake Superior, which covers more ground than any other fresh-water lake on the Earth. Kraken Mare, the largest, covers about four times as much ground as Ligeia.',
        'Neither holds any water. At about −179 °C water is ice as hard as rock, and it is what the shores are made of. The seas are methane and ethane, the gases that make up natural gas on the Earth, cold enough here to be liquid. Ligeia is mostly methane.',
      ], from: [{ label: 'The seas: Le Gall and others, 2016', url: 'https://iris.uniroma1.it/retrieve/e383532c-a5ec-15e8-e053-a505fe0a3de9/Le%20Gall_Composition-seasonal_2016.pdf' }] },
      { part: 'rain', title: 'Rain that dries up on the way down', paras: [
        'On the Earth, water goes round from sea to cloud to rain. On Titan methane does it. The air is so thick and the pull of the ground so weak that a drop could grow bigger than any raindrop here, and would drift down at less than a fifth of the speed.',
        'Those figures are worked out, not measured. The same sums say that in ordinary weather the drops dry up before they land.',
        'Nobody has seen it rain. But in September 2010 Cassini saw a great storm cloud near the equator, and afterwards an area of ground about the size of Spain was darker than before. The best explanation is that it was wet.',
      ], from: [{ label: 'The drops: Lorenz, 1993', url: 'https://doi.org/10.1016/0032-0633(93)90049-7' }, { label: 'The dark ground: NASA, 2011', url: 'https://science.nasa.gov/photojournal/titanic-deluge/' }] },
      { part: 'flash', title: 'A flash from a lake', paras: [
        'On 8 July 2009 Cassini looked back at Titan’s night side and saw the Sun flash off its far north. The light came from a lake called Jingpo Lacus. Rough ground scatters light. Only something as smooth as a mirror sends it back like this.',
      ] },
      { title: 'What it is made of', paras: [
        'Titan is 5,150 km across, the second-largest moon in the Solar System and wider than the planet Mercury. Its density, 1.88 times that of water, says it is roughly half rock and half ice.',
        'It is the only moon with thick air. The pressure at the ground is about one and a half times the pressure at sea level on the Earth, and the air is mostly nitrogen, like ours, with a few per cent of methane. Because the air is so thick and the gravity so weak, a person could fly there by flapping wings strapped to their arms.',
        'There is water under the ice, but nobody is sure how much. Cassini measured how far Titan flexes as it goes round Saturn on its slightly oval path. In 2012 that was read as the sign of an ocean right round the moon, because a solid ball of ice and rock would flex far less.',
        'In 2025 another team worked through the same radio signals again. They found that the flexing turns far more energy into heat than an ocean would allow, and think that Titan has no ocean, only deep, slushy ice with pockets of melted water. Not everyone is convinced. Dragonfly, below, is to listen for quakes, and may settle it.',
      ] },
      { title: 'How it was found', paras: [
        'The Dutch astronomer Christiaan Huygens found Titan on 25 March 1655, with a telescope he had built himself. It was the first moon found going round Saturn, and only the sixth moon known after our own Moon and Jupiter’s four big ones.',
        'Huygens simply called it Saturn’s moon. The name Titan was suggested in 1847 by the astronomer John Herschel, after the giants of Greek myth who were the brothers and sisters of Saturn, or Cronus.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'Pioneer 11 passed in 1979 and Voyager 1 in November 1980. Voyager 1 flew close, but its cameras saw nothing but haze.',
        'The Cassini spacecraft went into orbit round Saturn in 2004 and stayed until 2017, flying past Titan 127 times on purpose. It carried the European Space Agency’s Huygens probe, which parachuted through Titan’s air on 14 January 2005 and landed on a damp plain of rounded pebbles, which it photographed. Its pictures are on ESA’s Huygens pages, linked in the sources below. It was the first landing on any world in the outer Solar System, and it is still the most distant.',
        'NASA plans to send Dragonfly, a flying robot the size of a car, with eight rotors. Its launch is planned for 2028 and its arrival for 2034. It is to hop from place to place, sampling the ground.',
      ] },
      { title: 'What is still unknown', paras: [
        'Sunlight breaks methane down. At the rate it is destroyed, Titan’s methane should all be gone within a few tens of millions of years, a short time for a world 4.5 billion years old. Something must be topping it up, perhaps gas escaping from inside, but nobody knows what.',
        'Nor is it known whether there is an ocean under the ice or only pockets of water in slush, or whether the rich chemistry of the surface ever mixes with that water. Titan is one of the few places where the raw materials for life, carbon compounds and liquid water, may both be present.',
      ] },
    ],
    sources: [
      { label: 'NASA, Titan', url: 'https://science.nasa.gov/saturn/moons/titan/' },
      { label: 'For an ocean: Iess and others, The tides of Titan (Science, 2012)', url: 'https://doi.org/10.1126/science.1219631' },
      { label: 'Against an ocean: Petricca and others, Titan’s strong tidal dissipation precludes a subsurface ocean (Nature, 2025)', url: 'https://www.nature.com/articles/s41586-025-09818-x' },
      { label: 'Physics Today, on the 2025 study', url: 'https://physicstoday.aip.org/news/data-reanalysis-throws-existence-of-an-ocean-on-titan-into-question' },
      { label: 'Science, on the doubts about it', url: 'https://www.science.org/content/article/titan-might-not-have-ocean-after-all' },
      { label: 'ESA, Cassini-Huygens factsheet', url: 'https://www.esa.int/Science_Exploration/Space_Science/Cassini-Huygens/Cassini-Huygens_factsheet' },
      { label: 'NASA, Dragonfly', url: 'https://science.nasa.gov/mission/dragonfly/' },
    ],
  },

  europa: {
    lead: 'An ice-covered moon of Jupiter with a salty ocean underneath, thought to hold about twice as much water as all the Earth’s oceans.',
    temperature: { value: '−143 °C', note: 'At midday on the equator, in a map by the Galileo spacecraft. The rest is colder.' },
    picture: {
      src: '/img/learn/europa-galileo.jpg', width: 1100, height: 1488,
      alt: 'Half of a pale blue-white globe criss-crossed by long rust-brown lines and blotches, fading into shadow on the right.',
      caption: '<b data-k="photograph">A photograph.</b> Europa, pieced together from pictures taken by NASA’s Galileo spacecraft in 1995 and 1998, in colours close to what the eye would see. The brown lines are cracks in the ice. Credit: NASA/JPL-Caltech/SETI Institute.',
    },
    near: {
      src: '/img/learn/europa-ice-rafts-galileo-1997.jpg', width: 1100, height: 849,
      alt: 'Broken plates of ice, ribbed with fine ridges, lying at odd angles in rough, lumpy ground.',
      caption: '<b data-k="photograph">A photograph.</b> Ice rafts in Europa’s Conamara Chaos, taken by NASA’s Galileo spacecraft on 20 February 1997. The area is about 34 by 42 km. Plates of the old surface have broken apart and frozen again in new places. Credit: NASA/JPL/ASU.',
    },
    chapters: [
      { title: 'What it looks like up close', paras: [
        'Europa is a ball of white ice scored with long brown lines. It is one of the smoothest solid bodies in the Solar System: NASA describes a surface with no large craters, tall cliffs or mountains. It is not flat, though. Some of the cracks have built up into ridges hundreds of metres tall, and in places the ice is broken into jumbled blocks. Rocks from space must have hit it as often as they hit its neighbours, so something keeps wiping the surface clean. Counting the few craters that are there gives an age for the surface of somewhere between 40 and 90 million years: young, for a world.',
        'Close up, the lines are ridges and cracks, often in pairs, that run for hundreds of kilometres. In places the ice has broken into rafts that have shifted and frozen again in new positions, like pack ice on a polar sea. The brown colour is thought to come from salts and sulphur compounds brought up from below and darkened by Jupiter’s radiation.',
      ] },
      { title: 'What it is made of', paras: [
        'Europa is 3,122 km across, a little smaller than our Moon. Inside is rock round a metal core. Outside is a shell of ice, and under the ice, almost certainly, an ocean of salty water. NASA’s estimate is between 60 and 150 km deep, under an ice shell thought to be 15 to 25 km thick, and neither figure is firm. Taking the middle of the range, it would hold about twice as much water as all the Earth’s oceans.',
        'The best evidence came from the Galileo spacecraft in the late 1990s. As Europa moves through Jupiter’s magnetic field, it makes a magnetic field of its own that switches back and forth. That is what a layer of salty, electrically conducting water would do, and it fits nothing else as well.',
        'In 2023 the Webb telescope found carbon dioxide frozen into the surface in a broken-up region called Tara Regio. The way it is spread out suggests that the carbon came up from the ocean.',
      ] },
      { title: 'How it was found', paras: [
        'Galileo Galilei found Europa with his telescope in January 1610. On 7 January he saw Io and Europa as a single point of light. On 8 January they had moved apart and he saw them as two. He named the four moons after the Medici family who were his patrons.',
        'The names used now came from the German astronomer Simon Marius, who claimed to have seen the moons at about the same time and published his names in 1614. Europa was a woman loved by Zeus, Jupiter in Roman myth.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'Pioneer 10 and 11 passed Jupiter in 1973 and 1974, and Voyager 1 and 2 in 1979. The Voyagers gave the first clear pictures of the cracked ice. The Galileo spacecraft went into orbit round Jupiter in 1995 and flew past Europa many times until 2003. NASA’s Juno spacecraft flew 352 km above it on 29 September 2022.',
        'NASA’s Europa Clipper was launched on 14 October 2024 and is due at Jupiter in 2030, to fly past Europa about fifty times. The European Space Agency’s JUICE, launched in April 2023, will pass Europa twice on its way to Ganymede.',
      ] },
      { title: 'What is still unknown', paras: [
        'Nobody knows exactly how thick the ice is. NASA gives 15 to 25 km as the usual estimate, earlier estimates ran from about 3 km to about 45 km, and a Juno measurement of one region found about 29 km, give or take 10. The answer matters: thin ice would let water and the surface mix.',
        'The Hubble Space Telescope has twice seen what may be plumes of water vapour above Europa, in 2012 and 2016, but the signs were faint and have not been confirmed.',
        'Above all, nobody knows whether the ocean has what life would need besides water: a supply of energy and the right chemistry. Europa Clipper is built to find out whether it could. It will not look for life itself.',
      ] },
    ],
    sources: [
      { label: 'NASA, Europa', url: 'https://science.nasa.gov/jupiter/jupiter-moons/europa/' },
      { label: 'NASA, Europa Clipper', url: 'https://science.nasa.gov/mission/europa-clipper/' },
      { label: 'NASA, daytime temperatures on Europa', url: 'https://science.nasa.gov/missions/europa-clipper/europa-clipper-resources/daytime-temperatures-on-europa/' },
      { label: 'NASA, Webb finds carbon source on surface of Jupiter’s moon Europa (2023)', url: 'https://science.nasa.gov/missions/webb/nasas-webb-finds-carbon-source-on-surface-of-jupiters-moon-europa/' },
    ],
  },

  io: {
    lead: 'The most volcanic world known, heated from inside by Jupiter’s tides.',
    picture: {
      src: '/img/learn/io-galileo-1999.jpg', width: 900, height: 900,
      alt: 'Io as a yellow, orange and pale green globe dotted with black spots and red rings.',
      caption: '<b data-k="photograph">A photograph, stitched together from many.</b> Io, from NASA’s Galileo spacecraft on 3 July 1999, in colours close to what the eye would see. The dark spots are volcanoes. Credit: NASA/JPL/University of Arizona.',
    },
    near: {
      src: '/img/learn/io-tupan-patera-galileo-2001.jpg', width: 736, height: 680,
      alt: 'A volcanic crater seen from above, its floor patched in bright orange, red and dark green, set in pale yellow ground.',
      caption: '<b data-k="photograph">A photograph in colours built from filters, some infrared.</b> Tupan Patera, a volcanic crater on Io about 75 km across, taken by NASA’s Galileo spacecraft in October 2001. The colours are only a little stronger than the eye would see, and the red includes some infrared light. Credit: NASA/JPL/University of Arizona.',
    },
    shows: 'The blue cloud on the edge is a volcano erupting. It is 140 km high.',
    own: true,
    chapters: [
      { part: 'film', title: 'Eight minutes of an eruption', paras: [
        'New Horizons took these five pictures two minutes apart on 1 March 2007, as it went by on its way to Pluto. The cloud at the top comes from a volcano called Tvashtar. Watch the lumps in it: they move.',
        'Two more volcanoes were erupting in the same pictures, one low on the left edge and a faint one higher up it. The Sun lights the bright edge. The rest is lit only by Jupiter.',
      ] },
      { part: 'height', title: 'How high is 330 kilometres?', paras: [
        'That is how high Tvashtar’s cloud stood. Lay it on its side and it would reach nearly from London to Paris.',
        'Io has hardly any air to slow the cloud, and its pull is less than a fifth of the Earth’s. So the gas and dust go up like a fountain, and take about half an hour to come down. Where they land they leave a ring round the volcano.',
      ] },
      { part: 'change', title: 'Five months later', paras: [
        'In April 1997 the ground beside the big red ring was pale yellow. By September a dark stain 400 km across had covered it: about as far as from London to Newcastle.',
        'It fell from the volcano Pillan. In between, in June, the Galileo spacecraft caught Pillan erupting: that is the blue cloud at the top of this page. The red ring belongs to another volcano, Pele.',
      ] },
      { part: 'tides', title: 'Why it never cools', paras: [
        'Io goes round Jupiter twice while Europa, the next moon out, goes round once. So Io passes Europa every three and a half days, and always at the same part of its path, where Io is nearest to Jupiter. The small tugs add up, and they keep Io’s path from settling into a circle.',
        'On such a path Jupiter’s pull is always changing. Io is squeezed and let go once in every round, about every 42 and a half hours, and its ground rises and falls by up to about 100 metres. That heats the inside, as bending a wire back and forth heats it.',
        'Ganymede, the third moon, keeps the rhythm going: it goes round once for every two of Europa’s. The three never line up on one side of Jupiter. When two of them meet, the third is always somewhere else.',
      ] },
      { part: 'dates', title: 'Predicted, then seen', paras: [
        'Three scientists, Stan Peale, Patrick Cassen and Ray Reynolds, worked out that tides should melt Io’s insides. Nobody had yet seen a volcano working anywhere but on the Earth.',
      ], dates: [
        ['2 March 1979', 'Their paper is published.'],
        ['5 March', 'Voyager 1 flies past Io.'],
        ['8 March', 'Already leaving, it looks back and takes another picture.'],
        ['9 March', 'The engineer Linda Morabito, working on that picture, notices a pale cloud standing off the edge of the moon. It is a volcanic plume.'],
      ] },
      { part: 'face', title: 'The whole face of it', paras: [
        'More than 400 active volcanoes have been found on Io. There are no craters from falling rocks at all, because lava and ash bury them faster than they are made. The yellows, oranges and whites are sulphur and frozen sulphur dioxide. Most of the black spots are volcanoes, or lava that has come from them lately.',
      ], from: [{ label: 'NASA, on the black ground and its heat', url: 'https://www.jpl.nasa.gov/images/pia02566-ios-chain-of-craters/' }] },
      { part: 'near', title: 'Down in one of them', paras: [
        'This is Tupan Patera, a volcanic crater about 75 km across. The largest of its kind, Loki Patera, is a lake of lava about 200 km across, whose crust founders and is renewed every year or so.',
        'The lava that came out of Pillan in 1997 was at about 1,340 °C or more. At Kīlauea in Hawaii it comes out at about 1,170 °C.',
      ], from: [{ label: 'Pillan: Keszthelyi and others, 2007', url: 'https://pubs.usgs.gov/publication/70030148' }, { label: 'Kīlauea: US Geological Survey', url: 'https://www.usgs.gov/faqs/how-hot-a-hawaiian-volcano' }] },
      { title: 'What it is made of', paras: [
        'Io is 3,643 km across, a little bigger than our Moon. It is rock, with a core of iron and iron sulphide, and almost no water. With a density of 3.53 times that of water, it is the densest moon in the Solar System.',
      ] },
      { title: 'Who has been to see it', paras: [
        'Galileo Galilei found Io on 7 January 1610, at first seeing it and Europa as one point of light. It is named after a woman loved by Zeus in Greek myth.',
        'Voyager 1 and 2 found nine erupting volcanoes in 1979. The Galileo spacecraft, in orbit round Jupiter from 1995 to 2003, flew close past Io several times, though each pass through Jupiter’s radiation damaged it a little more. NASA’s Juno flew about 1,500 km above Io on 30 December 2023 and again on 3 February 2024, the closest any spacecraft had come for more than twenty years.',
      ] },
      { title: 'What is still unknown', paras: [
        'It was long suggested that under the crust lies a global ocean of molten rock. Juno’s measurements of how Io flexes, published in December 2024, found no sign of a shallow one. How the heat gets out, and where in Io it is made, are still being worked out.',
        'It is also not known how long Io has been like this. The tidal lock-step with Europa and Ganymede that heats it may not be as old as the moons themselves.',
      ] },
    ],
    sources: [
      { label: 'NASA, Tvashtar in motion (PIA09665): height, times and what the pictures show', url: 'https://science.nasa.gov/photojournal/tvashtar-in-motion/' },
      { label: 'NASA, Tvashtar movie (PIA09357): half an hour to fall back', url: 'https://science.nasa.gov/photojournal/tvashtar-movie/' },
      { label: 'NASA, Pillan’s plume (PIA01081)', url: 'https://science.nasa.gov/photojournal/color-mosaic-and-active-volcanic-plumes-on-io/' },
      { label: 'NASA, the ground before and after (PIA00744)', url: 'https://science.nasa.gov/photojournal/arizona-sized-io-eruption/' },
      { label: 'NASA/JPL Horizons: where the three moons were in January and February 2027, for where and how often they pass', url: 'https://ssd.jpl.nasa.gov/horizons/' },
      { label: 'NASA, Io', url: 'https://science.nasa.gov/jupiter/jupiter-moons/io/' },
      { label: 'NASA, Juno Io flybys', url: 'https://science.nasa.gov/mission/juno/' },
      { label: 'Peale, Cassen and Reynolds, Melting of Io by tidal dissipation, Science 203, 892 (1979)', url: 'https://www.science.org/doi/10.1126/science.203.4383.892' },
      { label: 'Morabito, Discovery of volcanic activity on Io: a historical review (2012)', url: 'https://arxiv.org/abs/1211.2554' },
    ],
  },

  ganymede: {
    lead: 'The largest moon in the Solar System, wider than Mercury, and the only moon with its own magnetic field.',
    picture: {
      src: '/img/learn/ganymede-juno-2021.jpg', width: 898, height: 1050,
      alt: 'Part of a large grey globe with dark old ground, paler grooved bands and bright craters with rays.',
      caption: '<b data-k="photograph">A photograph.</b> Ganymede from NASA’s Juno spacecraft on 7 June 2021. It was taken through one filter, so it is in black and white. Credit: NASA/JPL-Caltech/SwRI/MSSS.',
    },
    near: {
      src: '/img/learn/ganymede-marius-regio-galileo-1997.jpg', width: 797, height: 798,
      alt: 'A wide band of close, parallel grooves winding across dark ground covered in craters.',
      caption: '<b data-k="photograph">A photograph.</b> Marius Regio on Ganymede, taken by NASA’s Galileo spacecraft on 6 June 1997. The area is about 230 km on each side. A lane of grooved ground, Lagash Sulcus, cuts through the older, darker land. Credit: NASA/JPL/Brown University.',
    },
    chapters: [
      { title: 'What it looks like up close', paras: [
        'Ganymede has two kinds of ground. About a third is dark and old, crowded with craters. The rest is paler and younger, cut into long bands of parallel grooves and ridges, as if the ice had been pulled apart and filled in again. Bright craters with rays of thrown-out ice are scattered over both.',
        'The largest dark region, Galileo Regio, is about 3,200 km across. Its craters have softened over billions of years, because ice at Ganymede’s temperatures slowly flows.',
      ] },
      { title: 'What it is made of', paras: [
        'Ganymede is the largest moon in the Solar System, 5,262 km across. It is wider than the planet Mercury, though it has less than half Mercury’s mass, because it is roughly half ice. Inside are layers: an iron core, a rocky mantle, and thick ice on top.',
        'It is the only moon known to make its own magnetic field, found by the Galileo spacecraft in 1996. The field is strong enough to make auroras, glowing bands of light round its poles.',
        'Those auroras gave away an ocean. In 2015 a team using the Hubble Space Telescope watched them rock back and forth as Jupiter’s own field swept past. They rocked less than they should have, as if something inside was pushing back. A deep layer of salty water, conducting electricity, would do exactly that. It probably holds more water than all the Earth’s oceans.',
      ] },
      { title: 'How it was found', paras: [
        'Galileo Galilei saw Ganymede on 7 January 1610, as one of the points of light beside Jupiter that he soon realised were going round it. That was the first time anyone had seen bodies going round something other than the Earth.',
        'Ganymede is named after a young man whom Zeus carried off to serve the gods.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'Pioneer 10 passed in 1973, and Voyager 1 and 2 photographed the grooved ground in 1979. The Galileo spacecraft flew past six times between 1996 and 2000. NASA’s Juno flew 1,038 km above it on 7 June 2021 and took the picture above.',
        'The European Space Agency’s JUICE was launched in April 2023. It is planned to go into orbit round Ganymede in December 2034, the first spacecraft to orbit any moon other than our own.',
      ] },
      { title: 'What is still unknown', paras: [
        'The ocean may not be a single layer. Ice is squeezed into different, denser forms under great pressure, and the water may lie between sheets of ice, or touch the rock at the bottom. That matters for chemistry: water in touch with rock picks up much more from it.',
        'It is also not well understood how a moon this size keeps its iron core churning enough to make a magnetic field. Mars, a larger world, lost its own field billions of years ago.',
      ] },
    ],
    sources: [
      { label: 'NASA, Ganymede', url: 'https://science.nasa.gov/jupiter/jupiter-moons/ganymede/' },
      { label: 'NASA, Hubble observations suggest a subsurface ocean on Jupiter’s largest moon (2015)', url: 'https://science.nasa.gov/missions/hubble/nasas-hubble-observations-suggest-underground-ocean-on-jupiters-largest-moon/' },
      { label: 'ESA, JUICE', url: 'https://www.esa.int/Science_Exploration/Space_Science/Juice' },
    ],
  },
  callisto: {
    lead: 'One of the most heavily cratered worlds in the Solar System, its surface almost unchanged for about four billion years.',
    picture: {
      src: '/img/learn/callisto-galileo.jpg', width: 740, height: 753,
      alt: 'A dark brown globe peppered all over with bright white spots, the scars of craters.',
      caption: '<b data-k="photograph">A photograph.</b> Callisto from NASA’s Galileo spacecraft. The bright spots are craters, where impacts dug up cleaner ice. Credit: NASA/JPL/DLR.',
    },
    near: {
      src: '/img/learn/callisto-har-crater-galileo-1997.jpg', width: 1100, height: 1113,
      alt: 'Rough grey ground crowded with craters, with a large ringed crater in the middle and a sharper one on its edge.',
      caption: '<b data-k="photograph">A photograph.</b> Har crater on Callisto, taken by NASA’s Galileo spacecraft on 25 June 1997. Har is the worn double ring in the middle, 50 km across; a younger crater has broken its edge. The picture shows about 100 km of ground from side to side. Credit: NASA/JPL/University of Arizona.',
    },
    chapters: [
      { title: 'What it looks like up close', paras: [
        'Callisto is covered in craters from edge to edge, more thickly than almost anywhere else in the Solar System. Its dark surface has hardly changed in about four billion years. There are no great mountains, no volcanoes and no long cracks. Nothing inside has stirred enough to wipe the slate clean.',
        'The largest scar is Valhalla, a bright centre ringed by ridges that spread out to about 3,800 km across, like ripples frozen round a stone dropped in a pond. Up close the ground is softer than expected, with few small craters, as if frost has been slowly boiling off and leaving dark dust behind.',
      ] },
      { title: 'What it is made of', paras: [
        'Callisto is 4,821 km across, the third-largest moon in the Solar System and almost as wide as Mercury. It is roughly half rock and half ice, and the two have not fully separated inside, unlike in Ganymede. That points to a gentle history, without much heating.',
        'It goes round Jupiter in 16.7 days, well outside the lock-step that heats Io, Europa and Ganymede, so it gets almost no heat from tides. Even so, the Galileo spacecraft found that Callisto makes a changing magnetic field as Jupiter’s sweeps past, which may mean a salty ocean deep under the ice.',
        'It also lies beyond the worst of Jupiter’s radiation. For that reason a NASA study in 2003 picked it as the best place for a future human base among Jupiter’s moons.',
      ] },
      { title: 'How it was found', paras: [
        'Galileo Galilei found Callisto in January 1610, with the other three large moons. Being furthest out, it strays furthest from Jupiter, and it is the one most easily seen in a small telescope.',
        'Callisto was a nymph loved by Zeus, who in the myth was turned into a bear and set in the sky as the Great Bear.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'Pioneer 10 and 11 passed in 1973 and 1974, and Voyager 1 and 2 photographed half its surface in 1979. The Galileo spacecraft flew past Callisto eight times between 1996 and 2001.',
        'The European Space Agency’s JUICE, launched in April 2023, is planned to fly past Callisto 21 times in the early 2030s before settling into orbit round Ganymede.',
      ] },
      { title: 'What is still unknown', paras: [
        'Whether the ocean is really there. The changing magnetic field could also come partly from Callisto’s thin, electrically charged upper air, and some researchers think that explains it without any ocean. JUICE’s many passes should settle it.',
        'It is also not known why Callisto and Ganymede, so alike in size and make-up, grew up so differently inside.',
      ] },
    ],
    sources: [
      { label: 'NASA, Callisto', url: 'https://science.nasa.gov/jupiter/jupiter-moons/callisto/' },
      { label: 'ESA, JUICE', url: 'https://www.esa.int/Science_Exploration/Space_Science/Juice' },
    ],
  },

  enceladus: {
    lead: 'A small, brilliant moon of Saturn that sprays water from a hidden ocean out into space.',
    globe: {
      src: '/img/learn/enceladus-cassini-2015.jpg', width: 900, height: 900,
      alt: 'A bright white moon, cratered at the top and crossed lower down by long cracks and ridges.',
      caption: '<b data-k="photograph">A photograph.</b> Enceladus from NASA’s Cassini spacecraft in October 2015, as it closed in for its nearest pass over the south pole. Old craters in the north give way to younger, cracked ground. Credit: NASA/JPL-Caltech/Space Science Institute.',
    },
    picture: {
      src: '/img/learn/enceladus-jets-cassini.jpg', width: 1100, height: 680,
      alt: 'The dark edge of a moon with bright jets of spray rising from it into space.',
      caption: '<b data-k="photograph">A photograph.</b> Jets of water from the hidden ocean of Enceladus, lit from behind by the Sun. Two pictures by NASA’s Cassini spacecraft joined together. Credit: NASA/JPL/Space Science Institute.',
    },
    near: {
      src: '/img/learn/enceladus-south-cassini-2009.jpg', width: 1100, height: 508,
      alt: 'Icy ground folded into dense ridges and long cracks that bend and cross one another.',
      caption: '<b data-k="composite">A composite.</b> Cracked ice near the south pole of Enceladus, pieced together from pictures taken by NASA’s Cassini spacecraft on 21 November 2009. The part shown is about 90 km from side to side. Credit: NASA/JPL/Space Science Institute.',
    },
    shows: 'The point of light at the bend is a moon 504 km wide. The curve of light is made of its own ice.',
    own: true,
    chapters: [
      { part: 'ring', title: 'The ring', paras: [
        'This is Saturn’s widest ring, the E ring. It is made of grains of ice only a few thousandths of a millimetre across, so thinly spread that you could fly through it and see nothing. It shows best with the Sun behind it.',
        'A grain that gets this far may last 50 to 400 years. Then it is lost, and the ring would fade away if nothing filled it. Something does, all the time.',
      ], from: [{ label: 'The grains: NASA, 2010', url: 'https://science.nasa.gov/missions/cassini/how-a-celestial-snowblower-runs-a-ring-around-saturn' }, { label: 'The ring’s size: NASA’s table of the rings', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/satringfact.html' }] },
      { part: 'jets', title: 'The jets', paras: [
        'At the south pole, more than a hundred jets of water vapour and ice shoot out at about 400 metres a second. Cassini found them in 2005.',
      ], from: [{ label: 'The count: Cassini’s camera team, 2014', url: 'https://science.nasa.gov/photojournal/bursting-at-the-seams-the-geyser-basin-of-enceladus/' }] },
      { part: 'snow', title: 'The snow', paras: [
        'Most of the ice never reaches the ring. It falls back, and settles as snow. That is why Enceladus is whiter than any other large body in the Solar System: it is always getting a new coat.',
      ] },
      { part: 'cracks', title: 'The cracks', paras: [
        'The jets come out of four long cracks, each about 130 km from end to end, nicknamed the tiger stripes. Saturn’s pull squeezes and stretches them as the moon goes round, and the jets grow stronger and weaker with it.',
        'The ice is thinnest here, perhaps 1 to 5 km. Over the whole moon it is more like 20 to 25 km. Nobody has drilled it: these are worked out, and other studies give other figures.',
      ], from: [{ label: 'The ice: NASA', url: 'https://science.nasa.gov/saturn/moons/enceladus/' }] },
      { part: 'sea', title: 'The sea', paras: [
        'Under the ice is salt water, all the way round the moon. Nobody has seen it. It was found from a wobble.',
        'As Enceladus goes round Saturn its surface rocks to and fro by about an eighth of a degree. That is small, but it is far too much for ice that is frozen to the rock beneath. The ice must be floating.',
      ], from: [{ label: 'The wobble: Thomas and others, 2016', url: 'https://arxiv.org/abs/1509.07555' }] },
      { part: 'bed', title: 'The sea bed', paras: [
        'Cassini’s dust detector caught specks of silica, the stuff of sand, streaming away from Saturn. They were traced back to grains of ice in the ring, and so to this sea. Specks like these form where water hotter than about 90 °C meets rock. So there are probably hot springs down here, in the dark.',
        'The grain you followed down was part of this sea once.',
      ], from: [{ label: 'The specks: Hsu and others, 2015', url: 'https://www.nature.com/articles/nature14262' }] },
      { part: 'taste', title: 'What came up', paras: [
        'Cassini flew straight through the jets and tasted them. It found water, salt and carbon compounds, and hydrogen gas, which on the Earth is food for some microbes. In 2023 a study of its data added phosphates. That makes five of the six elements that all life on the Earth is built from: carbon, hydrogen, nitrogen, oxygen and phosphorus. The signs of the sixth, sulphur, are weaker.',
        'It did not find anything alive. Cassini could not have told: it was built before anyone knew the jets were there.',
      ], from: [{ label: 'Phosphates: NASA, 2023', url: 'https://www.nasa.gov/missions/cassini/nasa-cassini-data-reveals-building-block-for-life-in-enceladus-ocean/' }, { label: 'The six elements: University of Arizona, 2023', url: 'https://science.arizona.edu/news/phosphate-found-enceladus-boosts-chances-life' }] },
      { title: 'How it was found', paras: [
        'William Herschel found Enceladus on 28 August 1789, using the largest telescope in the world at the time, his 40-foot reflector. His son John named it in 1847, after one of the giants of Greek myth.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'Voyager 1 and 2 passed in 1980 and 1981 and showed that parts of the surface were strangely smooth and uncratered. The Cassini spacecraft, at Saturn from 2004 to 2017, found the jets in 2005 and flew through them several times, once only 25 km above the surface, in October 2008.',
        'No spacecraft is on its way yet. Missions to orbit Enceladus or land beside the tiger stripes are being studied.',
      ] },
      { title: 'What is still unknown', paras: [
        'Enceladus is too small to have stayed warm for 4.5 billion years on its own. The heat comes from Saturn’s tides, but nobody knows whether the ocean is ancient or formed recently, which matters for whether life could have had time to start.',
        'The biggest question is the simplest: is anything living there? The spray holds water, a source of energy and nearly every element that life on the Earth is built from. That makes it possible, and no more than that.',
      ] },
    ],
    sources: [
      { label: 'NASA, Enceladus', url: 'https://science.nasa.gov/saturn/moons/enceladus/' },
      { label: 'NASA, Cassini finds global ocean in Saturn’s moon Enceladus (2015)', url: 'https://science.nasa.gov/missions/cassini/cassini-finds-global-ocean-in-saturns-moon-enceladus/' },
    ],
  },

  triton: {
    lead: 'Neptune’s largest moon: a frozen world with geysers of nitrogen, almost certainly caught from the Kuiper belt.',
    temperature: { value: '−235 °C', note: 'Measured by Voyager 2 in 1989, one of the coldest surfaces known.' },
    picture: {
      src: '/img/learn/triton-voyager2-1989.jpg', width: 1200, height: 933,
      alt: 'A lit crescent-shaped part of a globe, pinkish and pale grey, its lower half covered in bright patchy frost and its upper half in a wrinkled texture.',
      caption: '<b data-k="photograph">A photograph, stitched together from many.</b> Triton from NASA’s Voyager 2 in August 1989. The colours were made from pictures through orange, violet and ultraviolet filters, so they are close to, but not exactly, what the eye would see. The pale frost at the bottom is the southern ice cap. Credit: NASA/JPL/USGS.',
    },
    near: {
      src: '/img/learn/triton-north-voyager2-1989.jpg', width: 935, height: 772,
      alt: 'Low cliffs and winding ridges in grey ground under a low Sun, with one small fresh crater on a smooth plain to the right.',
      caption: '<b data-k="photograph">A photograph.</b> Triton’s northern half, taken by NASA’s Voyager 2 in August 1989 from less than 80,000 km. The Sun is low, so shadows pick out the cliffs. The smooth plain on the right has a single fresh impact crater. Credit: NASA/JPL.',
    },
    shows: 'Every other large moon goes round the way its planet turns. This one goes the other way.',
    own: true,
    chapters: [
      { part: 'path', title: 'The wrong way round', paras: [
        'Neptune turns one way. Its inner moons go round the same way, because they formed from a disc of rock and ice that was turning with the planet. Every other large moon in the Solar System goes round its planet’s way too.',
        'Triton goes against them all, so it can hardly have been made there. Neptune almost certainly caught it.',
      ] },
      { part: 'fall', title: 'Caught, and falling', paras: [], dates: [
        ['Long ago', 'A world like Pluto is going round the Sun in the Kuiper belt, perhaps as one of a pair. It comes too close to Neptune. Neptune keeps it, and the other one is thrown away.'],
        ['Now', 'It goes round 355,000 km out, a little nearer than our Moon is to us. Neptune’s tides are drawing it slowly in.'],
        ['In billions of years', 'It comes so close that Neptune’s pull could tear it apart. One estimate is 3.6 billion years from now. The pieces could spread into a ring.'],
      ], from: [{ label: 'One of a pair: Agnor and Hamilton, 2006', url: 'https://www.nature.com/articles/nature04792' }, { label: 'The fall: Chyba and others, 1989', url: 'https://ntrs.nasa.gov/citations/19890064536' }] },
      { part: 'streaks', title: 'Fifty dark streaks, all blown one way', paras: [
        'Each streak begins at a very dark spot, which may be a vent. Nitrogen gas bursts through the ice there and carries dark dust about 8 km up. The thin wind takes the dust sideways, and it settles in a streak. Some are more than 160 km long.',
        'Voyager 2 caught at least four of these geysers at work as it went by. Nobody knows whether they are driven by sunlight warming the ice, or by heat from inside.',
      ], from: [{ label: 'The geysers: Soderblom and others, 1990', url: 'https://www.science.org/doi/10.1126/science.250.4979.410' }] },
      { part: 'once', title: 'Seen once, for a few days', paras: [
        'Voyager 2 passed about 40,000 km from Triton on 25 August 1989, after twelve years in space. Nothing has been back. It photographed about 40 per cent of the surface, and everything known about Triton up close comes from those few days.',
        'There are very few craters, so the ground is young, probably less than about 100 million years old. A mission to fly past again, called Trident, was proposed to NASA, but it was not chosen in 2021.',
      ] },
      { title: 'What it is made of', paras: [
        'Triton is 2,705 km across, Neptune’s largest moon by far, and one of the coldest places ever measured in the Solar System, at about −235 °C. Under a crust of frozen nitrogen, water ice and carbon dioxide lies a large rocky core. It has a very thin air of nitrogen, about a seventy-thousandth of the pressure at the Earth’s surface.',
        'Heat from the tides that followed its capture may have been enough to melt an ocean under the ice, and it might still be there.',
      ] },
      { title: 'How it was found', paras: [
        'The English brewer and astronomer William Lassell found Triton on 10 October 1846, only 17 days after Neptune itself had been found. The name, after a sea god, son of Poseidon, was suggested by the French writer Camille Flammarion in 1880.',
      ] },
    ],
    sources: [
      { label: 'NASA, Triton', url: 'https://science.nasa.gov/neptune/moons/triton/' },
      { label: 'NASA, the dark streaks (PIA00059)', url: 'https://science.nasa.gov/photojournal/triton-south-polar-terrain/' },
      { label: 'NASA Image Library, Global color mosaic of Triton (PIA00317)', url: 'https://images.nasa.gov/details/PIA00317' },
    ],
  },

  moon: {
    lead: 'The Earth’s only natural satellite, and the only other world people have walked on.',
    temperature: { value: '−133 to 121 °C', note: 'From night to day at the equator. There is no air to even it out.' },
    picture: {
      src: '/img/learn/moon-galileo-1992.jpg', width: 1100, height: 1100,
      alt: 'The whole face of the Moon in strengthened colour, with dark blue-grey and greenish seas across the upper half and pale ground below, and white streaks spreading from a crater near the bottom.',
      caption: '<b data-k="photograph">A photograph, with the colours made stronger.</b> The side of the Moon that always faces the Earth, from NASA’s Galileo spacecraft on 7 December 1992. The dark patches are plains of old lava. The bright streaks near the bottom spread from the crater Tycho. Credit: NASA/JPL/USGS.',
    },
    near: {
      src: '/img/learn/moon-daedalus-apollo11-1969.jpg', width: 1000, height: 1000,
      alt: 'A wide crater with terraced walls and a small group of hills on its flat floor, among many smaller craters, lit from low on one side.',
      caption: '<b data-k="photograph">A photograph.</b> The crater Daedalus on the far side of the Moon, seen at a slant from orbit by the crew of Apollo 11 in July 1969. The far side is never in view from the Earth. Credit: NASA.',
    },
    chapters: [
      { part: 'turn', title: 'Turn it round', paras: [
        'From the Earth we only ever see one side of the Moon. It turns once in the time it takes to go round us, so the same face is always towards us. Turn it, and watch the dark seas run out.',
        'Nobody had seen the far side until the Soviet probe Luna 3 photographed it in October 1959. Why the two differ so much is not settled. The crust is thicker on the far side, about 60 km against 40, and our side holds more of the radioactive elements that kept its rock hot. The widest crater on the Moon is on the far side too: the South Pole–Aitken basin, about 2,500 km across.',
        'It is not a dark side. Both halves get the same sunlight, about two weeks of day and then two of night.',
      ], says: [
        'Dark seas of old lava cover nearly a third of the side we see.',
        'The Moon seems to rock a little, so over the months we glimpse 59 per cent of it.',
        'On the far side, seas cover only one part in forty. The rest is crater upon crater.',
      ], from: [
        { label: 'The seas, measured: Lipskiy and Rodionova, 1977', url: 'https://ntrs.nasa.gov/citations/19780005031' },
        { label: 'The two sides: NASA', url: 'https://science.nasa.gov/moon/composition/' },
        { label: 'The names: IAU and USGS', url: 'https://planetarynames.wr.usgs.gov/Page/MOON/target' },
      ] },
      { title: 'What it is made of', paras: [
        'The Moon is 3,475 km across, a little over a quarter of the Earth’s width. It has a crust, a rocky mantle and a small iron core. Its rocks are a very close chemical match for the Earth’s outer rock, which is the strongest evidence that it formed from the debris of a giant collision with the young Earth about 4.5 billion years ago.',
        'It is slowly moving away. Mirrors left by the Apollo crews are still used to time laser pulses from the Earth, and they show the Moon drifting about 3.8 cm further away every year.',
      ] },
      { title: 'How it was found', paras: [
        'It has always been known. Galileo Galilei, looking through a telescope in 1609, was among the first to see that its face was rough, with mountains and craters, and not a perfect polished sphere.',
        'The Greek astronomer Hipparchus worked out its distance in the second century BC from the way a solar eclipse looked from two different places. His answer was close to the true figure.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'The Soviet Luna 2 was the first spacecraft to reach it, crashing on purpose in September 1959. Luna 3 sent back the first pictures of the far side the next month, and Luna 9 made the first soft landing in 1966. On 20 July 1969 Apollo 11 landed the first people, and by the end of 1972 twelve astronauts had walked on the Moon and brought back 382 kg of rock and soil.',
        'In 2019 China’s Chang’e 4 made the first landing on the far side, and in 2024 Chang’e 6 brought back the first samples from it. In April 2026 the four astronauts of Artemis II flew round the Moon, the first people to travel there since 1972.',
      ] },
      { title: 'What is still unknown', paras: [
        'In craters near the poles where sunlight never reaches, there is ice: in 2009 NASA’s LCROSS mission crashed a rocket stage into one and saw water in the cloud it threw up. How much ice those craters hold, and whether it is enough to be useful to people living there, is still being measured. It is one reason several countries are aiming their landers at the south pole.',
        'The giant collision explains most of what is known, but not everything. The Moon’s rocks match the Earth’s so closely that, in most versions of the story, it is hard to see why more of the other body did not show.',
      ] },
    ],
    sources: [
      { label: 'NASA, Earth’s Moon', url: 'https://science.nasa.gov/moon/' },
      { label: 'NASA, LCROSS impact data indicates water on the Moon (2009)', url: 'https://nssdc.gsfc.nasa.gov/planetary/text/lcross_pr_20091113.txt' },
    ],
  },

  pluto: {
    shows: 'A blue sky, on a world at about −230 °C. This is Pluto with the Sun behind it.', own: true,
    lead: 'The best known of the dwarf planets, small and cold, in the belt of icy worlds beyond Neptune. It has a heart-shaped plain of nitrogen ice, mountains of water ice and a thin blue haze.',
    temperature: { value: '−230 °C', note: 'About, on average, at the surface. NASA gives −232 °C.' },
    // JPL Horizons, 26 December 2026: Pluto is at 109.64° round from the Sun on 16 February 1930 and again in February 2178
    roundNote: 'The figure is for its path as it is today. The big planets’ pulls shift that a little, and the trip that began in 1930 takes 248.',
    picture: {
      src: '/img/learn/pluto-new-horizons.jpg', width: 1100, height: 1100,
      alt: 'The globe of Pluto: a large pale, smooth, heart-shaped plain on the right, dark reddish ground at the lower left, and cratered country round the rest.',
      caption: '<b data-k="photograph">A photograph, with the colours stretched.</b> Pluto on 14 July 2015, from NASA’s New Horizons spacecraft, which combined blue, red and infrared pictures. The colours are enhanced so that the differences between one kind of ground and another show up. The pale heart is Sputnik Planitia. Credit: NASA/Johns Hopkins University Applied Physics Laboratory/Southwest Research Institute.',
    },
    near: {
      src: '/img/learn/pluto-mountains-new-horizons-2015.jpg', width: 1100, height: 707,
      alt: 'Jagged mountains beside a smooth plain, seen at a low angle to the curved horizon, with thin layers of haze above.',
      caption: '<b data-k="photograph">A photograph.</b> Mountains up to 3,500 m high beside the ice plain Sputnik Planitia, taken by NASA’s New Horizons 15 minutes after its closest pass on 14 July 2015, looking back towards the Sun. The scene is 380 km across. Credit: NASA/Johns Hopkins University Applied Physics Laboratory/Southwest Research Institute.',
    },
    chapters: [
      { part: 'heart', title: 'The heart', paras: [
        'Until 2015 Pluto was a smudge of a few pixels. Then New Horizons flew past and showed more kinds of country than anyone had guessed. The pale plain is about 1,000 km across. It is called Sputnik Planitia, and it is a sheet of frozen nitrogen.',
        'The ground stained dark red is coloured by carbon-rich material, which forms when sunlight breaks down the methane in Pluto’s thin air. The outline in amber is where you are about to walk.',
      ] },
      { part: 'walk', title: 'Walk to the shore', paras: [
        'This strip of ground is about 80 km from top to bottom. Go sideways: over broken highlands, through mountains of water ice, and out on to the plain.',
      ] },
      { part: 'plain', title: 'The plain is turning over', paras: [
        'The plain is divided into cells, most of them 20 to 40 km across. A little warmth comes up from inside Pluto. The nitrogen rises in the middle of each cell and sinks at its edges, like very thick porridge on a very low heat.',
        'There is not one crater to be seen on it. New Horizons’ team worked out that the whole surface is made new about every 500,000 years, though it could be twice or half that.',
      ], from: [{ label: 'The cells: McKinnon and others, 2016', url: 'https://arxiv.org/abs/1903.05571' }] },
      { part: 'side', title: 'Look along the ground', paras: [
        'Farther south along the same shore, with the Sun low behind Pluto. The mountains stand up to 3,500 m high, and they are made of water ice, which at this cold is as hard as rock. Above them the haze lies in thin layers.',
      ] },
      { part: 'face', title: 'Two worlds, face to face', paras: [
        'Charon is half as wide as Pluto. Each keeps the same face to the other, so from one side of Pluto Charon hangs in the same place in the sky for ever, and from the other side it is never seen at all.',
        'The heart is on the side that faces away. Out on the middle of the plain, you would never know that Pluto had a great moon. That may be no accident: a heavy place would slowly swing round to lie on the line between the two.',
      ], from: [{ label: 'Where the heart lies: Nimmo and others, 2016', url: 'https://doi.org/10.1038/nature20148' }] },
      { part: 'year', title: 'Found less than one year ago, by its own count', paras: [
        'Pluto takes nearly 250 years to go once round the Sun. It was found in 1930, and will not be back where it was then until early in 2178.',
      ] },
      { title: 'What it is made of', paras: [
        'Pluto is 2,377 km across, about two-thirds the width of our Moon. Inside it is rock, probably with a core, under a thick mantle of water ice. The surface is a thin coat of more volatile ices: nitrogen, methane and carbon monoxide.',
        'Its path round the Sun is a long oval, tilted by 17° to the paths of the planets. From 1979 to 1999 it was nearer the Sun than Neptune was. The two never come close to one another, because they are locked in a pattern that keeps them apart.',
      ] },
      { title: 'How it was found and named', paras: [
        'Clyde Tombaugh found it on 18 February 1930 at the Lowell Observatory in Arizona, by comparing photographic plates taken a few nights apart in January and spotting a dot that had moved. Astronomers had been searching for a ninth planet, and for 76 years Pluto was counted as one.',
        'The name was suggested in March 1930 by Venetia Burney, an 11-year-old schoolgirl in Oxford, after the Roman god of the underworld. In 2006 the International Astronomical Union put Pluto in a new class, dwarf planets, because it has not cleared other bodies from its path.',
      ] },
      { title: 'Its five moons', paras: [
        'Pluto has five known moons. Charon, found in 1978, is about half its width, so large that the two circle a point in the space between them and not a point inside Pluto. The others are small and irregular: Styx, Nix, Kerberos and Hydra.',
      ] },
      { title: 'What is still unknown', paras: [
        'How the heart plain came to be, and why it lies where it does, is still argued. Its position suggests that something heavy lies under it, possibly a layer of liquid water. Whether Pluto has an ocean is not settled.',
        'New Horizons flew past at about 12,500 km on 14 July 2015, nine and a half years after it launched, and took only a few hours of close pictures. Nobody has been back, and about half of Pluto was photographed only at low resolution.',
      ] },
    ],
    sources: [
      { label: 'NASA, Pluto', url: 'https://science.nasa.gov/dwarf-planets/pluto/' },
      { label: 'NASA, New Horizons', url: 'https://science.nasa.gov/mission/new-horizons/' },
      { label: 'IAU, Definition of a planet (2006)', url: 'https://iauarchive.eso.org/news/pressreleases/detail/iau0603/' },
    ],
  },

  charon: {
    lead: 'The largest moon of Pluto, so big beside it that the two are called a double world, with a red cap at its north pole and a canyon that wraps round its middle.',
    picture: {
      src: '/img/learn/charon-new-horizons.jpg', width: 1100, height: 1100,
      alt: 'A grey globe with a rust-red cap at the top, a broad belt of cracked ground across its middle and craters scattered below.',
      caption: '<b data-k="photograph">A photograph, with the colours stretched.</b> Charon just before the closest approach of NASA’s New Horizons spacecraft on 14 July 2015. Blue, red and infrared pictures were combined, and the colours are enhanced to bring out differences in the ground. Credit: NASA/Johns Hopkins University Applied Physics Laboratory/Southwest Research Institute.',
    },
    near: {
      src: '/img/learn/charon-canyons-new-horizons-2015.jpg', width: 885, height: 980,
      alt: 'Cratered grey ground broken by a belt of deep canyons and cliffs, with a smoother plain below.',
      caption: '<b data-k="composite">A composite.</b> Canyons across Charon, with the plain Vulcan Planitia below them, from pictures taken by NASA’s New Horizons on 14 July 2015. The colour is added from a second camera and made stronger. Details down to about 0.8 km can be seen. Credit: NASA/Johns Hopkins University Applied Physics Laboratory/Southwest Research Institute.',
    },
    chapters: [
      { title: 'What it looks like up close', paras: [
        'Charon is a grey ball of ice, and it was expected to be dull. It is not. Round its middle runs a belt of cliffs and canyons, one of them, Serenity Chasma, several kilometres deep. South of the belt lies a smoother plain with far fewer craters, as if the surface had been renewed.',
        'The most striking thing is the dark red cap at the north pole. The leading explanation is that methane gas escaping from Pluto’s thin air is carried across the gap, freezes on Charon’s cold pole in the long winter, and is turned red by sunlight.',
      ] },
      { title: 'What it is made of', paras: [
        'Charon is 1,212 km across, a little over half the width of Pluto. Its density, 1.7 times that of water, says it is a mixture of about half ice and half rock. It holds about an eighth of Pluto’s mass, a bigger share than any other moon holds of its planet or dwarf planet.',
        'The two circle a point about 2,000 km from the centre of Pluto, outside it, in the space between them, and each keeps the same face to the other. Charon goes round once in 6.4 days, the same time Pluto takes to turn once, so from one side of Pluto it never rises or sets.',
      ] },
      { title: 'How it was found', paras: [
        'James Christy found Charon in 1978 at the United States Naval Observatory in Flagstaff, Arizona. He noticed that Pluto looked lumpy on his photographic plates, and that the lump moved round it. He named it Charon after the ferryman of the dead in Greek myth, and partly after his wife Charlene, so that it is said “Shar-on”.',
        'Its discovery let astronomers weigh Pluto for the first time. Pluto turned out to be far lighter than the early guesses, and much smaller than a planet.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'Only New Horizons, in July 2015. It passed Charon at about 27,000 km and photographed one hemisphere of it in detail.',
      ] },
      { title: 'What is still unknown', paras: [
        'The broad cracks round the middle are what would be expected if an ocean inside Charon froze and expanded. Whether it did, and when, is unknown. How the Pluto and Charon pair formed is also unsettled, though a great collision early in the history of the Solar System is the leading idea.',
      ] },
    ],
    sources: [
      { label: 'NASA, Charon', url: 'https://science.nasa.gov/dwarf-planets/pluto/moons/charon/' },
      { label: 'NASA, New Horizons', url: 'https://science.nasa.gov/mission/new-horizons/' },
    ],
  },

  ceres: {
    lead: 'The largest body in the asteroid belt and the only dwarf planet in the inner Solar System, a dark, cratered world.',
    picture: {
      src: '/img/learn/ceres-dawn.jpg', width: 1100, height: 1100,
      alt: 'A grey, round, heavily cratered world, with a small cluster of brilliant white spots inside one crater near the middle.',
      caption: '<b data-k="photograph">A photograph, stitched together from many.</b> Ceres from NASA’s Dawn spacecraft, a view centred on Occator crater, put together from pictures taken from about 385 km up. The bright spots are salt left behind by seeping brine. Credit: NASA/JPL-Caltech/UCLA/MPS/DLR/IDA.',
    },
    near: {
      src: '/img/learn/ceres-occator-dawn-2018.jpg', width: 1100, height: 1131,
      alt: 'Dark ground with several brilliant white patches, the largest crossed by thin dark cracks.',
      caption: '<b data-k="composite">A composite.</b> Bright salt deposits on the floor of Occator crater, taken by NASA’s Dawn spacecraft from as low as 34 km and laid over a slightly less sharp view. Published in 2018. Credit: NASA/JPL-Caltech/UCLA/MPS/DLR/IDA/PSI.',
    },
    shows: 'Something on Ceres was shining. A spacecraft had to go there to find out what.',
    own: true,
    chapters: [
      { part: 'closer', title: 'Coming closer', paras: [
        'NASA’s Dawn spacecraft reached Ceres in March 2015. On the way in, it could see that one spot on this dark world was far brighter than the rest.',
      ], dates: [
        ['25 January 2015, 237,000 km away', 'One bright dot. Ceres is only 43 dots wide in this picture, and already sharper than Hubble had seen it.'],
        ['19 February 2015, 46,000 km', 'The light is two lights, side by side in the same hollow.'],
        ['August or September 2015, 1,470 km', 'The hollow is a crater, Occator, 92 km wide. The lights are patches on its floor: one large, and a scatter of small ones.'],
      ] },
      { part: 'salt', title: 'It is salt', paras: [
        'It is mostly sodium carbonate, which is what washing soda is made of. Salty water came up through cracks in the crater’s floor. The water went off into space, and the salt stayed behind.',
      ], from: [{ label: 'De Sanctis and others, 2016', url: 'https://www.nature.com/articles/nature18290' }] },
      { part: 'below', title: 'Where the salt came from', paras: [
        'Ceres looks as dry as charcoal. But the way it pulled on Dawn as the spacecraft passed over shows that there is salty water about 40 km under this crater, in a pool hundreds of kilometres wide.',
        'Some of the salt is less than two million years old, which is very young for a world of this age. It may still be coming up.',
      ], from: [{ label: 'NASA, on the brine under Occator, 2020', url: 'https://www.jpl.nasa.gov/news/mystery-solved-bright-areas-on-ceres-come-from-salty-water-below/' }] },
      { part: 'mountain', title: 'One mountain, on its own', paras: [
        'Ahuna Mons is about 4 km high, with steep, streaked sides, and no other mountain on Ceres looks quite like it. It is thought to be a volcano that erupted salty slush, where the Earth’s erupt melted rock.',
      ] },
      { part: 'dates', title: 'A planet for fifty years', paras: [
        'Astronomers had been looking for a missing planet between Mars and Jupiter. Ceres was in the right place.',
      ], dates: [
        ['1 January 1801', 'Giuseppe Piazzi finds it from Palermo, in Sicily. He names it after the Roman goddess of the harvest, and it is called a planet.'],
        ['About 1850', 'So many more bodies have been found in the same region that it is called an asteroid.'],
        ['2006', 'It is round, but it shares its path with others. It gets a new name made for such worlds: a dwarf planet.'],
      ] },
      { part: 'face', title: 'The whole of it', paras: [
        'From a distance Ceres is a dull, dark ball, a little lighter than charcoal. Close up it is covered in craters, though with fewer big ones than expected, which suggests that its crust is soft enough to slump and flatten them over time.',
      ] },
      { title: 'What it is made of', paras: [
        'Ceres is about 940 km across and round, which is what puts it among the dwarf planets. It holds nearly two fifths of all the mass in the asteroid belt, though estimates differ because the belt’s total is uncertain. It is a mix of rock and ice, with clay-like minerals that need water to form, and it has ice just under the surface and in craters at the poles that never see the Sun.',
        'It takes 4.6 years to go round the Sun, in a path only slightly stretched, in the middle of the belt.',
      ] },
      { title: 'What is still unknown', paras: [
        'Dawn went into orbit round Ceres on 6 March 2015, and its fuel ran out in 2018. It is still there, and will stay in orbit for at least 20 years. How much brine is left below the surface, and whether it is warm enough to be of interest in the search for life, are still being worked out from Dawn’s measurements.',
      ] },
    ],
    sources: [
      { label: 'NASA, Occator on the edge of Ceres (PIA21078)', url: 'https://science.nasa.gov/photojournal/occator-on-ceres-limb/' },
      { label: 'NASA, Ceres, sharper than ever (PIA19172)', url: 'https://science.nasa.gov/photojournal/ceres-sharper-than-ever/' },
      { label: 'NASA, the bright spot has a dimmer companion (PIA19185)', url: 'https://science.nasa.gov/photojournal/bright-spot-on-ceres-has-dimmer-companion/' },
      { label: 'NASA, a closer look at Occator (PIA19889)', url: 'https://science.nasa.gov/photojournal/dawn-takes-a-closer-look-at-occator/' },
      { label: 'NASA, salty water below Occator (2020)', url: 'https://www.jpl.nasa.gov/news/mystery-solved-bright-areas-on-ceres-come-from-salty-water-below/' },
      { label: 'NASA, Ceres', url: 'https://science.nasa.gov/dwarf-planets/ceres/' },
      { label: 'Pitjeva and Pitjev, masses of the main asteroid belt and Kuiper belt (arXiv 1811.05191)', url: 'https://arxiv.org/abs/1811.05191' },
      { label: 'NASA/JPL Small-Body Database, Ceres (mass measured by Dawn)', url: 'https://ssd-api.jpl.nasa.gov/sbdb.api?sstr=1&phys-par=1' },
      { label: 'NASA, Dawn', url: 'https://science.nasa.gov/mission/dawn/' },
      { label: 'De Sanctis and others, Nature 536 (2016): bright carbonate deposits on Ceres', url: 'https://www.nature.com/articles/nature18290' },
    ],
  },

  vesta: {
    lead: 'The second largest body in the asteroid belt and the brightest, a battered, not quite round rock that is the source of many of the meteorites found on the Earth.',
    picture: {
      src: '/img/learn/vesta-dawn-2011.jpg', width: 900, height: 882,
      alt: 'A grey, battered, not quite round world covered in craters, with long grooves running round its middle.',
      caption: '<b data-k="photograph">A photograph.</b> Vesta on 24 July 2011, from NASA’s Dawn spacecraft at a distance of about 5,200 km. The long grooves run parallel to the equator. Credit: NASA/JPL-Caltech/UCLA/MPS/DLR/IDA.',
    },
    near: {
      src: '/img/learn/vesta-snowman-dawn-2011.jpg', width: 1100, height: 585,
      alt: 'Three round craters in a row, the largest at the bottom, on grooved and pitted grey ground.',
      caption: '<b data-k="photograph">A photograph.</b> Three craters nicknamed the Snowman, taken by NASA’s Dawn spacecraft on 24 July 2011 from about 5,200 km. The yellow bar is 15 km long. Credit: NASA/JPL-Caltech/UCLA/MPS/DLR/IDA.',
    },
    chapters: [
      { title: 'What it looks like', paras: [
        'Vesta is not round. It measures about 573 km by 557 km by 446 km, with a large dent at its south pole, where an impact once removed a great part of it. The dent is a basin named Rheasilvia, about 500 km across, nearly as wide as Vesta itself. A mountain rises from its centre to about 20 km, more than twice the height of Everest above sea level.',
        'The grooves round the middle are troughs, the longest several hundred kilometres, thought to be cracks formed by the great impacts. Elsewhere Vesta is covered in craters of every size.',
      ] },
      { title: 'What it is made of', paras: [
        'Unlike most asteroids, Vesta has a layered inside: a core of iron and nickel, a mantle of rock and a crust of volcanic rock. It was once hot enough to melt, and its crust is old lava that cooled early in the Solar System’s history.',
        'Its density is about 3.5 times that of water, as rock and metal together would be. It takes 3.6 years to go round the Sun.',
      ] },
      { title: 'How it was found', paras: [
        'The German astronomer Heinrich Olbers found it on 29 March 1807 in Bremen, the fourth asteroid to be found. His friend Carl Friedrich Gauss, who had worked out the orbit, was allowed to name it, and chose Vesta, the Roman goddess of the hearth.',
        'It is the brightest asteroid in the sky because its surface is pale and it is large. At its best it is just visible to the naked eye under a dark sky.',
      ] },
      { title: 'Spacecraft that have visited', paras: [
        'NASA’s Dawn spacecraft orbited Vesta from July 2011 to September 2012, then left for Ceres. It mapped the whole surface and measured Vesta’s gravity, which is how the layers inside were worked out.',
      ] },
      { title: 'Could it hit the Earth?', paras: [
        'Not in any way that can be foreseen. Vesta stays in the main belt, between Mars and Jupiter. But pieces of it have reached us. Chips knocked off by the impacts that made Rheasilvia and the older basin beside it drifted out of the belt, and a whole class of meteorites found on the Earth, the howardites, eucrites and diogenites, match Vesta’s rock so closely that they are thought to be its fragments.',
      ] },
    ],
    sources: [
      { label: 'NASA, Vesta', url: 'https://science.nasa.gov/solar-system/asteroids/4-vesta/' },
      { label: 'NASA, Dawn', url: 'https://science.nasa.gov/mission/dawn/' },
    ],
  },

  phobos: {
    lead: 'The larger and nearer of Mars’s two small moons, a lumpy, cratered rock that circles the planet three times a day and is slowly falling towards it.',
    picture: {
      src: '/img/learn/phobos-hirise-5800km.jpg', width: 1100, height: 1087,
      alt: 'A brown, lumpy, heavily cratered moon cut off by the edge of the frame, with a large crater at the lower right and long shallow grooves running across it.',
      caption: '<b data-k="photograph">A photograph, with processed colour.</b> Phobos on 23 March 2008, from the HiRISE camera on NASA’s Mars Reconnaissance Orbiter at a distance of about 5,800 km. The colours come from three bands of light and are not exactly what an eye would see. The big crater is Stickney. Credit: NASA/JPL-Caltech/University of Arizona.',
    },
    chapters: [
      { title: 'The crater that nearly broke it', paras: [
        'Phobos is shaped like a potato, about 27 km by 22 km by 18 km. The crater Stickney is about 9 km wide, nearly half the moon’s width, and the impact that made it must almost have broken Phobos apart. The streaks down its walls are landslides, although gravity here is less than a thousandth of the Earth’s.',
      ], view: {
        src: '/img/learn/phobos-stickney-2008.jpg', width: 2300, height: 1095,
        marks: [[69.5, 17, 'Limtoc'], [60, 60, 'Stickney'], [37, 20, 'Grooves']],
        alt: 'One end of a grey, battered moon against black space. A wide, shallow crater with streaked walls takes up the right-hand side, with a smaller, brighter crater inside it. Long parallel grooves run towards it from the left.',
        caption: '<b data-k="photograph">A photograph.</b> Stickney on 23 March 2008, from about 5,800 km away. The bright crater inside it is Limtoc. The smallest things to be seen are about 15 m across. Credit: <a href="https://science.nasa.gov/photojournal/phobos-from-5800-kilometers/">NASA/JPL-Caltech/University of Arizona</a>, cropped, with black added at the right.',
      } },
      { title: 'The grooves', paras: [
        'Long shallow grooves run across the moon, some of them lines of small craters. Many seem to lead back to Stickney, but close study by the Mars Express spacecraft suggests that they have nothing to do with it.',
        'What made them is still argued. They may be cracks opened by the pull of Mars, or the marks of debris thrown up when rocks hit Mars itself.',
        'Phobos is dark, reflecting only about 7 per cent of the light that falls on it.',
      ], view: {
        src: '/img/learn/phobos-grooves-2008.jpg', width: 1600, height: 1200,
        alt: 'The upper edge of a grey moon in low sunlight. Bands of deep parallel grooves run diagonally down from the dark horizon, crossed by small round craters.',
        caption: '<b data-k="photograph">A photograph.</b> Another part of the same picture, where the Sun is low and the grooves fill with shadow. Credit: <a href="https://science.nasa.gov/photojournal/phobos-from-5800-kilometers/">NASA/JPL-Caltech/University of Arizona</a>, cropped.',
      } },
      { title: 'What it is made of', paras: [
        'Its density is 1.87 times that of water, too low for solid rock. It is probably a loose pile of rubble, with a good deal of empty space inside.',
        'Phobos is only about 6,000 km above Mars’s surface, closer to its planet than any other moon in the Solar System. It goes round in 7 hours and 39 minutes, faster than Mars turns, so from Mars it rises in the west and sets in the east, and does so about three times in a Martian day.',
      ] },
      { title: 'How it was found and named', paras: [
        'The American astronomer Asaph Hall found both moons of Mars at the United States Naval Observatory in Washington, Deimos on 12 August 1877 and Phobos six nights later, on 18 August. Stickney was named for his wife, Angeline Stickney, who had urged him to keep searching.',
        'The names are Greek for fear, which is Phobos, and dread, which is Deimos. They were suggested by Henry Madan, a schoolmaster at Eton. In Greek myth they were the sons of Ares, the god of war, whom the Romans knew as Mars.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'Mariner 9 saw it in 1971 and the Viking orbiters photographed it closely in the 1970s. The European Mars Express has passed near it many times since 2004. Two Soviet probes sent to it in 1988 both failed.',
        'Japan’s Martian Moons eXploration mission, MMX, launched on 20 October 2026. It is meant to land on Phobos, collect at least 10 grams of ground, and return it to the Earth in about 2031.',
      ] },
      { title: 'What is still unknown', paras: [
        'Where Phobos came from. One idea is that it is an asteroid captured by Mars. Another is that it formed from debris thrown up by a huge impact on Mars. The rock is the test: asteroid rock and Martian rock look different in a laboratory, which is one reason to bring a sample back.',
        'Mars’s pull is dragging Phobos inwards by about 2 metres a century. In some tens of millions of years it will either crash onto Mars or be torn apart into a ring.',
      ] },
    ],
    sources: [
      { label: 'NASA, Phobos', url: 'https://science.nasa.gov/mars/moons/phobos/' },
      { label: 'JAXA, Martian Moons eXploration', url: 'https://www.mmx.jaxa.jp/en/' },
      { label: 'NASA Image and Video Library, PIA10369', url: 'https://images.nasa.gov/details/PIA10369' },
    ],
  },

  deimos: {
    lead: 'The smaller and farther of Mars’s two moons, a smooth-looking little rock that hangs in the Martian sky for days at a time.',
    picture: {
      src: '/img/learn/deimos-mro-2009.jpg', width: 1100, height: 564,
      alt: 'Two views of the same small, pale, egg-shaped moon on black, with a few craters and a scale bar of 2 kilometres.',
      caption: '<b data-k="composite">A composite: two photographs, with processed colour.</b> Deimos from the HiRISE camera on NASA’s Mars Reconnaissance Orbiter, in February 2009, in two different lights about five and a half hours apart, with a scale bar of 2 km. The colours are processed and are not exactly what an eye would see. Credit: NASA/JPL-Caltech/University of Arizona.',
    },
    chapters: [
      { title: 'What it looks like up close', paras: [
        'Deimos is about 15 km by 12 km by 10 km, roughly half the size of Phobos, with a smoother look. It has craters, but many are half-buried. A blanket of dust and loose rock, perhaps tens of metres deep, seems to have filled them in.',
        'In this picture rims stand out of the dust like rings, and boulders 10 to 30 m across lie where they came to rest.',
      ], view: {
        src: '/img/learn/deimos-viking-1977.jpg', width: 1060, height: 986,
        alt: 'Smooth grey ground with the faint rings of buried craters, a few sharp small craters, and scattered boulders with black shadows.',
        caption: '<b data-k="photograph">A photograph.</b> The ground on Deimos on 15 October 1977, from NASA’s Viking 2 orbiter, 30 km away. It is about 1.5 km across. The rows of small black dots are marks made by the camera. Credit: <a href="https://nssdc.gsfc.nasa.gov/imgcat/html/object_page/vo2_423b63.html">NASA</a>.',
      } },
      { title: 'What it is made of', paras: [
        'Its density, 1.47 times that of water, is lower than Phobos’s, so it is probably loose rubble held together by weak gravity, with more empty space than rock.',
        'It circles Mars at 23,500 km, taking 30.3 hours for each trip. That is only a little longer than a Martian day, so from the ground Deimos moves very slowly. It takes about two and a half days to cross the sky from rising in the east to setting in the west, and from Mars it looks like a bright star, not a disc.',
      ] },
      { title: 'How it was found', paras: [
        'Asaph Hall found it on 12 August 1877 at the United States Naval Observatory in Washington. He had been searching for weeks. He found Phobos six nights later. The name is Greek for dread. Henry Madan, a schoolmaster at Eton, suggested the names of both moons.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'The Viking orbiters photographed Deimos closely in 1977, and Mars Express and the Mars Reconnaissance Orbiter have taken pictures since. No spacecraft has landed on it. Japan’s MMX mission, which launched on 20 October 2026 to bring back a sample from Phobos, is also meant to pass close to Deimos.',
      ] },
      { title: 'What is still unknown', paras: [
        'Where it came from, as with Phobos: a captured asteroid or the leftovers of an impact on Mars. Unlike Phobos, it is not falling in. It is a little beyond the distance at which a moon goes round in exactly one Martian day, so Mars’s tides push it very slowly outwards.',
      ] },
    ],
    sources: [
      { label: 'NASA, Deimos', url: 'https://science.nasa.gov/mars/moons/deimos/' },
      { label: 'JAXA, Martian Moons eXploration', url: 'https://www.mmx.jaxa.jp/en/' },
      { label: 'NASA Image and Video Library, PIA11826', url: 'https://images.nasa.gov/details/PIA11826' },
    ],
  },

  mimas: {
    lead: 'A small, icy moon of Saturn with one enormous crater, a third of its width across, that makes it one of the most recognisable worlds in the Solar System.',
    picture: {
      src: '/img/learn/mimas-cassini-2010.jpg', width: 1100, height: 1100,
      alt: 'A grey, round, heavily cratered moon with one very large crater with a central peak on the right-hand side.',
      caption: '<b data-k="photograph">A photograph, a mosaic of several.</b> Mimas in February 2010, put together from six pictures by NASA’s Cassini spacecraft. The big crater on the right is Herschel. Credit: NASA/JPL-Caltech/Space Science Institute.',
    },
    chapters: [
      { title: 'What it looks like up close', paras: [
        'Mimas is almost wholly covered in craters, but one dominates. Herschel is about 130 km wide, a third of the moon’s width, with steep walls and a central peak that rises about 6 km. It is so large for its host that the impact that made it very nearly broke Mimas apart.',
        'The rest of the surface is pitted with smaller craters of every age, one on top of another.',
      ] },
      { title: 'What it is made of', paras: [
        'Mimas is 396 km across, the smallest round moon of Saturn. Its density, 1.15 times that of water, is barely more than ice, so it is nearly all water ice with only a little rock.',
        'It circles Saturn at 186,000 km, closer than any of the other big moons, taking 22.6 hours. Its pull keeps the Cassini Division clear. A particle in the inner edge of that gap would go round Saturn twice for each of Mimas’s trips, so it would be tugged at the same point every time, and thrown out of its orbit.',
      ] },
      { title: 'How it was found', paras: [
        'William Herschel found it on 17 September 1789 with his great 40-foot telescope, a few weeks after he had found Enceladus. His son John Herschel proposed the names of Saturn’s moons from Greek myth in 1847, including Mimas, one of the giants.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'Voyager 1 and 2 photographed it in 1980 and 1981. Cassini flew by many times between 2004 and 2017, passing closest, at about 9,500 km, on 13 February 2010.',
      ] },
      { title: 'What is still unknown', paras: [
        'Mimas wobbles as it orbits, and in 2024 a study of its wobble, using Cassini measurements, concluded that the moon may have an ocean 20 to 30 km under its ice that formed only 5 to 15 million years ago. That would be a surprise, since the surface shows no sign of one, and the idea is still being tested.',
      ] },
    ],
    sources: [
      { label: 'NASA, Mimas', url: 'https://science.nasa.gov/saturn/moons/mimas/' },
      { label: 'Lainey and others, Nature 626 (2024): a recently formed ocean inside Saturn’s moon Mimas', url: 'https://www.nature.com/articles/s41586-023-06975-9' },
    ],
  },

  iapetus: {
    lead: 'A moon of Saturn with one side as dark as coal and the other as bright as snow, and a ridge round its equator that makes it look like a walnut.',
    picture: {
      src: '/img/learn/iapetus-cassini-2009.jpg', width: 1100, height: 539,
      alt: 'Two round views of the same moon side by side: the left one almost entirely dark brown, the right one pale cream with scattered dark craters.',
      caption: '<b data-k="composite">A composite: two processed photographs.</b> Iapetus from NASA’s Cassini spacecraft: its dark side on the left and its bright side on the right. Credit: NASA/JPL/Space Science Institute.',
    },
    chapters: [
      { title: 'What it looks like up close', paras: [
        'One side of Iapetus, the side that leads as it goes round Saturn, is dark brown. It is called Cassini Regio. The other side is pale, and the two meet in a ragged line, with the bright side about ten times as reflective as the dark.',
        'Round the equator runs a ridge, about 1,300 km long and in places up to 20 km high, which gives the moon its walnut shape. Nobody knows for certain how it formed.',
      ] },
      { title: 'What it is made of', paras: [
        'Iapetus is 1,469 km across, the third largest of Saturn’s moons. Its density, 1.09 times that of water, shows that it is nearly all water ice.',
        'The dark colour is probably a coating. Dust from Phoebe, a dark outer moon, spirals inward and falls on the side that leads. The dark dust absorbs sunlight and warms, ice evaporates off the warm patches and freezes again on the bright ground, which darkens the one and brightens the other until the contrast is as sharp as it is.',
        'Iapetus is a long way out, 3.56 million km from Saturn, and takes 79.3 days to go round, in a path tilted away from the plane of the rings.',
      ] },
      { title: 'How it was found', paras: [
        'Giovanni Domenico Cassini found it on 25 October 1671 at the Paris Observatory. He noticed that he could see it only when it was on the western side of Saturn, and guessed that one side was darker than the other. It was not photographed in detail until the Voyager spacecraft in 1980 and 1981, and then Cassini.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'Voyager 1 and 2 saw it from afar. The Cassini spacecraft, named after the discoverer, flew close to it on 10 September 2007, its only close approach, and photographed the dark and bright sides and the ridge.',
      ] },
      { title: 'What is still unknown', paras: [
        'What made the ridge is not settled. One idea is that Iapetus once spun much faster, and the ridge is a relic of that. Another is that a ring of debris around Iapetus fell to its equator. Neither is generally accepted.',
      ] },
    ],
    sources: [
      { label: 'NASA, Iapetus', url: 'https://science.nasa.gov/saturn/moons/iapetus/' },
      { label: 'NASA Image and Video Library, PIA11690', url: 'https://images.nasa.gov/details/PIA11690' },
    ],
  },

  miranda: {
    lead: 'The smallest and innermost of the five big moons of Uranus, with a patchwork surface of grooves, ridges and cliffs unlike any other moon.',
    picture: {
      src: '/img/learn/miranda-voyager2-1986.jpg', width: 571, height: 574,
      alt: 'A grey, round moon crossed by a patchwork of ridged and grooved ground, with a band of grooved, striped ground on the left, a bright chevron at the bottom and craters scattered over the rest.',
      caption: '<b data-k="photograph">A photograph.</b> Miranda on 24 January 1986, from NASA’s Voyager 2 spacecraft. Voyager passed closer to Miranda than to any other moon of Uranus. Only the south, which was lit by the Sun, was seen. Credit: NASA/JPL-Caltech.',
    },
    near: {
      src: '/img/learn/miranda-verona-voyager2-1986.jpg', width: 1016, height: 1002,
      alt: 'Ridges, grooves and a great bright cliff face falling into black shadow.',
      caption: '<b data-k="photograph">A photograph in black and white.</b> Verona Rupes, the great cliff below and right of centre, taken by NASA’s Voyager 2 on 24 January 1986 from 36,250 km. This is the only view of it, at a slant, so its height is not well known: estimates run from 5 to 20 km. Credit: NASA/JPL.',
    },
    chapters: [
      { title: 'What it looks like up close', paras: [
        'Miranda looks as though it has been broken up and put back together. Old, cratered ground sits beside younger ground cut by ridges and grooves, and three huge oval patches, called coronae, are marked with bands of parallel stripes and a bright chevron. Cliffs and canyons cut the surface, and one cliff, Verona Rupes, may be as much as 20 km high, possibly the tallest cliff known in the Solar System.',
        'Nothing like this was expected on a moon only 470 km across. A body that small should have frozen solid soon after it formed, and kept its old, cratered face.',
      ] },
      { title: 'What it is made of', paras: [
        'Miranda is 472 km across, about a seventh of the width of our Moon. Its density, 1.18 times that of water, means it is mostly water ice with some rock.',
        'It goes round Uranus in 1.4 days at 129,900 km, in a path that is tilted by 4.4° to the planet’s equator, more than the other big moons. That tilt, and the patchwork surface, may be left over from a time when Miranda was pulled and warmed by a clash of orbits with its neighbours.',
      ] },
      { title: 'How it was found', paras: [
        'The Dutch-American astronomer Gerard Kuiper found it on 16 February 1948 at the McDonald Observatory in Texas, nearly a century after Lassell found Ariel and Umbriel. He named it after the daughter of Prospero in Shakespeare’s play The Tempest, in keeping with the names that John Herschel had given to the earlier moons, from Shakespeare and from Alexander Pope.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'Only Voyager 2, on 24 January 1986. Because Uranus is tipped over on its side, in 1986 the south pole pointed at the Sun and the north was in darkness, so only Miranda’s southern half was photographed.',
      ] },
      { title: 'What is still unknown', paras: [
        'How the patchwork formed. One idea is that Miranda was shattered by an impact and pulled itself back together. Another is that the inside was warmed by tides and rose in blobs, forming the coronae. Half the moon has never been seen. A future mission to Uranus, which the most recent American survey of planetary science ranked first among new large missions, would give a second look.',
      ] },
    ],
    sources: [
      { label: 'NASA, Miranda', url: 'https://science.nasa.gov/uranus/moons/miranda/' },
      { label: 'NASA Image and Video Library, PIA18185', url: 'https://images.nasa.gov/details/PIA18185' },
    ],
  },

  ariel: {
    lead: 'The brightest of the big moons of Uranus, an icy world scored with long canyons whose smooth floors suggest that ice once flowed across them.',
    picture: {
      src: '/img/learn/ariel-voyager2-1986.jpg', width: 845, height: 650,
      alt: 'The curved edge of a pinkish-grey moon, with bright patches, craters and long straight valleys running across it.',
      caption: '<b data-k="photograph">A photograph, in colour.</b> Part of Ariel on 24 January 1986, from NASA’s Voyager 2 spacecraft. The straight valleys are fault canyons, and the ground between them is cratered. Credit: NASA/JPL.',
    },
    chapters: [
      { title: 'What it looks like up close', paras: [
        'Ariel has fewer big craters than its neighbours, which means its surface is younger, with older ground resurfaced. Canyons cross it for hundreds of kilometres, several kilometres deep and with flat floors that look as though soft ice, or a slush of ice and ammonia, has welled up and spread.',
        'Voyager 2 photographed only the half that faced the Sun in 1986, mostly the south.',
      ] },
      { title: 'What it is made of', paras: [
        'Ariel is 1,158 km across, about a third of the width of our Moon. Its density, 1.54 times that of water, is a mixture of ice and rock in roughly equal parts.',
        'It goes round Uranus in 2.5 days at 190,900 km, in the plane of the planet’s equator.',
      ] },
      { title: 'How it was found', paras: [
        'The English brewer and astronomer William Lassell found it on 24 October 1851, with a telescope he built himself, and found Umbriel the same year. John Herschel named them in 1852 after spirits from the poetry of Alexander Pope. Ariel is also a spirit in Shakespeare’s The Tempest.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'Only Voyager 2, on 24 January 1986, which passed Ariel at about 127,000 km.',
      ] },
      { title: 'What is still unknown', paras: [
        'What the canyon floors are made of, how recently they were resurfaced, and whether any warmth is left inside. The north has not been seen at all.',
      ] },
    ],
    sources: [
      { label: 'NASA, Ariel', url: 'https://science.nasa.gov/uranus/moons/ariel/' },
      { label: 'NASA Image and Video Library, PIA00041', url: 'https://images.nasa.gov/details/PIA00041' },
    ],
  },

  umbriel: {
    lead: 'The darkest of the big moons of Uranus, an old, heavily cratered ball of ice with one mysterious bright ring.',
    picture: {
      src: '/img/learn/umbriel-voyager2-1986.jpg', width: 400, height: 400,
      alt: 'A dark grey, round moon thickly covered in craters, with a small bright patch on the top edge.',
      caption: '<b data-k="photograph">A photograph.</b> Umbriel on 24 January 1986, from NASA’s Voyager 2 spacecraft, the most detailed picture of it. The small bright patch at the top edge is the bright ring. Credit: NASA/JPL.',
    },
    chapters: [
      { title: 'What it looks like up close', paras: [
        'Umbriel is a dull, dark world that reflects less light than any of the other four big moons of Uranus, and it is thickly covered in old craters. That suggests little has changed on it since the early Solar System.',
        'The exception is a bright ring about 140 km across, thought to lie on the floor of a crater called Wunda, near the edge of the picture. Nobody knows what the bright material is.',
      ] },
      { title: 'What it is made of', paras: [
        'Umbriel is 1,169 km across. Its density, 1.52 times that of water, says it is roughly half ice and half rock. It goes round Uranus in 4.1 days at 266,000 km.',
      ] },
      { title: 'How it was found', paras: [
        'William Lassell found it on 24 October 1851 in England, on the same night as Ariel, and John Herschel named it in 1852 after a gloomy sprite in a poem by Alexander Pope.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'Only Voyager 2, on 24 January 1986, which saw only its southern half.',
      ] },
      { title: 'What is still unknown', paras: [
        'Why it is so much darker than Ariel, though the two are about the same size, and what the bright ring is made of.',
      ] },
    ],
    sources: [
      { label: 'NASA, Umbriel', url: 'https://science.nasa.gov/uranus/moons/umbriel/' },
      { label: 'NASA Image and Video Library, PIA00040', url: 'https://images.nasa.gov/details/PIA00040' },
    ],
  },

  titania: {
    lead: 'The largest moon of Uranus, a world of ice and rock marked by a canyon system and covered in craters.',
    picture: {
      src: '/img/learn/titania-voyager2-1986.jpg', width: 784, height: 560,
      alt: 'A pale grey, round moon with bright streaks and many circular craters, and a long curved valley near its right edge.',
      caption: '<b data-k="photograph">A photograph in black and white.</b> Titania on 24 January 1986, from NASA’s Voyager 2 spacecraft at a distance of about 500,000 km. A long canyon curves near the right-hand edge. Credit: NASA/JPL.',
    },
    chapters: [
      { title: 'What it looks like up close', paras: [
        'Titania is covered in craters, with a few big ones, and cut by canyons. The longest, Messina Chasmata, runs for about 1,500 km, which shows that the crust has stretched and cracked as the inside changed.',
        'This is the sharpest picture of Titania there is. Low sunlight picks out the valleys.',
      ], view: {
        src: '/img/learn/titania-valleys-1986.jpg', width: 600, height: 700,
        alt: 'The sunlit half of a grey, cratered moon. Near the edge of the night side, branching valleys with bright walls run down it.',
        caption: '<b data-k="photograph">A photograph.</b> Titania on 24 January 1986, from NASA’s Voyager 2 spacecraft. Credit: <a href="https://images.nasa.gov/details/PIA00039">NASA/JPL</a>, cropped.',
      } },
      { title: 'What it is made of', paras: [
        'Titania is 1,578 km across, a little under half the width of our Moon, and the eighth largest moon in the Solar System. Its density, 1.65 times that of water, says it is about half ice and half rock.',
        'It goes round Uranus in 8.7 days at 436,000 km.',
      ] },
      { title: 'How it was found', paras: [
        'William Herschel found it on 11 January 1787, along with Oberon, only six years after he had found Uranus itself. It was John Herschel, his son, who named them, in 1852, after the king and queen of the fairies in Shakespeare’s A Midsummer Night’s Dream.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'Only Voyager 2, on 24 January 1986, from about 365,000 km.',
      ] },
      { title: 'What is still unknown', paras: [
        'Whether it has kept any warmth, and whether a liquid layer lies deep inside. Voyager’s pictures cover only the southern half.',
      ] },
    ],
    sources: [
      { label: 'NASA, Titania', url: 'https://science.nasa.gov/uranus/moons/titania/' },
      { label: 'NASA Image and Video Library, PIA01979', url: 'https://images.nasa.gov/details/PIA01979' },
    ],
  },

  oberon: {
    lead: 'The outermost of the five big moons of Uranus, an old, heavily cratered world whose crater floors are dark and whose bright rays mark fresh impacts.',
    picture: {
      src: '/img/learn/oberon-voyager2-1986.jpg', width: 500, height: 500,
      alt: 'A pale, pinkish-grey, round moon thickly covered in craters, some with bright rays spreading from them and some with dark floors.',
      caption: '<b data-k="photograph">A photograph, in colour.</b> Oberon on 24 January 1986, from NASA’s Voyager 2 spacecraft. Several large craters have bright rays, and some have dark floors. Credit: NASA/JPL.',
    },
    chapters: [
      { title: 'What it looks like up close', paras: [
        'Oberon is crowded with craters, which marks it as old. Several have bright rays of fresh ice thrown out around them, and some have floors that are dark, as though a dark material had risen from below and filled them.',
      ] },
      { title: 'What it is made of', paras: [
        'Oberon is 1,523 km across. Its density, 1.66 times that of water, says it is about half ice and half rock. It is the farthest of the five from Uranus, at 583,500 km, and goes round once in 13.5 days.',
      ] },
      { title: 'How it was found', paras: [
        'William Herschel found it on 11 January 1787, on the same night as Titania. John Herschel named it in 1852 after the king of the fairies in A Midsummer Night’s Dream.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'Only Voyager 2, on 24 January 1986, which photographed it from about 470,000 km. The picture on this page is from its closest approach. Nobody has seen Oberon any better since.',
      ] },
      { title: 'What is still unknown', paras: [
        'What the dark material on the crater floors is, and whether it came from inside Oberon or from outside it. The northern half has never been seen.',
      ] },
    ],
    sources: [
      { label: 'NASA, Oberon', url: 'https://science.nasa.gov/uranus/moons/oberon/' },
      { label: 'NASA Image and Video Library, PIA00034', url: 'https://images.nasa.gov/details/PIA00034' },
    ],
  },

  hyperion: {
    lead: 'A small moon of Saturn shaped like a battered sponge, which tumbles chaotically as it goes round and is full of holes.',
    picture: {
      src: '/img/learn/hyperion-cassini-2005.jpg', width: 1024, height: 1024,
      alt: 'A lumpy moon the shape of a potato, riddled with deep, sharp-edged holes so that it looks like a sponge, with one huge shallow crater across its face.',
      caption: '<b data-k="photograph">A photograph, with the colours changed.</b> Hyperion from NASA’s Cassini spacecraft on 26 September 2005, from about 62,000 km. The moon’s reddish colour was toned down and small differences in colour made stronger. Credit: NASA/JPL/Space Science Institute.',
    },
    chapters: [
      { title: 'A moon like a sponge', paras: [
        'Hyperion is the most unusual-looking moon of Saturn. It is not round, but lumpy, about 360 km by 260 km by 205 km, and covered in deep, sharp-edged craters that give it the look of a sea sponge.',
      ], view: {
        src: '/img/learn/hyperion-pits-2005.jpg', width: 2560, height: 1219, marks: [[58, 55, 'Dark floor'], [40, 38, 'Bright rim']],
        alt: 'Pale, smoothly folded ground covered in shallow bowls joined by thin bright ridges, with black patches in the bottoms of some. The edge of the moon curves away into black space at the left.',
        caption: '<b data-k="photograph">A photograph.</b> Hyperion on 26 September 2005, the day NASA’s Cassini spacecraft passed about 500 km above it. It is part of a mosaic of five. Credit: <a href="https://science.nasa.gov/photojournal/hyperions-unusual-craters/">NASA/JPL/Space Science Institute</a>, cropped and reduced in size.',
      } },
      { title: 'Why it has holes', paras: [
        'The moon is so loose, and so full of empty space, that a falling rock does not throw out much debris. It punches in and packs the material down, leaving a deep hole.',
        'Dark material has collected on the crater floors. It may be only tens of metres deep, because small craters in it have dug down to brighter ground.',
      ], view: {
        src: '/img/learn/hyperion-dark-floors-2005.jpg', width: 985, height: 940, flip: true,
        alt: 'Pale ground with two large rough-walled craters in the middle and, below them, several craters with flat black floors.',
        caption: '<b data-k="photograph">A photograph.</b> Another part of the same mosaic. Credit: <a href="https://science.nasa.gov/photojournal/hyperions-unusual-craters/">NASA/JPL/Space Science Institute</a>, cropped.',
      } },
      { title: 'What it is made of', paras: [
        'Hyperion’s density, 0.54 times that of water, is lower than ice. It must therefore be mostly ice with a great deal of empty space inside, perhaps two-fifths of its volume.',
        'It tumbles. Its axis of spin wobbles chaotically, so that nobody can predict which way it will be pointing years ahead. It was the first moon found to behave like this. It goes round Saturn every 21.3 days at 1.48 million km, in a path stretched enough that its distance changes by about a tenth, locked in step with Titan: it goes round three times for every four of Titan’s trips.',
      ] },
      { title: 'How it was found', paras: [
        'William Bond and his son George Bond found it on 16 September 1848 at Harvard College Observatory in Massachusetts, and William Lassell found it independently two days later in England. John Herschel had suggested names from Greek myth for Saturn’s moons, and Hyperion was one of the Titans, a brother of Cronus.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'Voyager 2 saw it in 1981, and its tumbling was worked out afterwards. The Cassini spacecraft flew past it several times, the closest, in September 2005, at about 500 km.',
      ] },
      { title: 'What is still unknown', paras: [
        'How such a loose, porous body could form and survive. One idea is that Hyperion is a piece of a larger moon that was broken up long ago.',
      ] },
    ],
    sources: [
      { label: 'NASA, Hyperion', url: 'https://science.nasa.gov/saturn/moons/hyperion/' },
      { label: 'NASA Image and Video Library, PIA12748', url: 'https://images.nasa.gov/details/PIA12748' },
    ],
  },

  eros: {
    lead: 'A long, peanut-shaped asteroid that passes inside the orbit of Mars, and the first asteroid that a spacecraft orbited and then landed on.',
    picture: {
      src: '/img/learn/eros-near-2000.jpg', width: 760, height: 838,
      alt: 'A grey, elongated, cratered rock with a saddle-shaped dip in the middle, lit from the right against black.',
      caption: '<b data-k="photograph">A photograph, stitched together from many.</b> The northern half of Eros, put together from pictures taken by NASA’s NEAR Shoemaker spacecraft in 2000. The dip in the middle is the saddle. Credit: NASA/JPL/JHUAPL.',
    },
    chapters: [
      { title: 'What it looks like', paras: [
        'Eros is shaped like a bent loaf, about 34 km long and 11 km wide, and it turns end over end every five hours and 16 minutes. A broad dip, the saddle, bends it in the middle. The surface is covered in craters, the largest, Himeros, about 11 km across, and in loose boulders and a layer of fine dust.',
      ] },
      { title: 'Boulders and dust', paras: [
        'From 700 m up the ground is dust and broken rock. The large rock with the long shadow is 7.4 m across.',
        'NEAR Shoemaker found that the dust is not evenly spread. It has settled in pools in the low places, with flat floors, and the high ground is scoured clean.',
      ], view: {
        src: '/img/learn/eros-700m-2001.jpg', width: 492, height: 362,
        alt: 'Grey gravelly ground scattered with angular rocks. Two large boulders near the lower left throw black shadows.',
        caption: '<b data-k="photograph">A photograph.</b> About 33 m of Eros on 12 February 2001, from NASA’s NEAR Shoemaker spacecraft on its way down. Credit: <a href="https://science.nasa.gov/photojournal/final-eros-images-range-700-meters-2300-feet/">NASA/JPL/JHUAPL</a>.',
      } },
      { title: 'What it is made of', paras: [
        'Eros is made of rock, a stony asteroid of the kind that is common among the near-Earth asteroids. It is one of the largest of them. It is not a pile of rubble, as some asteroids are: its ridges and grooves run across the whole body, which suggests that it is one solid piece, cracked but not shattered.',
        'It takes 1.76 years to go round the Sun, at an average of 1.46 au, in a path stretched enough to take it from just outside the Earth’s orbit to a little beyond Mars’s.',
      ] },
      { title: 'How it was found', paras: [
        'Gustav Witt in Berlin and Auguste Charlois in Nice found it independently on the same night, 13 August 1898. It was the first near-Earth asteroid to be found. It was named after the Greek god of love.',
        'Because it comes close, Eros was one of the best ways to measure the distance to the Sun. Astronomers watched it in 1900 to 1901 and again in 1930 to 1931 and used the shift in its position against the stars to work out the size of the Solar System.',
      ] },
      { title: 'Spacecraft that have visited', paras: [
        'NASA’s NEAR Shoemaker spacecraft flew past Eros in December 1998, went into orbit round it on 14 February 2000, and spent a year mapping it. On 12 February 2001 it came down gently on the surface, though it was never designed to land, and went on sending signals for about two weeks. It was the first landing on an asteroid.',
        'This is the last picture it sent, from 120 m up. The lines at the bottom are where the signal stopped, as the spacecraft touched the ground.',
      ], view: {
        src: '/img/learn/eros-last-picture-2001.jpg', width: 492, height: 392, flip: true,
        alt: 'Close view of grey dust and pebbles below part of a large rock. The bottom quarter of the picture is only vertical streaks.',
        caption: '<b data-k="photograph">A photograph.</b> About 6 m of Eros on 12 February 2001. The part of the rock that shows at the top is 4 m across. Credit: <a href="https://science.nasa.gov/photojournal/final-eros-images-last-closest-image-of-eros/">NASA/JPL/JHUAPL</a>.',
      } },
      { title: 'Could it hit the Earth?', paras: [
        'Not in the foreseeable future. Eros’s orbit does not cross the Earth’s, and it never comes closer than about 22 million km, which is about 57 times the distance to the Moon.',
      ] },
    ],
    sources: [
      { label: 'NASA, 433 Eros', url: 'https://science.nasa.gov/solar-system/asteroids/433-eros/' },
      { label: 'NASA, NEAR Shoemaker', url: 'https://science.nasa.gov/mission/near-shoemaker/' },
      { label: 'NASA Image and Video Library, PIA02923', url: 'https://images.nasa.gov/details/PIA02923' },
    ],
  },

  ida: {
    lead: 'A long, battered asteroid in the main belt, and the first asteroid found to have a moon of its own.',
    picture: {
      src: '/img/learn/ida-dactyl-galileo-colour.jpg', width: 706, height: 524,
      alt: 'A long, lumpy, cratered rock in pale tan, with a tiny round moon to its right.',
      caption: '<b data-k="photograph">A photograph, with the colours stretched.</b> Ida and its small moon Dactyl, the dot on the right, from NASA’s Galileo spacecraft on 28 August 1993, from about 10,500 km. To the eye Ida would look mostly grey. Credit: NASA/JPL. Cropped.',
    },
    chapters: [
      { title: 'What it looks like', paras: [
        'Ida is about 60 km long and 25 km wide, shaped like a lumpy loaf, and thickly covered in craters. Its surface is a layer of loose dust and broken rock, and a few huge boulders lie on it. It spins once every 4.6 hours.',
        'Its crater count, which grows with age, suggests that its surface is a billion years old or more, older than that of Gaspra.',
      ] },
      { title: 'What it is made of', paras: [
        'Ida is a stony asteroid and belongs to the Koronis family, a group of asteroids that are probably the pieces of a larger body broken up by a collision long ago. It goes round the Sun in 4.8 years at 2.86 au, in the main belt.',
      ] },
      { title: 'How it was found', paras: [
        'The Austrian astronomer Johann Palisa found it on 29 September 1884 in Vienna. It is named after Mount Ida in Crete, where, in Greek myth, a nymph named Ida nursed the infant Zeus.',
      ] },
      { title: 'Spacecraft that have visited', paras: [
        'NASA’s Galileo spacecraft, on its way to Jupiter, passed Ida on 28 August 1993 at about 2,400 km. Months later, Ann Harch, a member of the Galileo imaging team, spotted a small object beside Ida in the pictures. It was Dactyl, a moon about 1.4 km across, the first confirmed moon of an asteroid. It is named after the Dactyls, mythical beings who lived on Mount Ida.',
      ] },
      { title: 'Could it hit the Earth?', paras: [
        'No. Ida stays in the main belt, well beyond Mars.',
      ] },
    ],
    sources: [
      { label: 'NASA, 243 Ida', url: 'https://science.nasa.gov/solar-system/asteroids/243-ida/' },
      { label: 'NASA, Galileo', url: 'https://science.nasa.gov/mission/galileo/' },
      { label: 'NASA Image and Video Library, PIA00333', url: 'https://images.nasa.gov/details/PIA00333' },
    ],
  },

  gaspra: {
    lead: 'A small, angular asteroid in the main belt, and the first asteroid that a spacecraft photographed close up.',
    picture: {
      src: '/img/learn/gaspra-galileo-1991.jpg', width: 1024, height: 1024,
      alt: 'A grey, angular, lumpy rock with a few craters and flat faces, lit from the left against black.',
      caption: '<b data-k="photograph">A photograph, joined from two.</b> Gaspra from NASA’s Galileo spacecraft on 29 October 1991, a mosaic of two pictures taken from 5,300 km about ten minutes before the closest approach. Credit: NASA/JPL.',
    },
    chapters: [
      { title: 'What it looks like', paras: [
        'Gaspra is about 18 km long and 10 km wide, and angular, with flat faces and a few shallow dents. It has fewer craters than Ida, which means that it is younger, perhaps tens to a few hundred million years old. Grooves and ridges run across it.',
      ] },
      { title: 'What it is made of', paras: [
        'Gaspra is a stony asteroid and is thought to belong to the Flora family. It goes round the Sun in 3.3 years at 2.2 au, in the inner part of the main belt, in a path that is noticeably stretched.',
      ] },
      { title: 'How it was found', paras: [
        'The Russian astronomer Grigory Neujmin found it on 30 July 1916 at the Simeiz Observatory in Crimea. It is named after the resort town of Gaspra, on the Crimean coast.',
      ] },
      { title: 'Spacecraft that have visited', paras: [
        'NASA’s Galileo spacecraft, on its way to Jupiter, passed Gaspra on 29 October 1991 at about 1,600 km. It was the first close look at any asteroid. Galileo’s main antenna had failed to open, so the pictures came back slowly over the following year.',
      ] },
      { title: 'Could it hit the Earth?', paras: [
        'No. Gaspra stays in the main belt, between Mars and Jupiter.',
      ] },
    ],
    sources: [
      { label: 'NASA, Galileo', url: 'https://science.nasa.gov/mission/galileo/' },
      { label: 'NASA Image and Video Library, PIA00118', url: 'https://images.nasa.gov/details/PIA00118' },
    ],
  },

  mathilde: {
    lead: 'A very dark, very light-weight asteroid, 53 km across, which has been hit by craters nearly as large as itself and has not broken.',
    picture: {
      src: '/img/learn/mathilde-near-1997.jpg', width: 640, height: 398,
      alt: 'Two views of a dark, rounded and craggy rock, the left one partly in shadow and the right one lit from the left.',
      caption: '<b data-k="composite">A composite of two photographs.</b> Mathilde from NASA’s NEAR Shoemaker spacecraft, on its flyby of 27 June 1997. Only part of the asteroid was lit and seen. Credit: NASA/JPL/JHUAPL.',
    },
    chapters: [
      { title: 'What it looks like', paras: [
        'Mathilde is as black as charcoal, and covered in craters, several nearly as wide as the asteroid’s own radius, the biggest about 33 km across. A hit that large would be expected to smash a solid body to pieces. That Mathilde survived suggests that it is loose and soft inside, so that an impact is absorbed and not passed through.',
        'NEAR Shoemaker saw only about 60 per cent of the surface, the rest being in darkness during the flyby.',
      ] },
      { title: 'What it is made of', paras: [
        'Measuring how Mathilde pulled the spacecraft as it passed gave its mass, and so its density: about 1.3 times that of water, which is about half what the dark, carbon-rich rock it seems to be made of would weigh if it were solid. About half of Mathilde must therefore be empty space. It is probably a rubble pile, held together only by its own gravity.',
        'It turns very slowly, once every 17.4 days, one of the slowest-spinning asteroids known. It goes round the Sun in 4.3 years at 2.65 au.',
      ] },
      { title: 'How it was found', paras: [
        'Johann Palisa found it on 12 November 1885 in Vienna and named it after Mathilde Loewy, the wife of Moritz Loewy, an astronomer at the Paris Observatory.',
      ] },
      { title: 'Spacecraft that have visited', paras: [
        'NASA’s NEAR Shoemaker spacecraft, on its way to Eros, passed Mathilde on 27 June 1997 at about 1,200 km. It was the first visit to a dark, carbon-rich asteroid.',
      ] },
      { title: 'Could it hit the Earth?', paras: [
        'No. Mathilde stays in the main belt.',
      ] },
    ],
    sources: [
      { label: 'NASA, 253 Mathilde', url: 'https://science.nasa.gov/solar-system/asteroids/253-mathilde/' },
      { label: 'NASA Image and Video Library, PIA02479', url: 'https://images.nasa.gov/details/PIA02479' },
    ],
  },

  didymos: {
    lead: 'A small double asteroid that passes near the Earth, and the target of the first test in which a spacecraft moved a space rock.',
    picture: {
      src: '/img/learn/dimorphos-dart-2-seconds.jpg', width: 1100, height: 1100,
      alt: 'A grey surface completely covered in sharp-edged boulders and rubble, lit from one side, filling the whole picture.',
      caption: '<b data-k="photograph">A photograph.</b> The surface of Dimorphos, the small moon of Didymos, about two seconds before NASA’s DART spacecraft hit it on 26 September 2022. Credit: NASA/Johns Hopkins APL.',
    },
    chapters: [
      { title: 'What it looks like', paras: [
        'Didymos is a rounded, spinning-top-shaped rock about 780 m across, which turns once every 2.3 hours. It has a small moon, Dimorphos, about 160 m wide. The surface of Dimorphos, seen by DART, is a heap of boulders with hardly any fine dust.',
      ] },
      { title: 'What it is made of', paras: [
        'Both are loose piles of rock, held together by their weak gravity. They go round the Sun in 2.1 years, in a path that reaches from about the Earth’s orbit to well beyond Mars’s.',
      ] },
      { title: 'How it was found', paras: [
        'Didymos was found in April 1996 by the Spacewatch survey at Kitt Peak in Arizona. Its moon was found in 2003, when astronomers noticed its brightness dipping regularly as the two passed in front of each other. The name is Greek for twin.',
      ] },
      { title: 'Spacecraft that have visited', paras: [
        'NASA’s DART spacecraft flew into Dimorphos at about 6 km a second on 26 September 2022, to find out whether a hit could change an asteroid’s path. It shortened the moon’s orbit round Didymos by 32 minutes, from about 11 hours 55 minutes to about 11 hours 23 minutes, a bigger change than the mission had set as its goal.',
        'The European Space Agency’s Hera spacecraft, launched in October 2024, is due at the pair in November 2026 to measure the crater and the masses of the two bodies.',
      ] },
      { title: 'Could it hit the Earth?', paras: [
        'Neither Didymos nor Dimorphos is a danger. The test was made on a harmless pair so that the result could be measured, and the orbit of Didymos round the Sun was not changed in any way that matters.',
      ] },
    ],
    sources: [
      { label: 'NASA, DART', url: 'https://science.nasa.gov/mission/dart/' },
      { label: 'NASA, DART confirms asteroid moon’s orbit changed (2022)', url: 'https://www.nasa.gov/news-release/nasa-confirms-dart-mission-impact-changed-asteroids-motion-in-space/' },
      { label: 'ESA, Hera mission overview', url: 'https://www.esa.int/Space_Safety/Hera/Hera_mission_overview' },
    ],
  },

  'hartley-2': {
    lead: 'A small comet with a peanut-shaped nucleus whose jets are driven by carbon dioxide, and whose water is like the Earth’s.',
    picture: {
      src: '/img/learn/comet-hartley-2-epoxi-2010.jpg', width: 509, height: 444,
      alt: 'A grey, peanut-shaped lump of rock and ice against black, with bright jets spraying from its right-hand end.',
      caption: '<b data-k="photograph">A photograph.</b> The nucleus of comet Hartley 2 from NASA’s EPOXI mission on 4 November 2010, with jets of dust and ice spraying from its ends. Credit: NASA/JPL-Caltech/UMD.',
    },
    chapters: [
      { title: 'Its tail and its head', paras: [
        'The nucleus of Hartley 2 is only about 2 km long, shaped like a peanut, with a narrow waist between two rough lobes. The jets that spray from it were found to be driven by carbon dioxide, which turns to gas at a lower temperature than water. They carry out lumps of ice the size of golf balls and bigger, which could be seen as a cloud round the nucleus.',
        'It spins unusually, tumbling as well as turning, and its rotation changes from one orbit to the next.',
      ] },
      { title: 'Its path round the Sun', paras: [
        'Hartley 2 goes round the Sun once every 6.5 years, in a path that carries it from beyond Jupiter’s orbit to just outside the Earth’s. Jupiter’s pull has shaped it, which makes it one of the comets of the Jupiter family.',
        'Measurements made by the Herschel space telescope in 2011 showed that its water has the same mix of ordinary and heavy hydrogen as the Earth’s oceans. That supports the idea that comets like this one may have brought some of the Earth’s water.',
      ] },
      { title: 'How it was found', paras: [
        'The British-born astronomer Malcolm Hartley found it on 15 March 1986 with the Schmidt telescope at Siding Spring Observatory in New South Wales. Its official name is 103P/Hartley.',
      ] },
      { title: 'Spacecraft that have visited', paras: [
        'NASA’s EPOXI mission, the second job of the Deep Impact spacecraft, flew past Hartley 2 on 4 November 2010 at about 700 km and took the pictures shown here.',
      ] },
      { title: 'When to see it', paras: [
        'Hartley 2 is faint. It was easy in binoculars in the autumn of 2010, when it passed close to the Earth, but at most other returns it needs a telescope.',
      ] },
    ],
    sources: [
      { label: 'NASA, comet Hartley 2', url: 'https://science.nasa.gov/solar-system/comets/103p-hartley-hartley-2/' },
      { label: 'NASA, EPOXI', url: 'https://science.nasa.gov/mission/deep-impact-epoxi/' },
      { label: 'Hartogh and others, Nature 478 (2011): ocean-like water in comet Hartley 2', url: 'https://www.nature.com/articles/nature10519' },
    ],
  },

  'wild-2': {
    lead: 'A comet whose dust was caught by a spacecraft and brought back to the Earth, and whose grains turned out to include minerals made near the young Sun.',
    picture: {
      src: '/img/learn/wild-2-stardust-2004.jpg', width: 390, height: 352,
      alt: 'A pitted, rounded grey lump on a grey background, with steep-sided hollows and rough ground.',
      caption: '<b data-k="photograph">A photograph.</b> The nucleus of comet Wild 2, from the navigation camera of NASA’s Stardust spacecraft on 2 January 2004. Credit: NASA/JPL-Caltech.',
    },
    chapters: [
      { title: 'Its tail and its head', paras: [
        'The nucleus of Wild 2 is about 4 to 5 km across and, to the surprise of the scientists, rough and full of pits, with steep walls and flat floors, some of them nearly 2 km wide. Fresh comets were expected to be smooth. Jets of dust and gas were seen rising from its surface.',
      ] },
      { title: 'Its path round the Sun', paras: [
        'Wild 2 goes round the Sun in 6.4 years, between about 1.6 au and 5.3 au. Until 1974 it travelled in a much wider path, but a close pass by Jupiter that year bent its orbit inwards, to its present path. That makes it a young visitor to the inner Solar System, so its surface has not yet been worn down by many visits.',
      ] },
      { title: 'How it was found', paras: [
        'The Swiss astronomer Paul Wild found it on 6 January 1978 at Zimmerwald, near Bern, from photographs. It is named for him, and is said “Vilt”. Its official name is 81P/Wild.',
      ] },
      { title: 'Spacecraft that have visited', paras: [
        'NASA’s Stardust spacecraft flew through the cloud of dust round Wild 2 on 2 January 2004, passing about 240 km from the nucleus. It caught grains in a tray of aerogel, a spongelike glass that stops them without destroying them, and sent a capsule back to the Earth. The capsule landed in the Utah desert on 15 January 2006.',
        'The grains were a surprise. Some were minerals that form only at very high temperatures, so they must have been made close to the young Sun and carried far out to the cold zone where the comet formed. An amino acid, glycine, was also found in the samples.',
      ] },
      { title: 'When to see it', paras: [
        'Wild 2 is always faint, and needs a good telescope even at its brightest.',
      ] },
    ],
    sources: [
      { label: 'NASA, Stardust', url: 'https://science.nasa.gov/mission/stardust/' },
      { label: 'NASA, comet Wild 2', url: 'https://science.nasa.gov/solar-system/comets/81p-wild/' },
      { label: 'NASA Image and Video Library, PIA05571', url: 'https://images.nasa.gov/details/PIA05571' },
    ],
  },

  'tempel-1': {
    lead: 'The comet that NASA hit on purpose in 2005, to see what a comet is like under its surface.',
    picture: {
      src: '/img/learn/tempel-1-deep-impact-2005.jpg', width: 900, height: 900,
      alt: 'A grey, lumpy, cratered comet nucleus lit from the left, with a huge burst of white light and rays at its lower right edge.',
      caption: '<b data-k="photograph">A photograph.</b> Comet Tempel 1 on 4 July 2005, 67 seconds after NASA’s Deep Impact probe hit it, taken by the camera on the main spacecraft. The flash is sunlight on the cloud thrown up by the hit. Credit: NASA/JPL-Caltech/UMD.',
    },
    chapters: [
      { title: 'Its tail and its head', paras: [
        'The nucleus of Tempel 1 is about 6 km across on average, longer than it is wide, like an uneven potato. Its surface is a patchwork: rough, layered ground, a few craters and smooth areas that look as though something once flowed across them.',
        'The impact showed that the nucleus is made mostly of fine dust, as fine as talcum powder, with ice mixed in. The cloud thrown up held more dust than expected, and the surface seems to be made of loose, fluffy material with little strength. Scientists began to describe comets as icy dirtballs as much as dirty snowballs.',
      ] },
      { title: 'Its path round the Sun', paras: [
        'Tempel 1 goes round the Sun in 5.6 years, from about the orbit of Mars to almost as far out as Jupiter’s, in a path tilted 10° to the planets’.',
      ] },
      { title: 'How it was found', paras: [
        'The German astronomer Wilhelm Tempel found it on 3 April 1867 from Marseille, where he was working at the observatory. Its official name is 9P/Tempel 1.',
      ] },
      { title: 'Spacecraft that have visited', paras: [
        'NASA’s Deep Impact spacecraft released a copper-cored impactor of about 370 kg on 3 July 2005, which hit the nucleus the next day at about 10 km a second. The main spacecraft watched from about 500 km away.',
        'In February 2011 NASA’s Stardust spacecraft, on a second mission, flew past Tempel 1 and photographed the crater, about 150 m wide.',
      ] },
      { title: 'When to see it', paras: [
        'Tempel 1 is faint and needs a telescope, even at its best.',
      ] },
    ],
    sources: [
      { label: 'NASA, comet Tempel 1', url: 'https://science.nasa.gov/solar-system/comets/9p-tempel-1/' },
      { label: 'NASA, Deep Impact', url: 'https://science.nasa.gov/mission/deep-impact-epoxi/' },
      { label: 'NASA Image and Video Library, PIA02137', url: 'https://images.nasa.gov/details/PIA02137' },
    ],
  },

  borrelly: {
    lead: 'A comet with a bowling-pin shape, one of the darkest objects known in the Solar System, which a spacecraft flew past in 2001.',
    picture: {
      src: '/img/learn/borrelly-deep-space-1-2001.jpg', width: 500, height: 500,
      alt: 'A bright white, elongated, bowling-pin-shaped comet nucleus on black, with faint jets of dust streaming from it to the lower left.',
      caption: '<b data-k="photograph">A photograph, brightened.</b> Comet Borrelly on 22 September 2001, from NASA’s Deep Space 1 spacecraft. The picture is enhanced to show dust streaming off, which is why the nucleus looks so white. Credit: NASA/JPL.',
    },
    chapters: [
      { title: 'Its tail and its head', paras: [
        'The nucleus of Borrelly is about 8 km long and 4 km wide, like a bowling pin. It is far darker than it looks in the picture above. It reflects only about 3 per cent of the light that falls on it, darker than charcoal.',
        'Deep Space 1 found that the surface is hot and dry for a comet, with no ice showing. Jets of gas and dust come from a few spots on it. They show in the picture as streams, and are fed from ice below the surface.',
      ] },
      { title: 'Its path round the Sun', paras: [
        'Borrelly goes round the Sun in 6.9 years, from just outside the Earth’s orbit to beyond Jupiter’s, in a path tilted 29° to the planets’.',
      ] },
      { title: 'How it was found', paras: [
        'The French astronomer Alphonse Borrelly found it on 28 December 1904 at the Marseille Observatory. Its official name is 19P/Borrelly.',
      ] },
      { title: 'Spacecraft that have visited', paras: [
        'NASA’s Deep Space 1 passed Borrelly on 22 September 2001 at about 2,200 km. The spacecraft’s main job was to test new technology, such as a gas-ion engine. Its flyby of Borrelly, at the end of its mission, was a bonus, and returned the sharpest pictures of a comet up to then.',
      ] },
      { title: 'When to see it', paras: [
        'Borrelly is faint, and needs a telescope even at its best.',
      ] },
    ],
    sources: [
      { label: 'NASA, comet Borrelly', url: 'https://science.nasa.gov/solar-system/comets/19p-borrelly/' },
      { label: 'NASA, Deep Space 1', url: 'https://science.nasa.gov/mission/deep-space-1/' },
      { label: 'NASA Image and Video Library, PIA03501', url: 'https://images.nasa.gov/details/PIA03501' },
    ],
  },

  bennu: {
    lead: 'A small, dark asteroid shaped like a spinning top, from which NASA brought back a sample in 2023.',
    picture: {
      src: '/img/learn/bennu-osiris-rex-regolith.jpg', width: 1100, height: 731,
      alt: 'A rough grey surface strewn with rocks of every size, with two smaller close-up views at the right, one of rubble and one of a smoother patch.',
      caption: '<b data-k="composite">A composite of three photographs.</b> A part of Bennu’s northern hemisphere, about 180 m wide, from NASA’s OSIRIS-REx spacecraft: a wide view at the left and two close-ups at the right. There are boulders everywhere, and a smooth “pond” of finer material. Credit: NASA/Goddard/University of Arizona.',
    },
    chapters: [
      { title: 'What it looks like', paras: [
        'Bennu is about 490 m across, roughly as tall as the Empire State Building, round at its middle and narrowing to the poles, like a spinning top. It turns once every 4.3 hours. Its surface is very dark and strewn with boulders, some as big as a house, with a few ponds of finer material.',
      ], view: {
        src: '/img/learn/bennu-ground-2019.jpg', width: 2300, height: 1095, marks: [[36.5, 45, 'Boulder, about 13 m', 'right']],
        alt: 'Dark rubble seen from straight above: thousands of rocks of every size, with one much larger black boulder at the left.',
        caption: '<b data-k="photograph">A photograph.</b> About 115 m of Bennu on 25 February 2019, from NASA’s OSIRIS-REx spacecraft, 1.8 km up. We worked out the size of the boulder from the picture’s scale. Credit: <a href="https://images.nasa.gov/details/2019-02-25_regolith_image_compilation">NASA/Goddard/University of Arizona</a>, cropped and reduced in size.',
      } },
      { title: 'Rougher than anyone expected', paras: [
        'The large boulder here is about 15 m long, the size of a humpback whale. The ground was much rougher than the team had expected.',
        'OSIRIS-REx also saw Bennu throw off small particles in 2019, the first time a spacecraft watched an asteroid do so.',
      ], view: {
        src: '/img/learn/bennu-boulder-2019.jpg', width: 1400, height: 1388, flip: true,
        alt: 'A pointed dark boulder stands among smaller broken rocks, with sunlight catching its upper edge.',
        caption: '<b data-k="photograph">A photograph.</b> About 31 m of the same region, from the spacecraft’s sharpest camera on the same day. Credit: <a href="https://images.nasa.gov/details/2019-02-25_regolith_image_compilation">NASA/Goddard/University of Arizona</a>, cut from a set of three and reduced in size.',
      } },
      { title: 'What it is made of', paras: [
        'Bennu is a loose pile of rubble, held together by its weak gravity, made of dark, carbon-rich rock. It takes 1.2 years to go round the Sun, in a path that crosses the Earth’s.',
        'The sample was studied by many laboratories. It contained clays that hold water, carbon-rich compounds, salts left by water that once evaporated, and 14 of the 20 amino acids that living things use. These are ingredients of life; they are not life, and they are made without it.',
      ] },
      { title: 'How it was found', paras: [
        'It was found on 11 September 1999 by the LINEAR survey in New Mexico. It was named in 2013 after a contest, which was won by Michael Puzio, a nine-year-old in North Carolina, who suggested Bennu, an Egyptian bird associated with creation.',
      ] },
      { title: 'Spacecraft that have visited', paras: [
        'NASA’s OSIRIS-REx reached Bennu in December 2018, mapped it, touched the surface on 20 October 2020 and collected rock and dust, then left in May 2021. Its capsule landed in the Utah desert on 24 September 2023 with about 121.6 grams. The spacecraft itself went on to a new target, the asteroid Apophis, under a new name, OSIRIS-APEX.',
      ] },
      { title: 'Could it hit the Earth?', paras: [
        'There is a small chance. After OSIRIS-REx measured its path, NASA worked out that the highest single risk is about 1 in 2,700 on 24 September 2182, and the total risk to the year 2300 is about 1 in 1,750. So the odds are overwhelmingly that it will miss.',
      ] },
    ],
    sources: [
      { label: 'NASA, OSIRIS-REx', url: 'https://science.nasa.gov/mission/osiris-rex/' },
      { label: 'NASA, Bennu', url: 'https://science.nasa.gov/solar-system/asteroids/101955-bennu/' },
      { label: 'NASA Image and Video Library, Bennu’s northern hemisphere close up', url: 'https://images.nasa.gov/details/2019-02-25_regolith_image_compilation' },
    ],
  },

  'hale-bopp': {
    lead: 'One of the brightest comets of the last century, visible to the naked eye for about eighteen months around 1997.',
    picture: {
      src: '/img/learn/comet-hale-bopp-1997-eso.jpg', width: 1100, height: 773,
      alt: 'A comet with a bright head and two tails against a field of stars: a straight blue one and a wide, curved, cream-coloured one.',
      caption: '<b data-k="photograph">A photograph.</b> Comet Hale-Bopp on 14 March 1997. It has two tails. The straight blue one is gas, blown directly away from the Sun by the wind. The wide pale one is dust, which lags behind along the comet’s path. Credit: ESO/E. Slawik, CC BY 4.0.',
    },
    chapters: [
      { title: 'Its tail and its head', paras: [
        'Hale-Bopp’s nucleus is one of the largest comets seen in modern times, possibly 60 km across, several times the size of the nucleus of Halley’s comet. That is why it was so bright, and why it was visible for so long. At its best it had two tails, a long curving tail of dust and a straight, blue tail of gas, and a third, a faint tail of sodium, which had not been seen before in a comet.',
      ] },
      { title: 'Its path round the Sun', paras: [
        'Its path is a very long oval, tilted nearly at right angles to the planets’. Its last visit was about 4,200 years ago, and it will not return for more than two thousand years. Its nearest approach to the Sun was 0.91 au on 1 April 1997, and its nearest to the Earth was 1.3 au on 22 March 1997, about 200 million km.',
        'A pass near Jupiter in 1996 shortened its period, from about 4,200 years to about 2,400.',
      ] },
      { title: 'How it was found', paras: [
        'Two Americans found it independently, on the same night, 23 July 1995. Alan Hale, near Cloudcroft in New Mexico, saw it by chance while he was observing another comet. Thomas Bopp, in the Arizona desert, found it with a friend’s telescope. The comet was still far out, beyond Jupiter’s orbit, and much brighter than a comet should be at that distance, which showed it would be a great one.',
      ] },
      { title: 'Spacecraft that have visited', paras: [
        'None. It was watched from the ground and from space telescopes, including Hubble.',
      ] },
      { title: 'When to see it', paras: [
        'Not again for thousands of years. It was easy to see without a telescope for about eighteen months, in 1996 and 1997.',
      ] },
    ],
    sources: [
      { label: 'NASA, comet Hale-Bopp', url: 'https://science.nasa.gov/solar-system/comets/c-1995-o1-hale-bopp/' },
      { label: 'ESO, Comet Hale-Bopp', url: 'https://www.eso.org/public/images/phot-mar14-hbs-2/' },
    ],
  },

  phoebe: {
    lead: 'A dark, battered moon of Saturn that goes round the wrong way, a long way out. It is probably a wanderer from the outer Solar System that Saturn caught.',
    picture: {
      src: '/img/learn/phoebe-cassini-2004.jpg', width: 1100, height: 733,
      alt: 'Two grey, heavily cratered crescents of a moon facing each other against black, with bright streaks running down the wall of a large crater at the top of each.',
      caption: '<b data-k="composite">A composite of two photographs.</b> Phoebe on 11 June 2004, seen by NASA’s Cassini spacecraft on the way in (left) and on the way out (right). The bright streaks are on the walls of craters, where the dark surface has slid away. Credit: NASA/JPL-Caltech/Space Science Institute.',
    },
    chapters: [
      { title: 'What it looks like up close', paras: [
        'Phoebe is nearly round, about 213 km across, and covered in craters of every size, some of them with steep walls. Its surface is very dark. Where a crater wall has slumped, the dark coat has slid away and bright material shows underneath.',
        'It turns once every nine hours and 16 minutes.',
      ] },
      { title: 'What it is made of', paras: [
        'Phoebe’s density is 1.64 times that of water. That is higher than most of Saturn’s icy moons, so it holds more rock. Cassini found water ice under the dark coat, along with carbon dioxide and other compounds.',
        'It goes round Saturn the wrong way, against the planet’s spin and the paths of the big moons, in a tilted path 12.9 million km out that takes about 550 days. Moons that formed with a planet do not do that, which is why Phoebe is thought to have come from elsewhere.',
      ] },
      { title: 'How it was found', paras: [
        'William Pickering found it in 1898 on photographic plates, the first moon to be found that way and not by looking through an eyepiece. It is named for a Titaness of Greek myth.',
        'In 2009 the Spitzer Space Telescope found a huge, faint ring of dust that Phoebe feeds, as meteorites strike it. Some of that dust drifts inwards and is thought to have darkened one side of the moon Iapetus.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'Voyager 2 saw it from far off in 1981. The Cassini spacecraft made its first close pass of a Saturn moon here, on 11 June 2004, at about 2,000 km, before it went into orbit round Saturn.',
      ] },
      { title: 'What is still unknown', paras: [
        'Where it came from, and what else is like it. Phoebe may be a sample of the same crowd of icy bodies as the dwarf planets of the Kuiper belt, but nothing yet visited up close can settle that.',
      ] },
    ],
    sources: [
      { label: 'NASA, Phoebe', url: 'https://science.nasa.gov/saturn/moons/phoebe/' },
      { label: 'NASA Image and Video Library, PIA18411', url: 'https://images.nasa.gov/details/PIA18411' },
    ],
  },

  nereid: {
    lead: 'A moon of Neptune on one of the most stretched-out orbits of any moon, which swings from near Neptune to far beyond it.',
    picture: {
      src: '/img/learn/nereid-voyager2-1989.jpg', width: 200, height: 200,
      alt: 'A small, faint, lumpy grey blob in the middle of a black square.',
      caption: '<b data-k="photograph">A photograph.</b> Nereid from NASA’s Voyager 2 spacecraft on 24 August 1989, at a distance of 4.7 million km. This is the best picture there is, and it is enlarged here from a very small original. Credit: NASA/JPL.',
    },
    chapters: [
      { title: 'What it looks like up close', paras: [
        'Nobody has seen Nereid up close. Voyager 2 took its picture from 4.7 million km away, and it shows a blurred, roughly round shape with some lighter and darker patches. It is about 340 km across.',
      ] },
      { title: 'What it is made of', paras: [
        'Its make-up is not known. It reflects only a small part of the light that falls on it, as a dark, icy body would.',
        'Its path is the unusual thing. Most moons keep to nearly circular paths round their planet, but Nereid’s is so stretched that it comes much closer to Neptune at one end than the other. One idea is that this was caused when Neptune captured its big moon Triton, which threw the older moons into disorder.',
      ] },
      { title: 'How it was found', paras: [
        'Gerard Kuiper found it in 1949, working with a telescope in Texas. It was the second moon of Neptune known, after Triton. It is named for the Nereids, the sea nymphs of Greek myth.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'Only Voyager 2, in 1989.',
      ] },
      { title: 'What is still unknown', paras: [
        'Nearly everything about it: its shape, how fast it spins for certain, what its surface is like, and whether it formed with Neptune or was caught later.',
      ] },
    ],
    sources: [
      { label: 'NASA, Nereid', url: 'https://science.nasa.gov/neptune/moons/nereid/' },
      { label: 'NASA Image and Video Library, PIA00054', url: 'https://images.nasa.gov/details/PIA00054' },
    ],
  },

  'churyumov-gerasimenko': {
    lead: 'A comet shaped like two lumps joined at a neck, and the first comet that a spacecraft went into orbit round and put a lander on.',
    picture: {
      src: '/img/learn/comet-67p-rosetta-navcam-2014.jpg', width: 1024, height: 1024,
      alt: 'A grey, rough-surfaced, two-lobed rock against black: a smaller lump on the left joined by a narrow neck to a larger lump on the right, with sharp shadows.',
      caption: '<b data-k="photograph">A photograph.</b> The nucleus of comet 67P from about 83 km away on 20 August 2014, taken by the navigation camera of ESA’s Rosetta spacecraft. The whole nucleus is about 4 km across. Credit: ESA/Rosetta/NAVCAM, <a href="https://creativecommons.org/licenses/by-sa/3.0/igo/">CC BY-SA 3.0 IGO</a>. Recompressed, otherwise unchanged.',
    },
    near: {
      src: '/img/learn/comet-67p-close-rosetta-2014.jpg', width: 1024, height: 1024,
      alt: 'Sharp cliffs, boulders and dusty slopes lit hard from one side against deep black shadow.',
      caption: '<b data-k="photograph">A photograph.</b> Cliffs and boulders on comet 67P, taken by the navigation camera of ESA’s Rosetta on 19 October 2014 from about 8 km above the surface. The picture is about 800 m across. Credit: ESA/Rosetta/NAVCAM, <a href="https://creativecommons.org/licenses/by-sa/3.0/igo/" rel="license noopener">CC BY-SA IGO 3.0</a>; our resized copy is shared under the same licence.',
    },
    chapters: [
      { title: 'Its tail and its head', paras: [
        'The solid part of the comet, its nucleus, is about 4 km long. It is made of two lobes with a narrow neck between them, probably two separate comets that touched gently long ago and stuck. Its surface is very dark, with cliffs, boulders, pits and flat dusty plains, and from some of the pits jets of dust and gas burst out when the Sun warms them.',
        'It is very light for its size. Its density is about half that of water, so it must be more than half empty space, a loose heap of ice and dust. Among the gases Rosetta found coming off it are some that would smell of rotten eggs, of stables and of bitter almonds.',
      ] },
      { title: 'Its path round the Sun', paras: [
        'It goes round the Sun every 6.4 years, between a point just outside the Earth’s orbit and one a little beyond Jupiter’s. It is a Jupiter-family comet: Jupiter’s gravity bent its path into this shape, in 1959, when it came close to the planet.',
      ] },
      { title: 'How it was found', paras: [
        'Svetlana Gerasimenko photographed it at Alma-Ata in September 1969, and Klim Churyumov, studying the plates in Kyiv, found the comet on one of them. It carries both their names.',
      ] },
      { title: 'Spacecraft that have visited', paras: [
        'Rosetta, from the European Space Agency, was launched in March 2004 and reached the comet in August 2014. It was the first spacecraft to go into orbit round a comet. In November 2014 it released a small lander, Philae, which touched down, bounced twice and came to rest in a shadow, where it ran out of power after about two days. Rosetta followed the comet round the Sun for two years and ended its mission by landing on it, on 30 September 2016.',
        'The measurements it made included the make-up of the water. The comet’s water has about three times as much of a heavy kind of hydrogen as the water of the Earth’s oceans, That makes it unlikely that comets like this one supplied most of the Earth’s water, though how much comets did contribute is still argued over.',
      ] },
      { title: 'When to see it', paras: [
        'You cannot see it without a telescope. At its best it is far too faint for the naked eye, and even with a telescope it is not easy.',
      ] },
    ],
    sources: [
      { label: 'ESA, Rosetta factsheet', url: 'https://www.esa.int/Science_Exploration/Space_Science/Rosetta/Rosetta_factsheet' },
      { label: 'ESA, Comet on 20 August 2014, NavCam', url: 'https://www.esa.int/ESA_Multimedia/Images/2014/08/Comet_on_20_August_2014_-_NavCam' },
    ],
  },

  hygiea: {
    lead: 'The fourth-largest asteroid, a dark ball in the main belt that is round enough that it may count as a dwarf planet.',
    picture: {
      src: '/img/learn/hygiea-sphere-eso-2019.jpg', width: 1280, height: 824,
      alt: 'A fuzzy, nearly round grey ball with faint lighter and darker patches against black.',
      caption: '<b data-k="photograph">A photograph in black and white.</b> Hygiea, taken with the SPHERE instrument on ESO’s Very Large Telescope in Chile, and sharpened by a computer method. It is blurred because Hygiea is far away and small. Credit: ESO/P. Vernazza et al./MISTRAL algorithm (ONERA/CNRS), <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Reduced in size.',
    },
    chapters: [
      { title: 'What it looks like', paras: [
        'Hygiea is about 410 km across (ESO’s release says just over 430 km, as the size depends on the measurement), which makes it the fourth-largest asteroid, after Ceres, Vesta and Pallas. Until 2019 nobody had seen it clearly, and most people took it for a lump like the other large asteroids. The VLT pictures showed that it is almost round, and dark on the surface.',
        'It also turned out to have no giant crater. That is odd, because Hygiea has a whole family of smaller asteroids that look like pieces of it, which suggests a huge collision, long ago.',
      ] },
      { title: 'What it is made of', paras: [
        'Its surface is dark and rich in carbon, like the rock of many outer-belt asteroids. One idea for its roundness is that a collision smashed an older body up, and that the pieces then pulled themselves back together by gravity, perhaps about two billion years ago.',
      ] },
      { title: 'How it was found', paras: [
        'Annibale de Gasparis found it in Naples on 12 April 1849. It is named for Hygieia, the Greek goddess of health.',
      ] },
      { title: 'Spacecraft that have visited', paras: [
        'None. Our best pictures are from the ground, with a very large telescope.',
      ] },
      { title: 'Could it hit the Earth?', paras: [
        'No. It stays in the main belt, between Mars and Jupiter, and never comes anywhere near the Earth.',
      ] },
    ],
    sources: [
      { label: 'ESO, SPHERE image of Hygiea', url: 'https://www.eso.org/public/images/eso1918a/' },
      { label: 'ESO, VLT images suggest that Hygiea may be a dwarf planet', url: 'https://www.eso.org/public/news/eso1918/' },
    ],
  },

  pallas: {
    lead: 'The third-largest asteroid, a pitted, golf-ball-like world on an orbit tilted so steeply that it is hard for a spacecraft to reach, and none has visited.',
    picture: {
      src: '/img/learn/pallas-sphere-eso-2020.jpg', width: 1280, height: 638,
      alt: 'Two views of a grey, roughly round, dimpled ball against black, with a bright spot near the upper left of the right-hand view.',
      caption: '<b data-k="composite">A composite of two photographs.</b> Two views of Pallas, taken with the SPHERE instrument on ESO’s Very Large Telescope in Chile, and sharpened by a computer method. The pictures were released in February 2020. They are blurred because Pallas is far away. The bright spot in the right-hand view is in the southern half. Credit: ESO/M. Marsset et al./MISTRAL algorithm (ONERA/CNRS), <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Reduced in size.',
    },
    chapters: [
      { title: 'What it looks like', paras: [
        'Pallas is about 510 km across, roughly round but not quite. The telescope pictures show that it is covered in craters, so that it looks like a golf ball, and that it has two large basins that may be linked to the collision that made its family of smaller asteroids. A bright spot in the south looks like the salt patches seen on Ceres, though nobody has yet worked out what it is.',
      ] },
      { title: 'What it is made of', paras: [
        'Its surface is dark. Its density, measured in the same study, is about 2.9 times that of water, which fits a body of rock with some carbon in it and not one of ice.',
      ] },
      { title: 'How it was found', paras: [
        'Heinrich Olbers found it on 28 March 1802 in Bremen, in Germany, while he was looking for Ceres. It was the second asteroid found. It is named for Pallas Athena, a name of the Greek goddess Athena.',
      ] },
      { title: 'Spacecraft that have visited', paras: [
        'None. Ceres and Vesta have each been visited, but Pallas has not. Its orbit is tilted about 35 degrees from the flat plane in which the planets go round, so a spacecraft would need a great deal of fuel to reach it.',
      ] },
      { title: 'Could it hit the Earth?', paras: [
        'No. It stays in the main belt, between Mars and Jupiter. Its tilted orbit takes it well above and below the planets, and it does not come near the Earth.',
      ] },
    ],
    sources: [
      { label: 'ESO, Golf Ball World', url: 'https://www.eso.org/public/images/potw2008a/' },
      { label: 'NASA JPL, Small-Body Database entry for 2 Pallas', url: 'https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=2%20Pallas' },
    ],
  },

  makemake: {
    lead: 'A dwarf planet of the Kuiper belt, about three-fifths as wide as Pluto, with a faint small moon found in 2015.',
    picture: {
      src: '/img/learn/makemake-hubble-2015.jpg', width: 1280, height: 1280,
      alt: 'A very bright white dot with faint rays across it, and a tiny, much fainter dot just above and to its left.',
      caption: '<b data-k="photograph">A photograph in black and white.</b> Makemake and its moon, from the Hubble Space Telescope, April 2015. The moon is the faint dot above the bright glare of Makemake. Credit: NASA, ESA, and A. Parker and M. Buie (Southwest Research Institute), <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Reduced in size.',
    },
    chapters: [
      { title: 'What it looks like', paras: [
        'No spacecraft has been near it, so all that is known comes from telescopes. Makemake is about 1,430 km across, measured when it passed in front of a star in 2011. It probably turns once in about 23 hours. It is very bright and has a reddish-brown colour.',
      ] },
      { title: 'What it is made of', paras: [
        'Its surface is covered in frozen methane, with some ethane and probably other ices. The 2011 observation also showed that it has no air as thick as Pluto’s. In 2025 astronomers using the Webb telescope reported a trace of methane gas there, the first found at any world beyond Neptune except Pluto. It may be an extremely thin air, or gas escaping from one place: they could not yet tell which. On average it is about 46 times further from the Sun than the Earth is.',
      ] },
      { title: 'How it was found and named', paras: [
        'Mike Brown, Chad Trujillo and David Rabinowitz found it in pictures taken on 31 March 2005 at the Palomar Observatory in California, and announced it that July. In 2008 the International Astronomical Union named it a dwarf planet. The name is that of the creator god of the Rapa Nui, the people of Easter Island, because it was found soon after Easter.',
      ] },
      { title: 'Its moon', paras: [
        'One, found in Hubble pictures taken in April 2015 and announced in 2016. It is nicknamed MK 2 and is about 160 km wide. It is about 1,300 times fainter than Makemake, and it goes round at roughly 21,000 km, a distance that is still known only roughly.',
      ] },
      { title: 'What is still unknown', paras: [
        'The moon’s exact orbit, which would give Makemake’s mass and so its density, what the surface is like, and where the methane gas comes from. Nothing is on its way there.',
      ] },
    ],
    sources: [
      { label: 'ESA/Hubble, Makemake and its moon', url: 'https://esahubble.org/images/opo1618b/' },
      { label: 'NASA, Makemake', url: 'https://science.nasa.gov/dwarf-planets/makemake/' },
      { label: 'Ortiz and others 2012, Nature 491, 566', url: 'https://doi.org/10.1038/nature11597' },
      { label: 'Protopapa and others 2025, methane gas on Makemake (arXiv 2509.06772)', url: 'https://arxiv.org/abs/2509.06772' },
    ],
  },
  eris: {
    lead: 'The most massive dwarf planet known, a little smaller than Pluto across but about a quarter heavier, with one moon.',
    chapters: [
      { title: 'A dot, and a smaller one', paras: [
        'Nobody has seen Eris close up. No spacecraft has been near it, and even the Hubble Space Telescope shows only a dot, with its moon Dysnomia as a fainter one beside it.',
        'Eris is about 2,330 km across, a size measured well when it passed in front of a star in 2010. Its surface is very bright, reflecting nearly all the light that falls on it.',
      ], view: {
        src: '/img/learn/eris-dysnomia-hubble-2006.jpg', width: 1380, height: 657,
        beside: true, marks: [[36.4, 61, 'Dysnomia'], [50, 36, 'Eris', 'up']],
        alt: 'A white blob with a ragged orange edge on dark red, and one small orange dot to its lower left.',
        caption: '<b data-k="photograph">A photograph, in added colour.</b> Eris and Dysnomia on 30 August 2006, from the Hubble Space Telescope. The bright blob is light spread out by the telescope; Eris itself would be far smaller here. Credit: <a href="https://esahubble.org/images/opo0724a/">NASA, ESA, and M. Brown (California Institute of Technology)</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, cropped.',
      } },
      { title: 'What it is made of', paras: [
        'It is heavy for its size, so it must be mostly rock with an icy coat. The surface is frozen methane, which may form a thin frost as Eris moves away from the Sun. Its mass is about 27 per cent more than Pluto’s.',
      ] },
      { title: 'How it was found and named', paras: [
        'Mike Brown, Chad Trujillo and David Rabinowitz found it in pictures taken on 21 October 2003 at the Palomar Observatory in California. It was not noticed until 2005, and the discovery was announced on 29 July that year. The name, given in 2006, is that of the Greek goddess of discord. Eris was found to be about as big as Pluto, which helped lead the International Astronomical Union to define a dwarf planet in 2006.',
      ] },
      { title: 'Its moon', paras: [
        'One, Dysnomia, found in 2005 with the Keck telescope in Hawaii. It is named for the daughter of Eris, the spirit of lawlessness.',
      ] },
      { title: 'What is still unknown', paras: [
        'How the surface can stay so bright, and what lies under it. Eris takes about 560 years to go round the Sun, on a path tilted about 44 degrees from the plane of the planets, and nothing is on its way there.',
      ] },
    ],
    sources: [
      { label: 'NASA, Eris', url: 'https://science.nasa.gov/dwarf-planets/eris/' },
      { label: 'Sicardy and others 2011, Nature 478, 493', url: 'https://doi.org/10.1038/nature10550' },
    ],
  },
  haumea: {
    lead: 'A dwarf planet shaped like a stretched egg, spinning once in under four hours, with a ring and two moons.',
    chapters: [
      { title: 'What it looks like', paras: [
        'No spacecraft has been near it. Haumea is long and narrow, about twice as long as it is thick, and turns once in about 3.9 hours, one of the fastest spins of any large body known. That fast turn stretched it out. It is bright and white.',
      ] },
      { title: 'What it is made of', paras: [
        'Its surface is mostly water ice, and it is dense, so the inside is probably mostly rock.',
      ] },
      { title: 'How it was found and named', paras: [
        'It was announced in July 2005, and two teams claim to have found it. One was led by Mike Brown in the United States and the other by José Luis Ortiz in Spain, and the credit is still discussed. In 2008 the International Astronomical Union named it a dwarf planet, after the Hawaiian goddess of childbirth.',
      ] },
      { title: 'Its moons and ring', paras: [
        'Two moons, Hi’iaka and Namaka, found in 2005 and named for children of the goddess. It also has a ring, found in 2017 when Haumea passed in front of a star and the star blinked before and after the body itself. It is the first ring found round a dwarf planet. Several icy bodies on similar paths are thought to be pieces knocked off Haumea long ago.',
      ] },
      { title: 'What is still unknown', paras: [
        'What caused its spin and its family of fragments, and how thick the ice is.',
      ] },
    ],
    sources: [
      { label: 'NASA, Haumea', url: 'https://science.nasa.gov/dwarf-planets/haumea/' },
      { label: 'Ortiz and others 2017, Nature 550, 219', url: 'https://doi.org/10.1038/nature24051' },
    ],
  },
  sedna: {
    lead: 'A small, very red world on a path so long that it takes about 12,700 years to go round the Sun once.',
    chapters: [
      { title: 'One dot of light', paras: [
        'Nobody has seen Sedna close up. No spacecraft has been near it, and it is too small and far away to show anything but a dot. This is about as well as the Hubble Space Telescope could do in 2004.',
        'Sedna is about 1,000 km across. It is among the reddest things in the Solar System.',
      ], view: {
        src: '/img/learn/sedna-hubble-2004.jpg', width: 920, height: 450,
        alt: 'A small white and grey dot, a few squares wide, on a dark, grainy ground.',
        caption: '<b data-k="photograph">A photograph, in black and white.</b> Sedna in March 2004, from the Hubble Space Telescope, about 13 billion km away. Each little square is one dot of the camera. Credit: <a href="https://esahubble.org/images/opo0414a/">NASA, ESA and M. Brown (Caltech)</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, cropped.',
      } },
      { title: 'What it is made of', paras: [
        'Its surface probably has a coating of dark, reddish material made from ices changed by sunlight over billions of years, but this is not well known.',
      ] },
      { title: 'How it was found and named', paras: [
        'Mike Brown, Chad Trujillo and David Rabinowitz found it in pictures taken on 14 November 2003 at the Palomar Observatory in California, and announced it in March 2004. It is named for the Inuit goddess of the sea, who is said to live in the cold ocean depths.',
      ] },
      { title: 'Moons', paras: [
        'None has been found.',
      ] },
      { title: 'What is still unknown', paras: [
        'Why it is where it is. Its path takes it from about 76 times the Earth’s distance from the Sun at its closest, a point it will reach in about 2076, to about 1,000 times as far at its furthest. No known planet can have put it there. One idea is that a passing star pulled it out when the Sun was young, and another is that an unseen planet did. The International Astronomical Union has not formally named it a dwarf planet.',
      ] },
    ],
    sources: [
      { label: 'Brown, Trujillo and Rabinowitz 2004, Astrophysical Journal 617, 645', url: 'https://doi.org/10.1086/422095' },
      { label: 'NASA, dwarf planets', url: 'https://science.nasa.gov/dwarf-planets/' },
    ],
  },
  halley: {
    lead: 'The best-known comet, which comes back about every 76 years and last passed the Sun in 1986.',
    chapters: [
      { title: 'Its tail and its head', paras: [
        'The solid part is about 15 km long and 8 km across, shaped like a peanut, and it is as dark as coal. When it is near the Sun, jets of gas and dust boil off from patches of its surface and make the head and the tail, which can stretch millions of kilometres.',
      ], view: {
        src: '/img/learn/halley-tail-1986.jpg', width: 1400, height: 1826, short: 'bottom',
        alt: 'A brilliant white comet head at the bottom with a broad pink and violet tail streaming upwards, among short coloured streaks that are stars.',
        caption: '<b data-k="photograph">A photograph, in colours put together from three plates.</b> Halley in 1986, from ESO’s La Silla observatory in Chile. The stars are streaks because the telescope followed the comet. Credit: <a href="https://www.eso.org/public/images/halley_gpo_1386002-cc/">ESO, CC BY 4.0</a>, cropped and reduced in size.',
      } },
      { title: 'Its path round the Sun', paras: [
        'It goes round the Sun about every 76 years, a little less or more each time because of the pull of the giant planets. It goes round the Sun the opposite way to the planets, and at its furthest it is beyond Neptune. It last passed closest to the Sun on 9 February 1986 and will do so again in July 2061.',
      ] },
      { title: 'How it was found', paras: [
        'It has been seen and written down since at least 240 BC, in Chinese records, and appears in the Bayeux Tapestry for the year 1066. In 1705 Edmond Halley worked out that comets seen in 1531, 1607 and 1682 were one comet and said it would return in 1758. It was seen again on Christmas night that year, after his death, and was named for him.',
      ] },
      { title: 'Spacecraft that have visited', paras: [
        'Five spacecraft went to it in 1986. The European Giotto passed about 596 km from the nucleus and took the closest pictures. The Soviet Vega 1 and Vega 2 went past at about 8,000 to 9,000 km, and the Japanese Suisei and Sakigake kept further away. No spacecraft has gone back.',
      ] },
      { title: 'When to see it', paras: [
        'It is nowhere near now. It will be back in 2061, and again in about 2134.',
        'This is how it looked on its last visit, crossing the sky beside the Milky Way.',
      ], view: {
        src: '/img/learn/halley-milky-way-1986.jpg', width: 2000, height: 1408, flip: true,
        alt: 'A small comet with a short straight tail at the left, in a sky full of stars, with the reddish clouds of the Milky Way at the right.',
        caption: '<b data-k="photograph">A photograph.</b> Halley on 21 March 1986. Credit: <a href="https://www.eso.org/public/images/comethalley-1986/">ESO, CC BY 4.0</a>, cropped and reduced in size.',
      } },
    ],
    sources: [
      { label: 'NASA, 1P/Halley', url: 'https://science.nasa.gov/solar-system/comets/1p-halley/' },
      { label: 'NASA NSSDC, Giotto', url: 'https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=1985-056A' },
    ],
  },
  apophis: {
    lead: 'An asteroid about 340 m wide that will pass closer to the Earth than our weather satellites on 13 April 2029, and will not hit.',
    chapters: [
      { title: 'What it looks like', paras: [
        'It is about 340 m across, a little wider than the Eiffel Tower is tall. Radar and telescopes show a stony, fairly bright body, but no spacecraft has been near it yet.',
      ] },
      { title: 'What it is made of', paras: [
        'It is probably a stony rock, of the kind called S-type, but its exact makeup is not well known.',
      ] },
      { title: 'How it was found', paras: [
        'Roy Tucker, David Tholen and Fabrizio Bernardi found it in June 2004 at Kitt Peak in Arizona. It is named for the Egyptian serpent of chaos, a figure who fought the sun god each night.',
      ] },
      { title: 'Spacecraft that have visited', paras: [
        'None yet. The American OSIRIS-APEX spacecraft, which first visited Bennu, is being sent to it, arriving in June 2029, two months after the flyby, to see what the Earth’s pull did to it.',
      ] },
      { title: 'Could it hit the Earth?', paras: [
        'No. In December 2004 early figures gave about a 3 per cent chance of a hit in 2029, which put it at level 4 on the Torino scale, the highest rating any object has had. More observations ruled that out, and in 2021 radar showed it will not hit for at least a hundred years. On 13 April 2029 it will pass about 32,000 km above the Earth, closer than the satellites which hover over one spot, and it will be visible without a telescope from Europe and Africa.',
      ] },
    ],
    sources: [
      { label: 'NASA, Apophis', url: 'https://science.nasa.gov/solar-system/asteroids/apophis/' },
      { label: 'NASA, OSIRIS-APEX', url: 'https://science.nasa.gov/mission/osiris-apex/' },
    ],
  },
  arrokoth: {
    lead: 'A small icy world in the Kuiper belt, made of two lobes joined at a narrow neck, the most distant place a spacecraft has looked at closely.',
    chapters: [
      { title: 'What it looks like', paras: [
        'It is about 35 km long and is made of two lobes joined at a narrow neck, like a snowman or a peanut. The larger lobe is about a third longer than the smaller. It is red, with brighter patches near the neck.',
      ] },
      { title: 'Flatter than it first looked', paras: [
        'The first pictures showed what looked like two balls. Ten minutes after New Horizons went past, it looked back and saw this thin sunlit edge.',
        'The dark side showed too, as a gap where no stars could be seen. At first the larger lobe was thought to be as flat as a pancake. A study in 2026, using every picture, found it thicker than that, about 20 km wide and 14 km thick, and the smaller lobe nearly round.',
      ], view: {
        src: '/img/learn/arrokoth-crescent-2019.jpg', width: 749, height: 680,
        alt: 'Two thin, broken arcs of light joined at a bright point, on black.',
        caption: '<b data-k="photograph">A photograph.</b> Arrokoth on 1 January 2019 from the far side, 8,862 km away. It is made from ten pictures, with the blur taken out. Credit: <a href="https://www.nasa.gov/missions/new-horizons-evocative-farewell-glance-at-ultima-thule/">NASA/Johns Hopkins Applied Physics Laboratory/Southwest Research Institute/National Optical Astronomy Observatory</a>, cropped.',
      } },
      { title: 'What it is made of', paras: [
        'It is made of ice and dark material rich in carbon, and the red colour probably comes from methanol ice changed by sunlight. It has barely changed since it formed.',
      ] },
      { title: 'How it was found', paras: [
        'It was found on 26 June 2014 in a search with the Hubble Space Telescope, made to find a target for New Horizons after Pluto. Before it had a name it was nicknamed Ultima Thule. In 2019 it was given the name Arrokoth, which means sky in the Powhatan and Algonquian languages of the Chesapeake Bay region.',
      ] },
      { title: 'Spacecraft that have visited', paras: [
        'New Horizons flew past on 1 January 2019, at a distance of about 3,500 km, about 6.6 billion km from the Earth. It showed that the two lobes had joined gently, at walking pace, rather than crashing. It is the most distant object visited by any spacecraft.',
      ] },
      { title: 'Could it hit the Earth?', paras: [
        'No. It is on a near-circular path, about 44 times the Earth’s distance from the Sun, and stays in the Kuiper belt.',
      ] },
    ],
    sources: [
      { label: 'NASA, New Horizons', url: 'https://science.nasa.gov/mission/new-horizons/' },
      { label: 'McKinnon and others 2020, Science 367', url: 'https://doi.org/10.1126/science.aay6620' },
      { label: 'Porter and others 2026, The Shape of (486958) Arrokoth', url: 'https://arxiv.org/abs/2605.30069' },
    ],
  },
  itokawa: {
    lead: 'A small, peanut-shaped asteroid, the first one from which a spacecraft brought grains of rock back to Earth.',
    chapters: [
      { title: 'What it looks like', paras: [
        'It is about 535 m long and 209 m thick, shaped like a sweet potato or a sea otter, and is covered in boulders. There is a smooth, flat area in one low part, where fine gravel has gathered.',
      ] },
      { title: 'What it is made of', paras: [
        'It is a rubble pile, a loose heap of rock held together by its own weak pull rather than being one solid piece, with about 40 per cent empty space. The rock is a stony type found in many meteorites.',
      ] },
      { title: 'How it was found', paras: [
        'It was found in September 1998 by the LINEAR survey in New Mexico. It is named for Hideo Itokawa, who started Japan’s rocket programme.',
      ] },
      { title: 'Spacecraft that have visited', paras: [
        'The Japanese Hayabusa spacecraft reached it in September 2005, and touched down in November. Many things went wrong, but it came back to Earth in June 2010 with more than 1,500 tiny grains of Itokawa, the first ever returned from an asteroid. They showed that stony meteorites do come from asteroids like this.',
      ] },
      { title: 'Could it hit the Earth?', paras: [
        'It is one of the asteroids that cross the path of the Earth, but it is not on course to hit it, and its path is checked as part of the usual tracking.',
      ] },
    ],
    sources: [
      { label: 'Fujiwara and others 2006, Science 312, 1330', url: 'https://doi.org/10.1126/science.1125841' },
      { label: 'Nakamura and others 2011, Science 333, 1113', url: 'https://doi.org/10.1126/science.1207758' },
    ],
  },
  ryugu: {
    lead: 'A dark, spinning-top-shaped asteroid, about a kilometre wide, from which a spacecraft brought back 5.4 g of rock.',
    chapters: [
      { title: 'What it looks like', paras: [
        'It is about 1 km wide, shaped like a spinning top with a ridge round the middle, and is covered in boulders. It is one of the darkest things in the Solar System, reflecting only a few per cent of the light that falls on it.',
      ] },
      { title: 'What it is made of', paras: [
        'It is a rubble pile of carbon-rich rock, with a lot of empty space inside. Samples brought back contain water locked in minerals, more than 20 kinds of amino acids, and uracil, one of the building blocks of RNA. These are made without life, but they show that the materials needed for it were around.',
      ] },
      { title: 'How it was found', paras: [
        'It was found in May 1999 by the LINEAR survey in New Mexico. It is named for the undersea palace of a Japanese folktale, in which a fisherman visits it and brings back a box.',
      ] },
      { title: 'Spacecraft that have visited', paras: [
        'The Japanese Hayabusa2 spacecraft arrived in June 2018 and dropped small landers. It touched down in February 2019, then fired a copper bullet to make a crater and touched down again in July to collect rock from beneath the surface. The capsule landed in Australia on 6 December 2020 with about 5.4 g of rock and dust.',
      ] },
      { title: 'Could it hit the Earth?', paras: [
        'Its path crosses the Earth’s, but it is not on course to hit it, and its path is checked as part of the usual tracking.',
      ] },
    ],
    sources: [
      { label: 'JAXA, Hayabusa2', url: 'https://global.jaxa.jp/projects/sas/hayabusa2/' },
      { label: 'Yada and others 2022, Nature Astronomy 6, 214', url: 'https://doi.org/10.1038/s41550-021-01550-6' },
    ],
  },
  gonggong: {
    lead: 'A reddish, slowly turning world beyond Neptune, about half as wide as Pluto, with one moon.',
    chapters: [
      { title: 'A blur, and a dot that moved', paras: [
        'Nobody has seen Gonggong close up, and no spacecraft has been near it. In these two pictures it is only a blur. But the faint dot beside it had moved round it from one to the next, and that gave away its moon, Xiangliu.',
        'Gonggong is about 1,230 km across and turns slowly, once in about 22 hours. It is clearly red.',
      ], view: {
        src: '/img/learn/gonggong-hubble-2009-2010.jpg', width: 1440, height: 720,
        alt: 'Two dark blue, blotchy pictures side by side, dated 6 Nov 2009 and 18 Sept 2010. Each has a white blob in the middle, and an arrow to a small, faint dot: below it in the first, to its upper right in the second.',
        caption: '<b data-k="photograph">Two photographs, in added colour.</b> Gonggong on 6 November 2009 and 18 September 2010, from the Hubble Space Telescope. The arrows point to Xiangliu. Credit: <a href="https://esahubble.org/images/opo1718a/">NASA, ESA, C. Kiss (Konkoly Observatory), and J. Stansberry (STScI)</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.',
      } },
      { title: 'What it is made of', paras: [
        'Its surface has water ice, and the red colour is probably from methane ice changed by sunlight over a very long time. Gonggong is far enough from the Sun, and big enough, that it may once have held methane that has since leaked away.',
      ] },
      { title: 'How it was found and named', paras: [
        'Mike Brown, David Rabinowitz and Megan Schwamb found it in pictures taken on 17 July 2007 at the Palomar Observatory in California, and it was announced in 2009. It was known by a code number and a nickname for years. In 2020 it was named for the Chinese god of water, who is said to have caused floods. The International Astronomical Union has not formally named it a dwarf planet, although it is big enough to be one.',
      ] },
      { title: 'Its moon', paras: [
        'One, Xiangliu, found in 2016 in pictures from the Hubble Space Telescope. It is named for the nine-headed serpent servant of Gonggong in the same legends, and is about 100 km wide.',
      ] },
      { title: 'What is still unknown', paras: [
        'How much methane it still has, and whether its surface has changed. It takes about 550 years to go round the Sun, on a path tilted about 31 degrees from the plane of the planets, and nothing is on its way there.',
      ] },
    ],
    sources: [
      { label: 'NASA, dwarf planets', url: 'https://science.nasa.gov/dwarf-planets/' },
      { label: 'Minor Planet Center, Gonggong', url: 'https://minorplanetcenter.net/db_search/show_object?object_id=225088' },
    ],
  },
  quaoar: {
    lead: 'A dark, icy world in the Kuiper belt about a third as wide as our Moon, with a moon and two rings.',
    chapters: [
      { title: 'A few dots wide', paras: [
        'Nobody has seen Quaoar close up, and no spacecraft has been near it. In 2002 the Hubble Space Telescope could just make out that it is a disc and not a point, but nothing on its surface.',
        'Quaoar is about 1,110 km across. It was one of the first bodies in the Kuiper belt whose size Hubble could measure directly. Its surface is dark and slightly red.',
      ], view: {
        src: '/img/learn/quaoar-hubble-2002.jpg', width: 1370, height: 653,
        alt: 'A white shape about six squares wide, blurred at its edges, on black.',
        caption: '<b data-k="photograph">A photograph, put together from 16.</b> Quaoar in July and August 2002, from the Hubble Space Telescope, about 6.5 billion km away. Each square is one dot of the picture. Credit: <a href="https://esahubble.org/images/opo0217e/">NASA/ESA and M. Brown (Caltech)</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, cropped.',
      } },
      { title: 'What it is made of', paras: [
        'It is a mix of rock and ice, and its surface has frozen water in a crystalline form, and probably some methane. Its density is about 1.7 times that of water.',
      ] },
      { title: 'How it was found and named', paras: [
        'Mike Brown and Chad Trujillo found it in pictures taken on 4 June 2002 at the Palomar Observatory in California. It is named for the creator force in the myths of the Tongva people, who lived in the area around Los Angeles.',
      ] },
      { title: 'Its moon and rings', paras: [
        'One moon, Weywot, found in Hubble pictures taken in 2006 and announced in 2007, named for the son of Quaoar. It is somewhere between 116 and 172 km wide, going by the times it has passed in front of stars. Quaoar also has two rings, announced in 2023 after it passed in front of stars. Both lie further out than the distance inside which a moon cannot hold together, where material would be expected to gather into a moon, and that is not yet explained.',
      ] },
      { title: 'What is still unknown', paras: [
        'Why its rings have not formed a moon, and what its surface is like. Nothing is on its way there.',
      ] },
    ],
    sources: [
      { label: 'Fernández-Valenzuela and others 2026, the size of Weywot', url: 'https://doi.org/10.3847/2041-8213/ae6076' },
      { label: 'Morgado and others 2023, Nature 614, 239', url: 'https://doi.org/10.1038/s41586-022-05629-6' },
      { label: 'NASA, dwarf planets', url: 'https://science.nasa.gov/dwarf-planets/' },
    ],
  },
  orcus: {
    lead: 'A dwarf-planet-sized world beyond Neptune with a large moon, on a path that mirrors Pluto’s.',
    chapters: [
      { title: 'What it looks like', paras: [
        'No spacecraft has been near it. Orcus is about 920 km across, and it is grey rather than red, unlike many of its neighbours.',
      ] },
      { title: 'What it is made of', paras: [
        'Its surface has water ice, probably in a crystalline form, and a little of other ices. It is about 1.5 times as dense as water, so is a mix of ice and rock.',
      ] },
      { title: 'How it was found and named', paras: [
        'Mike Brown, Chad Trujillo and David Rabinowitz found it in pictures taken on 17 February 2004 at the Palomar Observatory in California. It is named for the Roman god of the underworld, who punished those who broke their oaths, a role that matches Pluto’s own naming.',
      ] },
      { title: 'Its moon', paras: [
        'One large moon, Vanth, found in 2005 in pictures from the Hubble Space Telescope. It is about half as wide as Orcus, and the two probably always show the same face to each other. Vanth is named for an Etruscan spirit that guides the dead.',
      ] },
      { title: 'What is still unknown', paras: [
        'Where Orcus came from, and why it is grey. Like Pluto it goes round the Sun twice for every three orbits of Neptune, and tends to be on roughly the opposite side of the Sun from Pluto. It takes about 247 years for one trip round.',
      ] },
    ],
    sources: [
      { label: 'Brown and others 2010, Astronomical Journal 139, 2700', url: 'https://doi.org/10.1088/0004-6256/139/6/2700' },
      { label: 'JPL Small-Body Database, Orcus', url: 'https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=90482' },
    ],
  },
  juno: {
    lead: 'One of the first asteroids found, a stony body about 247 km across in the main belt.',
    chapters: [
      { title: 'What it looks like', paras: [
        'It is about 247 km across and irregular in shape. No spacecraft has been near it, so it is known from telescopes and radar. It is brighter than most big asteroids.',
      ] },
      { title: 'What it is made of', paras: [
        'It is stony rock, of the kind called S-type.',
      ] },
      { title: 'How it was found', paras: [
        'Karl Harding found it on 1 September 1804 at Lilienthal in Germany, and it was the third asteroid to be found, after Ceres and Pallas. It is named for the Roman queen of the gods. For some years it was counted as a planet.',
      ] },
      { title: 'Spacecraft that have visited', paras: [
        'None. The NASA spacecraft called Juno is named for the goddess, and went to Jupiter, not to the asteroid.',
      ] },
      { title: 'Could it hit the Earth?', paras: [
        'No. It stays in the main belt between Mars and Jupiter, going round the Sun in about 4.4 years, and does not come near the Earth.',
      ] },
    ],
    sources: [
      { label: 'JPL Small-Body Database, 3 Juno', url: 'https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=3' },
      { label: 'NASA, asteroids', url: 'https://science.nasa.gov/solar-system/asteroids/' },
    ],
  },
  psyche: {
    lead: 'A large asteroid that may be made mostly of metal, and the target of a NASA spacecraft due there in 2029.',
    chapters: [
      { title: 'What it looks like', paras: [
        'It is about 220 km across on average and shaped like a lumpy potato. It is known from telescopes and radar, and no spacecraft has been near it yet.',
      ] },
      { title: 'What it is made of', paras: [
        'It reflects radar as if it were rich in metal, and its density is higher than that of most asteroids. It is thought to be made partly or mostly of iron and nickel, and may be the exposed core of a body that broke up. How much metal is not yet known, because the surface may also hold rock.',
      ] },
      { title: 'How it was found', paras: [
        'Annibale de Gasparis found it on 17 March 1852 at Naples, the 16th asteroid to be found. It is named for the Greek goddess of the soul.',
      ] },
      { title: 'Spacecraft that have visited', paras: [
        'NASA’s Psyche spacecraft was launched on 13 October 2023 and is due to reach it in August 2029. It will go round the asteroid for about two years, taking pictures and measuring its gravity and what it is made of.',
      ] },
      { title: 'Could it hit the Earth?', paras: [
        'No. It stays in the main belt between Mars and Jupiter, going round the Sun in about five years, and does not come near the Earth.',
      ] },
    ],
    sources: [
      { label: 'NASA, Psyche mission', url: 'https://science.nasa.gov/mission/psyche/' },
      { label: 'JPL Small-Body Database, 16 Psyche', url: 'https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=16' },
    ],
  },
  lutetia: {
    lead: 'A large, old, battered asteroid that the European spacecraft Rosetta passed in 2010.',
    chapters: [
      { title: 'What it looks like', paras: [
        'It is irregular, about 120 km at its longest and 75 km at its thinnest, and is covered in craters and boulders. Some parts are very old, with deep layers of dust that has slid down slopes.',
      ] },
      { title: 'What it is made of', paras: [
        'It is rocky, and its light does not clearly match either of two common types, carbon-rich or metal-rich. It is denser than most asteroids its size, about 3.4 times water, which fits a metal-rich or unusual stony makeup.',
      ] },
      { title: 'How it was found', paras: [
        'Hermann Goldschmidt found it on 15 November 1852 in Paris, and it is named for Lutetia, the Roman name of Paris.',
      ] },
      { title: 'Spacecraft that have visited', paras: [
        'Rosetta flew past on 10 July 2010 at about 3,200 km, on its way to comet 67P. It was the largest asteroid a spacecraft had been to until Dawn reached Vesta in 2011.',
      ] },
      { title: 'Could it hit the Earth?', paras: [
        'No. It stays in the main belt between Mars and Jupiter, going round the Sun in about 3.8 years, and does not come near the Earth.',
      ] },
    ],
    sources: [
      { label: 'JPL Small-Body Database, 21 Lutetia', url: 'https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=21' },
      { label: 'Sierks and others 2011, Science 334, 487', url: 'https://doi.org/10.1126/science.1207325' },
    ],
  },
  hektor: {
    lead: 'A long, peanut-shaped Jupiter Trojan, one of the biggest of its kind, with a tiny moon.',
    chapters: [
      { title: 'What it looks like', paras: [
        'It is very elongated, about twice as long as it is wide, perhaps two lumps joined together, with an average width of about 225 km. It turns once in about seven hours. No spacecraft has been near it.',
      ] },
      { title: 'What it is made of', paras: [
        'It is very dark, and probably made of rock and ice with a coat of dark material, as other Trojans are thought to be. Estimates of its density vary, and some are low enough to suggest empty space inside.',
      ] },
      { title: 'How it was found', paras: [
        'August Kopff found it on 10 February 1907 at Heidelberg in Germany. It is named for the Trojan hero Hector, although it lies in the swarm of asteroids that leads Jupiter, which is named for the Greek side. Trojan asteroids share Jupiter’s path round the Sun.',
      ] },
      { title: 'Spacecraft that have visited', paras: [
        'None has been. NASA’s Lucy spacecraft, launched in 2021, is visiting other Trojans but not this one. Hektor has a moon, Skamandrios, found in 2006 with the Keck telescope in Hawaii, about 12 km across.',
      ] },
      { title: 'Could it hit the Earth?', paras: [
        'No. It stays on Jupiter’s path, about 5 times as far from the Sun as the Earth is, and does not come near the Earth.',
      ] },
    ],
    sources: [
      { label: 'JPL Small-Body Database, 624 Hektor', url: 'https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=624' },
      { label: 'NASA, Lucy mission', url: 'https://science.nasa.gov/mission/lucy/' },
    ],
  },
  chiron: {
    lead: 'An icy body between Saturn and Uranus that behaves like an asteroid and a comet, the first of the centaurs.',
    chapters: [
      { title: 'What it looks like', paras: [
        'It is about 170 km across, although estimates vary, and very dark. At times it grows a coma, a faint cloud of gas and dust, like a comet, and for that reason it also has a comet number, 95P. No spacecraft has been near it.',
      ] },
      { title: 'What it is made of', paras: [
        'It is a mix of ice and dark rock, and the gas that comes off it is mostly carbon monoxide. Telescopes have shown some evidence of jets or rings round it, but this is not settled.',
      ] },
      { title: 'How it was found', paras: [
        'Charles Kowal found it in pictures taken on 18 October 1977 at the Palomar Observatory in California. It was the first of the centaurs, a group of icy bodies on paths between the giant planets, and it is named for the wise centaur of Greek legend who taught heroes. It brightened like a comet in 1988, and a coma was seen the next year.',
      ] },
      { title: 'Spacecraft that have visited', paras: [
        'None.',
      ] },
      { title: 'Could it hit the Earth?', paras: [
        'No. Its path ranges from about the distance of Saturn to about that of Uranus, and it goes round the Sun in about 50 years, and does not come near the Earth. Its path is not stable, and in some millions of years it is likely to be thrown out of its present path.',
      ] },
    ],
    sources: [
      { label: 'JPL Small-Body Database, 2060 Chiron', url: 'https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=2060' },
    ],
  },
  encke: {
    lead: 'A small comet with the shortest period of any bright one, back every three and a third years, and the source of a yearly meteor shower.',
    chapters: [
      { title: 'Its tail and its head', paras: [
        'The solid part is about 5 km across, and it is dark. Because it comes round so often it has lost much of its ice, and it makes only a faint coma and a short tail. It is rarely easy to see without a telescope.',
      ] },
      { title: 'Its path round the Sun', paras: [
        'It goes round the Sun in about 3.3 years, the shortest period of any comet that is regularly seen. Its path takes it from about the distance of Mercury out beyond the asteroid belt, to about four times the Earth’s distance. It last passed closest to the Sun in October 2023, and the next time is in early 2027.',
      ] },
      { title: 'How it was found', paras: [
        'Pierre Méchain first saw it in 1786, and it was seen again in 1795, 1805 and 1818. In 1819 Johann Encke worked out that these were all one comet going round in about 3.3 years, and said when it would return. It came back as he said, and it was named for him. It was the second comet shown to return, after Halley’s.',
      ] },
      { title: 'Spacecraft that have visited', paras: [
        'None has gone close. The NASA spacecraft MESSENGER, then in orbit round Mercury, photographed it and its tail in 2013. A NASA mission called CONTOUR was meant to fly past in 2003 but was lost soon after launch in 2002.',
      ] },
      { title: 'When to see it', paras: [
        'It sheds dust all along its path, and some of that dust meets the Earth each autumn as the Taurid meteors, which are slow and often bright. The best chance to see the comet itself is when it comes near the Earth in a good year, and then a pair of binoculars or small telescope is needed.',
      ] },
    ],
    sources: [
      { label: 'JPL Small-Body Database, 2P/Encke', url: 'https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=2P' },
      { label: 'NASA, comets', url: 'https://science.nasa.gov/solar-system/comets/' },
    ],
  },
  proteus: {
    lead: 'The second-largest moon of Neptune, a dark, lumpy world found in pictures taken by Voyager 2 in 1989.',
    chapters: [
      { title: 'What it looks like up close', paras: [
        'It is about 420 km across and lumpy, with flat faces, so large that it is only just too small to have pulled itself into a ball. It is dark and covered in craters.',
      ] },
      { title: 'What it is made of', paras: [
        'Its density is low, and it may be partly ice, but its surface reflects only about a tenth of the light that falls on it. It is not well known what it is made of.',
      ] },
      { title: 'How it was found', paras: [
        'It was not seen from the Earth, because it is dark and close to the glare of Neptune. Stephen Synnott found it in pictures taken by Voyager 2 in 1989. It was named for a Greek sea god who could change shape.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'Voyager 2, which flew past Neptune on 25 August 1989. No other spacecraft has been there.',
      ] },
      { title: 'What is still unknown', paras: [
        'What its surface and inside are really like. Only part of it was seen well, and no spacecraft is on the way.',
      ] },
    ],
    sources: [
      { label: 'NASA, Neptune’s moons', url: 'https://science.nasa.gov/neptune/moons/' },
    ],
  },
  dysnomia: {
    lead: 'The only known moon of Eris, a dark world several hundred kilometres wide.',
    chapters: [
      { title: 'A dot beside a brighter one', paras: [
        'Nobody has seen Dysnomia close up. It has only ever been a dot in telescopes. The newest measurement, from 2023, makes it about 615 km across; the 700 km above is an older estimate. It is dark, much darker than Eris, whose surface is brighter than fresh snow.',
      ], view: {
        src: '/img/learn/eris-dysnomia-hubble-2006.jpg', width: 1380, height: 657,
        beside: true, marks: [[36.4, 61, 'Dysnomia'], [50, 36, 'Eris', 'up']],
        alt: 'A white blob with a ragged orange edge on dark red, and one small orange dot to its lower left.',
        caption: '<b data-k="photograph">A photograph, in added colour.</b> Eris and Dysnomia on 30 August 2006, from the Hubble Space Telescope. The bright blob is light spread out by the telescope; Eris itself would be far smaller here. Credit: <a href="https://esahubble.org/images/opo0724a/">NASA, ESA, and M. Brown (California Institute of Technology)</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, cropped.',
      } },
      { title: 'What it is made of', paras: [
        'Not well known. Its density is poorly measured, and it leans towards being mostly ice.',
      ] },
      { title: 'How it was found', paras: [
        'Mike Brown’s team found it in September 2005, in pictures taken with the Keck telescope in Hawaii, a few weeks after Eris was announced. It was nicknamed Gabrielle, after a television character, and in 2006 was named Dysnomia, the spirit of lawlessness and daughter of Eris.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'None has been near it.',
      ] },
      { title: 'What is still unknown', paras: [
        'Its exact size and what it is made of. It goes round Eris in about 16 days at about 37,000 km. Watching that path let astronomers weigh Eris, which is how it is known to be about 27 per cent heavier than Pluto.',
      ] },
    ],
    sources: [
      { label: 'NASA, Eris', url: 'https://science.nasa.gov/dwarf-planets/eris/' },
      { label: 'Brown and Butler 2023, Planetary Science Journal 4, 193', url: 'https://arxiv.org/abs/2307.04848' },
      { label: 'JPL Small-Body Database, Eris', url: 'https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=136199' },
    ],
  },
  vanth: {
    lead: 'The moon of Orcus, about half as wide as the dwarf planet it goes round.',
    chapters: [
      { title: 'What it looks like up close', paras: [
        'It is about 440 km across, so large for a moon that the two are better thought of as a pair, as Pluto and Charon are. It is darker than Orcus, and has only been seen as a dot in telescopes.',
      ] },
      { title: 'What it is made of', paras: [
        'It is probably ice and rock, but this is not well known. One idea is that it formed from material thrown out when Orcus was hit by something large.',
      ] },
      { title: 'How it was found', paras: [
        'Mike Brown and Terry-Ann Suer found it in Hubble Space Telescope pictures taken in November 2005, and it was announced in 2007. It is named for a winged spirit in Etruscan belief who guided the dead.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'None has been near it.',
      ] },
      { title: 'What is still unknown', paras: [
        'Its exact size and mass. It goes round Orcus in about 9.5 days at about 9,000 km. Watching its path gives the mass of Orcus, and so how dense Orcus is.',
      ] },
    ],
    sources: [
      { label: 'Brown and others 2010, Astronomical Journal 139, 2700', url: 'https://doi.org/10.1088/0004-6256/139/6/2700' },
      { label: 'JPL Small-Body Database, Orcus', url: 'https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=90482' },
    ],
  },
  tethys: {
    lead: 'An icy moon of Saturn nearly as bright as fresh snow, with a crater two-fifths of its width and a canyon that runs most of the way round it.',
    picture: {
      src: '/img/learn/tethys-cassini-2017.jpg', width: 1020, height: 1020,
      alt: 'A round, pale grey, heavily cratered moon lit from the left, with one huge crater with a mountainous middle on its left side.',
      caption: '<b data-k="photograph">A photograph.</b> Tethys, from NASA’s Cassini spacecraft, released in 2017. The large crater with the mountainous middle, on the left, is Odysseus. Credit: NASA/JPL-Caltech/Space Science Institute. Saved at its original size.',
    },
    chapters: [
      { title: 'What it looks like up close', paras: [
        'Tethys is covered in craters, and one is huge. Odysseus is about 450 km across, more than two-fifths of the moon’s width, and has a ring of mountains, called Scheria Montes, at its centre, where the surface sprang back after the impact.',
        'A second great feature is Ithaca Chasma, a canyon about 100 km wide and 2,000 km long, which runs about three-quarters of the way round the moon. It may have formed as the inside froze and swelled. An older idea ties it to the Odysseus impact, but crater counts suggest the chasma is older.',
      ] },
      { title: 'What it is made of', paras: [
        'It is about 1,062 km across and is lighter than almost any large moon, at 0.98 times the density of water. That means it is nearly all water ice, with hardly any rock. Its surface reflects most of the light that falls on it.',
        'It circles Saturn in 1.9 days at about 295,000 km, always with the same face towards the planet. Two tiny moons, Telesto and Calypso, share its orbit, one ahead and one behind.',
      ] },
      { title: 'How it was found', paras: [
        'Giovanni Cassini found it in March 1684, with a very long telescope at the Paris Observatory, together with Dione. John Herschel proposed the name in 1847 for a Titaness of Greek myth.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'Voyager 1 and 2 photographed it in 1980 and 1981. Cassini flew by many times between 2004 and 2017, and these gave the pictures in which Odysseus and Ithaca Chasma are seen so clearly.',
      ] },
      { title: 'What is still unknown', paras: [
        'What made Ithaca Chasma, and why the moon is so bright, with a clean surface. Cassini’s measurements point to a coating of fine ice from the ring that Enceladus feeds, but this is not fully worked out.',
      ] },
    ],
    sources: [
      { label: 'NASA, Mighty Odysseus (PIA21613)', url: 'https://images.nasa.gov/details/PIA21613' },
      { label: 'NASA, Tethys', url: 'https://science.nasa.gov/saturn/moons/tethys/' },
      { label: 'NASA, Here Looking at You, Tethys (PIA20518)', url: 'https://images.nasa.gov/details/PIA20518' },
    ],
  },
  dione: {
    lead: 'A moon of Saturn with a bright icy surface, cliffs of ice that look like wisps from afar, and perhaps an ocean far below.',
    picture: {
      src: '/img/learn/dione-cassini-2015.jpg', width: 1020, height: 1020,
      alt: 'A close view of the curved edge of a grey, deeply cratered moon, with long straight cliffs and a large crater with a flat floor near the middle.',
      caption: '<b data-k="photograph">A photograph.</b> Dione, from NASA’s Cassini spacecraft during a close flyby on 16 June 2015, with part of the moon in shadow on the right. Credit: NASA/JPL-Caltech/Space Science Institute. Saved at its original size.',
    },
    chapters: [
      { title: 'What it looks like up close', paras: [
        'Dione has two kinds of ground. One side is heavily cratered. The other, which trails as it circles Saturn, is crossed by long bright streaks that looked like wisps in the earliest pictures. Cassini showed in 2005 that they are cliffs of ice, some hundreds of metres high, along fractures in the crust.',
        'There are craters across the whole surface, some of them over 100 km wide.',
      ] },
      { title: 'What it is made of', paras: [
        'Dione is about 1,123 km across. Its density, 1.48 times that of water, is higher than that of most of Saturn’s icy moons, so it must have more rock, probably in a large core, with a thick shell of ice around it.',
        'It goes round Saturn every 2.7 days at about 377,000 km, always showing one face to the planet. Two small moons, Helene and Polydeuces, share its orbit.',
      ] },
      { title: 'How it was found', paras: [
        'Giovanni Cassini found it in March 1684, with a long telescope in Paris, in the same month as Tethys. John Herschel proposed the name in 1847, for the Titaness Dione of Greek myth.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'Voyager 1 and 2 passed in 1980 and 1981. Cassini made five targeted flybys between 2005 and 2015, the last on 17 August 2015, which gave the pictures of the cliffs and a measurement of the pull of gravity.',
      ] },
      { title: 'What is still unknown', paras: [
        'Whether there is an ocean. In 2016 a study of Cassini’s gravity measurements suggested that Dione may have an ocean of water about 100 km under its crust, under a shell of ice. It comes from a model, not a direct measurement, and has not been confirmed.',
      ] },
    ],
    sources: [
      { label: 'NASA, Dione', url: 'https://science.nasa.gov/saturn/moons/dione/' },
      { label: 'NASA, Dione Craggy Surface (PIA17195)', url: 'https://images.nasa.gov/details/PIA17195' },
    ],
  },
  rhea: {
    lead: 'The second-largest moon of Saturn, a grey ball of ice, covered in craters, with a very thin atmosphere of oxygen and carbon dioxide.',
    picture: {
      src: '/img/learn/rhea-cassini-2005.jpg', width: 1100, height: 1100,
      alt: 'A large round grey moon, covered in craters of every size, brighter at the bottom than at the top.',
      caption: '<b data-k="photograph">A photograph, a mosaic of several.</b> Rhea, put together from 21 pictures taken by NASA’s Cassini spacecraft and released in 2005. The great basin Tirawa is just above and to the right of the middle. Credit: NASA/JPL/Space Science Institute. Reduced in size.',
    },
    chapters: [
      { title: 'Cliffs of clean ice', paras: [
        'From far off, one side of Rhea has pale, wispy streaks. Close to, they are cracks in the ground, some of them canyons several hundred metres deep. Darker material falls from the steep walls and leaves clean, bright ice showing.',
      ], view: {
        src: '/img/learn/rhea-ice-cliffs-2010.jpg', width: 2560, height: 1219,
        marks: [[60, 55, 'Bright ice walls', 'left']],
        alt: 'Dark grey ground crowded with craters, seen from above. Several bright white, jagged lines run from top to bottom across it, cutting through the craters.',
        caption: '<b data-k="photograph">A photograph, a mosaic of six.</b> Part of Rhea about 290 km across, from NASA’s Cassini spacecraft on 2 March 2010, half an hour after it passed 100 km above the moon. Credit: <a href="https://science.nasa.gov/photojournal/rheas-western-wisps/">NASA/JPL/Space Science Institute</a>, cropped and reduced in size.',
      } },
      { title: 'Craters, old and young', paras: [
        'Rhea is covered with craters of all sizes, many overlapping, and has not changed much for billions of years. The great Tirawa basin is one of two very old impact scars, each itself pitted with many smaller craters.',
        'One of the youngest marks is a crater about 50 km wide with bright rays spread round it. This is its rim. The crater floor is on the left, the bright band is its wall, and the rumpled ground on the right is ice thrown out when it was made.',
      ], view: {
        src: '/img/learn/rhea-crater-rim-2005.jpg', width: 1020, height: 1020, flip: true,
        alt: 'A bright, steep, winding crater wall runs down the left of the picture. To its right the ground is rumpled and swirled, with black shadows and many small sharp craters.',
        caption: '<b data-k="photograph">A photograph.</b> About 35 km of Rhea from 511 km up, taken by Cassini on 26 November 2005. Credit: <a href="https://science.nasa.gov/photojournal/catch-that-crater/">NASA/JPL/Space Science Institute</a>.',
      } },
      { title: 'What it is made of', paras: [
        'Rhea is about 1,527 km across, bigger than Pluto’s moon Charon, and second only to Titan among Saturn’s moons. It is about 1.2 times as dense as water, so about three-quarters of it is water ice and the rest rock.',
        'It goes round Saturn every 4.5 days at about 527,000 km, showing the same face to the planet. Cassini found a very thin atmosphere, with oxygen and carbon dioxide, much too thin to feel.',
      ] },
      { title: 'How it was found', paras: [
        'Giovanni Cassini found it on 23 December 1672, the second of the four moons that he found, after Iapetus. John Herschel proposed the name in 1847, for the Titaness Rhea of Greek myth, the mother of Zeus.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'Voyager 1 and 2 passed in 1980 and 1981. Cassini made targeted flybys between 2005 and 2013, passing within about 100 km in March 2010. The picture at the top of this page was made from photographs taken in 2005.',
      ] },
      { title: 'What is still unknown', paras: [
        'Whether it has a ring. In 2008 Cassini’s instruments seemed to show that matter was blocking particles near the moon, which suggested rings, but later pictures taken to look for them showed none. How much of its inside has separated into rock and ice is also not settled.',
      ] },
    ],
    sources: [
      { label: 'NASA, Rhea', url: 'https://science.nasa.gov/saturn/moons/rhea/' },
      { label: 'NASA, Rhea: Full Moon (PIA07763)', url: 'https://images.nasa.gov/details/PIA07763' },
    ],
  },
  amalthea: {
    lead: 'A small, red, lumpy moon of Jupiter that sits so close to the planet that it gives off more heat than it gets from the Sun.',
    chapters: [
      { title: 'What it looks like up close', paras: [
        'It is shaped like a lopsided potato, about 250 km long and about 128 km across at its narrowest, with a surface that is one of the reddest in the Solar System. Its craters are large for its size, and two of them, Pan and Gaea, are about 100 km and 80 km across.',
      ] },
      { title: 'What it is made of', paras: [
        'Its density is about that of water, which means it cannot be solid rock. It is probably a loose pile of rubble, perhaps with ice, held together by its own weak pull, with a lot of empty space inside, and the red colour may come from sulphur thrown out by Io.',
        'It is about 181,000 km from Jupiter, well inside the orbit of Io, and goes round in 12 hours. It gives off slightly more heat than it takes in from the Sun, which is thought to come from Jupiter’s radiation belts and magnetic field.',
      ] },
      { title: 'How it was found', paras: [
        'Edward Barnard found it on 9 September 1892, with the 36-inch telescope at the Lick Observatory in California. It was the fifth moon of Jupiter to be found, and the last to be found by looking through a telescope by eye, since everything since has been found in photographs. The name, from Greek myth, is that of the nymph who nursed the infant Zeus.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'Voyager 1 and 2 saw it in 1979. The Galileo spacecraft, which orbited Jupiter from 1995 to 2003, passed within about 160 km on 5 November 2002, and took the best pictures.',
      ] },
      { title: 'What is still unknown', paras: [
        'What it is made of, and where it came from. Its density and its place near Jupiter do not fit the idea that it formed where it is. It may have formed further out and moved in, but this is not settled.',
      ] },
    ],
    sources: [
      { label: 'NASA, Amalthea', url: 'https://science.nasa.gov/jupiter/jupiter-moons/amalthea/' },
      { label: 'NASA, Amalthea, a rubble-pile moon (PIA07248)', url: 'https://images.nasa.gov/details/PIA07248' },
    ],
  },
  thebe: {
    lead: 'A small, dark, lumpy moon of Jupiter, and the source of one of its faint rings.',
    chapters: [
      { title: 'What it looks like up close', paras: [
        'It is about 116 km long and 84 km across at its narrowest, shaped like a potato, with a dark, reddish surface and a few large craters. Its brightest patches are on the sides of craters.',
      ] },
      { title: 'What it is made of', paras: [
        'It is probably ice and rock, but little is known. It is one of Jupiter’s small inner moons, and it is dark, reflecting less than a tenth of the light that falls on it.',
        'It goes round Jupiter at about 222,000 km in 16 hours. Dust thrown off its surface by meteorite impacts forms the Thebe gossamer ring, a faint ring that stretches out as far as Thebe’s own orbit.',
      ] },
      { title: 'How it was found', paras: [
        'Stephen Synnott found it in pictures taken by Voyager 1 in March 1979, when the spacecraft was approaching Jupiter. It was the 14th moon of Jupiter to be known. It is named for a nymph in Greek myth.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'Voyager 1 found it, and the Galileo spacecraft, which was in orbit round Jupiter from 1995 to 2003, took the closest pictures of it.',
      ] },
      { title: 'What is still unknown', paras: [
        'What it is made of and where it came from, and how much dust it supplies to its ring.',
      ] },
    ],
    sources: [
      { label: 'NASA, Thebe', url: 'https://science.nasa.gov/jupiter/jupiter-moons/thebe/' },
    ],
  },
  himalia: {
    lead: 'The largest of the small outer moons of Jupiter, probably a captured asteroid, and the head of a family of small outer moons.',
    chapters: [
      { title: 'What it looks like up close', paras: [
        'It is about 170 km across, and it has only been seen as a small, dark, slightly elongated blob, in pictures from the Cassini spacecraft in 2000 and from New Horizons in 2007. Nothing of its surface can be seen.',
      ] },
      { title: 'What it is made of', paras: [
        'It is dark and rocky, and is thought to be much like a C-type asteroid. Its density is not well known.',
      ] },
      { title: 'How it was found', paras: [
        'Charles Perrine found it on 3 December 1904 at the Lick Observatory in California. It was the sixth moon of Jupiter found. It was known only by a number, Jupiter VI, until it was named in 1975, for a nymph in Greek myth.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'Cassini passed on its way to Saturn in 2000, and New Horizons on its way to Pluto in 2007. Both saw it only as a few pixels. No spacecraft has been sent to it.',
      ] },
      { title: 'What is still unknown', paras: [
        'Where it came from. Himalia goes round Jupiter at about 11.4 million km, much further than the big moons, taking about 250 days. Three other small moons, Elara, Lysithea and Leda, and perhaps Dia, follow similar paths. They may be pieces of one asteroid that Jupiter captured and that later broke up.',
      ] },
    ],
    sources: [
      { label: 'NASA, Himalia', url: 'https://science.nasa.gov/jupiter/jupiter-moons/himalia/' },
    ],
  },
  janus: {
    lead: 'One of two moons of Saturn that swap orbits every four years or so, so close to each other that they never pass.',
    chapters: [
      { title: 'What it looks like up close', paras: [
        'It is about 179 km across on average, with a dull, cratered surface worn smooth by a layer of dust.',
        'They go round Saturn at almost the same distance, at about 151,500 km, about 50 km apart, taking 16.7 hours. The inner one goes faster, so it catches up with the outer one. When they come within about 10,000 km, they pull on each other and swap orbits, so each moon ends up in the other’s old path. This is repeated every four years.',
      ] },
      { title: 'What it is made of', paras: [
        'Its density is only 0.63 times that of water, much less than the density of ice, so it has to be mostly empty space. It is probably a loose pile of ice and rubble rather than a solid block.',
      ] },
      { title: 'How it was found', paras: [
        'Audouin Dollfus saw it on 15 December 1966, in pictures taken from the Pic du Midi observatory in France. It was not known that there were two moons so close until 1978, when Stephen Larson and John Fountain worked out that the sightings of 1966 and later were of two separate moons, Janus and Epimetheus. Voyager 1 confirmed it in 1980. The name is that of the Roman god of doorways and beginnings.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'Voyager 1 and 2 passed in 1980 and 1981. Cassini flew by several times, and observed the orbit swap.',
      ] },
      { title: 'What is still unknown', paras: [
        'Where it comes from. Janus and Epimetheus may be two halves of one body that broke up. The pair are the only moons in the Solar System known to swap orbits like this, and why they ended up so close is not known.',
      ] },
    ],
    sources: [
      { label: 'NASA, Janus', url: 'https://science.nasa.gov/saturn/moons/janus/' },
    ],
  },
  epimetheus: {
    lead: 'A small, lumpy moon of Saturn that swaps orbits with its neighbour Janus every four years or so.',
    chapters: [
      { title: 'What it looks like up close', paras: [
        'It is about 116 km across on average, shaped like a lumpy ball, with many craters and a surface worn smooth by a layer of dust.',
      ] },
      { title: 'What it is made of', paras: [
        'Its density is only 0.64 times that of water, so it must be mostly empty space, a loose pile of ice and rubble. It is the smaller of the two, so it moves further when they swap.',
      ] },
      { title: 'How it was found', paras: [
        'Richard Walker saw it on 18 December 1966, three days after Audouin Dollfus saw Janus. In 1978 Stephen Larson and John Fountain showed that the sightings were of two moons, and Voyager 1 confirmed it in 1980. It is named for the brother of Prometheus in Greek myth, whose name means “afterthought”.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'Voyager 1 and 2 passed in 1980 and 1981. Cassini passed several times, and took the best pictures.',
      ] },
      { title: 'What is still unknown', paras: [
        'How it formed. The two moons may be pieces of one larger moon that broke up. The swap has been followed by Cassini and should go on for as long as the two stay together.',
      ] },
    ],
    sources: [
      { label: 'NASA, Epimetheus', url: 'https://science.nasa.gov/saturn/moons/epimetheus/' },
    ],
  },
  larissa: {
    lead: 'The fourth-largest moon of Neptune, a lumpy, cratered world found when it briefly dimmed a star.',
    chapters: [
      { title: 'What it looks like up close', paras: [
        'It is about 190 km across and shaped like a potato. Voyager 2 saw it as a dark, cratered body.',
      ] },
      { title: 'What it is made of', paras: [
        'It is probably rock and ice, but its density is not well measured.',
      ] },
      { title: 'How it was found', paras: [
        'Harold Reitsema, William Hubbard, Larry Lebofsky and David Tholen found it on 24 May 1981, when it passed in front of a star and the star blinked, and for some years it was thought to be a ring arc. Voyager 2 showed it was a moon in 1989. It is named for a lover of the sea god Poseidon in Greek myth.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'Voyager 2, in August 1989, which took the only close pictures.',
      ] },
      { title: 'What is still unknown', paras: [
        'What it is made of, and how it came to be where it is. It goes round Neptune at about 73,600 km every 13 hours, very close to the planet, and its orbit is likely to shrink over time.',
      ] },
    ],
    sources: [
      { label: 'NASA, Larissa', url: 'https://science.nasa.gov/neptune/moons/larissa/' },
    ],
  },
  nix: {
    lead: 'A small moon of Pluto that tumbles unpredictably as it goes round, found in 2005.',
    chapters: [
      { title: 'What it looks like up close', paras: [
        'It is about 50 km long and 33 km across, shaped like a rough lump, and is mostly grey with a patch of reddish ground round a crater. New Horizons took its picture in 2015.',
      ] },
      { title: 'What it is made of', paras: [
        'Water ice, as far as New Horizons could tell. Its surface is bright.',
      ] },
      { title: 'How it was found', paras: [
        'Hal Weaver and his team found it with the Hubble Space Telescope, together with Hydra, in images taken in May 2005 and announced in October 2005. It was named in 2006 for Nyx, the Greek goddess of night, whom some myths make the mother of Charon. The name also begins with N, for the New Horizons mission.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'New Horizons, which flew past Pluto on 14 July 2015 and took the first and only close pictures.',
      ] },
      { title: 'What is still unknown', paras: [
        'Which way it will be facing next year. The shifting pull of Pluto and Charon keeps it tumbling, so its days are never the same length. It goes round Pluto in about 25 days, at about 49,300 km.',
      ] },
    ],
    sources: [
      { label: 'NASA, Nix', url: 'https://science.nasa.gov/dwarf-planets/pluto/moons/nix/' },
    ],
  },
  hydra: {
    lead: 'The outermost known moon of Pluto, an irregular, icy body, found in 2005.',
    chapters: [
      { title: 'What it looks like up close', paras: [
        'It is about 51 km long and 31 km across at its narrowest, shaped like an irregular lump, and is bright, with a few large craters.',
      ] },
      { title: 'What it is made of', paras: [
        'Mostly water ice, as far as New Horizons could tell. Its surface is bright, as clean ice is.',
      ] },
      { title: 'How it was found', paras: [
        'Hal Weaver and his team found it with the Hubble Space Telescope, together with Nix, in images taken in May 2005 and announced in October 2005. It was named in 2006 for the many-headed water serpent that Heracles killed in Greek myth. The names Nix and Hydra were also chosen because their first letters, N and H, are those of the New Horizons mission.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'New Horizons, which flew past Pluto on 14 July 2015, is the only spacecraft to have seen it up close.',
      ] },
      { title: 'What is still unknown', paras: [
        'How Pluto’s small moons formed. They are thought to be made from the debris of the collision that made Charon. Hydra goes round Pluto in about 38 days at about 65,000 km, and, like Nix, it tumbles instead of spinning steadily, because of the pull of Pluto and Charon.',
      ] },
    ],
    sources: [
      { label: 'NASA, Hydra', url: 'https://science.nasa.gov/dwarf-planets/pluto/moons/hydra/' },
    ],
  },
  prometheus: {
    lead: 'A small, potato-shaped moon of Saturn that herds the inner edge of the F ring, found in 1980.',
    chapters: [
      { title: 'What it looks like up close', paras: [
        'It is about 86 km across and extremely irregular, covered in craters, the biggest about 20 km across. Cassini took its best pictures when it passed close in December 2015.',
      ] },
      { title: 'What it is made of', paras: [
        'It is probably a porous, icy body. Its density is only about half that of water (0.48 times), which means it is mostly ice with a lot of empty space inside.',
      ] },
      { title: 'How it was found', paras: [
        'It was found in pictures from Voyager 1 in October 1980. It was first called S/1980 S27, and is named for the Titan Prometheus of Greek myth, who stole fire from the gods and gave it to people.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'Voyager 1 found it. Cassini studied it for years, with its closest pass on 6 December 2015.',
      ] },
      { title: 'What is still unknown', paras: [
        'How the two moons shape the F ring. Prometheus goes round Saturn in 14.7 hours at about 139,400 km, just inside the F ring. Each time it passes the ring’s inner edge it pulls out a strand of ring material, which leaves streaks and channels that can be seen in Cassini’s pictures.',
      ] },
    ],
    sources: [
      { label: 'NASA, Prometheus', url: 'https://science.nasa.gov/saturn/moons/prometheus/' },
    ],
  },
  pandora: {
    lead: 'A small moon of Saturn that goes round just outside the F ring, found in 1980.',
    chapters: [
      { title: 'What it looks like up close', paras: [
        'A potato-shaped moon with a mean radius of about 41 km.',
      ] },
      { title: 'What it is made of', paras: [
        'Ice, coated in a fine, dust-sized icy material. Its density, 0.49 times that of water, is about the same as its neighbour Prometheus, so it is probably porous too.',
      ] },
      { title: 'How it was found', paras: [
        'It was found in Voyager 1 pictures in October 1980 and first called S/1980 S26. It was named in 1985 for Pandora of Greek myth.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'Voyager 1 found it, and Cassini photographed it many times while it was at Saturn.',
      ] },
      { title: 'What is still unknown', paras: [
        'How it and Prometheus, only about 2,300 km apart, keep the F ring in shape. Pandora goes round Saturn in 15.1 hours at about 141,700 km, just outside the F ring, and tends to disturb it, while Prometheus, just inside, helps to keep the main ring in place.',
      ] },
    ],
    sources: [
      { label: 'NASA, Pandora', url: 'https://science.nasa.gov/saturn/moons/pandora/' },
    ],
  },
  puck: {
    lead: 'The largest of the small inner moons of Uranus, found by Voyager 2 in 1985.',
    chapters: [
      { title: 'What it looks like up close', paras: [
        'It is about 162 km across, smaller than the five big moons of Uranus, which are each more than 400 km across. Voyager 2 took the only close pictures, in January 1986.',
      ] },
      { title: 'How it was found', paras: [
        'It turned up in December 1985 in pictures sent back by Voyager 2 as it approached Uranus, and was first called S/1985 U1. It is named for a mischievous sprite in Shakespeare’s play A Midsummer Night’s Dream.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'Voyager 2, which flew past Uranus on 24 January 1986. No spacecraft has been back.',
      ] },
      { title: 'What is still unknown', paras: [
        'Most of what it is made of, because only Voyager 2 has looked at it. It goes round Uranus in 18.3 hours at about 86,000 km, close to the plane of the planet’s equator.',
      ] },
    ],
    sources: [
      { label: 'NASA, Puck', url: 'https://science.nasa.gov/uranus/moons/puck/' },
    ],
  },
  hiiaka: {
    lead: 'The larger and outer of the two moons of the dwarf planet Haumea, found in 2005.',
    chapters: [
      { title: 'What it is made of', paras: [
        'Its surface is mostly water ice, and it is very bright.',
      ] },
      { title: 'How it was found', paras: [
        'Michael Brown’s team found it in January 2005 with the Keck telescope on Mauna Kea in Hawaii, and it was the first moon found going round Haumea. Both Haumea’s moons are named from Hawaiian mythology, in homage to the place where they were found. Hiʻiaka is a daughter of the goddess Haumea.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'None. It has only been seen from the Earth, with large telescopes, and from space telescopes.',
      ] },
      { title: 'What is still unknown', paras: [
        'How it formed. It is about 370 km wide, measured when it passed in front of a star in April 2021, and it is light for its size, so it may be full of gaps. It and Namaka are thought to be pieces of ice thrown off when something struck Haumea long ago. It goes round Haumea every 49 days at about 49,400 km.',
      ] },
    ],
    sources: [
      { label: 'NASA, Haumea', url: 'https://science.nasa.gov/dwarf-planets/haumea/' },
      { label: 'Fernández-Valenzuela and others 2025, Nature Communications 16, 10926', url: 'https://doi.org/10.1038/s41467-025-65749-1' },
      { label: 'Brown et al., Keck laser guide star adaptive optics discovery of a satellite to 2003 EL61, Astrophysical Journal 632, L45 (2005)', url: 'https://iopscience.iop.org/article/10.1086/497641' },
      { label: 'Brown, The discovery of 2003 EL61 (Caltech)', url: 'https://web.gps.caltech.edu/~mbrown/2003EL61/' },
    ],
  },
  namaka: {
    lead: 'The smaller and inner of the two moons of the dwarf planet Haumea, found in 2005.',
    chapters: [
      { title: 'How it was found', paras: [
        'Michael Brown’s team found it with the Keck telescope in Hawaii in 2005, a few months after Hiʻiaka. It is named for Namaka, a water spirit in Hawaiian myth and a daughter of the goddess Haumea.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'None. It has only been seen from the Earth and from space telescopes.',
      ] },
      { title: 'What is still unknown', paras: [
        'Almost everything about it, including its size. Its orbit is noticeably stretched: it goes round Haumea every 18 days, at distances that vary between about 20,600 and 30,700 km, and is pulled about by its larger sibling Hiʻiaka. Its position is less certain than most moons here: JPL puts it within about 1,600 km of where it should be in 2025.',
      ] },
    ],
    sources: [
      { label: 'NASA, Haumea', url: 'https://science.nasa.gov/dwarf-planets/haumea/' },
    ],
  },
  weywot: {
    lead: 'The only known moon of the dwarf planet Quaoar, found in 2006.',
    chapters: [
      { title: 'How it was found', paras: [
        'Michael Brown and Terry-Ann Suer found it in pictures from the Hubble Space Telescope in February 2006. Brown left the naming to the Tongva people of the Los Angeles area, whose creator god gave Quaoar its name. They chose Weywot, a sky god and the son of Quaoar. The name became official in 2009.',
      ] },
      { title: 'Spacecraft that have seen it', paras: [
        'None. It has been seen only by telescopes.',
      ] },
      { title: 'What is still unknown', paras: [
        'Its exact size. The times it has passed in front of stars put it somewhere between 116 and 172 km wide. Its orbit was poorly known until 2025, when Benjamin Proudfoot and others put together sightings from 2006 to 2025. It goes round Quaoar in about 12.4 days, at about 13,300 km, on a path close to a circle. Earlier studies had disagreed about both the time and the shape.',
      ] },
    ],
    sources: [
      { label: 'The Planetary Society, Herse and Weywot', url: 'https://www.planetary.org/articles/2206' },
      { label: 'Fernández-Valenzuela and others 2026, the size of Weywot', url: 'https://doi.org/10.3847/2041-8213/ae6076' },
      { label: 'Proudfoot and others 2025, Weywot’s orbit', url: 'https://arxiv.org/abs/2511.07351' },
    ],
  },
  xiangliu: {
    lead: 'The moon of the dwarf planet Gonggong, found in Hubble pictures from 2009 and 2010 and announced in 2016.',
    chapters: [
      { title: 'How it was found', paras: [
        'Csaba Kiss, Gábor Marton and their colleagues found it in Hubble Space Telescope pictures taken in 2009 and 2010. It is named for Xiangliu, a nine-headed snake that served the water god Gonggong in Chinese myth.',
      ], view: {
        src: '/img/learn/gonggong-hubble-2009-2010.jpg', width: 1440, height: 720,
        alt: 'Two dark blue, blotchy pictures side by side, dated 6 Nov 2009 and 18 Sept 2010. Each has a white blob in the middle, and an arrow to a small, faint dot: below it in the first, to its upper right in the second.',
        caption: '<b data-k="photograph">Two photographs, in added colour.</b> Gonggong on 6 November 2009 and 18 September 2010, from the Hubble Space Telescope. The arrows point to Xiangliu. Credit: <a href="https://esahubble.org/images/opo1718a/">NASA, ESA, C. Kiss (Konkoly Observatory), and J. Stansberry (STScI)</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.',
      } },
      { title: 'Spacecraft that have seen it', paras: [
        'None. It has been seen only by telescopes.',
      ] },
      { title: 'What is still unknown', paras: [
        'Its size, which is not well measured, and which way its orbit is tilted. The Hubble pictures fit two mirror-image orbits equally well, so we know the size and shape of the orbit, an average distance of about 24,000 km and about 25 days to go round, but not where along it the moon is. For that reason it is not placed in the 3D view.',
      ] },
    ],
    sources: [
      { label: 'Kiss and others, Icarus, 2019', url: 'https://doi.org/10.1016/j.icarus.2019.03.013' },
    ],
  },
};

/** What a world's density says about it. The figure alone cannot tell ice from rubble, so each line follows what that world's own page says, with its sources. A world whose density is not well measured says so; one that is not here gets no line. */
const say = (note: string, ...ids: string[]) => Object.fromEntries(ids.map((id) => [id, note]));
export const DENSITY_SAYS: Record<string, string | undefined> = {
  ...say('Less dense than solid ice, so it must be full of empty space.', 'epimetheus', 'hyperion', 'janus', 'pandora', 'prometheus'),
  ...say('So light that it must be mostly ice.', 'iapetus', 'mimas', 'miranda', 'rhea', 'tethys'),
  ...say('Light enough to be roughly half ice.', 'ariel', 'callisto', 'charon', 'ganymede', 'oberon', 'titan', 'titania', 'umbriel'),
  ...say('A mixture of rock and ice.', 'dione', 'enceladus', 'phoebe', 'triton'),
  ...say('Lighter than solid rock, so part of it may be empty space.', 'deimos', 'phobos'),
  ...say('About as light as water, so it cannot be solid rock.', 'amalthea'),
  ...say('Dense enough to be mostly rock and metal.', 'europa', 'io', 'moon'),
  ...say('Not well measured.', 'himalia', 'larissa', 'thebe'),
};
