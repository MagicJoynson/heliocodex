/**
 * Galaxies and nebulae with a page of their own. Everything here is written by hand from a named source:
 * a figure that has no source is left out, and a figure that sources disagree on says so.
 * Each page uses the record layout (src/lib/record.ts), so the data sheet reads the same as for a world or a star.
 */
import type { CellKey } from '../lib/record';

export interface DeepSkyCell { key: CellKey; label?: string; value: string; unit?: string; note?: string }
export interface DeepSky {
  id: string;
  name: string;
  /** one line under the name: what sort of thing it is */
  kind: string;
  /** a plain description for search and the share card, one sentence of measured fact */
  summary: string;
  lead: string;
  constellation: string;
  /** Messier catalogue number, where the object has one */
  m?: number;
  /** distance in light years, for sorting the Messier table; the cell holds the figure as written */
  ly?: number;
  cells: DeepSkyCell[];
  chapters: { title: string; paras: string[] }[];
  photo: { src: string; width: number; height: number; alt: string; caption: string };
  /** a second picture, shown in the first chapter */
  photo2?: { src: string; width: number; height: number; alt: string; caption: string };
  /** the id /explore?go= takes, where the 3D view can place it */
  go?: string;
  /** the Atlas entry, where there is one */
  atlas?: string;
  lessons: string[];
  sources: { label: string; url: string }[];
  /** other names people look it up by */
  also: string;
}

