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
          'The Hercules Cluster, Messier 13, is a globular cluster in the constellation Hercules. NASA says Edmond Halley, of Halley’s comet fame, found it in 1714.',
          'ESA/Hubble calls this view “The crowded heart of the Hercules globular cluster”. It shows the centre, where the stars are packed most closely.',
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
          'Messier 2 is a globular cluster in the constellation Aquarius. NASA says it is more than 150 light years across.',
          'ESA/Hubble titled its picture of it “The largest of its kind”.',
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
          'M27, the Dumbbell Nebula, is a planetary nebula in the constellation Vulpecula. NASA says Charles Messier spotted it in 1764.',
          'The picture is a close-up of a small part of the nebula, which ESA/Hubble titled “Close-up of M27, the Dumbbell Nebula”. NASA’s page puts the knots of gas in it at 17 billion to 56 billion kilometres across.',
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
          'The Lagoon Nebula, Messier 8, is an emission nebula in the constellation Sagittarius. NASA says Giovanni Battista Hodierna found it in 1654.',
          'The picture shows the centre of the nebula. ESA/Hubble titled it “Waves breaking in the stellar lagoon”.',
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
          'Messier 17 is known as the Omega Nebula and the Swan Nebula. It is an emission nebula in the constellation Sagittarius. NASA says Jean-Philippe Loys de Chéseaux found it in 1745, the same year as the Eagle Nebula.',
          'The picture is of a small region inside it, which ESA/Hubble titled “A perfect storm of turbulent gases”.',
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
          'M20, the Trifid Nebula, is a star-forming nebula in the constellation Sagittarius. NASA says Charles Messier discovered it in 1764.',
          'ESA/Hubble titled its picture of it “The Trifid Nebula: stellar sibling rivalry”.',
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
          'Messier 81 is a spiral galaxy in the constellation Ursa Major. NASA says Johann Elert Bode found it in 1774, together with its neighbour M82, the Cigar Galaxy.',
          'ESA/Hubble’s picture shows most of the galaxy.',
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
          'M82 is called the Cigar Galaxy. NASA says Johann Elert Bode found it in 1774, along with its neighbour M81.',
          'The picture is ESA/Hubble’s view of its core, titled “Smoke without fire: a different view of the cigar galaxy”.',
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
          'Messier 3 is a globular cluster in the constellation Canes Venatici. NASA says Charles Messier found it in 1764.',
          'ESA/Hubble titled its picture of it “Blue rejuvenation”.',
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
          'Messier 4 is a globular cluster in the constellation Scorpius. NASA says the Swiss astronomer Jean-Philippe Loys de Chéseaux found it in 1746.',
          'ESA/Hubble titled its picture of it “Globular Star Cluster M4”.',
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
          'Messier 5 is a globular cluster in the constellation Serpens. NASA says the German astronomer Gottfried Kirch found it in 1702.',
          'ESA/Hubble titled its picture of it “Breathing new life into an old cluster”.',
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
          'Messier 15 is a globular cluster in the constellation Pegasus. NASA says Jean-Dominique Maraldi found it in 1746.',
          'ESA/Hubble titled its picture of it “New Hubble image of star cluster Messier 15”.',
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
          'Messier 22 is a globular cluster in the constellation Sagittarius. NASA says the German astronomer Abraham Ihle found it in 1665.',
          'ESA/Hubble titled its picture of it “The crammed centre of Messier 22”.',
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
          'The Sunflower Galaxy, Messier 63, is a spiral galaxy in the constellation Canes Venatici. NASA says Pierre Méchain found it in 1779.',
          'ESA/Hubble titled its picture of it “A galactic sunflower”.',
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
          'The Southern Pinwheel, Messier 83, is a spiral galaxy in the constellation Hydra. NASA says Nicolas Louis de Lacaille found it in 1752.',
          'The picture is a close-up of the stars near the core of the galaxy.',
          'ESA/Hubble titled its picture of it “Hubble Wide Field Camera 3 image details star birth in galaxy M83”.',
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
          'Messier 94 is a spiral galaxy in the constellation Canes Venatici. NASA says Pierre Méchain found it in 1781, and that it is also catalogued as NGC 4736.',
          'ESA/Hubble titled its picture of it “Starburst galaxy Messier 94”.',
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
          'Messier 100 is a spiral galaxy in the constellation Coma Berenices. NASA says Pierre Méchain found it in 1781.',
          'ESA/Hubble titled its picture of it “Core of Messier 100 in super high res”.',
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
          'Messier 10 is a globular cluster in the constellation Ophiuchus. NASA says Charles Messier found it in 1764.',
          'ESA/Hubble titled its picture of it “Globular cluster M 10”.',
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
          'Messier 12 is a globular cluster in the constellation Ophiuchus. NASA says Charles Messier found it in 1764.',
          'ESA/Hubble titled its picture of it “Cluster’s deceptive serenity hides violent past”.',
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
          'Messier 30 is a globular cluster in the constellation Capricornus. NASA says Charles Messier found it in 1764.',
          'ESA/Hubble titled its picture of it “Lessons from a stellar instructor”.',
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
          'Messier 62 is a globular cluster in the constellation Ophiuchus. NASA says Charles Messier found it in 1771.',
          'ESA/Hubble titled its picture of it “Comet or cluster?”.',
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
          'Messier 92 is a globular cluster in the constellation Hercules. NASA says the German astronomer Johann Elert Bode found it in 1777.',
          'ESA/Hubble titled its picture of it “All that glitters”.',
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
          'Messier 74 is a spiral galaxy in the constellation Pisces. NASA says Charles Messier’s observing assistant, the French astronomer Pierre Méchain, found it in 1780.',
          'ESA/Hubble titled its picture of it “Hubble Gazes into M74”.',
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
          'Messier 66 is a spiral galaxy in the constellation Leo. NASA says Charles Messier discovered it in 1780.',
          'ESA/Hubble titled its picture of it “Hubble snaps heavyweight of the Leo Triplet”.',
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
          'Messier 77 is a spiral galaxy in the constellation Cetus. NASA says the French astronomer Pierre Méchain first identified it, as a nebula, in 1780.',
          'ESA/Hubble titled its picture of it “The squid and the whale”.',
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