export const DEEP_SKY: DeepSky[] = [
  {
    id: 'andromeda-galaxy',
    name: 'The Andromeda Galaxy',
    kind: 'Spiral galaxy',
    summary: 'The Andromeda Galaxy (M31) is a spiral galaxy 2.5 million light years away in the constellation Andromeda, the nearest large galaxy to the Milky Way.',
    lead: 'The nearest large galaxy to our own, and a faint smudge you can see without a telescope from a dark site.',
    constellation: 'Andromeda',
    m: 31,
    ly: 2500000,
    also: 'M31 Messier 31 NGC 224 Andromeda',
    cells: [
      { key: 'distance', value: '2.5', unit: 'million light years', note: 'Light leaving it now arrives in 2.5 million years. A survey of nearby galaxies (McConnachie 2012) puts it at 783 kiloparsecs, which is 2.55 million light years.' },
      { key: 'size', value: '260,000', unit: 'light years across', note: 'NASA’s figure. Where a galaxy ends is a matter of definition, so other surveys give smaller widths.' },
      { key: 'type', value: 'Spiral', note: 'A flat turning disc with arms and a bright centre, tilted so that we see it at a slant. Catalogued as M31 and NGC 224.' },
      { key: 'seen', value: 'Unaided eye', note: 'From a dark site, as a faint, long smudge in the constellation Andromeda.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'The Andromeda Galaxy is the largest galaxy near the Milky Way, and the two are the main members of the Local Group, the small family of galaxies we belong to. Its light takes about 2.5 million years to reach us.',
          'A Hubble mosaic of part of the galaxy separates about 200 million of its stars, and still only a small part of the galaxy’s stars can be told apart one by one.',
          'Infrared pictures from NASA’s Spitzer telescope show rings of dust in its disc. Astronomers read them as the mark of a collision with its small neighbour M32 more than 200 million years ago.',
        ],
      },
      {
        title: 'Where it is going',
        paras: [
          'Andromeda is coming towards us at about 250,000 miles an hour, which is about 110 kilometres a second. In 2012 Hubble measurements were taken to mean a head-on meeting in about 4 billion years, with the two galaxies merging some time after that. In 2025 a team led by Till Sawala ran the sums again with Hubble and Gaia measurements and found only a roughly even chance that the two galaxies merge in the next 10 billion years. The outcome is not settled.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/andromeda-hubble-mosaic.jpg', width: 1280, height: 299,
      alt: 'A long, narrow picture of a tilted spiral galaxy: a bright yellow centre, lanes of dark dust and a blue outer rim crowded with stars.',
      caption: '<b>A photograph.</b> Part of the Hubble mosaic of Andromeda, cut down in size. Credit: NASA, ESA, B. Williams (University of Washington), CC BY 4.0.',
    },
    go: 'local-group',
    atlas: '/atlas#mark-andromeda',
    lessons: ['how-it-all-ends', 'how-galaxies-form-and-change', 'kinds-of-galaxy'],
    sources: [
      { label: 'NASA Science, Andromeda Galaxy', url: 'https://science.nasa.gov/universe/galaxies/andromeda/' },
      { label: 'ESA/Hubble, heic2501a', url: 'https://esahubble.org/images/heic2501a/' },
      { label: 'NASA, Hubble shows the Milky Way is destined for a head-on collision (2012)', url: 'https://science.nasa.gov/missions/hubble/nasas-hubble-shows-milky-way-is-destined-for-head-on-collision/' },
      { label: 'Sawala and others 2025, Nature Astronomy', url: 'https://www.nature.com/articles/s41550-025-02563-1' },
      { label: 'McConnachie 2012, Astronomical Journal 144, 4', url: 'https://ui.adsabs.harvard.edu/abs/2012AJ....144....4M' },
    ],
  },
  {
    id: 'crab-nebula',
    name: 'The Crab Nebula',
    kind: 'Supernova remnant',
    summary: 'The Crab Nebula (M1) is the remains of a star that exploded in 1054, about 6,500 light years away in Taurus, with a pulsar at its centre that turns about 30 times a second.',
    lead: 'What is left of a star that Chinese astronomers saw explode in the year 1054.',
    constellation: 'Taurus',
    m: 1,
    ly: 6500,
    also: 'M1 Messier 1 NGC 1952 SN 1054 supernova remnant pulsar',
    cells: [
      { key: 'distance', value: '6,500', unit: 'light years', note: 'The figure ESA/Hubble gives for the nebula. Measuring distances inside the Galaxy this way is hard, and published values for the Crab differ somewhat.' },
      { key: 'size', value: 'About 10', unit: 'light years across', note: 'NASA’s Hubble page. It is still growing, and the figure depends on where the edge is drawn: NASA’s Messier 1 page gives six light years for the remnant.' },
      { key: 'type', value: 'Supernova remnant', note: 'Gas thrown off by an exploding star, lit from inside by the pulsar it left behind.' },
      { key: 'found', label: 'Exploded', value: '1054', note: 'Recorded by Chinese astronomers as a new bright star. It is the first entry, M1, in Charles Messier’s catalogue of fuzzy objects that are not comets.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'The Crab Nebula is the cloud of gas left when a massive star ran out of fuel, collapsed and exploded as a supernova. The explosion was seen from Earth in 1054 and recorded by Chinese astronomers.',
          'At its heart is a neutron star, the collapsed core of that star, turning about 30 times every second. It sends out beams of radiation that sweep past us like a lighthouse, so it seems to pulse about 30 times a second. Its radiation lights the gas around it, which is why the Crab shines.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/crab-nebula-hubble.jpg', width: 1100, height: 1100,
      alt: 'A ragged oval cloud laced with orange and green threads, glowing blue inside.',
      caption: '<b>A photograph.</b> The Crab Nebula by the Hubble Space Telescope, with the colours chosen. Credit: NASA, ESA and Allison Loll/Jeff Hester (Arizona State University), with acknowledgement to Davide De Martin (ESA/Hubble), CC BY 4.0.',
    },
    lessons: ['supernovae', 'neutron-stars-and-pulsars', 'how-stars-live-and-die'],
    sources: [
      { label: 'ESA/Hubble, heic0515a', url: 'https://esahubble.org/images/heic0515a/' },
      { label: 'NASA Science, The Crab Nebula', url: 'https://science.nasa.gov/missions/hubble/the-crab-nebula/' },
      { label: 'NASA Science, Messier 1', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-1/' },
    ],
  },
  {
    id: 'orion-nebula',
    name: 'The Orion Nebula',
    kind: 'Star-forming nebula',
    summary: 'The Orion Nebula (M42) is a cloud of glowing gas about 1,300 light years away where stars are forming, visible to the unaided eye below Orion’s belt.',
    lead: 'A cloud of glowing gas where new stars are being made, and the fuzzy patch below Orion’s belt.',
    constellation: 'Orion',
    m: 42,
    ly: 1300,
    also: 'M42 Messier 42 NGC 1976 great nebula Trapezium',
    cells: [
      { key: 'distance', value: 'About 1,300', unit: 'light years', note: 'The Orion Nebula Cluster is 388 ± 5 parsecs away, about 1,265 light years (Kounkel and others 2017, from radio positions measured over about two years). Older sources, including the 2006 Hubble release, say 1,500.' },
      { key: 'size', value: 'About 11', unit: 'light years in the Hubble picture', note: 'The mosaic covers 30 arcminutes of sky, which is about 11 light years at this distance. The cloud itself reaches further.' },
      { key: 'type', value: 'Emission nebula', note: 'Gas lit up by the ultraviolet light of young, hot stars inside it.' },
      { key: 'seen', value: 'Unaided eye', note: 'As a fuzzy patch in Orion’s sword, below the three stars of the belt. Binoculars show it clearly.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'The Orion Nebula is a stellar nursery: a cloud of gas and dust in which stars are forming now. More than 3,000 stars of different sizes show in the Hubble mosaic, most of them newly made.',
          'The brightest region at its centre is home to four heavy stars called the Trapezium, after the shape they make. Their light makes the surrounding gas glow. Near them are young stars still ringed by discs of material, the discs planets may form in, which are too small to see in the picture.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/orion-nebula-hubble.jpg', width: 1100, height: 1100,
      alt: 'A great glowing cloud of pink, orange and grey gas with a bright hollow near the middle.',
      caption: '<b>A photograph.</b> The Orion Nebula by the Hubble Space Telescope. Credit: NASA, ESA, M. Robberto (STScI/ESA) and the Hubble Space Telescope Orion Treasury Project Team, CC BY 4.0.',
    },
    go: 'orion-nebula',
    lessons: ['nebulae-and-star-birth', 'how-stars-live-and-die'],
    sources: [
      { label: 'ESA/Hubble, heic0601a', url: 'https://esahubble.org/images/heic0601a/' },
      { label: 'NASA, Hubble Messier catalog: M42, the Orion Nebula (constellation Orion)', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-42/' },
      { label: 'Kounkel and others 2017, GOBELINS survey (arXiv 1609.04041)', url: 'https://arxiv.org/abs/1609.04041' },
    ],
  },
  {
    id: 'pillars-of-creation',
    name: 'The Pillars of Creation',
    kind: 'Columns of gas and dust in the Eagle Nebula',
    summary: 'The Pillars of Creation are columns of gas and dust in the Eagle Nebula, 6,500 light years away in Serpens, where new stars are forming.',
    lead: 'Three columns of gas and dust inside the Eagle Nebula, with new stars forming in their tips.',
    constellation: 'Serpens',
    also: 'Eagle Nebula M16 NGC 6611 pillars Hubble Webb',
    cells: [
      { key: 'distance', value: '6,500', unit: 'light years', note: 'The figure on NASA’s Webb page for the Eagle Nebula, which the pillars sit in. NASA’s Messier 16 page and ESA/Hubble say 7,000, so the sources differ.' },
      { key: 'type', value: 'Columns', note: 'Gas and dust. Dense cloud left standing as the light of nearby young stars wears the rest away.' },
      { key: 'found', label: 'Famous pictures', value: '1995', note: 'Hubble first photographed them in 1995 and again in 2014. Webb’s infrared picture of 2022 shows the stars inside.' },
    ],
    chapters: [
      {
        title: 'What they are',
        paras: [
          'The pillars look like rock arches and spires, but they are filled with thin gas and dust, and they are changing all the time. They sit inside the much larger Eagle Nebula, a star-forming cloud in the constellation Serpens.',
          'Where a knot of gas and dust inside a pillar grows massive enough, it collapses under its own gravity, slowly heats up and eventually becomes a star. Young stars still forming in the pillars throw out jets that run into the surrounding cloud, which shows as wavy lines at the edges of some columns.',
          'Visible light and infrared show different things. Hubble’s picture shows the dust as dark and solid. In infrared the dust thins out and the stars inside show through. The colours in both pictures were chosen.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/pillars-hubble-and-webb.jpg', width: 1100, height: 950,
      alt: 'Two pictures of the same tall pillars of cloud side by side: dark and solid on the left, thinner and full of stars on the right.',
      caption: '<b>Two real pictures, side by side.</b> Left: the Hubble telescope, mostly in visible light. Right: the Webb telescope, in infrared. Credit: NASA, ESA, Hubble Heritage Team (left); NASA, ESA, CSA, STScI; J. DePasquale, A. Koekemoer, A. Pagan (right). CC BY 4.0.',
    },
    lessons: ['the-whole-spectrum', 'nebulae-and-star-birth'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M16, the Eagle Nebula (constellation Serpens)', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-16/' },
      { label: 'NASA Science, Webb’s portrait of the Pillars of Creation', url: 'https://science.nasa.gov/missions/webb/nasas-webb-takes-star-filled-portrait-of-pillars-of-creation/' },
    ],
  },
  {
    id: 'large-magellanic-cloud',
    name: 'The Large Magellanic Cloud',
    kind: 'Irregular dwarf galaxy',
    summary: 'The Large Magellanic Cloud is a small irregular galaxy about 163,000 light years away that orbits the Milky Way, visible to the unaided eye from the Southern Hemisphere.',
    lead: 'A small galaxy that circles our own, and the home of Supernova 1987A.',
    constellation: 'Dorado and Mensa',
    also: 'LMC Magellanic Clouds Tarantula Nebula SN 1987A',
    cells: [
      { key: 'distance', value: '163,000', unit: 'light years', note: 'The figure NASA’s Swift pages use, which the lessons here use too. A survey of nearby galaxies (McConnachie 2012) gives about 50 kiloparsecs, which is 163,000 light years. NASA’s own page on the galaxy says nearly 200,000, so the sources differ.' },
      { key: 'type', value: 'Irregular', note: 'A small galaxy without a clear shape, scattered with glowing clouds where stars are being born.' },
      { key: 'seen', value: 'Unaided eye', note: 'From the Southern Hemisphere, as a faint glowing patch. It never rises for most of Europe.' },
      { key: 'found', label: 'A star exploded in it', value: '1987', note: 'Supernova 1987A, the first supernova bright enough to see with the naked eye since 1604.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'The Large Magellanic Cloud and its smaller partner, the Small Magellanic Cloud, are the two closest major galaxies to the Milky Way. They orbit each other and the Milky Way, and NASA puts them about 163,000 and 200,000 light years away.',
          'The Large Cloud is small and irregular, and full of glowing nebulae, the plainest sign that new stars are being born. One of them, the Tarantula Nebula, is the brightest stellar nursery in our cosmic neighbourhood.',
          'In February 1987 a star in the Large Cloud exploded. Supernova 1987A was the first supernova visible to the naked eye since 1604, and Hubble has photographed its ring of gas since.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/lmc-vista-eso.jpg', width: 1100, height: 1229,
      alt: 'A mottled glow of old stars along a central bar, with arms of fainter stars and clouds spreading out on a black background.',
      caption: '<b>A picture from an infrared telescope, with the colours chosen.</b> The Large Magellanic Cloud and its surroundings, seen by the VISTA survey telescope in infrared light. Credit: ESO/VMC Survey, CC BY 4.0, cut down in size.',
    },
    photo2: {
      src: '/img/learn/supernova-1987a-hubble.jpg', width: 1100, height: 1100,
      alt: 'A small bright ring like a string of pearls, with two fainter, larger loops round it, among scattered stars.',
      caption: '<b>A photograph of one small part.</b> What is left of Supernova 1987A, by the Hubble Space Telescope. Credit: ESA/Hubble and NASA, CC BY 4.0.',
    },
    go: 'local-group',
    atlas: '/atlas#mark-large-magellanic-cloud',
    lessons: ['supernovae', 'kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Swift surveys of the Magellanic Clouds', url: 'https://svs.gsfc.nasa.gov/11293' },
      { label: 'ESO, The Large Magellanic Cloud revealed by VISTA (eso1914a; lists the constellation as Mensa)', url: 'https://www.eso.org/public/images/eso1914a/' },
      { label: 'Constellation boundaries (Delporte 1930, as set by the IAU), VizieR catalogue VI/49', url: 'https://cdsarc.cds.unistra.fr/viz-bin/cat/VI/49' },
      { label: 'NASA Science, Large Magellanic Cloud', url: 'https://science.nasa.gov/universe/galaxies/large-magellanic-cloud/' },
      { label: 'McConnachie 2012, Astronomical Journal 144, 4', url: 'https://ui.adsabs.harvard.edu/abs/2012AJ....144....4M' },
    ],
  },
  {
    id: 'whirlpool-galaxy',
    name: 'The Whirlpool Galaxy',
    kind: 'Spiral galaxy',
    summary: 'The Whirlpool Galaxy (M51) is a spiral galaxy about 25 million light years away in Canes Venatici, seen face on, with a smaller galaxy at the end of one arm.',
    lead: 'A spiral galaxy seen square on, so that its arms show as clearly as in a drawing.',
    constellation: 'Canes Venatici',
    m: 51,
    ly: 25000000,
    also: 'M51 Messier 51 NGC 5194 NGC 5195 spiral',
    cells: [
      { key: 'distance', value: 'About 25', unit: 'million light years', note: 'ESA/Hubble’s figure. Published measurements differ by a few million light years depending on the method.' },
      { key: 'type', value: 'Spiral', note: 'A classic spiral, seen face on. A smaller galaxy, NGC 5195, sits at the end of one arm.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'The Whirlpool is a spiral galaxy in Canes Venatici, the Hunting Dogs. We look straight down on its disc, and it is close enough that astronomers can study how a typical spiral is built and how it makes stars.',
          'Its arms are lined with pink clouds of glowing gas, where stars are forming, and blue clusters of young stars. A smaller yellow galaxy, NGC 5195, lies at the end of one arm.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/whirlpool-m51-hubble.jpg', width: 1100, height: 763,
      alt: 'A spiral galaxy seen face on, with two long arms lined with pink and blue, and a smaller yellow galaxy at the end of one arm.',
      caption: '<b>A photograph.</b> The Whirlpool Galaxy by the Hubble Space Telescope. Credit: NASA, ESA, S. Beckwith and the Hubble Heritage Team, CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy', 'how-galaxies-form-and-change'],
    sources: [
      { label: 'ESA/Hubble, heic0506a', url: 'https://esahubble.org/images/heic0506a/' },
    ],
  },
  {
    id: 'ring-nebula',
    name: 'The Ring Nebula',
    kind: 'Planetary nebula',
    summary: 'The Ring Nebula (M57) is a shell of gas cast off by a dying Sun-like star, about 2,000 light years away in the constellation Lyra.',
    lead: 'The outer layers of a star like the Sun, drifting away round the white dwarf it has left behind.',
    constellation: 'Lyra',
    m: 57,
    ly: 2000,
    also: 'M57 Messier 57 NGC 6720 planetary nebula white dwarf',
    cells: [
      { key: 'distance', value: '2,000', unit: 'light years', note: 'NASA’s Messier catalogue figure. ESA/Hubble’s page for this picture says about 2,500, so the sources differ.' },
      { key: 'type', value: 'Planetary nebula', note: 'Gas shed by a dying star. The name is old and has nothing to do with planets.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'A star like the Sun, near the end of its life, puffs its outer layers off into space. The glowing shell of gas is the Ring Nebula, and the small dot in its middle is what is left of the star: a white dwarf.',
          'It sits in Lyra, about 2,000 light years away. The Sun will go through the same change, many billions of years from now.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/ring-nebula-hubble.jpg', width: 1100, height: 1100,
      alt: 'A glowing oval ring of blue, green and orange gas with a faint dot at its centre.',
      caption: '<b>A photograph.</b> The Ring Nebula by the Hubble Space Telescope, with the colours chosen. Credit: NASA, ESA and C. Robert O’Dell (Vanderbilt University), CC BY 4.0.',
    },
    lessons: ['how-stars-live-and-die', 'nebulae-and-star-birth'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M57, the Ring Nebula', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-57/' },
      { label: 'ESA/Hubble, heic1310a', url: 'https://esahubble.org/images/heic1310a/' },
    ],
  },
  {
    id: 'triangulum-galaxy',
    name: 'The Triangulum Galaxy',
    kind: 'Spiral galaxy',
    summary: 'The Triangulum Galaxy (M33) is a spiral galaxy about 3 million light years away in the constellation Triangulum, about half the size of the Milky Way.',
    lead: 'A spiral galaxy about half the size of the Milky Way, in the triangle-shaped constellation Triangulum.',
    constellation: 'Triangulum',
    m: 33,
    ly: 3000000,
    also: 'M33 Messier 33 NGC 598 Triangulum pinwheel spiral Local Group',
    cells: [
      { key: 'distance', value: 'About 3', unit: 'million light years', note: 'NASA’s and ESA/Hubble’s figure.' },
      { key: 'size', value: 'About half', unit: 'the Milky Way’s size', note: 'NASA’s Messier catalogue page. It gives no width in light years.' },
      { key: 'type', value: 'Spiral', note: 'A flat disc with spiral arms.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'The Triangulum Galaxy is a spiral galaxy in the triangle-shaped constellation Triangulum, about 3 million light years away. It is about half the size of the Milky Way.',
          'The Hubble picture here is a mosaic of about 54 separate pointings of the telescope. It shows the centre of the galaxy and its inner spiral arms, not the whole galaxy. Millions of stars, hundreds of star clusters and bright glowing clouds can be told apart in it.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/triangulum-galaxy-hubble.jpg', width: 1100, height: 619,
      alt: 'A wide field of countless stars, with curving arms of blue stars and pink glowing clouds crossing dark dust lanes.',
      caption: '<b>A photograph of the central part of the galaxy.</b> A Hubble mosaic of the Triangulum Galaxy, cut down in size. Credit: NASA, ESA, and M. Durbin, J. Dalcanton, and B. F. Williams (University of Washington), CC BY 4.0.',
    },
    go: 'local-group',
    lessons: ['kinds-of-galaxy', 'how-galaxies-form-and-change'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M33, the Triangulum Galaxy', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-33/' },
      { label: 'ESA/Hubble, heic1901a', url: 'https://esahubble.org/images/heic1901a/' },
    ],
  },
  {
    id: 'sombrero-galaxy',
    name: 'The Sombrero Galaxy',
    kind: 'Spiral galaxy',
    summary: 'The Sombrero Galaxy (M104) is a spiral galaxy about 30 million light years away in Virgo, seen nearly edge-on, with a bright core and a thick dark lane of dust.',
    lead: 'A spiral galaxy tilted almost edge-on, with a bright bulge and a dark dust lane round its middle.',
    constellation: 'Virgo',
    m: 104,
    ly: 30000000,
    also: 'M104 Messier 104 NGC 4594 spiral edge-on Virgo cluster',
    cells: [
      { key: 'distance', value: 'About 30', unit: 'million light years', note: 'ESA/Hubble’s figure. NASA’s Messier page says 28 million, so the sources differ.' },
      { key: 'size', value: '50,000', unit: 'light years across', note: 'ESA/Hubble’s figure.' },
      { key: 'mass', label: 'Mass', value: '800 billion', unit: 'Suns', note: 'Both NASA and ESA/Hubble give this figure. ESA/Hubble calls it one of the most massive objects in its group of galaxies.' },
      { key: 'type', value: 'Spiral', note: 'Tilted nearly edge-on, so we see the disc from the side.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'The Sombrero Galaxy is a spiral galaxy in Virgo, at the southern edge of the rich Virgo cluster of galaxies. It is tilted nearly edge-on to us. That shows a brilliant white, bulbous core ringed by thick dust lanes.',
          'NASA notes that it holds roughly 2,000 globular clusters, which are tight balls of very old stars.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/sombrero-galaxy-hubble.jpg', width: 1100, height: 617,
      alt: 'A galaxy seen edge-on: a bright white bulge, a dark band of dust across its middle and a faint thin disc stretching to either side.',
      caption: '<b>A photograph.</b> A Hubble mosaic of the Sombrero Galaxy, cut down in size. Credit: NASA/ESA and The Hubble Heritage Team (STScI/AURA), CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'ESA/Hubble, opo0328a', url: 'https://esahubble.org/images/opo0328a/' },
      { label: 'NASA, Hubble Messier catalog: M104, the Sombrero Galaxy', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-104/' },
    ],
  },
  {
    id: 'helix-nebula',
    name: 'The Helix Nebula',
    kind: 'Planetary nebula',
    summary: 'The Helix Nebula (NGC 7293) is the glowing gas of a dying Sun-like star, about 700 light years away in the constellation Aquarius.',
    lead: 'The gas shed by a dying star like the Sun, seen from Earth as a doughnut.',
    constellation: 'Aquarius',
    also: 'NGC 7293 Caldwell 63 planetary nebula eye of god',
    cells: [
      { key: 'distance', value: '700', unit: 'light years', note: 'ESA/Hubble’s figure.' },
      { key: 'type', value: 'Planetary nebula', note: 'The glowing gaseous envelope expelled by a dying, Sun-like star.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'The Helix is a planetary nebula: the glowing shell of gas thrown off by a dying star like the Sun. Seen from Earth it looks like a simple doughnut, but ESA/Hubble says new evidence suggests it is two gas discs, set nearly at right angles to each other.',
          'The picture here joins a Hubble view of the middle with a wider view from the four-metre telescope at Cerro Tololo in Chile.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/helix-nebula-hubble.jpg', width: 900, height: 970,
      alt: 'A huge ring of blue, green and red gas with a darker centre, scattered with comet-like streaks pointing inwards.',
      caption: '<b>A photograph.</b> The Helix Nebula, from the Hubble Space Telescope and the Mosaic II camera on the 4-metre telescope at Cerro Tololo, cut down in size. Credit: NASA, ESA, C.R. O’Dell (Vanderbilt University), and M. Meixner, P. McCullough, and G. Bacon (Space Telescope Science Institute), CC BY 4.0.',
    },
    lessons: ['how-stars-live-and-die', 'nebulae-and-star-birth'],
    sources: [
      { label: 'ESA/Hubble, opo0432d', url: 'https://esahubble.org/images/opo0432d/' },
    ],
  },
  {
    id: 'small-magellanic-cloud',
    name: 'The Small Magellanic Cloud',
    kind: 'Irregular dwarf galaxy',
    summary: 'The Small Magellanic Cloud is a dwarf galaxy about 200,000 light years away in the constellation Tucana, the smaller twin of the Large Magellanic Cloud.',
    lead: 'A dwarf galaxy and the smaller twin of the Large Magellanic Cloud, among the closest galaxies to the Milky Way.',
    constellation: 'Tucana',
    also: 'SMC Magellanic Clouds Tucana 47 Tucanae dwarf galaxy',
    cells: [
      { key: 'distance', value: 'About 200,000', unit: 'light years', note: 'ESO’s figure. That is a twelfth of the distance to the Andromeda Galaxy.' },
      { key: 'type', value: 'Irregular dwarf', note: 'A small galaxy without a clear shape.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'The Small Magellanic Cloud is a dwarf galaxy, the more petite twin of the Large Magellanic Cloud. The two are among our closest galaxy neighbours. Both are oddly shaped, which ESO puts down to their interactions with each other and with the Milky Way.',
          'The picture shows millions of its stars, seen in infrared light that passes through the galaxy’s dust. Most of its stars formed more recently than those in larger neighbouring galaxies. The very bright ball at the right of the picture is the globular cluster 47 Tucanae, which is much closer to us than the galaxy itself.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/smc-vista-eso.jpg', width: 1100, height: 974,
      alt: 'A dense glow of countless stars in an irregular cloud, with a very bright round cluster at the right edge.',
      caption: '<b>A picture made from infrared light.</b> The Small Magellanic Cloud as seen by the VISTA survey telescope, cut down in size. Credit: ESO/VISTA VMC, CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'ESO, VISTA’s view of the Small Magellanic Cloud (eso1714a)', url: 'https://www.eso.org/public/images/eso1714a/' },
      { label: 'ESO, VISTA peeks through the Small Magellanic Cloud’s dusty veil (eso1714)', url: 'https://www.eso.org/public/news/eso1714/' },
    ],
  },
  {
    id: 'eagle-nebula',
    name: 'The Eagle Nebula',
    kind: 'Star-forming nebula and star cluster',
    summary: 'The Eagle Nebula (M16) is a star-forming cloud and young star cluster about 7,000 light years away in Serpens, home of the Pillars of Creation.',
    lead: 'A glowing cloud and a cluster of young stars, with the Pillars of Creation at its heart.',
    constellation: 'Serpens',
    m: 16,
    ly: 7000,
    also: 'M16 Messier 16 NGC 6611 IC 4703 star queen nebula',
    cells: [
      { key: 'distance', value: '7,000', unit: 'light years', note: 'NASA, ESO and ESA/Hubble give this. NASA’s Webb page on the Pillars says 6,500, so the sources differ.' },
      { key: 'size', value: '70 by 55', unit: 'light years', note: 'NASA’s Messier catalogue page.' },
      { key: 'type', value: 'Two objects', note: 'Nebula and cluster. M16 is the name of two things: an emission nebula, IC 4703, and an open star cluster, NGC 6611, inside it.' },
      { key: 'found', label: 'Found', value: '1745', note: 'By the Swiss astronomer Jean-Philippe Loys de Chéseaux, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'M16 is the collective name for two objects: the Eagle Nebula, an emission nebula of glowing gas, and the open star cluster inside it. NASA gives its size as 70 by 55 light years. It lies in Serpens, in the part called Serpens Cauda.',
          'This wide picture is from the 2.2-metre telescope at La Silla in Chile. In the middle you can pick out the Pillars of Creation, with other pillars nearby in the same star-forming region and a very large number of stars. The pillars are only 4 to 5 light years tall, a small part of the whole.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/eagle-nebula-eso.jpg', width: 1100, height: 1100,
      alt: 'A wide field of stars in a red glowing cloud, with dark columns of dust in the middle and a bright cluster of blue stars at the upper right.',
      caption: '<b>A photograph.</b> The Eagle Nebula by the Wide-Field Imager on the MPG/ESO 2.2-metre telescope at La Silla, cut down in size. Credit: ESO, CC BY 4.0.',
    },
    lessons: ['nebulae-and-star-birth', 'the-whole-spectrum'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M16, the Eagle Nebula', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-16/' },
      { label: 'ESO, The Eagle Nebula (eso0926a)', url: 'https://www.eso.org/public/images/eso0926a/' },
      { label: 'ESA/Hubble, heic1501a (7,000 light years; Serpens Cauda)', url: 'https://esahubble.org/images/heic1501a/' },
      { label: 'NASA Science, Webb’s portrait of the Pillars of Creation (6,500 light years)', url: 'https://science.nasa.gov/missions/webb/nasas-webb-takes-star-filled-portrait-of-pillars-of-creation/' },
    ],
  },
  {
    id: 'black-eye-galaxy',
    name: 'The Black Eye Galaxy',
    kind: 'Spiral galaxy',
    summary: 'The Black Eye Galaxy (M64, NGC 4826) is a spiral galaxy about 17 million light years away in Coma Berenices, named for the dark band of dust across one side of its bright core.',
    lead: 'A spiral galaxy with a dark band of dust across one side of its bright centre, like a black eye.',
    constellation: 'Coma Berenices',
    m: 64,
    ly: 17000000,
    also: 'M64 Messier 64 NGC 4826 Evil Eye spiral dust lane Coma Berenices',
    cells: [
      { key: 'distance', value: '17', unit: 'million light years', note: 'Both ESA/Hubble and NASA’s Messier page give this figure.' },
      { key: 'type', value: 'Spiral', note: 'A spiral galaxy with a dark, dusty band across its bright core.' },
      { key: 'found', label: 'Found', value: '1779', note: 'By the English astronomer Edward Pigott, ESA/Hubble says. Charles Messier found it independently in 1780, NASA says. NASA’s page gives a different year, 1719, for Pigott’s sighting, so the sources differ on the date.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'The Black Eye Galaxy is a spiral galaxy in the constellation Coma Berenices. It is named for the dark band of dust that curves across one side of its bright core, which gives it the look of a black eye. Its catalogue names are M64 and NGC 4826.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/black-eye-galaxy-hubble.jpg', width: 1100, height: 950,
      alt: 'A spiral galaxy with a bright golden core, a dark brown band of dust across one side of it and faint blue spiral arms around it.',
      caption: '<b>A photograph.</b> The Black Eye Galaxy, from the Hubble Space Telescope, cut down in size. Credit: ESA/Hubble &amp; NASA, J. Lee and the PHANGS-HST Team; Acknowledgement: Judy Schmidt. CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'ESA/Hubble, potw2108a: Eye in the Sky', url: 'https://esahubble.org/images/potw2108a/' },
      { label: 'NASA, Hubble Messier catalog: M64, the Black Eye Galaxy', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-64/' },
    ],
  },
  {
    id: 'hercules-cluster',
    name: 'The Hercules Cluster',
    kind: 'Globular cluster',
    summary: 'The Hercules Cluster (M13) is a globular cluster of stars about 25,000 light years away in the constellation Hercules, found by Edmond Halley in 1714.',
    lead: 'A tight ball of very old stars, seen here at its crowded centre.',
    constellation: 'Hercules',
    m: 13,
    ly: 25000,
    also: 'M13 Messier 13 globular cluster Hercules Halley',
    cells: [
      { key: 'distance', value: '25,000', unit: 'light years', note: 'Both NASA and ESA/Hubble give this figure.' },
      { key: 'type', value: 'Globular cluster', note: 'A tight ball of very old stars held together by gravity.' },
      { key: 'found', label: 'Found', value: '1714', note: 'By Edmond Halley, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'The Hercules Cluster, Messier 13, is a globular cluster about 25,000 light years away. Edmond Halley found it in 1714. Charles Messier added it to his catalogue in 1764, believing it held no stars, and its individual stars were not resolved until 1779.',
          'ESA/Hubble gives its diameter as about 145 light years. NASA counts more than 100,000 stars, ESA says hundreds of thousands, and NASA says the density near the core is about 100 times that near the Sun.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'NASA notes blue stragglers in it, stars that look younger than their neighbours. In 1974 radio astronomers aimed the Arecibo message at it. ESA notes that planets are very rare in the dense environments of globular clusters.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 5.8, and ESA says it is visible to the unaided eye. NASA calls it one of the brightest clusters visible from the northern hemisphere, with binoculars good enough and July the best month.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m13-hercules-cluster-hubble.jpg', width: 1100, height: 1100,
      alt: 'A dense field of thousands of white, blue and gold stars, packed more closely towards the middle.',
      caption: '<b>A photograph.</b> The centre of the Hercules Cluster, from the Hubble Space Telescope, cut down in size. Credit: ESA/Hubble and NASA, CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M13, the Hercules Cluster', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-13/' },
      { label: 'ESA/Hubble, potw1011a: The crowded heart of the Hercules globular cluster', url: 'https://esahubble.org/images/potw1011a/' },
    ],
  },
  {
    id: 'messier-2',
    name: 'Messier 2',
    kind: 'Globular cluster',
    summary: 'Messier 2 is a globular cluster of stars in the constellation Aquarius, 37,000 light years away by NASA’s figure and 55,000 by ESA/Hubble’s, found by Jean-Dominique Maraldi in 1746.',
    lead: 'A tight ball of very old stars whose distance two space agencies give differently.',
    constellation: 'Aquarius',
    m: 2,
    ly: 37000,
    also: 'M2 Messier 2 globular cluster Aquarius Maraldi',
    cells: [
      { key: 'distance', value: 'About 37,000', unit: 'light years', note: 'NASA’s Messier catalogue figure. ESA/Hubble’s page for this picture says 55,000, so the sources differ.' },
      { key: 'size', value: 'Over 150', unit: 'light years across', note: 'NASA’s Messier catalogue page.' },
      { key: 'type', value: 'Globular cluster', note: 'A tight ball of very old stars held together by gravity.' },
      { key: 'found', label: 'Found', value: '1746', note: 'By the French astronomer Jean-Dominique Maraldi, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 2 is a globular cluster in Aquarius: more than 150,000 stars held together by gravity, with most of the mass packed towards the centre and streams of stars reaching outwards. Jean-Dominique Maraldi found it in 1746 while observing a comet, and NASA says it was the first globular cluster added to the Messier catalogue.',
          'NASA gives its width as more than 150 light years and calls it one of the largest clusters of its kind. ESA/Hubble’s page for the picture gives roughly 175 light years, so the two sources are close but not the same.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'ESA/Hubble puts its age at 13 billion years, which makes it one of the oldest clusters tied to the Milky Way. The ESA picture was made from ultraviolet and optical filters of Hubble’s Wide Field Camera 3, at 275, 336 and 438 nanometres.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 6.3, so it can be seen with the naked eye in ideal conditions. NASA suggests October as the best month, and says large telescopes are needed to resolve individual stars.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m2-globular-cluster-hubble.jpg', width: 1100, height: 1106,
      alt: 'A dense ball of white, blue and orange stars, thickest at the centre and thinning out towards the edges.',
      caption: '<b>A photograph.</b> Messier 2, from the Hubble Space Telescope, cut down in size. Credit: ESA/Hubble &amp; NASA, G. Piotto et al., CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M2', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-2/' },
      { label: 'ESA/Hubble, potw1913a: The largest of its kind', url: 'https://esahubble.org/images/potw1913a/' },
    ],
  },
  {
    id: 'dumbbell-nebula',
    name: 'The Dumbbell Nebula',
    kind: 'Planetary nebula',
    summary: 'The Dumbbell Nebula (M27) is a planetary nebula more than 1,200 light years away in the constellation Vulpecula, spotted by Charles Messier in 1764.',
    lead: 'The glowing gas of a dying star, seen in close-up.',
    constellation: 'Vulpecula',
    m: 27,
    ly: 1200,
    also: 'M27 Messier 27 planetary nebula Vulpecula Messier',
    cells: [
      { key: 'distance', value: 'More than 1,200', unit: 'light years', note: 'NASA and ESA/Hubble both give this figure.' },
      { key: 'type', value: 'Planetary nebula', note: 'The glowing gas shed by a dying star.' },
      { key: 'found', label: 'Found', value: '1764', note: 'Spotted by Charles Messier, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'The Dumbbell Nebula, Messier 27, is a planetary nebula in Vulpecula, more than 1,200 light years away, by both NASA’s and ESA/Hubble’s account. Charles Messier found it in 1764, and it was the first planetary nebula ever discovered. NASA says the label planetary nebula is a bit of a misnomer, because it comes from the round, planet-like look of these objects in small telescopes. It is the glowing remains of an old star that shed its outer layers.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'Hubble’s picture shows knots of gas, some finger-like and pointing at the central star, which lies outside the frame. NASA says the knots typically range from 17 to 56 billion kilometres across and each holds about three Earth masses. They form when stellar winds are strong enough to remove small particles but not a larger clump.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 7.5. Two bright lobes give it the dumbbell look through backyard telescopes. A small telescope shows it, and NASA suggests September.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/dumbbell-nebula-hubble.jpg', width: 1100, height: 654,
      alt: 'A close view of glowing gas in blue, green and orange, with a bright yellow wedge of light and a scatter of small stars.',
      caption: '<b>A photograph.</b> A close-up of part of the Dumbbell Nebula, from the Hubble Space Telescope, cut down in size. Credit: NASA/ESA and the Hubble Heritage Team (STScI/AURA), CC BY 4.0.',
    },
    lessons: ['how-stars-live-and-die', 'nebulae-and-star-birth'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M27, the Dumbbell Nebula', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-27/' },
      { label: 'ESA/Hubble, opo0306a: Close-up of M27, the Dumbbell Nebula', url: 'https://esahubble.org/images/opo0306a/' },
    ],
  },
  {
    id: 'lagoon-nebula',
    name: 'The Lagoon Nebula',
    kind: 'Emission nebula',
    summary: 'The Lagoon Nebula (M8) is a glowing cloud of gas about 5,200 light years away in the constellation Sagittarius, found by Giovanni Battista Hodierna in 1654.',
    lead: 'A glowing cloud of gas, seen here in close-up at its centre.',
    constellation: 'Sagittarius',
    m: 8,
    ly: 5200,
    also: 'M8 Messier 8 emission nebula Sagittarius Hodierna',
    cells: [
      { key: 'distance', value: 'About 5,200', unit: 'light years', note: 'NASA’s Messier catalogue figure. ESA/Hubble’s page for this picture says 5,000, so the sources differ slightly.' },
      { key: 'type', value: 'Emission nebula', note: 'A cloud of gas that glows.' },
      { key: 'found', label: 'Found', value: '1654', note: 'By the Italian astronomer Giovanni Battista Hodierna, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'The Lagoon Nebula, Messier 8, is an emission nebula in Sagittarius about 5,200 light years away by NASA’s figure; ESA/Hubble’s table says 5,000. Giovanni Battista Hodierna found it in 1654. NASA says he was cataloguing nebulous objects so that they would not be mistaken for comets.',
          'It shines because young stars embedded in it give off ionising ultraviolet radiation, which makes the hydrogen around them glow.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'The star cluster NGC 6530 lies in the nebula. NASA says it has several thousand stars and is about 4,350 light years away. Hubble studied proplyds in it, which are protoplanetary discs lit up by nearby stars. Most known proplyds are in the Orion Nebula, according to NASA.',
          'Hubble also imaged the hourglass region, where funnels of gas about half a light year long sit near the bright star Herschel 36. In the ESA picture, a blue-white flare at upper left is scattered light from a bright star outside the frame.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 6.0. It is faintly visible to the naked eye in dark skies and easy in binoculars or a small telescope. NASA suggests August.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/lagoon-nebula-hubble.jpg', width: 1100, height: 562,
      alt: 'A close view of glowing yellow and green gas in rippled layers, with a few blue stars along the top edge.',
      caption: '<b>A photograph.</b> The centre of the Lagoon Nebula, from the Hubble Space Telescope, cut down in size. Credit: NASA, ESA. CC BY 4.0.',
    },
    lessons: ['nebulae-and-star-birth'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M8, the Lagoon Nebula', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-8/' },
      { label: 'ESA/Hubble, heic1015a: Waves breaking in the stellar lagoon', url: 'https://esahubble.org/images/heic1015a/' },
    ],
  },
  {
    id: 'omega-nebula',
    name: 'The Omega Nebula',
    kind: 'Emission nebula',
    summary: 'The Omega Nebula (M17), also called the Swan Nebula, is a glowing cloud of gas about 5,500 light years away in the constellation Sagittarius, found by Jean-Philippe Loys de Chéseaux in 1745.',
    lead: 'A glowing cloud of gas, seen here in a small region of its turbulent edge.',
    constellation: 'Sagittarius',
    m: 17,
    ly: 5500,
    also: 'M17 Messier 17 Swan Nebula emission nebula Sagittarius Chéseaux',
    cells: [
      { key: 'distance', value: '5,500', unit: 'light years', note: 'Both NASA and ESA/Hubble give this figure.' },
      { key: 'type', value: 'Emission nebula', note: 'A cloud of gas that glows.' },
      { key: 'found', label: 'Found', value: '1745', note: 'By the Swiss astronomer Jean-Philippe Loys de Chéseaux, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'The Omega Nebula, Messier 17, also called the Swan Nebula, is in Sagittarius about 5,500 light years away. Jean-Philippe Loys de Chéseaux found it in 1745. NASA calls it one of the largest star-forming regions in the Milky Way, and ESA/Hubble calls it an extremely massive and luminous molecular nebula.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'NASA says it contains one of the youngest star clusters in the galaxy, about a million years old, with many young stars hidden behind gas and dust. Their radiation erodes dense cold clouds, and one pocket of gas is about ten times larger than of the solar system.',
          'The ESA picture shows a region about three light years across, taken with Hubble’s Wide Field and Planetary Camera 2 on 29 and 30 May 1999 and released on 24 April 2003, the 13th anniversary of Hubble’s launch. Ultraviolet light from young massive stars sculpts and lights the gas, and pressure at the tips of the waves may trigger new star formation.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 6. It shows in binoculars, near M16 and M18, and NASA suggests August.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/omega-nebula-hubble.jpg', width: 1100, height: 893,
      alt: 'Ridges of glowing orange and gold gas rising from the lower right in front of a pale blue-green haze, with a few small stars.',
      caption: '<b>A photograph.</b> A small region of the Omega Nebula, from the Hubble Space Telescope, cut down in size. Credit: European Space Agency, NASA, and J. Hester (Arizona State University), CC BY 4.0.',
    },
    lessons: ['nebulae-and-star-birth'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M17, the Omega Nebula', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-17/' },
      { label: 'ESA/Hubble, heic0305a: A perfect storm of turbulent gases', url: 'https://esahubble.org/images/heic0305a/' },
    ],
  },
  {
    id: 'trifid-nebula',
    name: 'The Trifid Nebula',
    kind: 'Star-forming nebula',
    summary: 'The Trifid Nebula (M20) is a star-forming nebula in the constellation Sagittarius, 5,000 light years away by NASA’s figure and 9,000 by ESA/Hubble’s, found by Charles Messier in 1764.',
    lead: 'A star-forming cloud of gas and dust, seen here in close-up.',
    constellation: 'Sagittarius',
    m: 20,
    ly: 5000,
    also: 'M20 Messier 20 Trifid star-forming nebula Sagittarius Messier',
    cells: [
      { key: 'distance', value: 'About 5,000', unit: 'light years', note: 'NASA’s Messier catalogue figure. ESA/Hubble’s page for this picture says 9,000, so the sources differ widely.' },
      { key: 'type', value: 'Nebula', note: 'A cloud of gas and dust in which stars are forming.' },
      { key: 'found', label: 'Found', value: '1764', note: 'By Charles Messier, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'The Trifid Nebula, Messier 20, is a star-forming nebula in Sagittarius. Charles Messier found it in 1764. NASA gives its distance as 5,000 light years and ESA/Hubble’s page as 9,000, so the sources differ.',
          'ESA says many thousands of newly formed stars lie in it, and that embryonic stars are forming in a cloud of dust and gas that the neighbouring massive star will eat away.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'NASA’s 1997 picture shows two thin, finger-like jets from a dense cloud, each about three-quarters of a light year long. NASA says the intense radiation of the bright central group blows away gas, so new star formation has stopped there. ESA says a young, very hot star buried in the cloud is the source of the jet, and that the cloud is destined to be eaten away by the glare of the massive neighbouring star.',
          'NASA’s page sets a recent Hubble picture beside one from 1997 and follows Herbig-Haro 399, a plasma jet thrown out at intervals, across 29 years to show it expanding. The picture on this page is ESA’s, credited to Jeff Hester of Arizona State University.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 6.3. NASA says a small telescope can pick it out, and suggests August.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/trifid-nebula-hubble.jpg', width: 1100, height: 1084,
      alt: 'Pillars and ridges of dark and glowing orange gas against a blue-green haze, with a few bright pink stars. The lower left of the picture is a black rectangular gap.',
      caption: '<b>A photograph.</b> A view of the Trifid Nebula, from the Hubble Space Telescope, cut down in size. Credit: NASA/ESA and Jeff Hester (Arizona State University), CC BY 4.0.',
    },
    lessons: ['nebulae-and-star-birth'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M20, the Trifid Nebula', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-20/' },
      { label: 'ESA/Hubble, opo9942a: The Trifid Nebula: stellar sibling rivalry', url: 'https://esahubble.org/images/opo9942a/' },
    ],
  },
  {
    id: 'messier-81',
    name: 'Messier 81',
    kind: 'Spiral galaxy',
    summary: 'Messier 81 is a spiral galaxy about 11.6 million light years away in the constellation Ursa Major, found by Johann Elert Bode in 1774.',
    lead: 'A grand design spiral galaxy, with arms winding in towards a bright core.',
    constellation: 'Ursa Major',
    m: 81,
    ly: 11600000,
    also: 'M81 Messier 81 Bode\'s Galaxy spiral Ursa Major Bode',
    cells: [
      { key: 'distance', value: 'About 11.6', unit: 'million light years', note: 'NASA’s Messier catalogue figure. ESA/Hubble’s text agrees, but its object table says 12 million, so the sources differ.' },
      { key: 'type', value: 'Spiral', note: 'ESA/Hubble calls it a grand design spiral.' },
      { key: 'found', label: 'Found', value: '1774', note: 'By the German astronomer Johann Elert Bode, NASA says. He found its neighbour M82 the same year.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 81 is a spiral galaxy in Ursa Major, 11.6 million light years away by NASA’s figure. ESA/Hubble’s text matches it but its table says 12 million. Johann Elert Bode found it in 1774. NASA calls it one of the brightest galaxies in the night sky.',
          'ESA says its picture, released in 2007, was the sharpest ever taken of this grand-design spiral. Hubble resolves individual stars, open and globular clusters, and glowing gas.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'NASA says its spiral arms run into the nucleus and are made of young, hot blue stars formed in the past few million years. Another population formed in an episode of star formation about 600 million years ago. The central bulge holds older, redder stars and is significantly larger than the Milky Way’s.',
          'At the centre is a black hole of about 70 million solar masses, roughly 15 times the Milky Way’s. Earlier Hubble research showed that black hole size is proportional to the mass of the galaxy’s bulge.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 6.9. Binoculars show a faint patch in the same field as M82, and a small telescope resolves the core. NASA suggests April.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/bodes-galaxy-hubble.jpg', width: 1100, height: 739,
      alt: 'A spiral galaxy with a bright cream-coloured core and thin spiral arms winding round it against a dark sky.',
      caption: '<b>A photograph.</b> Messier 81, from the Hubble Space Telescope, cut down in size. Credit: NASA, ESA and the Hubble Heritage Team (STScI/AURA). Acknowledgment: A. Zezas and J. Huchra (Harvard-Smithsonian Center for Astrophysics), CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M81', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-81/' },
      { label: 'ESA/Hubble, heic0710a: Hubble photographs grand design spiral galaxy M81', url: 'https://esahubble.org/images/heic0710a/' },
    ],
  },
  {
    id: 'cigar-galaxy',
    name: 'The Cigar Galaxy',
    kind: 'Galaxy',
    summary: 'The Cigar Galaxy (M82) is a galaxy about 12 million light years away in the constellation Ursa Major, found by Johann Elert Bode in 1774.',
    lead: 'The neighbour of Messier 81, seen here at its core.',
    constellation: 'Ursa Major',
    m: 82,
    ly: 12000000,
    also: 'M82 Messier 82 Cigar Galaxy Ursa Major Bode',
    cells: [
      { key: 'distance', value: '12', unit: 'million light years', note: 'Both NASA and ESA/Hubble give this figure.' },
      { key: 'type', value: 'Galaxy', note: 'NASA’s Messier catalogue lists it as a spiral galaxy.' },
      { key: 'found', label: 'Found', value: '1774', note: 'By the German astronomer Johann Elert Bode, NASA says. He found its neighbour M81 the same year.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'The Cigar Galaxy, Messier 82, is in Ursa Major, about 12 million light years away. Johann Elert Bode found it in 1774 along with M81. ESA calls it unusually bright.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'Its centre forms stars about ten times faster than the whole Milky Way. NASA says this starburst is driven by gravitational interaction with its neighbour M81. Radiation and winds from the new stars compress gas into more stars, and the burst will probably fade in a few tens of millions of years as the gas runs out.',
          'ESA/Hubble says its core picture isolates glowing gas and blocks most starlight, so dust lanes show in silhouette against glowing gas with the stars almost invisible. An earlier Hubble view showed the galaxy full of stars, and the difference is down to the filters.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 8.4. Binoculars show a patch of light in the same field as M81, and larger telescopes are needed to resolve the core. NASA suggests April.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/cigar-galaxy-hubble.jpg', width: 1100, height: 1080,
      alt: 'The bright centre of a galaxy seen from the side, with dark red-brown threads of dust streaming out above and below a white glowing band.',
      caption: '<b>A photograph.</b> The core of the Cigar Galaxy, from the Hubble Space Telescope, cut down in size. Credit: ESA/Hubble &amp; NASA, CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M82, the Cigar Galaxy', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-82/' },
      { label: 'ESA/Hubble, potw1201a: Smoke without fire: a different view of the cigar galaxy', url: 'https://esahubble.org/images/potw1201a/' },
    ],
  },
  {
    id: 'messier-3',
    name: 'Messier 3',
    kind: 'Globular cluster',
    summary: 'Messier 3 is a globular cluster of stars in the constellation Canes Venatici, about 34,000 light years away, found by Charles Messier in 1764.',
    lead: 'A tight ball of very old stars.',
    constellation: 'Canes Venatici',
    m: 3,
    ly: 34000,
    also: 'M3 Messier 3 globular cluster Canes Venatici Messier',
    cells: [
      { key: 'distance', value: '34,000', unit: 'light years', note: 'Both NASA and ESA/Hubble give this figure.' },
      { key: 'type', value: 'Globular cluster', note: 'A tight ball of very old stars held together by gravity.' },
      { key: 'found', label: 'Found', value: '1764', note: 'By Charles Messier, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 3 is a globular cluster in Canes Venatici, 34,000 light years away. NASA and ESA/Hubble agree on that distance, on about half a million stars (NASA says over 500,000) and on an age of eight billion years. Both call it one of the largest and brightest globular clusters known.',
          'Charles Messier found it in 1764, the first object in his catalogue that he discovered himself, and took it for a nebula with no stars in it. William Herschel resolved its individual stars in 1784.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'No other known cluster holds as many variable stars: at least 274, according to NASA, and ESA says 274 is the highest number found in any globular cluster. At least 170 of them are RR Lyrae stars. Their pulsation period is tied to how bright they really are, so astronomers use them as distance markers.',
          'ESA also explains blue stragglers, which look younger than their neighbours because they are bluer and more luminous, and suggests a star can gain mass, for example from a companion, and turn bluer.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 6.2. It shows in binoculars, and NASA suggests June as the best month.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m3-globular-cluster-hubble.jpg', width: 1100, height: 962,
      alt: 'A dense ball of white, blue and orange stars, thickest and brightest at the centre and thinning out towards the edges.',
      caption: '<b>A photograph.</b> Messier 3, from the Hubble Space Telescope, cut down in size. Credit: ESA/Hubble &amp; NASA, G. Piotto et al. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M3', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-3/' },
      { label: 'ESA/Hubble, potw1914a: Blue rejuvenation', url: 'https://esahubble.org/images/potw1914a/' },
    ],
  },
  {
    id: 'messier-4',
    name: 'Messier 4',
    kind: 'Globular cluster',
    summary: 'Messier 4 is a globular cluster of stars in the constellation Scorpius, about 5,500 light years away, found by Jean-Philippe Loys de Chéseaux in 1746.',
    lead: 'A tight ball of very old stars.',
    constellation: 'Scorpius',
    m: 4,
    ly: 5500,
    also: 'M4 Messier 4 globular cluster Scorpius Chéseaux',
    cells: [
      { key: 'distance', value: 'About 5,500', unit: 'light years', note: 'NASA’s Messier catalogue figure. ESA/Hubble’s page for this picture says 7,000, so the sources differ.' },
      { key: 'type', value: 'Globular cluster', note: 'A tight ball of very old stars held together by gravity.' },
      { key: 'found', label: 'Found', value: '1746', note: 'By the Swiss astronomer Jean-Philippe Loys de Chéseaux, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 4 is a globular cluster in Scorpius and, by NASA’s figure, the closest one to Earth, at 5,500 light years. ESA/Hubble’s page gives 7,000, so the sources differ. NASA counts more than 100,000 stars, while ESA’s caption says several hundred thousand. Jean-Philippe Loys de Chéseaux, a Swiss astronomer, found it in 1746.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'NASA estimates its age at around 13 billion years, and says astronomers can use clusters like it to estimate the age of the universe. NASA says it should hold up to 40,000 white dwarfs. Hubble’s observations of them took nearly eight days of exposure spread over 67 days, and the faintest are less than a billionth as bright as the faintest stars the naked eye can see.',
          'Hubble helped find a planet in the cluster in July 2003, PSR B1620-26 b, 2.5 times the mass of Jupiter. It orbits a pair made of a white dwarf and a pulsar. ESA adds that the cluster may hold an unseen black hole of up to 800 solar masses at its core.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 5.9. NASA says it is fairly easy to find in a small telescope, close to the orange-red star Antares, and best spotted in July.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m4-globular-cluster-hubble.jpg', width: 1100, height: 1091,
      alt: 'A field of many white and blue stars, with a few bright orange stars at the lower left.',
      caption: '<b>A photograph.</b> Messier 4, from the Hubble Space Telescope, cut down in size. Credit: ESA/Hubble &amp; NASA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M4', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-4/' },
      { label: 'ESA/Hubble, potw1236a: Globular Star Cluster M4', url: 'https://esahubble.org/images/potw1236a/' },
    ],
  },
  {
    id: 'messier-5',
    name: 'Messier 5',
    kind: 'Globular cluster',
    summary: 'Messier 5 is a globular cluster of stars in the constellation Serpens, about 25,000 light years away, found by Gottfried Kirch in 1702.',
    lead: 'A tight ball of very old stars.',
    constellation: 'Serpens',
    m: 5,
    ly: 25000,
    also: 'M5 Messier 5 globular cluster Serpens Kirch',
    cells: [
      { key: 'distance', value: '25,000', unit: 'light years', note: 'Both NASA and ESA/Hubble give this figure.' },
      { key: 'type', value: 'Globular cluster', note: 'A tight ball of very old stars held together by gravity.' },
      { key: 'found', label: 'Found', value: '1702', note: 'By the German astronomer Gottfried Kirch, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 5 is a globular cluster in Serpens, about 25,000 light years away; NASA and ESA/Hubble agree on that. The German astronomer Gottfried Kirch found it in 1702. NASA’s Hubble caption says the composite picture shows more than 100,000 stars, while ESA says such clusters can hold up to a few million.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'It is one of the oldest globular clusters in the Milky Way, with most of its stars formed more than 12 billion years ago. The most massive stars used up their fuel in under a million years, which leaves old, low-mass red giants and blue horizontal-branch stars.',
          'Among them are blue stragglers. NASA says they come from collisions between stars or other stellar interactions, and ESA from collisions or from mass passing between the stars of a binary. The close-up covers about 20 light years near the core.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 6.7. It looks like a patch of light in binoculars, and NASA suggests June.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m5-globular-cluster-hubble.jpg', width: 1100, height: 1100,
      alt: 'A dense ball of white, blue and gold stars, thickest at the centre and thinning out towards the edges.',
      caption: '<b>A photograph.</b> Messier 5, from the Hubble Space Telescope, cut down in size. Credit: ESA/Hubble &amp; NASA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M5', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-5/' },
      { label: 'ESA/Hubble, potw1118a: Breathing new life into an old cluster', url: 'https://esahubble.org/images/potw1118a/' },
    ],
  },
  {
    id: 'messier-15',
    name: 'Messier 15',
    kind: 'Globular cluster',
    summary: 'Messier 15 is a globular cluster of stars in the constellation Pegasus, about 35,000 light years away, found by Jean-Dominique Maraldi in 1746.',
    lead: 'A tight ball of very old stars.',
    constellation: 'Pegasus',
    m: 15,
    ly: 35000,
    also: 'M15 Messier 15 globular cluster Pegasus Maraldi',
    cells: [
      { key: 'distance', value: 'About 35,000', unit: 'light years', note: 'ESA/Hubble’s figure, and the one in the text of NASA’s Messier page. NASA’s table gives 33,600, so the sources differ slightly.' },
      { key: 'type', value: 'Globular cluster', note: 'A tight ball of very old stars held together by gravity.' },
      { key: 'found', label: 'Found', value: '1746', note: 'By Jean-Dominique Maraldi, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 15 is a globular cluster in Pegasus, about 35,000 light years away. Jean-Dominique Maraldi found it in 1746 while hunting for comets. It is one of the densest globular clusters known, with most of its mass in the core.',
          'NASA and ESA/Hubble give its age as around 12 billion years.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'It was the first globular cluster known to hold a planetary nebula, Pease 1, which Francis G. Pease detected in 1928. Only four are known in globular clusters.',
          'NASA says a black hole thought to exist at its centre is about 4,000 times the mass of the Sun, and ESA says it has been found to have a rare type of black hole. Stellar black holes are about 10 solar masses and supermassive ones can reach billions.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 6.2. It shows in binoculars, and NASA suggests September.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m15-globular-cluster-hubble.jpg', width: 1100, height: 1182,
      alt: 'A ball of white and blue stars packed tightly into a bright centre, with orange stars scattered around it.',
      caption: '<b>A photograph.</b> Messier 15, from the Hubble Space Telescope, cut down in size. Credit: NASA, ESA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M15', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-15/' },
      { label: 'ESA/Hubble, heic1321a: New Hubble image of star cluster Messier 15', url: 'https://esahubble.org/images/heic1321a/' },
    ],
  },
  {
    id: 'messier-22',
    name: 'Messier 22',
    kind: 'Globular cluster',
    summary: 'Messier 22 is a globular cluster of stars in the constellation Sagittarius, about 10,000 light years away, found by Abraham Ihle in 1665.',
    lead: 'A tight ball of very old stars.',
    constellation: 'Sagittarius',
    m: 22,
    ly: 10000,
    also: 'M22 Messier 22 globular cluster Sagittarius Ihle',
    cells: [
      { key: 'distance', value: '10,000', unit: 'light years', note: 'Both NASA and ESA/Hubble give this figure.' },
      { key: 'size', value: 'About 70', unit: 'light years across', note: 'NASA’s Messier catalogue page.' },
      { key: 'type', value: 'Globular cluster', note: 'A tight ball of very old stars held together by gravity.' },
      { key: 'found', label: 'Found', value: '1665', note: 'By the German astronomer Abraham Ihle, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 22 is a globular cluster in Sagittarius, 10,000 light years away and one of the closest to Earth among the roughly 150 in the Milky Way. NASA gives its width as about 70 light years, and says it looks as large as the full Moon in the sky. The German amateur Abraham Ihle found it in August 1665 while searching for Saturn.',
          'Globular clusters are typically 12 to 13 billion years old. Dust and gas in between us dim its starlight.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'NASA says it hosts two stellar-mass black holes and six objects of planet size that do not orbit a star. It is also one of the few clusters with a planetary nebula; NASA says four are known in globular clusters, while ESA/Hubble says only three.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 5.1. It can be seen with the naked eye in ideal conditions, and NASA suggests August.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m22-globular-cluster-hubble.jpg', width: 1100, height: 1123,
      alt: 'A crowded field of white, blue and gold stars, spread fairly evenly across the picture.',
      caption: '<b>A photograph.</b> The centre of Messier 22, from the Hubble Space Telescope, cut down in size. Credit: ESA/Hubble &amp; NASA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M22', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-22/' },
      { label: 'ESA/Hubble, potw1514a: The crammed centre of Messier 22', url: 'https://esahubble.org/images/potw1514a/' },
    ],
  },
  {
    id: 'sunflower-galaxy',
    name: 'The Sunflower Galaxy',
    kind: 'Spiral galaxy',
    summary: 'The Sunflower Galaxy is a spiral galaxy in the constellation Canes Venatici, about 27 million light years away, found by Pierre Méchain in 1779.',
    lead: 'A spiral galaxy with a golden core and arms ragged with dust.',
    constellation: 'Canes Venatici',
    m: 63,
    ly: 27000000,
    also: 'M63 Messier 63 spiral galaxy Canes Venatici Méchain Sunflower Galaxy',
    cells: [
      { key: 'distance', value: 'About 27', unit: 'million light years', note: 'NASA’s Messier catalogue figure, which ESA/Hubble’s text also gives. ESA/Hubble’s object table says 35 million, so the sources differ.' },
      { key: 'type', value: 'Spiral', note: 'A galaxy with arms of stars and gas winding out from its centre.' },
      { key: 'found', label: 'Found', value: '1779', note: 'By the French astronomer Pierre Méchain, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'The Sunflower Galaxy, Messier 63, is a flocculent spiral, which means a spiral without well-defined arms, in Canes Venatici. NASA gives its distance as about 27 million light years. ESA/Hubble’s text agrees but its data table says 35 million, so the sources differ. It belongs to the M51 Group, named after the Whirlpool Galaxy.',
          'Pierre Méchain found it in 1779, one of 24 objects he contributed to Messier’s catalogue. It became Messier’s 63rd entry, published in 1781.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'Its arms look bright because of recently formed blue-white giant stars, and show more clearly in infrared. NASA says astronomers study flocculent spirals because what drives star formation in them is unclear. ESA describes the arms winding around a yellow core.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 9.3. It looks like a faint patch in small telescopes, and NASA suggests May.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/sunflower-galaxy-hubble.jpg', width: 1098, height: 1029,
      alt: 'A spiral galaxy seen at a slant, with a golden core and ragged dusty arms flecked with blue stars.',
      caption: '<b>A photograph.</b> The Sunflower Galaxy, from the Hubble Space Telescope, cut down in size. Credit: ESA/Hubble &amp; NASA. CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M63', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-63/' },
      { label: 'ESA/Hubble, potw1536a: A galactic sunflower', url: 'https://esahubble.org/images/potw1536a/' },
    ],
  },
  {
    id: 'southern-pinwheel',
    name: 'The Southern Pinwheel',
    kind: 'Spiral galaxy',
    summary: 'The Southern Pinwheel is a spiral galaxy in the constellation Hydra, about 15 million light years away, found by Nicolas Louis de Lacaille in 1752.',
    lead: 'A spiral galaxy in Hydra, seen here in close-up near its core.',
    constellation: 'Hydra',
    m: 83,
    ly: 15000000,
    also: 'M83 Messier 83 spiral galaxy Hydra Lacaille Southern Pinwheel',
    cells: [
      { key: 'distance', value: 'About 15', unit: 'million light years', note: 'Both NASA and ESA/Hubble give this figure.' },
      { key: 'type', value: 'Spiral', note: 'A galaxy with arms of stars and gas winding out from its centre.' },
      { key: 'found', label: 'Found', value: '1752', note: 'By the French astronomer Nicolas Louis de Lacaille, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'The Southern Pinwheel, Messier 83, is a spiral galaxy in Hydra, about 15 million light years away. The French astronomer Nicolas Louis de Lacaille found it in 1752. ESA/Hubble says it is about two times closer than the Whirlpool Galaxy.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'It is forming stars faster than the Milky Way, especially in its nucleus, and ESA says a bar across the core may drive most of that. Hubble’s mosaic shows hundreds of thousands of stars, thousands of star clusters and many supernova remnants. NASA says bubbles from nearly 300 supernovae, where ESA counts about 60 remnants, which it says is five times more than were known before, so the two may not be counting the same thing.',
          'The young clusters are only a few million years old. Their ultraviolet light makes the surrounding hydrogen glow, pinkish in NASA’s words and reddish in ESA’s, and their winds clear the gas to reveal blue clusters of about 1 to 10 million years.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 7.5. NASA calls it one of the brightest spiral galaxies in the night sky, within reach of binoculars, and suggests June.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/southern-pinwheel-hubble.jpg', width: 1100, height: 1106,
      alt: 'Pink and red clouds of glowing gas and dark lanes of dust winding along a spiral arm, among many small blue stars.',
      caption: '<b>A photograph.</b> A close-up of the stars near the core of Messier 83, from the Hubble Space Telescope, cut down in size. Credit: NASA, ESA and the Hubble Heritage Team (STScI/AURA). CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M83', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-83/' },
      { label: 'ESA/Hubble, opo0929b: Hubble Wide Field Camera 3 image details star birth in galaxy M83', url: 'https://esahubble.org/images/opo0929b/' },
    ],
  },
  {
    id: 'messier-94',
    name: 'Messier 94',
    kind: 'Spiral galaxy',
    summary: 'Messier 94 is a spiral galaxy in the constellation Canes Venatici, about 16 million light years away, found by Pierre Méchain in 1781.',
    lead: 'A spiral galaxy with a bright core, a ring of dust and blue-white arms.',
    constellation: 'Canes Venatici',
    m: 94,
    ly: 16000000,
    also: 'M94 Messier 94 spiral galaxy Canes Venatici Méchain',
    cells: [
      { key: 'distance', value: 'About 16', unit: 'million light years', note: 'NASA’s Messier catalogue figure, which ESA/Hubble’s text also gives. ESA/Hubble’s object table says 15 million, so the sources differ.' },
      { key: 'type', value: 'Spiral', note: 'A galaxy with arms of stars and gas winding out from its centre.' },
      { key: 'found', label: 'Found', value: '1781', note: 'By Pierre Méchain, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 94, also catalogued as NGC 4736, is a spiral galaxy in Canes Venatici, 16 million light years away by NASA’s figure; ESA/Hubble’s table says 15 million. Pierre Méchain found it in 1781.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'Two faint spiral arms beyond the core were found recently, which roughly tripled the diameter once believed to be about 30,000 light years. NASA also notes that it is deficient in dark matter compared with other galaxies, and that astronomers do not know why.',
          'A bright ring of rapid star formation, a starburst ring, circles the core. A pressure wave from the centre likely compresses gas and dust there into denser clouds where stars form.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 9.0. A small telescope shows it, and NASA suggests May.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m94-galaxy-hubble.jpg', width: 1002, height: 981,
      alt: 'A spiral galaxy seen from above, with a bright cream core, a ring of golden dust lanes and blue-white spiral arms.',
      caption: '<b>A photograph.</b> Messier 94, from the Hubble Space Telescope. Credit: ESA/Hubble &amp; NASA. CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M94', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-94/' },
      { label: 'ESA/Hubble, potw1542a: Starburst galaxy Messier 94', url: 'https://esahubble.org/images/potw1542a/' },
    ],
  },
  {
    id: 'messier-100',
    name: 'Messier 100',
    kind: 'Spiral galaxy',
    summary: 'Messier 100 is a spiral galaxy in the constellation Coma Berenices, about 56 million light years away, found by Pierre Méchain in 1781.',
    lead: 'A spiral galaxy, seen here at its core.',
    constellation: 'Coma Berenices',
    m: 100,
    ly: 56000000,
    also: 'M100 Messier 100 spiral galaxy Coma Berenices Méchain',
    cells: [
      { key: 'distance', value: 'About 56', unit: 'million light years', note: 'NASA’s Messier catalogue figure. ESA/Hubble’s page for this picture says 50 million, so the sources differ.' },
      { key: 'type', value: 'Spiral', note: 'A galaxy with arms of stars and gas winding out from its centre.' },
      { key: 'found', label: 'Found', value: '1781', note: 'By the French astronomer Pierre Méchain, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 100 is a grand-design spiral galaxy in Coma Berenices, with prominent arms swirling around its nucleus. NASA gives its distance as 56 million light years, measured from Cepheid stars; ESA/Hubble says about 50 million, so the sources differ. It belongs to the Virgo cluster, which NASA says holds about 2,500 galaxies. Pierre Méchain found it in 1781.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'Hubble found Cepheid variable stars in its arms. Their pulsation period sets their real brightness, which gives the distance. NASA credits Wendy L. Freedman and colleagues with the observations. ESA says the galaxy became famous in the early 1990s from before-and-after pictures of Hubble’s repair.',
          'It has an active nucleus, a supermassive black hole swallowing material. Its arms host several small black holes, including the youngest ever observed in our cosmic neighbourhood, from a supernova seen in 1979.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 10.1. Small telescopes show a faint patch. NASA suggests May.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m100-galaxy-hubble.jpg', width: 1007, height: 1061,
      alt: 'The core of a spiral galaxy, with a golden centre and blue-white arms with dark dust lanes winding round it.',
      caption: '<b>A photograph.</b> The core of Messier 100, from the Hubble Space Telescope. Credit: ESA/Hubble &amp; NASA. CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M100', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-100/' },
      { label: 'ESA/Hubble, potw1203a: Core of Messier 100 in super high res', url: 'https://esahubble.org/images/potw1203a/' },
    ],
  },
  {
    id: 'messier-10',
    name: 'Messier 10',
    kind: 'Globular cluster',
    summary: 'Messier 10 is a globular cluster of stars in the constellation Ophiuchus, about 15,000 light years away, found by Charles Messier in 1764.',
    lead: 'A tight ball of very old stars.',
    constellation: 'Ophiuchus',
    m: 10,
    ly: 15000,
    also: 'M10 Messier 10 globular cluster Ophiuchus Messier',
    cells: [
      { key: 'distance', value: '15,000', unit: 'light years', note: 'Both NASA and ESA/Hubble give this figure.' },
      { key: 'type', value: 'Globular cluster', note: 'A tight ball of very old stars held together by gravity.' },
      { key: 'found', label: 'Found', value: '1764', note: 'By Charles Messier, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 10 is a globular cluster in Ophiuchus, about 15,000 light years away. ESA/Hubble says it is about 80 light years across, roughly two-thirds the size of the Moon in the sky, with very diffuse outer regions and a core too dim to see with the naked eye.',
          'NASA says Charles Messier found it in 1764. ESA says he described it in the first edition of his catalogue, published in 1774, which is the catalogue date rather than a discovery year.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'NASA picks out its large population of blue stragglers, stars that look younger than those around them. NASA says they arise from collisions between stars or other stellar interactions, and the cluster’s stars are thought to have formed together. NASA’s ultraviolet image comes from an archive programme on globular clusters, and ESA’s visible and infrared picture shows the brightest central region, about 13 light years across, from a Hubble survey of Milky Way globulars.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 6.4. It shows in binoculars, and NASA suggests July.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m10-globular-cluster-hubble.jpg', width: 1100, height: 1100,
      alt: 'A rich ball of white, blue and orange stars, packed thickest at the centre and thinning out towards the edges.',
      caption: '<b>A photograph.</b> The central region of Messier 10, from the Hubble Space Telescope, cut down in size. Credit: ESA/Hubble &amp; NASA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M10', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-10/' },
      { label: 'ESA/Hubble, potw1225a: Globular cluster M 10', url: 'https://esahubble.org/images/potw1225a/' },
    ],
  },
  {
    id: 'messier-12',
    name: 'Messier 12',
    kind: 'Globular cluster',
    summary: 'Messier 12 is a globular cluster of stars in the constellation Ophiuchus, about 23,000 light years away, found by Charles Messier in 1764.',
    lead: 'A tight ball of very old stars.',
    constellation: 'Ophiuchus',
    m: 12,
    ly: 23000,
    also: 'M12 Messier 12 globular cluster Ophiuchus Messier',
    cells: [
      { key: 'distance', value: '23,000', unit: 'light years', note: 'Both NASA and ESA/Hubble give this figure.' },
      { key: 'type', value: 'Globular cluster', note: 'A tight ball of very old stars held together by gravity.' },
      { key: 'found', label: 'Found', value: '1764', note: 'By Charles Messier, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 12 is a globular cluster in Ophiuchus, about 23,000 light years away. Charles Messier found it in 1764. ESA/Hubble puts the total at about 200,000 stars.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'It looks calm, but ESA says the picture hides a violent past. Measurements with the Very Large Telescope covered more than 16,000 of its stars and found far fewer low-mass stars than expected. NASA says astronomers suspect that gravity stripped away up to a million low-mass stars as the cluster passed through denser parts of the Milky Way.',
          'It is also loose for a globular cluster, yet it hosts many X-ray binaries, which is unexpected. NASA says material can pass from one star to its companion, producing X-rays, while ESA says such binaries form from very close encounters between stars in crowded regions.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 7.7. It shows in binoculars, and NASA suggests July.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m12-globular-cluster-hubble.jpg', width: 1100, height: 1046,
      alt: 'A loose ball of white, blue and orange stars scattered across a dark background, a little denser towards the middle.',
      caption: '<b>A photograph.</b> Messier 12, from the Hubble Space Telescope, cut down in size. Credit: ESA/Hubble &amp; NASA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M12', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-12/' },
      { label: 'ESA/Hubble, potw1113a: Cluster’s deceptive serenity hides violent past', url: 'https://esahubble.org/images/potw1113a/' },
    ],
  },
  {
    id: 'messier-30',
    name: 'Messier 30',
    kind: 'Globular cluster',
    summary: 'Messier 30 is a globular cluster of stars in the constellation Capricornus, about 27,500 light years away, found by Charles Messier in 1764.',
    lead: 'A tight ball of very old stars.',
    constellation: 'Capricornus',
    m: 30,
    ly: 27500,
    also: 'M30 Messier 30 globular cluster Capricornus Messier',
    cells: [
      { key: 'distance', value: '27,500', unit: 'light years', note: 'Both NASA and ESA/Hubble give this figure.' },
      { key: 'type', value: 'Globular cluster', note: 'A tight ball of very old stars held together by gravity.' },
      { key: 'found', label: 'Found', value: '1764', note: 'By Charles Messier, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 30 is a globular cluster in Capricornus, about 27,500 light years away by NASA’s figure and ESA/Hubble’s newer page; an older ESA page says 28,000. Charles Messier found it in 1764, and it is also catalogued as NGC 7099. ESA/Hubble’s 2009 release on this cluster says it is about 90 light years across, holds several hundred thousand stars and formed 13 billion years ago.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'Hubble data from the Wide Field and Planetary Camera 2 identified two kinds of blue stragglers in it, made by near head-on collisions and by mass passing between binary stars. ESA adds that M30 and many other globulars orbit opposite to the spin of the galaxy, so they may have been captured.',
          'A Hubble survey reached stars down to about 20 per cent of the Sun’s mass, and a 15-year programme tracked their movement.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 7.7. It shows in binoculars, and NASA suggests October.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m30-globular-cluster-hubble.jpg', width: 1100, height: 970,
      alt: 'A ball of gold, orange and blue stars crowded around a pale, bright centre.',
      caption: '<b>A photograph.</b> Messier 30, from the Hubble Space Telescope, cut down in size. Credit: ESA/Hubble &amp; NASA, M. Libralato, G. Piotto, A. Sarajedini. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M30', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-30/' },
      { label: 'ESA/Hubble, potm2610a: Lessons from a stellar instructor', url: 'https://esahubble.org/images/potm2610a/' },
      { label: 'ESA/Hubble, heic0918a: Messier 30 release of 2009', url: 'https://esahubble.org/images/heic0918a/' },
    ],
  },
  {
    id: 'messier-62',
    name: 'Messier 62',
    kind: 'Globular cluster',
    summary: 'Messier 62 is a globular cluster of stars in the constellation Ophiuchus, about 22,200 light years away, found by Charles Messier in 1771.',
    lead: 'A tight ball of very old stars.',
    constellation: 'Ophiuchus',
    m: 62,
    ly: 22200,
    also: 'M62 Messier 62 globular cluster Ophiuchus Messier',
    cells: [
      { key: 'distance', value: 'About 22,200', unit: 'light years', note: 'NASA’s Messier catalogue figure. ESA/Hubble’s page for this picture says 22,000, so the sources differ slightly.' },
      { key: 'type', value: 'Globular cluster', note: 'A tight ball of very old stars held together by gravity.' },
      { key: 'found', label: 'Found', value: '1771', note: 'By Charles Messier, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 62 is a globular cluster in Ophiuchus, about 22,200 light years away by NASA’s figure (ESA/Hubble says 22,000), found by Charles Messier in 1771. NASA says its core holds about 150,000 stars, and ESA says its dense core has a mass of nearly a million Suns. It is almost 12 billion years old.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'It is one of the most irregularly shaped globular clusters in the galaxy. NASA says it is likely subject to tidal forces that displace many stars towards the southeast, and ESA describes a comet-like shape with a bright head and an extended tail. It also lies near the galactic centre.',
          'In 2013 a stellar-mass black hole was found in it. ESA calls it the first found in a Milky Way globular cluster, where NASA says one of the first. NASA adds that Chandra data show many X-ray binaries, likely formed in close stellar encounters.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 6.6. NASA says it is easy to find using Antares, a hazy patch in binoculars, with a telescope of 8 inches or larger needed to resolve more stars. It suggests July.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m62-globular-cluster-hubble.jpg', width: 1100, height: 1129,
      alt: 'Part of a ball of pale pink and white stars, densest at the left edge of the frame, with orange stars scattered across the dark sky to the right.',
      caption: '<b>A photograph.</b> Messier 62, from the Hubble Space Telescope, cut down in size. Credit: ESA/Hubble &amp; NASA, S. Anderson et al. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M62', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-62/' },
      { label: 'ESA/Hubble, potw1915a: Comet or cluster?', url: 'https://esahubble.org/images/potw1915a/' },
    ],
  },
  {
    id: 'messier-92',
    name: 'Messier 92',
    kind: 'Globular cluster',
    summary: 'Messier 92 is a globular cluster of stars in the constellation Hercules, about 27,000 light years away, found by Johann Elert Bode in 1777.',
    lead: 'A tight ball of very old stars.',
    constellation: 'Hercules',
    m: 92,
    ly: 27000,
    also: 'M92 Messier 92 globular cluster Hercules Bode',
    cells: [
      { key: 'distance', value: 'About 27,000', unit: 'light years', note: 'NASA’s Messier catalogue figure. ESA/Hubble’s page for this picture says 25,000, so the sources differ.' },
      { key: 'type', value: 'Globular cluster', note: 'A tight ball of very old stars held together by gravity.' },
      { key: 'found', label: 'Found', value: '1777', note: 'By the German astronomer Johann Elert Bode, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 92 is a globular cluster in Hercules, one of the brightest in the Milky Way. NASA gives its distance as 27,000 light years and ESA/Hubble’s table says 25,000. Johann Elert Bode found it in 1777. It holds roughly 330,000 stars.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'It is among the oldest clusters in the Milky Way, with an age almost the same as the Universe’s. It is mostly hydrogen and helium with only traces of other elements. ESA calls it an Oosterhoff type II cluster. NASA says studying the composition of globulars like this helps astronomers estimate their age.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 6.3. It is visible to the naked eye from a dark site in good conditions, and NASA suggests July.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m92-globular-cluster-hubble.jpg', width: 1100, height: 1079,
      alt: 'A dense ball of white and pale blue stars, packed most tightly at the centre, with a few orange stars scattered around it.',
      caption: '<b>A photograph.</b> Messier 92, from the Hubble Space Telescope, cut down in size. Credit: ESA/Hubble &amp; NASA; Acknowledgement: Gilles Chapdelaine. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M92', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-92/' },
      { label: 'ESA/Hubble, potw1449a: All that glitters', url: 'https://esahubble.org/images/potw1449a/' },
    ],
  },
  {
    id: 'messier-74',
    name: 'Messier 74',
    kind: 'Spiral galaxy',
    summary: 'Messier 74 is a spiral galaxy in the constellation Pisces, about 32 million light years away, found in 1780 by Charles Messier’s observing assistant.',
    lead: 'A spiral galaxy whose arms are threaded with dust lanes and glowing gas.',
    constellation: 'Pisces',
    m: 74,
    ly: 32000000,
    also: 'M74 Messier 74 spiral galaxy Pisces',
    cells: [
      { key: 'distance', value: 'About 32', unit: 'million light years', note: 'Both NASA and ESA/Hubble give this figure.' },
      { key: 'type', value: 'Spiral', note: 'A galaxy with arms of stars and gas winding out from its centre.' },
      { key: 'found', label: 'Found', value: '1780', note: 'By Charles Messier’s observing assistant, the French astronomer Pierre Méchain, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 74, which ESA/Hubble also calls the Phantom Galaxy, is a face-on spiral in Pisces about 32 million light years away. Pierre Méchain, Messier’s observing assistant, found it in 1780. It is a grand-design spiral, with symmetrical arms traced by dust lanes.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'Pink patches along the arms are H II regions, where hydrogen glows from the ultraviolet light of young hot stars. ESA says the observations are part of research on how spirals like this one grew, including dating star clusters and mapping dust lanes. It was also one of the first targets of the James Webb Space Telescope.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 10.0, but its light is spread thinly, and NASA calls it one of the harder Messier objects to see through small telescopes. It suggests November.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m74-galaxy-hubble.jpg', width: 1100, height: 995,
      alt: 'A spiral galaxy seen face-on, with a pale gold core, winding arms threaded with dust and dotted with pink glowing clouds of gas.',
      caption: '<b>A photograph.</b> Messier 74, from the Hubble Space Telescope, cut down in size. Credit: ESA/Hubble &amp; NASA, R. Chandar. CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M74', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-74/' },
      { label: 'ESA/Hubble, potw2235a: Hubble Gazes into M74', url: 'https://esahubble.org/images/potw2235a/' },
    ],
  },
  {
    id: 'messier-66',
    name: 'Messier 66',
    kind: 'Spiral galaxy',
    summary: 'Messier 66 is a spiral galaxy in the constellation Leo, about 35 million light years away, found in 1780 by Charles Messier.',
    lead: 'A spiral galaxy in Leo that an ESA/Hubble headline calls the heavyweight of the Leo Triplet.',
    constellation: 'Leo',
    m: 66,
    ly: 35000000,
    also: 'M66 Messier 66 spiral galaxy Leo',
    cells: [
      { key: 'distance', value: 'About 35', unit: 'million light years', note: 'Both NASA and ESA/Hubble give this figure.' },
      { key: 'type', value: 'Spiral', note: 'A galaxy with arms of stars and gas winding out from its centre.' },
      { key: 'found', label: 'Found', value: '1780', note: 'By Charles Messier, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 66 is a spiral galaxy in Leo, 35 million light years away by NASA’s figure. ESA/Hubble calls it the largest member of the Leo Triplet and gives about 100,000 light years across. Charles Messier found it in 1780 with its neighbour M65. The third member of the Triplet, NGC 3628, was found by William Herschel in 1784.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'Its arms are asymmetric and its core looks off-centre. NASA and ESA both put this down, probably, to the gravitational pull of the other two galaxies in the Triplet. The ESA picture was made from near-infrared, green and hydrogen-glow filters (814W, 555W and H-alpha).',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 8.9. A small telescope shows it, and NASA suggests April.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m66-galaxy-hubble.jpg', width: 1100, height: 762,
      alt: 'A close-up of a tilted spiral galaxy, its bright core at the top, dark brown lanes of dust curving through its arms and pink glowing clouds of gas.',
      caption: '<b>A photograph.</b> Part of Messier 66, from the Hubble Space Telescope, cut down in size. Credit: NASA, ESA and the Hubble Heritage (STScI/AURA)-ESA/Hubble Collaboration. Acknowledgement: Davide De Martin and Robert Gendler. CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M66', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-66/' },
      { label: 'ESA/Hubble, heic1006a: Hubble snaps heavyweight of the Leo Triplet', url: 'https://esahubble.org/images/heic1006a/' },
    ],
  },
  {
    id: 'messier-77',
    name: 'Messier 77',
    kind: 'Spiral galaxy',
    summary: 'Messier 77 is a spiral galaxy in the constellation Cetus, about 45 million light years away, found in 1780 by Pierre Méchain.',
    lead: 'A spiral galaxy seen face-on.',
    constellation: 'Cetus',
    m: 77,
    ly: 45000000,
    also: 'M77 Messier 77 spiral galaxy Cetus',
    cells: [
      { key: 'distance', value: 'About 45', unit: 'million light years', note: 'Both NASA and ESA/Hubble give this figure.' },
      { key: 'type', value: 'Spiral', note: 'A galaxy with arms of stars and gas winding out from its centre.' },
      { key: 'found', label: 'Found', value: '1780', note: 'First identified as a nebula by the French astronomer Pierre Méchain, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 77, which ESA/Hubble calls the Squid Galaxy, is a spiral in Cetus, 45 million light years away. NASA lists it among the largest galaxies in the Messier catalogue. Pierre Méchain identified it in 1780. Early astronomers took it for a spiral nebula or a star cluster, and ESA notes that Méchain and Messier were both comet hunters. ESA says the name comes from filaments curling round the disc like squid tentacles.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'It is a Seyfert galaxy, with an intensely active core that is very bright in X-rays and ultraviolet. NASA says the brightness of the core in Hubble’s ultraviolet image fluctuates, which points to a hidden energy source, most likely a supermassive black hole. The visible and infrared view shows pockets of star formation along the arms and dust lanes around the core.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 9.6. A small telescope shows it, and NASA suggests December.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m77-galaxy-hubble.jpg', width: 1100, height: 1195,
      alt: 'A face-on spiral galaxy with a bright core, arms lined with pink clouds of glowing gas and brown dust, and a bright spiked star at the lower left.',
      caption: '<b>A photograph.</b> Messier 77, from the Hubble Space Telescope, cut down in size. Credit: ESA/Hubble &amp; NASA, L. C. Ho, D. Thilker. CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M77', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-77/' },
      { label: 'ESA/Hubble, potw2515a: The squid and the whale', url: 'https://esahubble.org/images/potw2515a/' },
    ],
  },
];

export const deepSky = (id: string) => DEEP_SKY.find((d) => d.id === id);
