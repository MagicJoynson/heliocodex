/**
 * Galaxies and nebulae with a page of their own. Everything here is written by hand from a named source:
 * a figure that has no source is left out, and a figure that sources disagree on says so.
 * Each page uses the record layout (src/lib/record.ts), so the data sheet reads the same as for a world or a star.
 */
import type { CellKey, Prov } from '../lib/record';

/** A close view cut from an object's photograph. `marks`: names put on it, each at its share of the width and height; keep them within the middle half of the width, which is all a phone shows. */
export interface CloseView { /** named, but still shown beside its words and not across the whole page */ beside?: boolean; /** on a phone, show this tall picture at 4 to 3, holding on to its centre or its foot */ short?: 'center' | 'bottom'; src: string; width: number; height: number; alt: string; caption: string; marks?: [x: number, y: number, name: string, side?: 'up' | 'left' | 'right'][]; wide?: boolean; flip?: boolean; link?: [href: string, label: string] }
export interface DeepSkyCell { key: CellKey; label?: string; value: string; unit?: string; note?: string; prov?: Prov }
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
  /** `map`: a star map with the object ringed, for `ra` and `dec` in degrees; `near` are the stars the words send the reader to, `lines` other constellations drawn for guidance. `view`: a close view cut from the photograph, set beside the words. `then`: a second passage, across a second view. */
  chapters: { title: string; paras: string[]; view?: CloseView; then?: { paras: string[]; view: CloseView }; /** the moving drawing of the stars round Sagittarius A* */ stars?: boolean; map?: { ra: number; dec: number; label: string; near: string[]; lines?: string[] } }[];
  /** Parts of the record that are not written yet. Each is listed on the page with a dashed ring. */
  pending?: string[];
  /** What is not settled, drawn only from what this record already says. Shown as the standard "What is still unknown" section. */
  unknown?: string[];
  photo: { src: string; width: number; height: number; alt: string; caption: string };
  /** a second picture, shown in the first chapter */
  photo2?: { src: string; width: number; height: number; alt: string; caption: string; beside?: string };
  /** the id /explore?go= takes, where the 3D view can place it */
  go?: string;
  /** the Atlas entry, where there is one */
  atlas?: string;
  lessons: string[];
  /** The figures in the large print that were compared by reading the source cited for them, and the day. Set it only after reading it. */
  checked?: { what: string; on: string; by?: string };
  sources: { label: string; url: string }[];
  /** other names people look it up by */
  also: string;
}

export const DEEP_SKY: DeepSky[] = [
  {
    id: 'andromeda-galaxy',
    checked: { what: 'Distance and size', on: '24 December 2026' },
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
        paras: ['The Andromeda Galaxy is the largest galaxy near the Milky Way, and the two are the main members of the Local Group, the small family of galaxies we belong to. Its light takes about 2.5 million years to reach us.'],
      },
      {
        title: 'Its stars, one by one',
        paras: [
          'The blue patch is NGC 206, the most obvious cloud of stars in Andromeda. Every blue point in it is a star, or a few close together, and so are most of the fine grains round them. The large white points are stars of our own galaxy, far in front.',
          'Hubble’s mosaic separates about 200 million of Andromeda’s stars. That is still only a small part of them.',
        ],
        view: {
          src: '/img/open/andromeda-ngc-206.webp', width: 1120, height: 840,
          alt: 'A scatter of blue stars across a brown, grainy field made of countless fainter stars, with dark dust round it.',
          caption: '<b data-k="photograph">A photograph in colours built from filters, some infrared.</b> NGC 206, a small part of Hubble’s mosaic. Credit: <a href="https://esahubble.org/images/heic2501a/" rel="noopener">NASA, ESA, B. Williams (University of Washington), CC BY 4.0</a>, a small part of the picture.',
        },
      },
      {
        title: 'The small galaxy beside it',
        paras: ['This is M32, the bright oval above Andromeda in the picture at the top. Infrared pictures from NASA’s Spitzer telescope show rings of dust in Andromeda, and some astronomers think M32 made them by passing through it more than 200 million years ago. M32 may be all that is left of a larger galaxy. Neither idea is settled.'],
        view: {
          src: '/img/open/andromeda-m32.webp', width: 1100, height: 825, flip: true,
          alt: 'A smooth, round, cream-coloured glow, brightest in the middle, against a dark blue field of faint stars.',
          caption: '<b data-k="photograph">A photograph in colours built from filters, some infrared.</b> M32, from the same mosaic. Credit: <a href="https://esahubble.org/images/heic2501a/" rel="noopener">NASA, ESA, B. Williams (University of Washington), CC BY 4.0</a>, a small part of the picture.',
        },
      },
      {
        title: 'Where it is going',
        paras: [
          'Andromeda is coming towards us at about 250,000 miles an hour, which is about 110 kilometres a second. In 2012 Hubble measurements were taken to mean a head-on meeting in about 4 billion years, with the two galaxies merging some time after that. In 2025 a team led by Till Sawala ran the sums again with Hubble and Gaia measurements and found only a roughly even chance that the two galaxies merge in the next 10 billion years. The outcome is not settled.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/andromeda-hubble-mosaic.jpg', width: 2000, height: 373,
      alt: 'A long, narrow picture of a tilted spiral galaxy: a bright yellow centre, lanes of dark dust and a blue outer rim crowded with stars.',
      caption: '<b data-k="photograph">A photograph in colours built from filters, some infrared.</b> Part of the Hubble mosaic of Andromeda, cropped and cut down in size. Credit: NASA, ESA, B. Williams (University of Washington), CC BY 4.0.',
    },
    go: 'local-group',
    atlas: '/atlas#mark-andromeda',
    lessons: ['how-it-all-ends', 'how-galaxies-form-and-change', 'kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M31, the Andromeda Galaxy', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-31/' },
      { label: 'NASA Science, Andromeda Galaxy', url: 'https://science.nasa.gov/universe/galaxies/andromeda/' },
      { label: 'ESA/Hubble, heic2501a', url: 'https://esahubble.org/images/heic2501a/' },
      { label: 'NASA, Hubble shows the Milky Way is destined for a head-on collision (2012)', url: 'https://science.nasa.gov/missions/hubble/nasas-hubble-shows-milky-way-is-destined-for-head-on-collision/' },
      { label: 'Sawala and others 2025, Nature Astronomy', url: 'https://www.nature.com/articles/s41550-025-02563-1' },
      { label: 'McConnachie 2012, Astronomical Journal 144, 4', url: 'https://ui.adsabs.harvard.edu/abs/2012AJ....144....4M' },
    ],
  },
  {
    id: 'crab-nebula',
    checked: { what: 'Distance and size', on: '24 December 2026' },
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
        paras: ['A massive star ran out of fuel, collapsed and exploded, and this is the gas it threw out. What was left of its middle is still there: a neutron star, turning about 30 times a second. Electrons whirling round it at nearly the speed of light give the blue glow.'],
        view: {
          src: '/img/open/crab-heart.webp', width: 2560, height: 1220, marks: [[49.9, 51.3, 'The spinning star'], [65, 20, 'Fast electrons'], [36, 72, 'Gas from the star']],
          alt: 'Orange, green and white threads of gas crossing a misty blue glow.',
          caption: '<b data-k="photograph">A photograph, with the colours chosen.</b> The middle of the Crab. We found the spinning star by matching the other stars here with those in Hubble’s closer picture below. Credit: <a href="https://esahubble.org/images/heic0515a/" rel="noopener">NASA, ESA and Allison Loll/Jeff Hester (Arizona State University). Acknowledgement: Davide De Martin (ESA/Hubble), CC BY 4.0</a>, a small part of the picture.',
        },
      },
      {
        title: 'The star at the middle',
        paras: ['It sends out beams that sweep past us like a lighthouse, so it seems to pulse, and is called a pulsar. Glowing wisps stream away from it in a widening ring, at about half the speed of light.'],
        view: {
          src: '/img/open/crab-wisps.webp', width: 1100, height: 825,
          alt: 'Red and orange gas, with brighter rippled arcs round two bright stars near the middle of the frame.',
          caption: '<b data-k="photograph">A photograph in one colour of light, shown in red.</b> The wisps round the pulsar, which is the left-hand one of the two bright stars. The telescope recorded one colour, and the red was chosen. Credit: Jeff Hester and Paul Scowen (Arizona State University), and NASA/ESA, CC BY 4.0, cropped.',
        },
      },
      {
        title: 'The threads',
        paras: [
          'These are the remains of the star itself, still flying outwards. In the colours chosen, green marks sulphur and red marks oxygen.',
          'NASA calls the threads mysterious and very complex. They hold less mass than the star should have thrown out, and they are moving faster than the explosion alone would leave them.',
        ],
        view: {
          src: '/img/open/crab-threads.webp', width: 1275, height: 956,
          alt: 'Knotted white, green and orange threads round the edge of a clear blue space, many with small drops at their ends.',
          caption: '<b data-k="photograph">A photograph, with the colours chosen.</b> Threads of gas to the upper right of the pulsar. Credit: <a href="https://esahubble.org/images/heic0515a/" rel="noopener">NASA, ESA and Allison Loll/Jeff Hester (Arizona State University). Acknowledgement: Davide De Martin (ESA/Hubble), CC BY 4.0</a>, a small part of the picture.',
        },
      },
      {
        title: 'How it was found',
        paras: [
          'In 1054 Chinese astronomers noted a “guest star” so bright that it showed in daylight for almost a month. The English astronomer John Bevis found the faint cloud it left behind in 1731.',
          'Charles Messier later took it for Halley’s Comet. NASA says that mistake led him to start his catalogue of things that are not comets, and the Crab is its first entry, M1.',
        ],
      },
      {
        title: 'How to see it',
        paras: ['Its apparent magnitude is 8.4, which is too faint for the eye alone. NASA says a small telescope shows it, and that January is the best month.'],
      },
    ],
    unknown: [
      'What the gas threads are and how they came to be as they are is still an open question; the section on them says what is odd.',
    ],
    photo: {
      src: '/img/learn/crab-nebula-hubble.jpg', width: 1100, height: 1100,
      alt: 'A ragged oval cloud laced with orange and green threads, glowing blue inside.',
      caption: '<b data-k="photograph">A photograph, with chosen colours.</b> The Crab Nebula by the Hubble Space Telescope. Credit: NASA, ESA and Allison Loll/Jeff Hester (Arizona State University), with acknowledgement to Davide De Martin (ESA/Hubble), CC BY 4.0.',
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
    checked: { what: 'Distance', on: '24 December 2026', by: 'the 2017 paper' },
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
      { key: 'size', value: 'About 11', unit: 'light years', note: 'Across the Hubble picture, which NASA says is as large on the sky as the full Moon. At this distance that is about 11 light years; NASA gives 13 at the older distance of 1,500. The cloud itself reaches further.' },
      { key: 'type', value: 'Emission nebula', note: 'Gas lit up by the ultraviolet light of young, hot stars inside it.' },
      { key: 'seen', value: 'Unaided eye', note: 'As a fuzzy patch in Orion’s sword, below the three stars of the belt. Binoculars show it clearly.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: ['A cloud of gas and dust where stars are forming now. More than 3,000 show in Hubble’s picture of it, most of them newly made. Four heavy young stars called the Trapezium sit in its brightest part, and their light makes the gas around them glow. Where that light meets thicker cloud, it is slowly wearing away a long ridge, the Orion Bar.'],
        view: {
          src: '/img/open/orion-heart.webp', width: 2560, height: 1220, marks: [[49.4, 46, 'The Trapezium'], [37, 81.5, 'The Orion Bar', 'up']],
          alt: 'Four brilliant white stars close together in a pale hollow, with dark red dust above them on the left and a pink ridge running down to the right below.',
          caption: '<b data-k="photograph">A photograph, with the colours chosen.</b> The bright heart of the Orion Nebula, with the four stars of the Trapezium. Credit: <a href="https://esahubble.org/images/heic0601a/" rel="noopener">NASA, ESA, M. Robberto (Space Telescope Science Institute/ESA) and the Hubble Space Telescope Orion Treasury Project Team, CC BY 4.0</a>, a small part of the picture.',
        },
      },
      {
        title: 'What the Trapezium is doing',
        paras: [
          'Ultraviolet light from the four stars is carving a hollow out of the nebula. NASA says it is also holding back the growth of hundreds of smaller stars nearby.',
          'Some of those young stars still have discs of dust round them, which planets may form in. In this one the disc is seen edge on and hides its star, though light escaping above and below shows the star is there. Our own Solar System probably formed from a disc like this, about 4.6 billion years ago.',
        ],
      },
      {
        title: 'The small cloud above it',
        paras: ['Messier 43 looks like a separate cloud, but only a dark lane of dust divides it from the rest. One heavy star lights and shapes it, where the main nebula has four. The French astronomer Jean-Jacques d’Ortous de Mairan recognised it as a nebula of its own in 1731.'],
        view: {
          src: '/img/open/orion-m43.webp', width: 1600, height: 1200,
          alt: 'A rounded pink and violet cloud with one brilliant white star in it, and a ragged dark lane of dust down its left side.',
          caption: '<b data-k="photograph">A photograph, with the colours chosen.</b> Messier 43, with the star that lights it and the dark lane at its left. Credit: <a href="https://esahubble.org/images/heic0601a/" rel="noopener">NASA, ESA, M. Robberto (Space Telescope Science Institute/ESA) and the Hubble Space Telescope Orion Treasury Project Team, CC BY 4.0</a>, a small part of the picture.',
        },
      },
      {
        title: 'How to see it',
        paras: ['Its apparent magnitude is 4.0, so it can be seen without a telescope from a dark site. NASA says January is the best month to look for it.'],
      },
    ],
    photo: {
      src: '/img/learn/orion-nebula-hubble.jpg', width: 1100, height: 1100,
      alt: 'A great glowing cloud of pink, orange and grey gas with a bright hollow near the middle.',
      caption: '<b data-k="photograph">A photograph in colours built from filters.</b> The Orion Nebula by the Hubble Space Telescope. Credit: NASA, ESA, M. Robberto (STScI/ESA) and the Hubble Space Telescope Orion Treasury Project Team, CC BY 4.0.',
    },
    photo2: {
      src: '/img/learn/orion-disc-hubble.jpg', width: 875, height: 434, beside: 'What the Trapezium is doing',
      alt: 'Two close views of the same dark, flat disc. In the second, a small bright patch sits just above its middle.',
      caption: '<b data-k="composite">A composite of two photographs.</b> A disc of dust round a young star in the Orion Nebula, seen edge on. In the second view, taken through a filter that shuts out the brightest light of the gas, the bright patch above the disc is light from the hidden star. NASA’s caption says light shows below the disc as well, though it is hard to make out here. Credit: Mark McCaughrean (Max-Planck-Institute for Astronomy), C. Robert O’Dell (Rice University) and NASA/ESA, CC BY 4.0, cropped.',
    },
    go: 'orion-nebula',
    lessons: ['nebulae-and-star-birth', 'how-stars-live-and-die'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M43', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-43/' },
      { label: 'NASA, the Orion Bar by Webb', url: 'https://science.nasa.gov/asset/webb/orion-bar-collage-nircam-and-miri-images/' },
      { label: 'NASA, Astronomy Picture of the Day, 19 January 2006: the Orion Nebula', url: 'https://science.nasa.gov/image-article/apod-2006-january-19-orion-nebula-the-hubble-view/' },
      { label: 'ESA/Hubble, heic0601a', url: 'https://esahubble.org/images/heic0601a/' },
      { label: 'NASA, Hubble Messier catalog: M42, the Orion Nebula (constellation Orion)', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-42/' },
      { label: 'Kounkel and others 2017, GOBELINS survey (arXiv 1609.04041)', url: 'https://arxiv.org/abs/1609.04041' },
    ],
  },
  {
    id: 'pillars-of-creation',
    checked: { what: 'Distance', on: '24 December 2026', by: 'NASA’s Webb page' },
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
        title: 'What is wearing them away',
        paras: ['Heavy young stars, just out of the picture above, are blasting the pillars with ultraviolet light and strong winds. The blue haze is gas that has been heated until it streams off into space. One of the astronomers who took the picture called this a short-lived moment in the pillars’ lives.'],
        view: {
          src: '/img/open/pillar-top.webp', width: 1188, height: 891,
          alt: 'The bent top of a brown pillar of dust, its edge glowing yellow, with blue-green haze streaming away from it.',
          caption: '<b data-k="photograph">A photograph, with the colours chosen.</b> The top of the left-hand pillar. Credit: <a href="https://esahubble.org/images/heic1501a/" rel="noopener">NASA, ESA/Hubble and the Hubble Heritage Team, CC BY 4.0</a>, a small part of the picture.',
        },
      },
      {
        title: 'Why they are pillars',
        paras: ['The very ends are thick knots of gas and dust. They shade the gas below them and keep it cool, so a long column is left standing behind each knot. The thinner gas between the columns went long ago.'],
        view: {
          src: '/img/open/pillar-middle.webp', width: 1188, height: 891,
          alt: 'The rounded tips of two dark pillars, one much nearer the top than the other, each outlined in yellow-green light.',
          caption: '<b data-k="photograph">A photograph, with the colours chosen.</b> The tips of the other two pillars. Credit: <a href="https://esahubble.org/images/heic1501a/" rel="noopener">NASA, ESA/Hubble and the Hubble Heritage Team, CC BY 4.0</a>, a small part of the picture.',
        },
      },
      {
        title: 'The stars inside',
        paras: [
          'Where a knot grows heavy enough it collapses under its own gravity, warms up and becomes a star. Hubble’s picture shows the dust as dark and solid. In infrared the dust thins out, and the young stars within show through.',
        ],
        view: {
          src: '/img/learn/pillars-hubble-and-webb.jpg', width: 1100, height: 950,
          alt: 'Two pictures of the same tall pillars of cloud side by side: dark and solid on the left, thinner and full of stars on the right.',
          caption: '<b data-k="composite">A composite: two pictures side by side.</b> Left: the Hubble telescope, mostly in visible light. Right: the Webb telescope, in infrared. Credit: NASA, ESA, Hubble Heritage Team (left); NASA, ESA, CSA, STScI; J. DePasquale, A. Koekemoer, A. Pagan (right). CC BY 4.0.',
        },
      },
    ],
    photo: {
      src: '/img/learn/pillars-hubble-and-webb.jpg', width: 1100, height: 950,
      alt: 'Two pictures of the same tall pillars of cloud side by side: dark and solid on the left, thinner and full of stars on the right.',
      caption: '<b data-k="composite">A composite: two pictures side by side.</b> Left: the Hubble telescope, mostly in visible light. Right: the Webb telescope, in infrared. Credit: NASA, ESA, Hubble Heritage Team (left); NASA, ESA, CSA, STScI; J. DePasquale, A. Koekemoer, A. Pagan (right). CC BY 4.0.',
    },
    lessons: ['the-whole-spectrum', 'nebulae-and-star-birth'],
    sources: [
      { label: 'NASA, Hubble revisits the Pillars of Creation (2015)', url: 'https://science.nasa.gov/missions/hubble/hubble-goes-high-definition-to-revisit-iconic-pillars-of-creation/' },
      { label: 'NASA, Hubble Messier catalog: M16, the Eagle Nebula (constellation Serpens)', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-16/' },
      { label: 'NASA Science, Webb’s portrait of the Pillars of Creation', url: 'https://science.nasa.gov/missions/webb/nasas-webb-takes-star-filled-portrait-of-pillars-of-creation/' },
    ],
  },
  {
    id: 'large-magellanic-cloud',
    checked: { what: 'Distance', on: '24 December 2026', by: 'NASA’s Swift survey page' },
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
          'The Large Magellanic Cloud and its partner, the Small Magellanic Cloud, are two of the nearest galaxies to our own. They orbit each other and the Milky Way.',
        ],
      },
      {
        title: 'The Tarantula Nebula',
        paras: ['This is the brightest place in our part of the universe where stars are being made. At the top of the page it is the largest pink patch, at the upper left.',
          'Here it looks quite different, because this picture was taken in infrared light and its colours are chosen. Infrared passes through dust that blocks ordinary light, so thousands more stars show, and the gas stands out in long curved threads.'],
        view: {
          src: '/img/open/magellanic-tarantula.webp', width: 1280, height: 960, flip: true,
          alt: 'Curling threads of pale orange and blue-green gas round a bright white middle, in a crowded field of stars.',
          caption: '<b data-k="photograph">A photograph in infrared light, with the colours chosen.</b> The Tarantula Nebula, by the VISTA telescope in Chile. Credit: <a href="https://www.eso.org/public/images/eso1914a/" rel="noopener">ESO/VMC Survey, CC BY 4.0</a>, a small part of the picture.',
        },
      },
      {
        title: 'The star that exploded',
        paras: ['In February 1987 a star in the Large Cloud blew up. Supernova 1987A was the first since 1604 that could be seen without a telescope, and Hubble has photographed its ring of gas since.'],
      },
    ],
    photo: {
      src: '/img/learn/lmc-vista-eso.jpg', width: 1100, height: 1229,
      alt: 'A mottled glow of old stars along a central bar, with arms of fainter stars and clouds spreading out on a black background.',
      caption: '<b data-k="photograph">A photograph, from an infrared telescope, with the colours chosen.</b> The Large Magellanic Cloud and its surroundings, seen by the VISTA survey telescope in infrared light. Credit: ESO/VMC Survey, CC BY 4.0, cut down in size.',
    },
    photo2: {
      src: '/img/learn/supernova-1987a-hubble.jpg', width: 1100, height: 1100, beside: 'The star that exploded',
      alt: 'A small bright ring like a string of pearls, with two fainter, larger loops round it, among scattered stars.',
      caption: '<b data-k="photograph">A photograph of one small part.</b> What is left of Supernova 1987A, by the Hubble Space Telescope. Credit: ESA/Hubble &amp; NASA, CC BY 4.0.',
    },
    go: 'local-group',
    atlas: '/atlas#mark-large-magellanic-cloud',
    lessons: ['supernovae', 'kinds-of-galaxy'],
    sources: [
      { label: 'ESO, eso1914: the Large Magellanic Cloud in infrared light', url: 'https://www.eso.org/public/news/eso1914/' },
      { label: 'NASA, Swift surveys of the Magellanic Clouds', url: 'https://svs.gsfc.nasa.gov/11293' },
      { label: 'ESO, The Large Magellanic Cloud revealed by VISTA (eso1914a; lists the constellation as Mensa)', url: 'https://www.eso.org/public/images/eso1914a/' },
      { label: 'Constellation boundaries (Delporte 1930, as set by the IAU), VizieR catalogue VI/49', url: 'https://cdsarc.cds.unistra.fr/viz-bin/cat/VI/49' },
      { label: 'NASA Science, Large Magellanic Cloud', url: 'https://science.nasa.gov/universe/galaxies/large-magellanic-cloud/' },
      { label: 'McConnachie 2012, Astronomical Journal 144, 4', url: 'https://ui.adsabs.harvard.edu/abs/2012AJ....144....4M' },
    ],
  },
  {
    id: 'whirlpool-galaxy',
    checked: { what: 'Distance', on: '25 December 2026', by: 'the papers' },
    name: 'The Whirlpool Galaxy',
    kind: 'Spiral galaxy',
    summary: 'The Whirlpool Galaxy (M51) is a spiral galaxy about 28 million light years away in Canes Venatici, seen face on, with a smaller galaxy at the end of one arm.',
    lead: 'A spiral galaxy seen square on, so that its arms show as clearly as in a drawing.',
    constellation: 'Canes Venatici',
    m: 51,
    ly: 28000000,
    also: 'M51 Messier 51 NGC 5194 NGC 5195 spiral',
    cells: [
      {
        key: 'distance', value: 'About 28', unit: 'million light years',
        note: 'Measured in 2016 from its brightest old red stars, give or take 1.4 million. A 2023 study that used pulsing stars and an exploded star makes it 24.5 million, so it is not settled.',
        prov: { measure: 'Distance to the galaxy', kind: 'Measured, and the studies disagree', also: 'Csörnyei and others 2023: 7.50 ± 0.24 megaparsecs, about 24.5 million light years. NASA’s page says 31 million and ESA/Hubble’s 25 million, with no error given', unc: '8.58 ± 0.44 megaparsecs, as given with every source of error by the same team in 2017', source: 'McQuinn and others 2016, Astrophysical Journal 826, 21', url: 'https://arxiv.org/abs/1606.04120', updated: '2016', checked: '25 December 2026' },
      },
      { key: 'type', value: 'Spiral', note: 'A grand-design spiral seen face on, with two clear arms. A smaller galaxy, NGC 5195, sits at the end of one arm.' },
      { key: 'seen', value: 'Small telescope', note: 'Its apparent magnitude is 8.4, which is fainter than the stars you can see by eye. NASA says a small telescope shows it most easily during May.' },
      { key: 'found', label: 'Found', value: '1773', note: 'By the French astronomer Charles Messier, NASA says. It became the 51st object in his catalogue.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'The Whirlpool is a spiral galaxy in Canes Venatici, the Hunting Dogs. We look straight down on its disc, and it is close enough that astronomers can study how a typical spiral is built and how it makes stars.',
        ],
      },
      {
        title: 'How far, and how we know',
        paras: [
          'About 28 million light years. A team led by Kristen McQuinn measured it with Hubble and published the result in 2016. They looked for the brightest old red stars in the galaxy. Such stars all reach nearly the same greatest brightness, so how faint they look tells you how far off they are. With every source of error counted, the figure could be out by about 1.4 million light years.',
          'Older figures ran from 16 to 40 million, because many came from methods that suit this galaxy badly. In 2023 another team, led by Géza Csörnyei, used pulsing stars called Cepheids and a star that exploded in 2005. They got 24.5 million, give or take 0.8 million, and could not fully explain the gap. NASA’s page still says 31 million.',
          'Whichever is right, the light in the picture set out more than 20 million years before it reached the telescope.',
        ],
      },
      {
        title: 'What the picture shows',
        paras: [
          'Hubble took the photograph in January 2005, using its Advanced Camera for Surveys. ESA/Hubble released it in April 2005.',
          'The Whirlpool has two long, clean arms, a pattern astronomers call grand design. Plenty of spirals have several short, ragged arms instead.',
          'The yellowish middle of the galaxy holds older stars. The arms wind out from it, each with a dark line of gas and dust along it.',
        ],
        view: {
          src: '/img/open/whirlpool-middle.webp', width: 1600, height: 1200,
          alt: 'The glowing cream middle of a spiral galaxy, with thin brown lanes winding out of it into two arms dotted with pink.',
          caption: '<b data-k="photograph">A photograph in colours built from filters, some infrared.</b> The middle of the Whirlpool. Credit: <a href="https://esahubble.org/images/heic0506a/" rel="noopener">NASA, ESA, S. Beckwith (STScI) and the Hubble Heritage Team (STScI/AURA), CC BY 4.0</a>, a small part of the picture.',
        },
        then: {
          paras: ['Walk outwards across one arm and the colours change in order. Dark lanes of gas and dust lie on the inner edge. Next come pink patches, where new stars are lighting up the gas around them. Bright blue clusters of young stars sit on the outer edge.'],
          view: {
            src: '/img/open/whirlpool-arm.webp', width: 2560, height: 1220, marks: [[35, 46, 'Dust'], [56, 48, 'Gas lit by new stars'], [60, 19, 'Young blue clusters']],
            alt: 'Part of a spiral arm close up: brown dust at lower left, then a band of glowing pink patches, then hundreds of blue stars, and the dark beyond.',
            caption: '<b data-k="photograph">A photograph in colours built from filters, some infrared.</b> One arm of the Whirlpool, with the galaxy’s middle out of sight to the lower left. Credit: <a href="https://esahubble.org/images/heic0506a/" rel="noopener">NASA, ESA, S. Beckwith (STScI) and the Hubble Heritage Team (STScI/AURA), CC BY 4.0</a>, a small part of the picture.',
          },
        },
      },
      {
        title: 'The companion',
        paras: [
          'The small yellowish galaxy NGC 5195 looks as if it is pulling on the end of one arm. Hubble’s view shows it is actually moving past behind the Whirlpool, and ESA/Hubble says that this pass has lasted for hundreds of millions of years.',
          'Some astronomers think its gravity sets up waves that travel through the Whirlpool’s disc. Where a wave crowds the gas together, the denser clouds can fall in on themselves and form stars, which could be why the arms stand out so strongly. That idea is not settled.',
        ],
        view: {
          src: '/img/open/whirlpool-companion.webp', width: 1600, height: 1200,
          alt: 'A glowing yellow galaxy crossed by brown threads of dust, with a dark lane dotted with pink running across its upper half.',
          caption: '<b data-k="photograph">A photograph in colours built from filters, some infrared.</b> NGC 5195. The dark line across it is the end of the Whirlpool’s arm, which lies in front. Credit: <a href="https://esahubble.org/images/heic0506a/" rel="noopener">NASA, ESA, S. Beckwith (STScI) and the Hubble Heritage Team (STScI/AURA), CC BY 4.0</a>, a small part of the picture.',
        },
      },
      {
        title: 'What is still unknown',
        paras: [
          'Two things on this page are not settled. The first is the distance: the two most careful recent measurements give 28 and 24.5 million light years.',
          'The second is why the arms are so prominent. NASA and ESA/Hubble say only that some astronomers think the close encounter with NGC 5195 is the reason.',
        ],
      },
      {
        title: 'Where it is in the sky',
        paras: [
          'Start from Alkaid, the star at the end of the Plough’s handle. The Whirlpool is about three and a half degrees from it, seven times the width of the full Moon, roughly in the direction of Cor Caroli.',
          'It is high up on spring evenings in the north, and from Britain it never sets. NASA says a small telescope shows it best in May.',
          'The centre of the Hubble picture is at right ascension 13h 29m 52.3s and declination +47° 12′ 47″, according to ESA/Hubble. It covers a patch of sky 9.6 by 6.6 arcminutes, about a third of the width of the full Moon.',
        ],
        map: { ra: 202.468, dec: 47.213, label: 'The Whirlpool', near: ['Alkaid', 'Cor Caroli', 'Mizar', 'Alioth'], lines: ['Ursa Major'] },
      },
    ],
    photo: {
      src: '/img/learn/whirlpool-m51-hubble.jpg', width: 1100, height: 763,
      alt: 'A spiral galaxy seen face on, with two long arms lined with pink and blue, and a smaller yellow galaxy at the end of one arm.',
      caption: '<b data-k="photograph">A photograph in colours built from filters, some infrared.</b> The Whirlpool Galaxy by the Hubble Space Telescope. Credit: NASA, ESA, S. Beckwith and the Hubble Heritage Team, CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy', 'how-galaxies-form-and-change'],
    sources: [
      { label: 'McQuinn and others 2016, The distance to M51', url: 'https://arxiv.org/abs/1606.04120' },
      { label: 'Csörnyei and others 2023, Independent and precise distances to M51', url: 'https://arxiv.org/abs/2305.13943' },
      { label: 'ESA/Hubble, heic0506a', url: 'https://esahubble.org/images/heic0506a/' },
      { label: 'NASA, Hubble Messier catalog, Messier 51', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-51/' },
    ],
  },
  {
    id: 'ring-nebula',
    checked: { what: 'Distance', on: '24 December 2026' },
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
        paras: ['A star like the Sun, near the end of its life, puffed its outer layers off into space. The dot in the middle is what is left of it: a white dwarf. In about 5 billion years the Sun will begin to die in the same way.'],
        view: {
          src: '/img/open/ring-core.webp', width: 953, height: 715,
          alt: 'A small blue-white star in the middle of a deep blue glow, with paler gas at the corners.',
          caption: '<b data-k="photograph">A photograph, with the colours chosen.</b> The middle of the Ring Nebula. The white dwarf is the star nearest the centre. Credit: <a href="https://esahubble.org/images/heic1310a/" rel="noopener">NASA, ESA, and C. Robert O’Dell (Vanderbilt University), CC BY 4.0</a>, a small part of the picture.',
        },
      },
      {
        title: 'The shape of it',
        paras: [
          'The blue middle is not empty. The gas there is shaped like a rugby ball, which we see end-on, poking through the hole of a doughnut. The deep blue is helium, the pale blue hydrogen and oxygen, and the red nitrogen and sulphur.',
          'The dark specks round the inner rim are knots of thicker gas that the star’s wind has not yet blown away. NASA likens them and their tails to the spokes of a bicycle wheel.',
        ],
        view: {
          src: '/img/open/ring-rim.webp', width: 953, height: 715,
          alt: 'A curved rim of gas, blue inside, then pale green, then orange, flecked all along with small dark knots.',
          caption: '<b data-k="photograph">A photograph, with the colours chosen.</b> The upper rim of the ring, with its dark knots. Credit: <a href="https://esahubble.org/images/heic1310a/" rel="noopener">NASA, ESA, and C. Robert O’Dell (Vanderbilt University), CC BY 4.0</a>, a small part of the picture.',
        },
      },
      {
        title: 'How to see it',
        paras: ['It lies about halfway between Sheliak and Sulafat, the two stars at the foot of Lyra. Its apparent magnitude is 8.8, and it takes a medium-sized telescope to show the ring.'],
      },
    ],
    photo: {
      src: '/img/learn/ring-nebula-hubble.jpg', width: 1100, height: 1100,
      alt: 'A glowing oval ring of blue, green and orange gas with a faint dot at its centre.',
      caption: '<b data-k="photograph">A photograph, with chosen colours.</b> The Ring Nebula by the Hubble Space Telescope. Credit: NASA, ESA, C. Robert O’Dell (Vanderbilt University) and the Hubble Heritage (STScI/AURA)-ESA/Hubble Collaboration, CC BY 4.0.',
    },
    lessons: ['how-stars-live-and-die', 'nebulae-and-star-birth'],
    sources: [
      { label: 'NASA Imagine the Universe, White dwarfs', url: 'https://imagine.gsfc.nasa.gov/science/objects/dwarfs1.html' },
      { label: 'NASA, Hubble Messier catalog: M57, the Ring Nebula', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-57/' },
      { label: 'ESA/Hubble, heic1310a', url: 'https://esahubble.org/images/heic1310a/' },
    ],
  },
  {
    id: 'triangulum-galaxy',
    checked: { what: 'Distance and size', on: '24 December 2026' },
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
        title: 'The great red cloud',
        paras: ['One of the red spots in the picture at the top is NGC 604, a cloud nearly 1,500 light years across where stars are being made. More than 200 hot, heavy young stars light it. The Orion Nebula has four.'],
        view: {
          src: '/img/open/triangulum-ngc-604.webp', width: 2191, height: 1044, wide: true,
          alt: 'A ragged red cloud with a white heart full of blue stars, in a dense field of faint stars, with smaller red clouds round it.',
          caption: '<b data-k="photograph">A photograph in colours built from filters.</b> NGC 604, the largest star-forming cloud in the Triangulum Galaxy. Credit: <a href="https://www.eso.org/public/images/eso1424a/" rel="noopener">ESO, CC BY 4.0</a>, a small part of the picture.',
        },
      },
      {
        title: 'What it is',
        paras: [
          'The Triangulum Galaxy is the third largest in the Local Group, after Andromeda and the Milky Way, and about half the Milky Way’s size.',
          'Hubble’s picture here is joined from 54 fields of view. It shows only the middle of the galaxy and its inner arms, and separates 25 million stars.',
        ],
      },
      {
        title: 'How to see it',
        paras: ['Its apparent magnitude is 5.7. Under a very dark, clear sky keen eyes can just see it without help, which makes it one of the most distant things anyone can. Binoculars are easier. NASA suggests November.'],
      },
    ],
    photo: {
      src: '/img/learn/triangulum-galaxy-hubble.jpg', width: 1100, height: 619,
      alt: 'A wide field of countless stars, with curving arms of blue stars and pink glowing clouds crossing dark dust lanes.',
      caption: '<b data-k="photograph">A photograph of the central part of the galaxy.</b> A Hubble mosaic of the Triangulum Galaxy, cut down in size. Credit: NASA, ESA, and M. Durbin, J. Dalcanton, and B. F. Williams (University of Washington), CC BY 4.0.',
    },
    go: 'local-group',
    lessons: ['kinds-of-galaxy', 'how-galaxies-form-and-change'],
    sources: [
      { label: 'ESO, eso1424: Triangulum galaxy snapped by VST', url: 'https://www.eso.org/public/news/eso1424/' },
      { label: 'NASA, Hubble Messier catalog: M33, the Triangulum Galaxy', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-33/' },
      { label: 'ESA/Hubble, heic1901a', url: 'https://esahubble.org/images/heic1901a/' },
    ],
  },
  {
    id: 'sombrero-galaxy',
    checked: { what: 'Distance and size', on: '24 December 2026' },
    name: 'The Sombrero Galaxy',
    kind: 'Spiral galaxy',
    summary: 'The Sombrero Galaxy (M104) is a spiral galaxy about 28 million light years away in Virgo, seen nearly edge-on, with a bright core and a thick dark lane of dust.',
    lead: 'A spiral galaxy tilted almost edge-on, with a bright bulge and a dark dust lane round its middle.',
    constellation: 'Virgo',
    m: 104,
    ly: 30000000,
    also: 'M104 Messier 104 NGC 4594 spiral edge-on Virgo cluster',
    cells: [
      { key: 'distance', value: 'About 28', unit: 'million light years', note: 'NASA’s figure. ESA/Hubble says 30 million, so the sources differ.' },
      { key: 'size', value: '50,000', unit: 'light years across', note: 'NASA’s figure, from its Astronomy Picture of the Day.' },
      { key: 'mass', label: 'Mass', value: '800 billion', unit: 'Suns', note: 'Both NASA and ESA/Hubble give this figure. ESA/Hubble calls it one of the most massive objects in its group of galaxies.' },
      { key: 'type', value: 'Spiral', note: 'Tilted nearly edge-on, so we see the disc from the side.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: ['A spiral galaxy at the southern edge of the rich Virgo cluster. We see it so nearly edge-on that its dust makes a dark line across the light behind. The core is thought to hold a massive black hole.'],
        view: {
          src: '/img/open/sombrero-heart.webp', width: 2560, height: 1220, marks: [[49.5, 36, 'The core', 'up'], [36, 54, 'The dust lane']],
          alt: 'A brilliant white glow with a ragged brown band of dust running across the whole picture just below it.',
          caption: '<b data-k="photograph">A photograph in colours built from filters.</b> The middle of the Sombrero Galaxy. Credit: <a href="https://esahubble.org/images/opo0328a/" rel="noopener">NASA/ESA and The Hubble Heritage Team (STScI/AURA), CC BY 4.0</a>, a small part of the picture.',
        },
      },
      {
        title: 'Where its stars are made',
        paras: [
          'Towards its end the dark lane breaks up into clumps and threads. This is where the galaxy makes its new stars.',
          'Far older stars circle it in tight balls called globular clusters, between 10 and 13 billion years old. The Sombrero has roughly 2,000 of them, ten times as many as the Milky Way.',
        ],
        view: {
          src: '/img/open/sombrero-dust.webp', width: 1600, height: 1200,
          alt: 'The left-hand end of a galaxy seen from the side: a brown lane of dust fraying into clumps, with pale starlight behind it.',
          caption: '<b data-k="photograph">A photograph in colours built from filters.</b> The left-hand end of the dust lane. Credit: <a href="https://esahubble.org/images/opo0328a/" rel="noopener">NASA/ESA and The Hubble Heritage Team (STScI/AURA), CC BY 4.0</a>, a small part of the picture.',
        },
      },
      {
        title: 'How to see it',
        paras: ['Its apparent magnitude is 8, which is too faint for the eye alone, but a small telescope shows it. NASA suggests May. The French astronomer Pierre Méchain found it in 1781.'],
      },
    ],
    photo: {
      src: '/img/learn/sombrero-galaxy-hubble.jpg', width: 1100, height: 617,
      alt: 'A galaxy seen edge-on: a bright white bulge, a dark band of dust across its middle and a faint thin disc stretching to either side.',
      caption: '<b data-k="photograph">A photograph in colours built from filters.</b> A Hubble mosaic of the Sombrero Galaxy, cut down in size. Credit: NASA/ESA and The Hubble Heritage Team (STScI/AURA), CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Astronomy Picture of the Day, 29 March 2019: M104', url: 'https://science.nasa.gov/image-article/apod-2019-march-29-m104-the-sombrero-galaxy/' },
      { label: 'ESA/Hubble, opo0328a', url: 'https://esahubble.org/images/opo0328a/' },
      { label: 'NASA, Hubble Messier catalog: M104, the Sombrero Galaxy', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-104/' },
    ],
  },
  {
    id: 'helix-nebula',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'The Helix Nebula',
    kind: 'Planetary nebula',
    summary: 'The Helix Nebula (NGC 7293) is the glowing gas of a dying Sun-like star, about 650 light years away in the constellation Aquarius.',
    lead: 'The gas shed by a dying star like the Sun, seen from Earth as a doughnut.',
    constellation: 'Aquarius',
    also: 'NGC 7293 Caldwell 63 planetary nebula eye of god',
    cells: [
      { key: 'distance', value: '650', unit: 'light years', note: 'NASA’s figure. ESA/Hubble gives 700.' },
      { key: 'type', value: 'Planetary nebula', note: 'The glowing gaseous envelope expelled by a dying, Sun-like star.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: ['The glowing gas thrown off by a dying star like the Sun. It looks like a simple doughnut from here, but ESA/Hubble says new evidence suggests two discs of gas, set nearly at right angles to each other. This picture joins Hubble’s view of the middle to a wider one taken from Chile.'],
      },
      {
        title: 'The knots round the middle',
        paras: ['The small streaks that point in towards the star are called cometary knots. Each is about as big as our Solar System. They are cold hydrogen, clumped thickly enough to survive the fierce light of the dying star. Nobody is sure how they formed.'],
        view: {
          src: '/img/open/helix-knots.webp', width: 1582, height: 1186,
          alt: 'Orange streaks, thick round the edge and thinning towards a dark blue middle, all pointing inwards, among scattered white stars.',
          caption: '<b data-k="photograph">A photograph in infrared light, with the colours chosen.</b> The middle of the Helix in infrared light. The dying star is the small dot a little below the centre. Credit: <a href="https://www.eso.org/public/images/eso1205a/" rel="noopener">ESO/VISTA/J. Emerson. Acknowledgment: Cambridge Astronomical Survey Unit, CC BY 4.0</a>, a small part of the picture.',
        },
      },
      {
        title: 'How to see it',
        paras: ['Its magnitude is 7.3, so binoculars or a small telescope will show it under a dark sky. NASA says it is best from the Southern Hemisphere in early spring, and from the Northern Hemisphere it sits low in the autumn sky.'],
      },
    ],
    photo: {
      src: '/img/learn/helix-nebula-hubble.jpg', width: 900, height: 970,
      alt: 'A huge ring of blue, green and red gas with a darker centre, scattered with comet-like streaks pointing inwards.',
      caption: '<b data-k="photograph">A photograph, with chosen colours.</b> The Helix Nebula, from the Hubble Space Telescope and the Mosaic II camera on the 4-metre telescope at Cerro Tololo, cut down in size. Credit: NASA, ESA, C.R. O’Dell (Vanderbilt University), and M. Meixner, P. McCullough, and G. Bacon (Space Telescope Science Institute).',
    },
    lessons: ['how-stars-live-and-die', 'nebulae-and-star-birth'],
    sources: [
      { label: 'ESO, eso1205a: the Helix Nebula in infrared light', url: 'https://www.eso.org/public/news/eso1205/' },
      { label: 'NASA, Hubble Caldwell catalog: Caldwell 63, the Helix Nebula', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-caldwell-catalog/caldwell-63/' },
      { label: 'ESA/Hubble, opo0432d', url: 'https://esahubble.org/images/opo0432d/' },
    ],
  },
  {
    id: 'small-magellanic-cloud',
    checked: { what: 'Distance', on: '24 December 2026' },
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
          'The picture below shows millions of its stars, seen in infrared light that passes through the galaxy’s dust. Most of its stars formed more recently than those in larger neighbouring galaxies. The very bright ball at the right of it is the globular cluster 47 Tucanae, which is much closer to us than the galaxy itself.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/smc-vista-eso.jpg', width: 1100, height: 974,
      alt: 'A dense glow of countless stars in an irregular cloud, with a very bright round cluster at the right edge.',
      caption: '<b data-k="photograph">A photograph, in infrared light.</b> The Small Magellanic Cloud as seen by the VISTA survey telescope, cut down in size. Credit: ESO/VISTA VMC, CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'ESO, VISTA’s view of the Small Magellanic Cloud (eso1714a)', url: 'https://www.eso.org/public/images/eso1714a/' },
      { label: 'ESO, VISTA peeks through the Small Magellanic Cloud’s dusty veil (eso1714)', url: 'https://www.eso.org/public/news/eso1714/' },
    ],
  },
  {
    id: 'eagle-nebula',
    checked: { what: 'Distance and size', on: '24 December 2026' },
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
        paras: ['M16 is the name of two things: a glowing cloud of gas, and the star cluster inside it, whose brightest stars are at the upper right in this view. Their light is wearing away the columns of dust. The Pillars of Creation are the famous ones. The Spire is longer, at 9.5 light years, more than twice the distance from the Sun to the nearest star.'],
        view: {
          src: '/img/open/eagle-pillars-and-spire.webp', width: 2560, height: 1220, marks: [[35, 14, 'The Spire'], [63, 52, 'Pillars of Creation', 'up']], link: ['/deep-sky/pillars-of-creation', 'See the pillars up close'],
          alt: 'Pink and violet cloud full of stars. A long dark column enters from the upper left, and a group of three shorter columns stands right of the middle.',
          caption: '<b data-k="photograph">A photograph in colours built from filters.</b> The middle of the Eagle Nebula. Credit: <a href="https://www.eso.org/public/images/eso0926a/" rel="noopener">ESO, CC BY 4.0</a>, a small part of the picture.',
        },
      },
      {
        title: 'How to see it',
        paras: ['The cluster has a magnitude of 6 and shows in a small telescope. NASA suggests August. Seeing the pillars takes a large telescope and very good conditions.'],
      },
    ],
    photo: {
      src: '/img/learn/eagle-nebula-eso.jpg', width: 1100, height: 1100,
      alt: 'A wide field of stars in a red glowing cloud, with dark columns of dust in the middle and a bright cluster of blue stars at the upper right.',
      caption: '<b data-k="photograph">A photograph in colours built from filters.</b> The Eagle Nebula by the Wide-Field Imager on the MPG/ESO 2.2-metre telescope at La Silla, cut down in size. Credit: ESO, CC BY 4.0.',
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
    checked: { what: 'Distance', on: '24 December 2026' },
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
        title: 'The black eye',
        paras: ['The dark band is dust, lying in front of the bright middle, which is just out of view to the left here. Up close it comes apart into threads and knots. Young blue stars shine along it, thickest in the bright knot low down.'],
        view: {
          src: '/img/open/black-eye-dust.webp', width: 880, height: 704,
          alt: 'Ragged brown and orange dust filling the view, with a knot of violet-blue stars low down and a loop of dust hanging off its right edge.',
          caption: '<b data-k="photograph">A photograph in colours built from filters, some ultraviolet.</b> Part of the dark band. Credit: <a href="https://esahubble.org/images/potw2108a/" rel="noopener">ESA/Hubble &amp; NASA, J. Lee and the PHANGS-HST Team; Acknowledgement: Judy Schmidt, CC BY 4.0</a>, a small part of the picture.',
        },
      },
      {
        title: 'A galaxy that turns two ways',
        paras: ['Gas in the outer parts goes round the opposite way to the gas and stars nearer the middle. NASA says this may be left over from a merger with a small galaxy more than a billion years ago. Where the two streams of gas meet, they are squeezed together and new stars form.'],
      },
      {
        title: 'How to see it',
        paras: ['Its apparent magnitude is 9.8, so it takes a medium-sized telescope and a dark sky. NASA suggests May.'],
      },
    ],
    photo: {
      src: '/img/learn/black-eye-galaxy-hubble.jpg', width: 1100, height: 950,
      alt: 'A spiral galaxy with a bright golden core, a dark brown band of dust across one side of it and faint blue spiral arms around it.',
      caption: '<b data-k="photograph">A photograph in colours built from filters, some ultraviolet.</b> The Black Eye Galaxy, from the Hubble Space Telescope, cut down in size. Credit: ESA/Hubble &amp; NASA, J. Lee and the PHANGS-HST Team; Acknowledgement: Judy Schmidt. CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'ESA/Hubble, potw2108a: Eye in the Sky', url: 'https://esahubble.org/images/potw2108a/' },
      { label: 'NASA, Hubble Messier catalog: M64, the Black Eye Galaxy', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-64/' },
    ],
  },
  {
    id: 'hercules-cluster',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'The Hercules Cluster',
    kind: 'Globular cluster',
    summary: 'The Hercules Cluster (M13) is a globular cluster of stars about 25,000 light years away in the constellation Hercules, found by Edmond Halley in 1714.',
    lead: 'The ball of stars that astronomers aimed a radio message at in 1974, from the Arecibo telescope. At 25,000 light years away, it will be a long wait for a reply.',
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
      caption: '<b data-k="photograph">A photograph in colours built from filters, some infrared.</b> The centre of the Hercules Cluster, from the Hubble Space Telescope, cut down in size. Credit: ESA/Hubble and NASA, CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M13, the Hercules Cluster', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-13/' },
      { label: 'ESA/Hubble, potw1011a: The crowded heart of the Hercules globular cluster', url: 'https://esahubble.org/images/potw1011a/' },
    ],
  },
  {
    id: 'messier-2',
    checked: { what: 'Distance and size', on: '24 December 2026' },
    name: 'Messier 2',
    kind: 'Globular cluster',
    summary: 'Messier 2 is a globular cluster of stars in the constellation Aquarius, 37,000 light years away by NASA’s figure and 55,000 by ESA/Hubble’s, found by Jean-Dominique Maraldi in 1746.',
    lead: 'More than 150,000 stars in one of the largest clusters of its kind, and the first globular cluster to go into Charles Messier’s catalogue.',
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
      caption: '<b data-k="photograph">A photograph in colours built from filters, some ultraviolet.</b> Messier 2, from the Hubble Space Telescope, cut down in size. Credit: ESA/Hubble &amp; NASA, G. Piotto et al., CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M2', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-2/' },
      { label: 'ESA/Hubble, potw1913a: The largest of its kind', url: 'https://esahubble.org/images/potw1913a/' },
    ],
  },
  {
    id: 'dumbbell-nebula',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'The Dumbbell Nebula',
    kind: 'Planetary nebula',
    summary: 'The Dumbbell Nebula (M27) is a planetary nebula more than 1,200 light years away in the constellation Vulpecula, spotted by Charles Messier in 1764.',
    lead: 'The first planetary nebula ever found: the glowing gas that a dying star has thrown off.',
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
          'Hubble’s close-up, below, shows knots of gas, some finger-like and pointing at the central star, which lies outside the frame. NASA says the knots typically range from 17 to 56 billion kilometres across and each holds about three Earth masses. They form when stellar winds are strong enough to remove small particles but not a larger clump.',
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
      caption: '<b data-k="photograph">A photograph in colours built from filters.</b> A close-up of part of the Dumbbell Nebula, from the Hubble Space Telescope, cut down in size. Credit: NASA/ESA and the Hubble Heritage Team (STScI/AURA).',
    },
    lessons: ['how-stars-live-and-die', 'nebulae-and-star-birth'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M27, the Dumbbell Nebula', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-27/' },
      { label: 'ESA/Hubble, opo0306a: Close-up of M27, the Dumbbell Nebula', url: 'https://esahubble.org/images/opo0306a/' },
      { label: 'NOIRLab, noao-m27-kpno-mayall-4-m: M27 Dumbbell Nebula', url: 'https://noirlab.edu/public/images/noao-m27-kpno-mayall-4-m/' },
    ],
  },
  {
    id: 'lagoon-nebula',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'The Lagoon Nebula',
    kind: 'Emission nebula',
    summary: 'The Lagoon Nebula (M8) is a glowing cloud of gas about 5,200 light years away in the constellation Sagittarius, found by Giovanni Battista Hodierna in 1654.',
    lead: 'A glowing cloud of gas in Sagittarius, with a cluster of young stars inside it.',
    constellation: 'Sagittarius',
    m: 8,
    ly: 5200,
    also: 'M8 Messier 8 emission nebula Sagittarius Hodierna',
    cells: [
      { key: 'distance', value: 'About 5,200', unit: 'light years', note: 'NASA’s Messier catalogue figure. ESA/Hubble’s page for its close-up says 5,000, so the sources differ slightly.' },
      { key: 'type', value: 'Emission nebula', note: 'A cloud of gas that glows.' },
      { key: 'found', label: 'Found', value: '1654', note: 'By the Italian astronomer Giovanni Battista Hodierna, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: ['A cloud of gas and dust where new stars are being made. The young stars in it give off ultraviolet light, which makes the hydrogen round them glow. One cluster of them, NGC 6530, has several thousand stars.'],
        view: {
          src: '/img/open/lagoon-heart.webp', width: 2560, height: 1220, marks: [[34, 40, 'Star cluster', 'up']],
          alt: 'A pink glow, brightest right of the middle, with a loose cluster of white stars at the left and dark threads of dust between.',
          caption: '<b data-k="photograph">A photograph in colours built from filters.</b> The middle of the Lagoon Nebula. Credit: <a href="https://www.eso.org/public/images/eso0936a/" rel="noopener">ESO, CC BY 4.0</a>, a small part of the picture.',
        },
      },
      {
        title: 'The brightest part',
        paras: [
          'The Hourglass is a small region beside the bright star Herschel 36, where two twisting funnels of gas are each about half a light year long.',
          'This picture from Hubble shows the centre of the nebula. Hydrogen is red in it and nitrogen green. The blue-white flare at the upper left is scattered light from a bright star just outside the picture.',
        ],
      },
      {
        title: 'How to see it',
        paras: [
          'Its apparent magnitude is 6.0. It is faintly visible to the eye alone under a dark sky, and easy with binoculars or a small telescope. NASA suggests August.',
          'Giovanni Battista Hodierna found it in 1654. NASA says he was listing hazy objects so that they would not be mistaken for comets.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/lagoon-nebula-hubble.jpg', width: 1100, height: 562,
      alt: 'A close view of glowing yellow and green gas in rippled layers, with a few blue stars along the top edge.',
      caption: '<b data-k="photograph">A photograph in colours built from filters.</b> The centre of the Lagoon Nebula, from the Hubble Space Telescope, cut down in size. Credit: NASA, ESA. CC BY 4.0.',
    },
    lessons: ['nebulae-and-star-birth'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M8, the Lagoon Nebula', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-8/' },
      { label: 'ESA/Hubble, heic1015a: Waves breaking in the stellar lagoon', url: 'https://esahubble.org/images/heic1015a/' },
    ],
  },
  {
    id: 'omega-nebula',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'The Omega Nebula',
    kind: 'Emission nebula',
    summary: 'The Omega Nebula (M17), also called the Swan Nebula, is a glowing cloud of gas about 5,500 light years away in the constellation Sagittarius, found by Jean-Philippe Loys de Chéseaux in 1745.',
    lead: 'A glowing cloud of gas and dust, lit by the hot young stars inside it.',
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
      caption: '<b data-k="photograph">A photograph in colours built from filters.</b> A small region of the Omega Nebula, from the Hubble Space Telescope, cut down in size. Credit: European Space Agency, NASA, and J. Hester (Arizona State University), CC BY 4.0.',
    },
    lessons: ['nebulae-and-star-birth'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M17, the Omega Nebula', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-17/' },
      { label: 'ESA/Hubble, heic0305a: A perfect storm of turbulent gases', url: 'https://esahubble.org/images/heic0305a/' },
    ],
  },
  {
    id: 'trifid-nebula',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'The Trifid Nebula',
    kind: 'Star-forming nebula',
    summary: 'The Trifid Nebula (M20) is a star-forming nebula in the constellation Sagittarius, 5,000 light years away by NASA’s figure and 9,000 by ESA/Hubble’s, found by Charles Messier in 1764.',
    lead: 'A star-forming cloud of gas and dust, split by dark lanes that meet near its middle.',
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
        title: 'Where the dark lanes meet',
        paras: ['Lanes of dust seem to split the nebula into three lobes, and John Herschel named it for them. The bright stars beside the meeting point are young and heavy. Their light has blown away the gas close by, so no more stars form there. In the lanes themselves, new ones are still on the way.'],
        view: {
          src: '/img/open/trifid-lanes.webp', width: 1573, height: 1180,
          alt: 'Dark, branching lanes of dust across pink gas, meeting beside a brilliant blue-white knot of stars.',
          caption: '<b data-k="photograph">A photograph in colours built from filters.</b> The middle of the Trifid Nebula. Credit: <a href="https://www.eso.org/public/images/eso0930a/" rel="noopener">ESO, CC BY 4.0</a>, a small part of the picture.',
        },
      },
      {
        title: 'Pink gas, blue dust',
        paras: ['The pink part is hydrogen, which glows because hot young stars heat it. The blue part makes no light of its own. It is dust that scatters the stars’ light, and it scatters blue best, as our own air does on a clear day.'],
        view: {
          src: '/img/open/trifid-blue-and-red.webp', width: 1600, height: 1200, flip: true,
          alt: 'Soft blue haze above and pink glowing gas below, with dark cloud between them, scattered with stars.',
          caption: '<b data-k="photograph">A photograph in colours built from filters.</b> The edge between the pink part and the blue. Credit: <a href="https://www.eso.org/public/images/eso0930a/" rel="noopener">ESO, CC BY 4.0</a>, a small part of the picture.',
        },
      },
      {
        title: 'A cloud being worn away',
        paras: ['Hubble’s 1997 picture shows a dense cloud that a heavy star out of the frame is slowly destroying. Two thin fingers stick out of its head, each about three-quarters of a light year long. Hubble photographed the nebula again in 2026, and parts of it had changed.'],
      },
      {
        title: 'How to see it',
        paras: ['Its apparent magnitude is 6.3, and a small telescope shows it. NASA suggests August.'],
      },
    ],
    photo: {
      src: '/img/learn/trifid-nebula-hubble.jpg', width: 1100, height: 1084,
      alt: 'Pillars and ridges of dark and glowing orange gas against a blue-green haze, with a few bright pink stars. The lower left of the picture is a black rectangular gap.',
      caption: '<b data-k="photograph">A photograph in colours built from filters.</b> A view of the Trifid Nebula, from the Hubble Space Telescope, cut down in size. Credit: NASA/ESA and Jeff Hester (Arizona State University), CC BY 4.0.',
    },
    lessons: ['nebulae-and-star-birth'],
    sources: [
      { label: 'ESO, eso0930: Trifid Triple Treat', url: 'https://www.eso.org/public/news/eso0930/' },
      { label: 'NASA, Hubble Messier catalog: M20, the Trifid Nebula', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-20/' },
      { label: 'ESA/Hubble, opo9942a: The Trifid Nebula: stellar sibling rivalry', url: 'https://esahubble.org/images/opo9942a/' },
    ],
  },
  {
    id: 'messier-81',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Bode’s Galaxy',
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
          'Messier 81, often called Bode’s Galaxy after the man who found it, is a spiral galaxy in Ursa Major, 11.6 million light years away by NASA’s figure. ESA/Hubble’s text matches it but its table says 12 million. Johann Elert Bode found it in 1774. NASA counts it among the brightest galaxies in the night sky.',
          'ESA says its picture, released in 2007, was the sharpest ever taken of this grand-design spiral. Hubble resolves individual stars, open and globular clusters, and glowing gas.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'NASA says its spiral arms run into the nucleus and are made of young, hot blue stars that are only a few million years old. Another population formed in an episode of star formation about 600 million years ago. The central bulge holds older, redder stars and is significantly larger than the Milky Way’s.',
          'At the centre is a black hole of about 70 million solar masses, roughly 15 times the Milky Way’s. Earlier Hubble research showed that the mass of a black hole goes up in step with the mass of its galaxy’s bulge.',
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
      caption: '<b data-k="photograph">A photograph in colours built from filters, some infrared.</b> Messier 81, from the Hubble Space Telescope, cut down in size. Credit: NASA, ESA and the Hubble Heritage Team (STScI/AURA). Acknowledgment: A. Zezas and J. Huchra (Harvard-Smithsonian Center for Astrophysics), CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M81', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-81/' },
      { label: 'ESA/Hubble, heic0710a: Hubble photographs grand design spiral galaxy M81', url: 'https://esahubble.org/images/heic0710a/' },
    ],
  },
  {
    id: 'cigar-galaxy',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'The Cigar Galaxy',
    kind: 'Starburst galaxy',
    summary: 'The Cigar Galaxy (M82) is a starburst galaxy about 12 million light years away in the constellation Ursa Major, found by Johann Elert Bode in 1774.',
    lead: 'The neighbour of Messier 81, with red plumes of glowing hydrogen streaming out of its centre.',
    constellation: 'Ursa Major',
    m: 82,
    ly: 12000000,
    also: 'M82 Messier 82 Cigar Galaxy Ursa Major Bode',
    cells: [
      { key: 'distance', value: '12', unit: 'million light years', note: 'Both NASA and ESA/Hubble give this figure.' },
      { key: 'type', value: 'Starburst', note: 'A galaxy making stars unusually fast. NASA’s Messier catalogue lists it as a spiral seen from the side.' },
      { key: 'found', label: 'Found', value: '1774', note: 'By the German astronomer Johann Elert Bode, NASA says. He found its neighbour M81 the same year.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: ['A galaxy seen from the side, with dark dust tangled across its bright middle. Stars are forming there about ten times faster than in the whole Milky Way. NASA puts this down to the pull of its neighbour, Messier 81.'],
        view: {
          src: '/img/open/cigar-core.webp', width: 1600, height: 1200,
          alt: 'A slanting blue-white band of starlight, its middle crossed by a tangle of red-brown dust.',
          caption: '<b data-k="photograph">A photograph in colours built from filters.</b> The middle of the Cigar Galaxy. Credit: <a href="https://esahubble.org/images/heic0604a/" rel="noopener">NASA, ESA and the Hubble Heritage Team (STScI/AURA). Acknowledgment: J. Gallagher (University of Wisconsin), M. Mountain (STScI) and P. Puxley (NSF), CC BY 4.0</a>, a small part of the picture.',
        },
      },
      {
        title: 'The red plumes',
        paras: ['The red is glowing hydrogen, together with some infrared light. The new stars drive a wind that blows gas and dust out of the middle. The rush of star making will use up or destroy the gas it needs, and will probably fade in a few tens of millions of years.'],
        view: {
          src: '/img/open/cigar-plume.webp', width: 1600, height: 1200,
          alt: 'Ragged red wisps of gas trailing down and away from the glow of a galaxy at the upper left.',
          caption: '<b data-k="photograph">A photograph in colours built from filters.</b> One of the plumes, below the middle of the galaxy. Credit: <a href="https://esahubble.org/images/heic0604a/" rel="noopener">NASA, ESA and the Hubble Heritage Team (STScI/AURA). Acknowledgment: J. Gallagher (University of Wisconsin), M. Mountain (STScI) and P. Puxley (NSF), CC BY 4.0</a>, a small part of the picture.',
        },
      },
      {
        title: 'The same middle, without the stars',
        paras: ['For this picture Hubble let through the light of glowing gas and shut out most of the starlight. The dust lanes stand out dark against the gas, and the stars almost vanish.'],
      },
      {
        title: 'How to see it',
        paras: ['Its apparent magnitude is 8.4. Binoculars show a patch of light in the same view as Messier 81. NASA suggests April.'],
      },
    ],
    photo: {
      src: '/img/learn/cigar-galaxy-hubble.jpg', width: 1100, height: 1080,
      alt: 'The bright centre of a galaxy seen from the side, with dark red-brown threads of dust streaming out above and below a white glowing band.',
      caption: '<b data-k="photograph">A photograph in colours built from filters.</b> The core of the Cigar Galaxy, from the Hubble Space Telescope, cut down in size. Credit: ESA/Hubble &amp; NASA, CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M82, the Cigar Galaxy', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-82/' },
      { label: 'ESA/Hubble, potw1201a: Smoke without fire: a different view of the cigar galaxy', url: 'https://esahubble.org/images/potw1201a/' },
    ],
  },
  {
    id: 'messier-3',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 3',
    kind: 'Globular cluster',
    summary: 'Messier 3 is a globular cluster of stars in the constellation Canes Venatici, about 34,000 light years away, found by Charles Messier in 1764.',
    lead: 'About half a million stars, at least 274 of which change in brightness. No other cluster is known to have so many that do.',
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
      caption: '<b data-k="photograph">A photograph in colours built from filters, some ultraviolet.</b> Messier 3, from the Hubble Space Telescope, cut down in size. Credit: ESA/Hubble &amp; NASA, G. Piotto et al. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M3', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-3/' },
      { label: 'ESA/Hubble, potw1914a: Blue rejuvenation', url: 'https://esahubble.org/images/potw1914a/' },
    ],
  },
  {
    id: 'messier-4',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 4',
    kind: 'Globular cluster',
    summary: 'Messier 4 is a globular cluster of stars in the constellation Scorpius, about 5,500 light years away, found by Jean-Philippe Loys de Chéseaux in 1746.',
    lead: 'By NASA’s figure the nearest globular cluster to us, about 5,500 light years away, close to the bright red star Antares in the sky.',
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
      caption: '<b data-k="photograph">A photograph.</b> Messier 4, from the Hubble Space Telescope, cut down in size. Credit: ESA/Hubble &amp; NASA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M4', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-4/' },
      { label: 'ESA/Hubble, potw1236a: Globular Star Cluster M4', url: 'https://esahubble.org/images/potw1236a/' },
    ],
  },
  {
    id: 'messier-5',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 5',
    kind: 'Globular cluster',
    summary: 'Messier 5 is a globular cluster of stars in the constellation Serpens, about 25,000 light years away, found by Gottfried Kirch in 1702.',
    lead: 'One of the oldest clusters in the Milky Way. Most of its stars formed more than 12 billion years ago, long before the Sun.',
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
      caption: '<b data-k="photograph">A photograph in colours built from filters, some infrared.</b> Messier 5, from the Hubble Space Telescope, cut down in size. Credit: ESA/Hubble &amp; NASA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M5', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-5/' },
      { label: 'ESA/Hubble, potw1118a: Breathing new life into an old cluster', url: 'https://esahubble.org/images/potw1118a/' },
    ],
  },
  {
    id: 'messier-15',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 15',
    kind: 'Globular cluster',
    summary: 'Messier 15 is a globular cluster of stars in the constellation Pegasus, about 35,000 light years away, found by Jean-Dominique Maraldi in 1746.',
    lead: 'One of the most tightly packed clusters known, with most of its weight in the middle, and the first of its kind found to hold the glowing shell of a dying star.',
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
      caption: '<b data-k="photograph">A photograph in colours built from filters, some ultraviolet and infrared.</b> Messier 15, from the Hubble Space Telescope, cut down in size. Credit: NASA, ESA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M15', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-15/' },
      { label: 'ESA/Hubble, heic1321a: New Hubble image of star cluster Messier 15', url: 'https://esahubble.org/images/heic1321a/' },
    ],
  },
  {
    id: 'messier-22',
    checked: { what: 'Distance and size', on: '24 December 2026' },
    name: 'Messier 22',
    kind: 'Globular cluster',
    summary: 'Messier 22 is a globular cluster of stars in the constellation Sagittarius, about 10,000 light years away, found by Abraham Ihle in 1665.',
    lead: 'One of the nearest globular clusters, about 10,000 light years away. It looks as wide as the full Moon, and was found in 1665 by a man looking for Saturn.',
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
      caption: '<b data-k="photograph">A photograph in colours built from filters, some infrared.</b> The centre of Messier 22, from the Hubble Space Telescope, cut down in size. Credit: ESA/Hubble &amp; NASA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M22', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-22/' },
      { label: 'ESA/Hubble, potw1514a: The crammed centre of Messier 22', url: 'https://esahubble.org/images/potw1514a/' },
    ],
  },
  {
    id: 'sunflower-galaxy',
    checked: { what: 'Distance', on: '24 December 2026' },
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
          'Its arms look bright because of recently formed hot blue-white stars, and show more clearly in infrared. NASA says astronomers study flocculent spirals because what drives star formation in them is unclear. ESA describes the arms winding around a yellow core.',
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
      caption: '<b data-k="photograph">A photograph in colours built from filters.</b> The Sunflower Galaxy, from the Hubble Space Telescope, cut down in size. Credit: ESA/Hubble &amp; NASA. CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M63', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-63/' },
      { label: 'ESA/Hubble, potw1536a: A galactic sunflower', url: 'https://esahubble.org/images/potw1536a/' },
    ],
  },
  {
    id: 'southern-pinwheel',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'The Southern Pinwheel',
    kind: 'Spiral galaxy',
    summary: 'The Southern Pinwheel is a spiral galaxy in the constellation Hydra, about 15 million light years away, found by Nicolas Louis de Lacaille in 1752.',
    lead: 'A barred spiral galaxy in Hydra, one of the largest and closest of its kind.',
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
        title: 'Where the stars are young',
        paras: ['Dark dust winds along the arm, and new stars form in clusters at its edges. The youngest are only a few million years old. Their ultraviolet light makes the hydrogen round them glow pink. Slightly older clusters have blown their gas away and shine blue.'],
        view: {
          src: '/img/open/pinwheel-dust-lane.webp', width: 2048, height: 976, wide: true,
          alt: 'Pink clouds and clusters of blue stars crowded along ragged lanes of dark dust.',
          caption: '<b data-k="photograph">A photograph in colours built from filters, some ultraviolet.</b> Part of one arm of the Southern Pinwheel. Credit: <a href="https://esahubble.org/images/heic1403a/" rel="noopener">NASA, ESA, and the Hubble Heritage Team (STScI/AURA). Acknowledgement: William Blair (Johns Hopkins University), CC BY 4.0</a>, a small part of the picture.',
        },
      },
      {
        title: 'What it is',
        paras: [
          'A spiral galaxy that makes stars faster than the Milky Way does, most of all near its middle. ESA says a bar of stars across the core may drive this.',
          'Hubble’s pictures show hundreds of thousands of its stars one by one, and thousands of clusters. They also show bubbles blown by exploding stars. NASA counts nearly 300 and ESA about 60, so the two may not be counting the same thing.',
        ],
      },
      {
        title: 'How to see it',
        paras: ['Its apparent magnitude is 7.5, within reach of binoculars. NASA suggests June.'],
      },
    ],
    photo: {
      src: '/img/learn/southern-pinwheel-hubble.jpg', width: 1100, height: 1106,
      alt: 'Pink and red clouds of glowing gas and dark lanes of dust winding along a spiral arm, among many small blue stars.',
      caption: '<b data-k="photograph">A photograph in colours built from filters, some ultraviolet and infrared.</b> A close-up of the stars near the core of Messier 83, from the Hubble Space Telescope, cut down in size. Credit: NASA, ESA and the Hubble Heritage Team (STScI/AURA). CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M83', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-83/' },
      { label: 'ESA/Hubble, opo0929b: Hubble Wide Field Camera 3 image details star birth in galaxy M83', url: 'https://esahubble.org/images/opo0929b/' },
    ],
  },
  {
    id: 'messier-94',
    checked: { what: 'Distance', on: '24 December 2026' },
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
      caption: '<b data-k="photograph">A photograph in colours built from filters, some ultraviolet.</b> Messier 94, from the Hubble Space Telescope. Credit: ESA/Hubble &amp; NASA. CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M94', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-94/' },
      { label: 'ESA/Hubble, potw1542a: Starburst galaxy Messier 94', url: 'https://esahubble.org/images/potw1542a/' },
    ],
  },
  {
    id: 'messier-100',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 100',
    kind: 'Spiral galaxy',
    summary: 'Messier 100 is a spiral galaxy in the constellation Coma Berenices, about 56 million light years away, found by Pierre Méchain in 1781.',
    lead: 'The spiral galaxy whose before-and-after pictures showed the world that Hubble’s blurred sight had been put right.',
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
      src: '/img/learn/m100-galaxy-hubble-2018.jpg', width: 1100, height: 1090,
      alt: 'The middle of a spiral galaxy, with a small golden core and blue arms and brown dust lanes winding round it.',
      caption: '<b data-k="photograph">A photograph.</b> The middle of Messier 100, from the Hubble Space Telescope, reduced in size. Credit: NASA, ESA. CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M100', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-100/' },
      { label: 'ESA/Hubble, potw1203a: Core of Messier 100 in super high res', url: 'https://esahubble.org/images/potw1203a/' },
      { label: 'ESA/Hubble, potw1850a: 25 years of stunning definition', url: 'https://esahubble.org/images/potw1850a/' },
    ],
  },
  {
    id: 'messier-10',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 10',
    kind: 'Globular cluster',
    summary: 'Messier 10 is a globular cluster of stars in the constellation Ophiuchus, about 15,000 light years away, found by Charles Messier in 1764.',
    lead: 'A cluster about 80 light years wide that fades out so gently its edges are hard to find. Binoculars show it on a July night.',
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
      caption: '<b data-k="photograph">A photograph in colours built from filters, some infrared.</b> The central region of Messier 10, from the Hubble Space Telescope, cut down in size. Credit: ESA/Hubble &amp; NASA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M10', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-10/' },
      { label: 'ESA/Hubble, potw1225a: Globular cluster M 10', url: 'https://esahubble.org/images/potw1225a/' },
    ],
  },
  {
    id: 'messier-12',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 12',
    kind: 'Globular cluster',
    summary: 'Messier 12 is a globular cluster of stars in the constellation Ophiuchus, about 23,000 light years away, found by Charles Messier in 1764.',
    lead: 'A cluster that has been robbed. The Milky Way’s gravity seems to have pulled away up to a million of its lightest stars.',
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
      caption: '<b data-k="photograph">A photograph in colours built from filters, some infrared.</b> Messier 12, from the Hubble Space Telescope, cut down in size. Credit: ESA/Hubble &amp; NASA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M12', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-12/' },
      { label: 'ESA/Hubble, potw1113a: Cluster’s deceptive serenity hides violent past', url: 'https://esahubble.org/images/potw1113a/' },
    ],
  },
  {
    id: 'messier-30',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 30',
    kind: 'Globular cluster',
    summary: 'Messier 30 is a globular cluster of stars in the constellation Capricornus, about 27,500 light years away, found by Charles Messier in 1764.',
    lead: 'A ball of several hundred thousand old stars that goes round our galaxy the opposite way to its spin, and may have been captured.',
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
      caption: '<b data-k="photograph">A photograph in colours built from filters, some ultraviolet and infrared.</b> Messier 30, from the Hubble Space Telescope, cut down in size. Credit: ESA/Hubble &amp; NASA, M. Libralato, G. Piotto, A. Sarajedini. CC BY 4.0.',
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
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 62',
    kind: 'Globular cluster',
    summary: 'Messier 62 is a globular cluster of stars in the constellation Ophiuchus, about 22,200 light years away, found by Charles Messier in 1771.',
    lead: 'A cluster pulled out of shape. It lies near the centre of the Milky Way, and its stars trail to one side like the tail of a comet.',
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
      caption: '<b data-k="photograph">A photograph.</b> Messier 62, from the Hubble Space Telescope, cut down in size. Credit: ESA/Hubble &amp; NASA, S. Anderson et al. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M62', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-62/' },
      { label: 'ESA/Hubble, potw1915a: Comet or cluster?', url: 'https://esahubble.org/images/potw1915a/' },
    ],
  },
  {
    id: 'messier-92',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 92',
    kind: 'Globular cluster',
    summary: 'Messier 92 is a globular cluster of stars in the constellation Hercules, about 27,000 light years away, found by Johann Elert Bode in 1777.',
    lead: 'About 330,000 stars that formed when the Universe was young, made of almost nothing but hydrogen and helium.',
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
      caption: '<b data-k="photograph">A photograph in colours built from filters, some infrared.</b> Messier 92, from the Hubble Space Telescope, cut down in size. Credit: ESA/Hubble &amp; NASA; Acknowledgement: Gilles Chapdelaine. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M92', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-92/' },
      { label: 'ESA/Hubble, potw1449a: All that glitters', url: 'https://esahubble.org/images/potw1449a/' },
    ],
  },
  {
    id: 'messier-74',
    checked: { what: 'Distance', on: '24 December 2026' },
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
      caption: '<b data-k="photograph">A photograph in colours built from filters.</b> Messier 74, from the Hubble Space Telescope, cut down in size. Credit: ESA/Hubble &amp; NASA, R. Chandar. CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M74', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-74/' },
      { label: 'ESA/Hubble, potw2235a: Hubble Gazes into M74', url: 'https://esahubble.org/images/potw2235a/' },
    ],
  },
  {
    id: 'messier-66',
    checked: { what: 'Distance', on: '24 December 2026' },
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
      caption: '<b data-k="photograph">A photograph in colours built from filters, some infrared.</b> Part of Messier 66, from the Hubble Space Telescope, cut down in size. Credit: NASA, ESA and the Hubble Heritage (STScI/AURA)-ESA/Hubble Collaboration. Acknowledgement: Davide De Martin and Robert Gendler. CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M66', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-66/' },
      { label: 'ESA/Hubble, heic1006a: Hubble snaps heavyweight of the Leo Triplet', url: 'https://esahubble.org/images/heic1006a/' },
    ],
  },
  {
    id: 'messier-77',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 77',
    kind: 'Spiral galaxy',
    summary: 'Messier 77 is a spiral galaxy in the constellation Cetus, about 45 million light years away, found in 1780 by Pierre Méchain.',
    lead: 'The Squid Galaxy, named after the filaments that curl round its disc, with a very bright core that probably hides a huge black hole.',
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
      caption: '<b data-k="photograph">A photograph in colours built from filters, some ultraviolet.</b> Messier 77, from the Hubble Space Telescope, cut down in size. Credit: ESA/Hubble &amp; NASA, L. C. Ho, D. Thilker. CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M77', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-77/' },
      { label: 'ESA/Hubble, potw2515a: The squid and the whale', url: 'https://esahubble.org/images/potw2515a/' },
    ],
  },
  {
    id: 'messier-9',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 9',
    kind: 'Globular cluster',
    summary: 'Messier 9 is a globular cluster of stars in the constellation Ophiuchus, 25,000 light years away, found by Charles Messier in 1764.',
    lead: 'A globular cluster near the centre of the Milky Way, whose shape the galaxy’s central mass has warped.',
    constellation: 'Ophiuchus',
    m: 9,
    ly: 25000,
    also: 'M9 Messier 9 globular cluster Ophiuchus',
    cells: [
      { key: 'distance', value: '25,000', unit: 'light years', note: 'Both NASA and ESA/Hubble give this figure.' },
      { key: 'type', value: 'Globular cluster', note: 'A tight ball of very old stars held together by gravity.' },
      { key: 'found', label: 'Found', value: '1764', note: 'By Charles Messier, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 9 is a globular cluster in Ophiuchus, 25,000 light years away. NASA lists it among the globular clusters closest to the centre of the Milky Way. Its stars are held together by gravity and most of them sit near the middle. Charles Messier found it in 1764.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'NASA says the pull of the Milky Way’s central mass has warped the cluster, so it looks less round than similar clusters. Hubble resolves stars right into the centre, and they show in different colours. NASA says red stars have lower surface temperatures, while blue ones are extremely hot.',
          'NASA’s picture of the core combines visible, infrared and ultraviolet exposures. ESA’s, the one on this page, was made from blue, visible and near-infrared filters (435, 555 and 814 nanometres) of Hubble’s Advanced Camera for Surveys.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 8.4. NASA says a small telescope shows it, and suggests July.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m9-globular-cluster-hubble.jpg', width: 1100, height: 1100,
      alt: 'A round ball of white and blue stars, crowded towards the centre, with scattered orange and red stars across a dark background.',
      caption: '<b data-k="photograph">A photograph in colours built from filters, some infrared.</b> Messier 9, from the Hubble Space Telescope, reduced in size. Credit: NASA &amp; ESA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M9', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-9/' },
      { label: 'ESA/Hubble, heic1205a: Hubble image of Messier 9', url: 'https://esahubble.org/images/heic1205a/' },
    ],
  },
  {
    id: 'wild-duck-cluster',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'The Wild Duck Cluster',
    kind: 'Open cluster',
    summary: 'The Wild Duck Cluster (Messier 11) is an open cluster of stars in the constellation Scutum, about 6,200 light years away, found by Gottfried Kirch in 1681.',
    lead: 'A rich, compact open cluster whose brightest stars make a V, like a flock of ducks in flight.',
    constellation: 'Scutum',
    m: 11,
    ly: 6200,
    also: 'M11 Messier 11 Wild Duck Cluster open cluster Scutum Kirch',
    cells: [
      { key: 'distance', value: 'About 6,200', unit: 'light years', note: 'NASA’s Messier catalogue figure. ESA/Hubble’s data table for this picture says 6,000.' },
      { key: 'type', value: 'Open cluster', note: 'A loose group of stars that formed together and are only weakly held by gravity.' },
      { key: 'found', label: 'Found', value: '1681', note: 'By the German astronomer Gottfried Kirch, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'The Wild Duck Cluster, Messier 11, is an open cluster in Scutum, about 6,200 light years away by NASA’s figure. ESA/Hubble’s data table says 6,000. Its brightest stars form a rough V, like a flock of migrating waterfowl, which gives the cluster its name. Gottfried Kirch, a German astronomer, found it in 1681.',
          'NASA counts over 2,900 stars in it. ESA says its few thousand stars include many blue ones at the centre, which are the hottest and youngest.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'NASA calls it one of the richest and most compact open clusters in the sky, and the most distant of the 26 Messier open clusters visible to the naked eye. Astronomers estimate it formed roughly 220 million years ago, going by its brightest, hottest main-sequence stars.',
          'Open clusters are loosely bound, so they live shorter lives than globular clusters. ESA says M11 is likely to disperse in a few million years as other objects pull its members away. NASA notes that it is one of the few open clusters in the catalogue that Hubble has observed. The picture combines visible and ultraviolet exposures, and a black stripe in the original marks the gap between two camera detectors.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 6.3. Through binoculars it looks like a triangular patch of light, and NASA suggests August.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m11-wild-duck-cluster-hubble.jpg', width: 1100, height: 1056,
      alt: 'Scattered white, blue and orange stars of many brightnesses across a black background.',
      caption: '<b data-k="photograph">A photograph.</b> The Wild Duck Cluster, Messier 11, from the Hubble Space Telescope, reduced in size. Credit: ESA/Hubble &amp; NASA, P. Dobbie et al. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M11', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-11/' },
      { label: 'ESA/Hubble, potw1912a: Wild cosmic ducks', url: 'https://esahubble.org/images/potw1912a/' },
    ],
  },
  {
    id: 'messier-28',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 28',
    kind: 'Globular cluster',
    summary: 'Messier 28 is a globular cluster of stars in the constellation Sagittarius, 18,000 light years away, the first known to contain a millisecond pulsar.',
    lead: 'A globular cluster that holds a pulsar spinning about once every three milliseconds.',
    constellation: 'Sagittarius',
    m: 28,
    ly: 18000,
    also: 'M28 Messier 28 globular cluster Sagittarius millisecond pulsar',
    cells: [
      { key: 'distance', value: '18,000', unit: 'light years', note: 'Both NASA and ESA/Hubble give this figure.' },
      { key: 'type', value: 'Globular cluster', note: 'A tight ball of very old stars held together by gravity.' },
      { key: 'found', label: 'Found', value: '1764', note: 'By Charles Messier.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 28 is a globular cluster in Sagittarius, 18,000 light years away; NASA and ESA/Hubble agree. Charles Messier found it in 1764. ESA says he first catalogued it as a round nebula containing no star, which was an error: it is a cluster of stars.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'ESA calls it the first globular cluster known to contain a millisecond pulsar, PSR B1821-24. A pulsar sends radiation from its poles that sweeps past Earth like a lighthouse beam, so it seems to pulse. This one was found in 1986 with the Lovell Telescope in England. NASA says the dense neutron star at its heart rotates once every three milliseconds; ESA says about once.',
          'Hubble’s picture of the centre combines visible, infrared and ultraviolet light.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 7.7. It is hard to see from Earth: only very faintly in binoculars, with large telescopes needed to resolve its stars. NASA suggests August.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m28-globular-cluster-hubble.jpg', width: 1100, height: 1072,
      alt: 'A round ball of white and blue stars, thickest towards the top of the frame, among orange and red stars on a dark background.',
      caption: '<b data-k="photograph">A photograph in colours built from filters.</b> Messier 28, from the Hubble Space Telescope, reduced in size. Credit: ESA/Hubble &amp; NASA, J. E. Grindlay et al. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M28', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-28/' },
      { label: 'ESA/Hubble, potw1910a: Nebulous, but no nebula', url: 'https://esahubble.org/images/potw1910a/' },
    ],
  },
  {
    id: 'messier-43',
    checked: { what: 'Distance', on: '25 December 2026', by: 'the 2017 paper' },
    name: 'Messier 43',
    kind: 'Star-forming nebula',
    summary: 'Messier 43 is a star-forming nebula in the constellation Orion, about 1,300 light years away, next to the Orion Nebula.',
    lead: 'A small star-forming nebula that sits beside the Orion Nebula.',
    constellation: 'Orion',
    m: 43,
    ly: 1300,
    also: 'M43 Messier 43 De Mairan’s Nebula Orion nebula',
    cells: [
      { key: 'distance', value: 'About 1,300', unit: 'light years', note: 'The distance of the Orion Nebula beside it, whose stars are 388 ± 5 parsecs away, about 1,265 light years (Kounkel and others 2017). NASA’s Messier page says 1,600, and ESA/Hubble about 1,400 for the whole cloud complex.' },
      { key: 'type', value: 'Nebula', note: 'A cloud of gas and dust in which stars are forming.' },
      { key: 'found', label: 'Recognised', value: '1731', note: 'As a distinct nebula by the French astronomer Jean-Jacques d’Ortous de Mairan, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 43, which ESA/Hubble calls De Mairan’s Nebula, is a star-forming nebula in Orion. It is the neighbour of the Orion Nebula (M42), separated from it only by a dark dust lane. NASA says the French astronomer Jean-Jacques d’Ortous de Mairan recognised it as a distinct nebula in 1731.',
          'It has no separate measurement here, so we give it the distance of the Orion Nebula next to it, about 1,300 light years. That comes from radio positions of young stars there, published in 2017. NASA’s Messier page says 1,600. ESA gives about 1,400 for the whole Orion molecular cloud complex, which it calls one of the closest massive star-forming regions to Earth.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'NASA says a massive star lights M43 and sculpts it with its radiation. Because of its small size and single shaping star, astronomers call it a miniature Orion Nebula. Both nebulae lie in the Orion Molecular Cloud Complex, which also holds the Horsehead and Flame nebulae.',
          'ESA says the picture shows several hot young stars and many features around younger stars still wrapped in dust. Hubble has studied the wider complex for two decades. The picture was made with the Advanced Camera for Surveys, using a visible filter (coloured blue) and a near-infrared filter (coloured red).',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 9.0. NASA says a small telescope shows it, and suggests January.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m43-de-mairans-nebula-hubble.jpg', width: 1100, height: 1120,
      alt: 'Curling brown and blue clouds of gas and dust with several bright white stars, one very bright with spikes.',
      caption: '<b data-k="photograph">A photograph in colours built from filters, some infrared.</b> Messier 43, from the Hubble Space Telescope, reduced in size. Credit: ESA/Hubble &amp; NASA. CC BY 4.0.',
    },
    lessons: ['nebulae-and-star-birth'],
    sources: [
      { label: 'Kounkel and others 2017, GOBELINS survey (arXiv 1609.04041)', url: 'https://arxiv.org/abs/1609.04041' },
      { label: 'NASA, Hubble Messier catalog: M43', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-43/' },
      { label: 'ESA/Hubble, potw1109a: Orion’s lesser-known nebula takes centre stage', url: 'https://esahubble.org/images/potw1109a/' },
    ],
  },
  {
    id: 'messier-49',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 49',
    kind: 'Elliptical galaxy',
    summary: 'Messier 49 is an elliptical galaxy in the constellation Virgo, 60 million light years away by NASA’s figure, found by Charles Messier in 1771.',
    lead: 'A giant yellow elliptical galaxy that holds about 6,000 globular clusters.',
    constellation: 'Virgo',
    m: 49,
    ly: 60000000,
    also: 'M49 Messier 49 elliptical galaxy Virgo cluster NGC 4472',
    cells: [
      { key: 'distance', value: 'About 60 million', unit: 'light years', note: 'NASA’s Messier catalogue figure. ESA/Hubble’s text and table say 56 million.' },
      { key: 'type', value: 'Elliptical galaxy', note: 'A smooth, rounded galaxy with little structure and older stars than a spiral.' },
      { key: 'found', label: 'Found', value: '1771', note: 'By Charles Messier.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 49 is an elliptical galaxy in Virgo, 60 million light years away by NASA’s figure and 56 million by ESA/Hubble’s. ESA calls it brighter than any other galaxy at its distance or nearer. NASA’s caption says it holds about 200 billion stars.',
          'Charles Messier found it in 1771. NASA says it was the first object discovered in the Virgo Cluster and the first elliptical galaxy detected outside the Local Group.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'NASA says it holds roughly 6,000 globular clusters and ESA about 6,000, where the Milky Way has about 150. ESA says it is very yellow, its stars older and redder than the Sun, and that its last major star formation was about six billion years ago.',
          'An X-ray source at its core points to a supermassive black hole. NASA estimates its mass at roughly 565 million Suns, and ESA says more than 500 million. The Hubble picture uses infrared light, so the X-rays do not show in it.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 9.4. NASA says it shows in binoculars, and suggests May.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m49-galaxy-hubble.jpg', width: 1100, height: 911,
      alt: 'A smooth, round glow of pale yellow light, brightest at the centre and fading outwards, on a dark background with one bright star at upper right.',
      caption: '<b data-k="photograph">A photograph in colours built from filters, some infrared.</b> Messier 49, from the Hubble Space Telescope, reduced in size. Credit: ESA/Hubble &amp; NASA, J. Blakenslee, P Cote et al. CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M49', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-49/' },
      { label: 'ESA/Hubble, potw1911a: Invisible X-rays', url: 'https://esahubble.org/images/potw1911a/' },
    ],
  },
  {
    id: 'messier-53',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 53',
    kind: 'Globular cluster',
    summary: 'Messier 53 is a globular cluster of stars in the constellation Coma Berenices, about 59,700 light years away, found by Johann Elert Bode in 1775.',
    lead: 'A distant globular cluster with an unusual number of blue stragglers.',
    constellation: 'Coma Berenices',
    m: 53,
    ly: 59700,
    also: 'M53 Messier 53 NGC 5024 globular cluster Coma Berenices Bode',
    cells: [
      { key: 'distance', value: 'About 59,700', unit: 'light years', note: 'NASA’s Messier catalogue figure. ESA/Hubble’s table says 60,000.' },
      { key: 'type', value: 'Globular cluster', note: 'A tight ball of very old stars held together by gravity.' },
      { key: 'found', label: 'Found', value: '1775', note: 'By Johann Elert Bode, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 53, also catalogued as NGC 5024, is a globular cluster in Coma Berenices, about 59,700 light years away by NASA’s figure. NASA calls it one of the most distant globular clusters from Earth. ESA says it lies on the outer edge of the galaxy, about as far from the galactic centre as from the Sun. Johann Elert Bode found it in 1775.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'It has an unusual number of blue stragglers, stars that look brighter and younger than they should in a cluster whose stars are expected to be about the same age. ESA frames them as stars rebelling against stellar evolution theory. NASA says they are probably produced by close encounters, possibly collisions, in the dense centre, and that their precise nature remains mysterious.',
          'The picture was made from visible and infrared exposures with the Wide Field Channel of Hubble’s Advanced Camera for Surveys.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 8.3. NASA says a small telescope shows it, larger ones resolve its stars, and May is best.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m53-globular-cluster-hubble.jpg', width: 1100, height: 1132,
      alt: 'A round ball of white and blue stars, thickest at the centre and thinning outwards, with a few orange stars across a dark background.',
      caption: '<b data-k="photograph">A photograph in colours built from filters, some infrared.</b> Messier 53, from the Hubble Space Telescope, reduced in size. Credit: ESA/Hubble &amp; NASA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M53', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-53/' },
      { label: 'ESA/Hubble, potw1140a: Spot the difference — Hubble spies another globular cluster, but with a secret', url: 'https://esahubble.org/images/potw1140a/' },
    ],
  },
  {
    id: 'messier-54',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 54',
    kind: 'Globular cluster',
    summary: 'Messier 54 is a globular cluster in the constellation Sagittarius, 90,000 light years away, the first globular cluster found outside the Milky Way.',
    lead: 'A globular cluster that belongs to a dwarf galaxy the Milky Way is slowly swallowing.',
    constellation: 'Sagittarius',
    m: 54,
    ly: 90000,
    also: 'M54 Messier 54 globular cluster Sagittarius dwarf galaxy',
    cells: [
      { key: 'distance', value: 'About 90,000', unit: 'light years', note: 'NASA and ESA/Hubble both give about this figure.' },
      { key: 'type', value: 'Globular cluster', note: 'A tight ball of very old stars held together by gravity.' },
      { key: 'found', label: 'Found', value: '1778', note: 'By Charles Messier.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 54 is a globular cluster in Sagittarius, about 90,000 light years away, a figure NASA and ESA/Hubble share. Charles Messier found it in 1778. Both pages say that at first look it could be just another globular cluster.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'NASA and ESA call it the first globular cluster found outside the Milky Way. It belongs to the Sagittarius Dwarf Elliptical Galaxy, a satellite of the Milky Way, which astronomers recognised in 1994, more than two centuries after Messier’s discovery. The Milky Way’s gravity is slowly engulfing that dwarf galaxy, and the two are expected to merge eventually.',
          'ESA’s picture is a composite from the Wide Field Channel of the Advanced Camera for Surveys, with a visible filter coloured blue and a near-infrared filter coloured red.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 8.4. NASA says binoculars show a small patch, larger telescopes are needed to resolve its stars, and August is best.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m54-globular-cluster-hubble.jpg', width: 1100, height: 1078,
      alt: 'A round ball of white stars, very dense and bright at the centre, among blue and orange stars on a dark background.',
      caption: '<b data-k="photograph">A photograph in colours built from filters, some infrared.</b> Messier 54, from the Hubble Space Telescope, reduced in size. Credit: ESA/Hubble &amp; NASA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M54', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-54/' },
      { label: 'ESA/Hubble, potw1145a: First globular cluster outside the Milky Way', url: 'https://esahubble.org/images/potw1145a/' },
    ],
  },
  {
    id: 'messier-56',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 56',
    kind: 'Globular cluster',
    summary: 'Messier 56 is a globular cluster of stars in the constellation Lyra, about 33,000 light years away, found by Charles Messier in 1779.',
    lead: 'An old globular cluster, of a kind that may have been captured from another galaxy.',
    constellation: 'Lyra',
    m: 56,
    ly: 33000,
    also: 'M56 Messier 56 NGC 6779 globular cluster Lyra',
    cells: [
      { key: 'distance', value: 'About 33,000', unit: 'light years', note: 'NASA’s Messier catalogue figure, which ESA/Hubble’s text repeats. ESA’s data table says 35,000.' },
      { key: 'type', value: 'Globular cluster', note: 'A tight ball of very old stars held together by gravity.' },
      { key: 'found', label: 'Found', value: '1779', note: 'By Charles Messier.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 56, also catalogued as NGC 6779, is a globular cluster in Lyra, about 33,000 light years away. Charles Messier found it in 1779; ESA says he first observed it in January that year and described it as a nebula without stars. ESA puts its age at about 13 billion years.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'Both pages say it has few elements heavier than hydrogen and helium. ESA says that typically points to stars born early in the universe, and NASA that it may. Most clusters with this chemistry lie along a plane in the Milky Way’s halo. ESA says this suggests such clusters were captured from a satellite galaxy, rather than being the oldest members of the Milky Way’s own system, as once thought, and NASA that they may have been.',
          'ESA adds that M56 lies near the plane of the Galaxy, so foreground and background stars can contaminate its light. Astronomers separate them with a colour–brightness diagram and compare it with stellar evolution theory to find the cluster’s properties.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 8.3. NASA says a small telescope can show it, and that August is the easiest month.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m56-globular-cluster-hubble.jpg', width: 1100, height: 1126,
      alt: 'A loose ball of white and blue stars with a brighter centre, among scattered orange stars on a dark background.',
      caption: '<b data-k="photograph">A photograph in colours built from filters, some infrared.</b> Messier 56, from the Hubble Space Telescope, reduced in size. Credit: NASA &amp; ESA. Acknowledgement: Gilles Chapdelaine. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M56', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-56/' },
      { label: 'ESA/Hubble, potw1234a: A collection of ancient stars', url: 'https://esahubble.org/images/potw1234a/' },
    ],
  },
  {
    id: 'messier-59',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 59',
    kind: 'Elliptical galaxy',
    summary: 'Messier 59 is an elliptical galaxy in the constellation Virgo, 60 million light years away by NASA’s figure, found by Johann Gottfried Koehler in 1779.',
    lead: 'An elliptical galaxy in the Virgo Cluster whose inner core spins against the rest.',
    constellation: 'Virgo',
    m: 59,
    ly: 60000000,
    also: 'M59 Messier 59 NGC 4621 elliptical galaxy Virgo cluster',
    cells: [
      { key: 'distance', value: 'About 60 million', unit: 'light years', note: 'NASA’s Messier catalogue figure. ESA/Hubble’s text says approximately 50 million.' },
      { key: 'type', value: 'Elliptical galaxy', note: 'A smooth, rounded galaxy with little structure and older stars than a spiral.' },
      { key: 'found', label: 'Found', value: '1779', note: 'By Johann Gottfried Koehler, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 59, also catalogued as NGC 4621, is an elliptical galaxy in Virgo, 60 million light years away by NASA’s figure and approximately 50 million by ESA/Hubble’s. NASA says Johann Gottfried Koehler found it and M60 in spring 1779 while observing Comet Bode. ESA says he was credited with it just days before Messier added it to his catalogue.',
          'NASA calls it one of the largest ellipticals in the Virgo Cluster but less massive and less luminous than others there.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'NASA says the inner 200 light years rotate in the opposite direction to the rest of the galaxy, the smallest region in a galaxy known to do so. It holds about 2,200 globular clusters, which NASA calls an unusually high number, and a supermassive black hole of about 270 million Suns.',
          'ESA says M59 bucks the trend somewhat, with signs of star formation: newborn stars in a disc near its core. NASA’s second Hubble picture was taken to study early-type galaxies, to learn their structure and how galaxies and clusters formed.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 9.8. NASA says small telescopes may show an oval shape with a bright centre, larger ones do not reveal much more, and May is best.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m59-galaxy-hubble.jpg', width: 1100, height: 877,
      alt: 'An oval, pale yellow galaxy with a bright centre, tilted across a dark background with a few small stars and faint background galaxies.',
      caption: '<b data-k="photograph">A photograph in colours built from filters.</b> Messier 59, from the Hubble Space Telescope, reduced in size. Credit: ESA/Hubble &amp; NASA, P. Cote. CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M59', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-59/' },
      { label: 'ESA/Hubble, potw1921a: Bucking the trend', url: 'https://esahubble.org/images/potw1921a/' },
    ],
  },
  {
    id: 'messier-60',
    checked: { what: 'Distance and size', on: '24 December 2026' },
    name: 'Messier 60',
    kind: 'Elliptical galaxy',
    summary: 'Messier 60 is an elliptical galaxy in the constellation Virgo, 54 million light years away by NASA’s figure, with a central black hole of about 4.5 billion Suns.',
    lead: 'A giant elliptical galaxy with an unusually heavy black hole and a dwarf companion that may be a stripped remnant.',
    constellation: 'Virgo',
    m: 60,
    ly: 54000000,
    also: 'M60 Messier 60 NGC 4649 elliptical galaxy Virgo M60-UCD1',
    cells: [
      { key: 'distance', value: 'About 54 million', unit: 'light years', note: 'NASA’s Messier catalogue figure. ESA/Hubble’s table says 50 million.' },
      { key: 'size', value: '120,000', unit: 'light years across', note: 'NASA’s and ESA/Hubble’s figure.' },
      { key: 'type', value: 'Elliptical galaxy', note: 'A smooth, rounded galaxy with little structure and older stars than a spiral.' },
      { key: 'found', label: 'Found', value: '1779', note: 'By Johann Gottfried Koehler, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 60, also catalogued as NGC 4649, is an elliptical galaxy in Virgo, 54 million light years away by NASA’s figure and 50 million by ESA/Hubble’s. NASA says Johann Gottfried Koehler found it in 1779 and that it is the third-brightest member of the Virgo Cluster, which NASA says holds more than 1,300 galaxies.',
          'Both pages give its diameter as 120,000 light years. NASA says it is as massive as a trillion Suns, and ESA estimates 400 billion stars.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'NASA says a central black hole of 4.5 billion Suns makes it one of the most massive black holes found. The picture below carries an inset of M60-UCD1, a dwarf galaxy 300 light years across with about 140 million stars. ESA says a monster black hole at its centre makes up 15 per cent of its mass, much too big for a dwarf galaxy to have formed in. Both pages say it may be the stripped remnant of a larger galaxy that M60 tore apart, and NASA calls the black hole circumstantial evidence for that.',
          'The picture at the top of this page shows M60 beside the smaller spiral NGC 4647, a pair known as Arp 116. The galaxies appear to overlap but show no new star formation, which would be one of the clearest signs of interaction. NASA says recent studies suggest some tidal interaction may have begun.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 9.8. NASA says a small telescope shows the central region, a larger one can reveal NGC 4647, and May is best.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m60-galaxy-hubble.jpg', width: 1100, height: 751,
      alt: 'A large, smooth, pale yellow galaxy with a bright centre, and an inset box at upper right showing a magnified small bright dot, the dwarf galaxy M60-UCD1.',
      caption: '<b data-k="photograph">A photograph in colours built from filters, some infrared.</b> Messier 60 with an inset of the dwarf galaxy M60-UCD1, from the Hubble Space Telescope, reduced in size. Credit: NASA, ESA and A. Seth (University of Utah, USA). CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M60', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-60/' },
      { label: 'ESA/Hubble, heic1419b: Hubble image of Messier 60 and M60-UCD1', url: 'https://esahubble.org/images/heic1419b/' },
      { label: 'ESA/Hubble, heic1213a: Hubble image of galaxy pair Arp 116', url: 'https://esahubble.org/images/heic1213a/' },
    ],
  },
  {
    id: 'messier-65',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 65',
    kind: 'Spiral galaxy',
    summary: 'Messier 65 is a spiral galaxy in the constellation Leo, 35 million light years away by NASA’s figure, and a member of the Leo Triplet.',
    lead: 'A spiral galaxy of the Leo Triplet in which a supernova exploded in March 2013.',
    constellation: 'Leo',
    m: 65,
    ly: 35000000,
    also: 'M65 Messier 65 NGC 3623 spiral galaxy Leo Triplet SN 2013am',
    cells: [
      { key: 'distance', value: 'About 35 million', unit: 'light years', note: 'NASA’s Messier catalogue figure. ESA/Hubble gives 40 million.' },
      { key: 'type', value: 'Spiral galaxy', note: 'A flat, turning disc of stars with arms.' },
      { key: 'found', label: 'Found', value: '1780', note: 'By Charles Messier, together with its neighbour M66 on the same night, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 65 is a spiral galaxy in Leo and a member of the Leo Triplet, with M66 and NGC 3628. NASA gives its distance as roughly 35 million light years and ESA/Hubble as about 40 million. Charles Messier found it in 1780, together with M66, on the same night.',
          'ESA says Messier recorded it as a faint nebula with no stars. That was wrong: it is a spiral galaxy with billions of stars. Its arms are tightly wound, with dark dust lanes and a bright centre crowded with stars. We see it tilted steeply, so its round disc looks like a long oval.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'A star in M65 exploded as a supernova in March 2013. ESA says it briefly rivalled the whole galaxy in brightness and was fading when its page was published. The picture at the top of this page was published in 2011, before it exploded. It is cut from a much wider view of the whole Leo Triplet, taken with ESO’s VLT Survey Telescope in Chile.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 10.3. NASA says a small telescope shows it in the same field as M66 and NGC 3628, and suggests April.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m65-galaxy-vst.jpg', width: 1100, height: 806,
      alt: 'A pale spiral galaxy seen steeply tilted, a long oval with a bright centre and a thin brown lane of dust along its near side, among stars.',
      caption: '<b data-k="photograph">A photograph.</b> Messier 65, cut from a picture of the Leo Triplet by ESO’s VLT Survey Telescope, reduced in size. Credit: ESO/INAF-VST/OmegaCAM. Acknowledgement: OmegaCen/Astro-WISE/Kapteyn Institute. CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M65', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-65/' },
      { label: 'ESA/Hubble, potw1352a: Messier 65 through the years', url: 'https://esahubble.org/images/potw1352a/' },
      { label: 'ESO, eso1126a: VST’s view of the Leo Triplet and beyond', url: 'https://www.eso.org/public/images/eso1126a/' },
    ],
  },
  {
    id: 'messier-68',
    checked: { what: 'Distance and size', on: '24 December 2026' },
    name: 'Messier 68',
    kind: 'Globular cluster',
    summary: 'Messier 68 is a globular cluster of stars in the constellation Hydra, about 33,000 light years away, found by Charles Messier in 1780.',
    lead: 'A globular cluster about 100 light years across, in Hydra.',
    constellation: 'Hydra',
    m: 68,
    ly: 33000,
    also: 'M68 Messier 68 NGC 4590 globular cluster Hydra',
    cells: [
      { key: 'distance', value: 'About 33,000', unit: 'light years', note: 'NASA’s Messier catalogue figure, which ESA/Hubble’s text repeats. ESA’s data table says 35,000.' },
      { key: 'size', value: 'About 100', unit: 'light years across', note: 'NASA says a little more than 100, ESA about 100.' },
      { key: 'type', value: 'Globular cluster', note: 'A tight ball of very old stars held together by gravity.' },
      { key: 'found', label: 'Found', value: '1780', note: 'By Charles Messier.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 68 is a globular cluster in Hydra, about 33,000 light years away. ESA/Hubble’s text gives the same figure as NASA, though ESA’s own data table says 35,000. Charles Messier found it in 1780. NASA says its stars span a little more than 100 light years; ESA says about 100.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'NASA says the Milky Way holds about 150 globular clusters, each with hundreds of thousands to millions of stars that stay bound for many billions of years. ESA says its stars are old, more than 10 billion years, and contain fewer heavy elements than the Sun.',
          'ESA’s picture combines visible (606 nanometre) and infrared (814 nanometre) light from the Wide Field Channel of Hubble’s Advanced Camera for Surveys.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 8.0. NASA says binoculars show it, and suggests April.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m68-globular-cluster-hubble.jpg', width: 1100, height: 1128,
      alt: 'A round ball of white and blue stars, thickest at the centre, among golden and red stars on a dark background.',
      caption: '<b data-k="photograph">A photograph in colours built from filters, some infrared.</b> Messier 68, from the Hubble Space Telescope, reduced in size. Credit: ESA/Hubble &amp; NASA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M68', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-68/' },
      { label: 'ESA/Hubble, potw1231a: A ten billion year stellar dance', url: 'https://esahubble.org/images/potw1231a/' },
    ],
  },
  {
    id: 'messier-69',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 69',
    kind: 'Globular cluster',
    summary: 'Messier 69 is a globular cluster of stars in the constellation Sagittarius, about 29,700 light years away, one of the most metal-rich known.',
    lead: 'One of the most metal-rich globular clusters on record.',
    constellation: 'Sagittarius',
    m: 69,
    ly: 29700,
    also: 'M69 Messier 69 NGC 6637 globular cluster Sagittarius',
    cells: [
      { key: 'distance', value: 'About 29,700', unit: 'light years', note: 'NASA’s Messier catalogue figure, which ESA/Hubble’s text repeats. ESA’s data table says 30,000.' },
      { key: 'type', value: 'Globular cluster', note: 'A tight ball of very old stars held together by gravity.' },
      { key: 'found', label: 'Found', value: '1780', note: 'By Charles Messier.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 69, also catalogued as NGC 6637, is a globular cluster in Sagittarius, about 29,700 light years away. Charles Messier found it in 1780.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'NASA says it is one of the most metal-rich globular clusters ever observed, with more than ten times as much iron in its stars as other globular clusters of the same age. In astronomy a metal is any element heavier than hydrogen and helium. Ancient clusters have much lower metal abundances than recent stars such as the Sun. ESA says astronomers use the stellar make-up of M69 to trace the chemical evolution of the cosmos.',
          'ESA’s picture shows golden foreground stars looking large against thousands of white, silvery cluster stars. It was made from visible and near-infrared exposures with the Advanced Camera for Surveys.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 8.3. NASA says binoculars show it, most easily in August.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m69-globular-cluster-hubble.jpg', width: 1100, height: 1114,
      alt: 'A round ball of white and pale violet stars, brightest at the centre, among golden and red stars on a dark background.',
      caption: '<b data-k="photograph">A photograph in colours built from filters, some infrared.</b> Messier 69, from the Hubble Space Telescope, reduced in size. Credit: ESA/Hubble &amp; NASA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M69', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-69/' },
      { label: 'ESA/Hubble, potw1240a: Cosmic riches', url: 'https://esahubble.org/images/potw1240a/' },
    ],
  },
  {
    id: 'messier-70',
    checked: { what: 'Distance and size', on: '24 December 2026' },
    name: 'Messier 70',
    kind: 'Globular cluster',
    summary: 'Messier 70 is a globular cluster of stars in the constellation Sagittarius, 30,000 light years away, found by Charles Messier in 1780.',
    lead: 'A compact globular cluster whose core has collapsed, orbiting close to the Milky Way’s centre.',
    constellation: 'Sagittarius',
    m: 70,
    ly: 30000,
    also: 'M70 Messier 70 NGC 6681 globular cluster Sagittarius core collapse',
    cells: [
      { key: 'distance', value: '30,000', unit: 'light years', note: 'Both NASA and ESA/Hubble give this figure.' },
      { key: 'size', value: 'About 65', unit: 'light years across', note: 'NOIRLab’s figure.' },
      { key: 'type', value: 'Globular cluster', note: 'A tight ball of very old stars held together by gravity.' },
      { key: 'found', label: 'Found', value: '1780', note: 'By Charles Messier.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 70 is a globular cluster in Sagittarius, 30,000 light years away; NASA and ESA/Hubble agree. Charles Messier found it in 1780. NOIRLab puts it at about 65 light years across.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'NASA says it has more stars at its core than the average globular cluster, because it has gone through core collapse. ESA says this makes it get brighter towards the middle. NASA says about a fifth of the roughly 150 globular clusters of the Milky Way have done the same.',
          'ESA says it orbits close to the centre of the Milky Way and calls it remarkable that the cluster has held together despite the galaxy’s gravitational pull there. The picture is a visible and infrared view from the Advanced Camera for Surveys.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 9.1. NASA says a small telescope shows it, and suggests August. ESA says it can be seen, albeit very faintly, with binoculars in dark skies.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m70-globular-cluster-hubble.jpg', width: 1100, height: 1119,
      alt: 'A compact ball of white stars, very dense at the centre, among golden stars on a dark background.',
      caption: '<b data-k="photograph">A photograph in colours built from filters, some infrared.</b> Messier 70, from the Hubble Space Telescope, reduced in size. Credit: ESA/Hubble &amp; NASA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M70', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-70/' },
      { label: 'NOIRLab, noao-m70: M70, its size', url: 'https://noirlab.edu/public/images/noao-m70/' },
      { label: 'ESA/Hubble, potw1215a: Tight and bright', url: 'https://esahubble.org/images/potw1215a/' },
    ],
  },
  {
    id: 'messier-71',
    checked: { what: 'Distance and size', on: '24 December 2026' },
    name: 'Messier 71',
    kind: 'Globular cluster',
    summary: 'Messier 71 is a globular cluster of stars in the constellation Sagitta, 13,000 light years away, long mistaken for an open cluster.',
    lead: 'A sparse globular cluster that was once taken for an open cluster.',
    constellation: 'Sagitta',
    m: 71,
    ly: 13000,
    also: 'M71 Messier 71 NGC 6838 globular cluster Sagitta Cheseaux',
    cells: [
      { key: 'distance', value: 'About 13,000', unit: 'light years', note: 'NASA and ESA/Hubble both give about this figure.' },
      { key: 'size', value: 'About 27', unit: 'light years across', note: 'NASA and ESA/Hubble both give about this figure.' },
      { key: 'type', value: 'Globular cluster', note: 'A tight ball of very old stars held together by gravity.' },
      { key: 'found', label: 'First seen', value: 'Mid-18th century', note: 'By Jean-Philippe de Cheseaux, both NASA and ESA/Hubble say.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 71 is a globular cluster in Sagitta, about 13,000 light years away and about 27 light years across; NASA and ESA/Hubble give both figures. NASA calls it one of the smallest globular clusters of its kind. Both pages say Jean-Philippe de Cheseaux first spotted it in the mid-18th century.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'For many years it was thought to be an open cluster. In the 1970s astronomers concluded that it is a relatively sparse globular cluster, and ESA titled its picture “Messier 71: an unusual globular cluster”. NASA says its stars are roughly 9 to 10 billion years old and have few elements other than hydrogen and helium.',
          'The picture combines visible and near-infrared exposures from the Wide Field Channel of the Advanced Camera for Surveys, with the visible filter coloured blue and the near-infrared filter coloured red.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 6.1. NASA says binoculars show a faint patch of light, and suggests September.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m71-globular-cluster-hubble.jpg', width: 1100, height: 1111,
      alt: 'A loose scatter of white and blue stars, only mildly thicker at the centre, among golden stars on a dark background.',
      caption: '<b data-k="photograph">A photograph in colours built from filters, some infrared.</b> Messier 71, from the Hubble Space Telescope, reduced in size. Credit: ESA/Hubble and NASA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M71', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-71/' },
      { label: 'ESA/Hubble, potw1018a: Messier 71: an unusual globular cluster', url: 'https://esahubble.org/images/potw1018a/' },
    ],
  },
  {
    id: 'messier-72',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 72',
    kind: 'Globular cluster',
    summary: 'Messier 72 is a globular cluster of stars in the constellation Aquarius, about 50,000 light years away, found by Pierre Méchain in 1780.',
    lead: 'One of the most remote globular clusters in the Messier catalogue.',
    constellation: 'Aquarius',
    m: 72,
    ly: 50000,
    also: 'M72 Messier 72 NGC 6981 globular cluster Aquarius Méchain',
    cells: [
      { key: 'distance', value: 'About 50,000', unit: 'light years', note: 'Both NASA and ESA/Hubble give about this figure.' },
      { key: 'type', value: 'Globular cluster', note: 'A tight ball of very old stars held together by gravity.' },
      { key: 'found', label: 'Found', value: '1780', note: 'By Pierre Méchain, a colleague of Charles Messier, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 72 is a globular cluster in Aquarius, about 50,000 light years away; NASA and ESA/Hubble agree. Pierre Méchain, a colleague of Charles Messier, found it in 1780, the first of five clusters he found while assisting Messier. NASA calls it one of the most remote clusters in Messier’s catalogue.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'ESA’s picture, released in 2025 as part of its series for Hubble’s 35th anniversary, adds ultraviolet data to earlier visible-light observations. Both pages explain the colours: blue stars were once more massive and are now hotter after using up their hydrogen, while the bright red objects are lower-mass red giants. NASA says studying clusters at several wavelengths helps show how they formed.',
          'ESA describes thousands of bright stars, a bluer core and a yellower shell, with a distant spiral galaxy in one corner. NASA’s other picture, from visible and infrared light, also shows a distant spiral galaxy near the lower left.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 9.4. NASA says it looks like a faint patch in small telescopes, and suggests September.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m72-globular-cluster-hubble.jpg', width: 1100, height: 1111,
      alt: 'A round ball of stars with a blue core and an orange-red outer shell, with a small spiral galaxy at the lower left.',
      caption: '<b data-k="photograph">A photograph in colours built from filters, some ultraviolet.</b> Messier 72, from the Hubble Space Telescope, reduced in size. Credit: ESA/Hubble &amp; NASA, A. Sarajedini, G. Piotto, M. Libralato. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M72', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-72/' },
      { label: 'ESA/Hubble, potw2516a: A glittering cluster shines again', url: 'https://esahubble.org/images/potw2516a/' },
    ],
  },
  {
    id: 'messier-75',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 75',
    kind: 'Globular cluster',
    summary: 'Messier 75 is a globular cluster of stars in the constellation Sagittarius, about 67,500 light years away, found by Pierre Méchain in 1780.',
    lead: 'The most centrally concentrated globular cluster in the Messier catalogue.',
    constellation: 'Sagittarius',
    m: 75,
    ly: 67500,
    also: 'M75 Messier 75 NGC 6864 globular cluster Sagittarius Méchain',
    cells: [
      { key: 'distance', value: 'About 67,500', unit: 'light years', note: 'NASA’s Messier catalogue figure. ESA/Hubble says around 67,000.' },
      { key: 'type', value: 'Globular cluster', note: 'A tight ball of very old stars held together by gravity.' },
      { key: 'found', label: 'Found', value: '1780', note: 'By Pierre Méchain in August; Messier observed it in October and added it to his catalogue, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 75 is a globular cluster in Sagittarius, about 67,500 light years away by NASA’s figure and around 67,000 by ESA/Hubble’s. Pierre Méchain found it in August 1780, and NASA says Messier observed it in October and added it to his catalogue. Both pages give about 400,000 stars, and ESA puts its luminosity at about 180,000 Suns.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'NASA calls it the most centrally concentrated globular cluster in Messier’s catalogue, with most of its stars in a large nucleus, and astronomers think it is around 13 billion years old. ESA calls it one of the most densely populated clusters ever found, and notes that globular clusters usually sit in the outer, less crowded parts of galaxies.',
          'NASA says Hubble research on it has looked at the stellar populations of globular clusters and at whether it might hold an intermediate-mass black hole, of about 100 to 1 million Suns, at its centre.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 8.6. NASA says it is easy to see in binoculars and telescopes because of its condensed centre, and in binoculars it looks much like a star. A telescope of 10 inches or more should resolve some of its stars. NASA suggests September.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m75-globular-cluster-hubble.jpg', width: 1100, height: 799,
      alt: 'A dense, glowing ball of white stars, extremely bright and crowded at the centre, among blue and golden stars on a dark background.',
      caption: '<b data-k="photograph">A photograph in colours built from filters.</b> Messier 75, from the Hubble Space Telescope, reduced in size. Credit: ESA/Hubble &amp; NASA, F. Ferraro et al. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M75', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-75/' },
      { label: 'ESA/Hubble, potw1916a: Crowded cluster', url: 'https://esahubble.org/images/potw1916a/' },
    ],
  },
  {
    id: 'messier-84',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 84',
    kind: 'Elliptical galaxy',
    summary: 'Messier 84 is an elliptical galaxy in the constellation Virgo, about 60 million light years away, with a supermassive black hole at its core.',
    lead: 'An elliptical galaxy in the Virgo Cluster whose core holds a supermassive black hole.',
    constellation: 'Virgo',
    m: 84,
    ly: 60000000,
    also: 'M84 Messier 84 NGC 4374 elliptical galaxy Virgo cluster',
    cells: [
      { key: 'distance', value: 'About 60 million', unit: 'light years', note: 'Both NASA and ESA/Hubble give about this figure.' },
      { key: 'type', value: 'Elliptical galaxy', note: 'A smooth, rounded galaxy that glows mainly with older stars, as ellipticals do.' },
      { key: 'found', label: 'Found', value: '1781', note: 'By Charles Messier, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 84, also catalogued as NGC 4374, is an elliptical galaxy in Virgo, about 60 million light years away; NASA and ESA/Hubble agree. Charles Messier found it in 1781. NASA says its stars are mostly old, as in other ellipticals, and ESA places it in the heavily populated centre of the Virgo Cluster, which it says holds more than 1,000 galaxies.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'NASA says its core is home to a supermassive black hole, with stars circling it at 880,000 miles an hour. ESA says earlier observations with Hubble’s spectrograph showed the black hole, by mapping the motion of gas and stars. NASA also points to distinctive warped dust lanes across the core, and to two supernovae, in 1957 and 1991.',
          'ESA’s picture combines visible, infrared and hydrogen-glow filters on the core only, not the whole galaxy, and ESA says it is likely the best image of the region ever captured. The picture covers a field of only about half an arcminute, so it is small.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 10.1. NASA says a moderately sized telescope can pick it out, and suggests May.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m84-galaxy-hubble.jpg', width: 597, height: 634,
      alt: 'The bright white-yellow core of a galaxy with brown dust lanes crossing it, fading to a pale glow with a few faint stars around.',
      caption: '<b data-k="photograph">A photograph in colours built from filters, some infrared.</b> The core of Messier 84, from the Hubble Space Telescope, reduced in size. Credit: ESA/Hubble &amp; NASA. CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M84', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-84/' },
      { label: 'ESA/Hubble, potw1522a: A fascinating core', url: 'https://esahubble.org/images/potw1522a/' },
    ],
  },
  {
    id: 'messier-85',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 85',
    kind: 'Elliptical or lenticular galaxy',
    summary: 'Messier 85 is an elliptical or lenticular galaxy in the constellation Coma Berenices, 60 million light years away by NASA’s figure, found by Pierre Méchain in 1781.',
    lead: 'A galaxy of about 400 billion mostly old stars that probably merged with another galaxy billions of years ago.',
    constellation: 'Coma Berenices',
    m: 85,
    ly: 60000000,
    also: 'M85 Messier 85 NGC 4382 elliptical lenticular galaxy Coma Berenices Virgo cluster',
    cells: [
      { key: 'distance', value: 'About 60 million', unit: 'light years', note: 'NASA’s Messier catalogue figure. ESA/Hubble says around 50 million.' },
      { key: 'type', value: 'Elliptical or lenticular', note: 'NASA says it is either one. ESA says it lies between the two.' },
      { key: 'found', label: 'Found', value: '1781', note: 'By Pierre Méchain, both NASA and ESA/Hubble say.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 85 is a galaxy in Coma Berenices, 60 million light years away by NASA’s figure and around 50 million by ESA/Hubble’s. Pierre Méchain found it in 1781. NASA calls it either an elliptical or a lenticular galaxy, and ESA says it lies somewhere between the two. NASA places it in the Virgo Cluster.',
          'Both pages say it holds about 400 billion stars, mostly old.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'NASA says it likely merged with another galaxy 4 to 7 billion years ago, and ESA that the merger was more than 4 billion years ago and likely set off star formation. The centre holds young stars, under 3 billion years old by NASA’s account, probably from a late burst of star formation.',
          'On the black hole the pages differ. NASA says the core may contain a supermassive black hole, while ESA says it is unclear whether one exists, judging from the speeds of stars. NASA also notes a supernova spotted to the north-east of the centre in 2006, and an interaction with the spiral NGC 4394 and the elliptical MCG 3-32-38.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 9.2. NASA calls it relatively faint and hard to see in binoculars or small telescopes. An 8-inch telescope shows a dim, elongated patch, and May is best.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m85-galaxy-hubble.jpg', width: 1100, height: 1162,
      alt: 'A round, smooth, pale yellow glow with a bright centre, fading outwards on a dark background, with one blue star at upper left.',
      caption: '<b data-k="photograph">A photograph in colours built from filters.</b> The centre of Messier 85, from the Hubble Space Telescope, reduced in size. Credit: ESA/Hubble &amp; NASA, R. O’Connell. CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M85', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-85/' },
      { label: 'ESA/Hubble, potw1905a: The darkness within?', url: 'https://esahubble.org/images/potw1905a/' },
    ],
  },
  {
    id: 'messier-86',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 86',
    kind: 'Elliptical or lenticular galaxy',
    summary: 'Messier 86 is an elliptical or lenticular galaxy in the constellation Virgo, 52 million light years away by NASA’s figure, moving towards us.',
    lead: 'A Virgo Cluster galaxy that is moving towards us while most of the cluster moves away.',
    constellation: 'Virgo',
    m: 86,
    ly: 52000000,
    also: 'M86 Messier 86 NGC 4406 elliptical lenticular galaxy Virgo cluster',
    cells: [
      { key: 'distance', value: 'About 52 million', unit: 'light years', note: 'NASA’s Messier catalogue figure. ESA/Hubble says about 50 million.' },
      { key: 'type', value: 'Elliptical or lenticular', note: 'NASA says it is one or the other, and ESA says the classification is debated.' },
      { key: 'found', label: 'Found', value: '1781', note: 'By Charles Messier, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 86 is a galaxy in Virgo, 52 million light years away by NASA’s figure and about 50 million by ESA/Hubble’s. Charles Messier found it in 1781. NASA calls it either a lenticular or an elliptical galaxy, and ESA says its classification remains unclear. NASA calls it one of the brightest members of the Virgo Cluster and says it holds about 3,800 globular clusters.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'NASA says most of the Virgo Cluster is receding from us, but M86 is approaching, moving towards the cluster’s centre from the far side. ESA gives its speed as over 875,000 kilometres an hour. ESA adds that ram-pressure stripping is pulling gas and dust out of it, leaving a trail of hot gas that glows in X-rays.',
          'Both pages say the Hubble observations were made to study the cores of early-type galaxies, their central structure and their history. NASA’s picture shows about half of the galaxy and its globular clusters as points, with an edge-on galaxy at the lower left.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 9.2. NASA says binoculars and small telescopes show it near other Virgo galaxies, with M84 in the same view. A telescope of 8 inches or more reveals fainter galaxies in the field. May is best.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m86-galaxy-hubble.jpg', width: 1100, height: 981,
      alt: 'A round, smooth, pale glow with a bright white centre, fading outwards on a dark background, with a faint small galaxy at the left.',
      caption: '<b data-k="photograph">A photograph in colours built from filters.</b> Messier 86, from the Hubble Space Telescope, reduced in size. Credit: ESA/Hubble &amp; NASA, P. Cote et al. CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M86', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-86/' },
      { label: 'ESA/Hubble, potw1938a: Beacon of Light', url: 'https://esahubble.org/images/potw1938a/' },
    ],
  },
  {
    id: 'messier-88',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 88',
    kind: 'Spiral galaxy',
    summary: 'Messier 88 is a spiral galaxy in the constellation Coma Berenices, 63 million light years away, found by Charles Messier in 1781.',
    lead: 'A spiral galaxy of the Virgo Cluster whose gas is being stripped away as it falls towards the cluster’s centre.',
    constellation: 'Coma Berenices',
    m: 88,
    ly: 63000000,
    also: 'M88 Messier 88 NGC 4501 spiral galaxy Coma Berenices Virgo cluster',
    cells: [
      { key: 'distance', value: '63 million', unit: 'light years', note: 'Both NASA and ESA/Hubble give this figure.' },
      { key: 'type', value: 'Spiral galaxy', note: 'A flat, turning disc of stars with arms and a bright centre.' },
      { key: 'found', label: 'Found', value: '1781', note: 'By Charles Messier, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 88, also catalogued as NGC 4501, is a spiral galaxy 63 million light years away; NASA and ESA/Hubble agree. NASA says it lies in Coma Berenices but belongs to the Virgo Cluster, and holds about 400 billion stars. Charles Messier found it in 1781, on the same night as eight other Messier objects.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'Both pages give its central supermassive black hole an estimated mass of about 100 million Suns, and NASA says the galaxy has an active nucleus. ESA says the black hole appears to be driving outflows of gas.',
          'Both pages say M88 is moving towards the centre of the Virgo Cluster and will make its closest approach to M87 in 200 to 300 million years; ESA says it is now about 2 million light years from M87. ESA says ram-pressure stripping is under way: its gas disc is truncated and compressed on the leading edge, and it has less cold gas than expected for its size.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 9.5. NASA calls it one of the brighter Messier galaxies. A large pair of binoculars shows it from a dark site in good conditions, and smaller telescopes show an elongated shape with a brighter core. May is best.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m88-galaxy-hubble.jpg', width: 1100, height: 526,
      alt: 'A tilted spiral galaxy with tightly wound arms, a pale yellow centre, dark red dust lanes and pink dots of star formation, on a dark background.',
      caption: '<b data-k="photograph">A photograph in colours built from filters, some ultraviolet.</b> Messier 88, from the Hubble Space Telescope, reduced in size. Credit: ESA/Hubble &amp; NASA, D. Thilker and the MAUVE-HST Team. CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M88', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-88/' },
      { label: 'ESA/Hubble, potm2605a: Journey to the centre of a galaxy cluster', url: 'https://esahubble.org/images/potm2605a/' },
    ],
  },
  {
    id: 'messier-89',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 89',
    kind: 'Elliptical galaxy',
    summary: 'Messier 89 is an elliptical galaxy in the constellation Virgo, about 50 million light years away by NASA’s figure, found by Charles Messier in 1781.',
    lead: 'An almost perfectly round elliptical galaxy with shells and plumes that may be left by past mergers.',
    constellation: 'Virgo',
    m: 89,
    ly: 50000000,
    also: 'M89 Messier 89 NGC 4552 elliptical galaxy Virgo cluster',
    cells: [
      { key: 'distance', value: 'About 50 million', unit: 'light years', note: 'NASA’s Messier catalogue figure. ESA/Hubble’s text says 55 million.' },
      { key: 'type', value: 'Elliptical galaxy', note: 'A smooth, rounded galaxy with little structure and older stars than a spiral.' },
      { key: 'found', label: 'Found', value: '1781', note: 'By Charles Messier.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 89 is an elliptical galaxy in Virgo, 50 million light years away by NASA’s figure and 55 million by ESA/Hubble’s. Both pages give about 100 billion stars. NASA says it holds well over 2,000 globular clusters, and ESA that it is slightly smaller than the Milky Way. Charles Messier found it in 1781.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'NASA calls it almost exactly circular and ESA says it appears perfectly spherical, which is unusual for an elliptical galaxy. ESA adds that this could be the viewing angle.',
          'ESA says a structure of gas and dust extends about 150,000 light years from the centre, with jets of about 100,000 light years. The shells and plumes around it may come from past mergers, and the jets suggest the galaxy was more active in the past. NASA calls it the first galaxy found with an extended envelope, likely because of its many stars and globular clusters, and estimates a central black hole of about a billion Suns.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'NASA says it takes a telescope of 8 inches or more to see it, as a faint ball of light, and suggests May.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m89-galaxy-hubble.jpg', width: 1100, height: 825,
      alt: 'A round, smooth, pale glow with a bright white centre, fading outwards, with a small edge-on galaxy below it on a dark background.',
      caption: '<b data-k="photograph">A photograph in colours built from filters.</b> Messier 89, from the Hubble Space Telescope, reduced in size. Credit: ESA/Hubble &amp; NASA, S. Faber et al. CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M89', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-89/' },
      { label: 'ESA/Hubble, potw1902a: Messier Monday', url: 'https://esahubble.org/images/potw1902a/' },
    ],
  },
  {
    id: 'messier-90',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 90',
    kind: 'Spiral galaxy',
    summary: 'Messier 90 is a spiral galaxy in the constellation Virgo, 59 million light years away by NASA’s figure, moving out of the Virgo Cluster towards us.',
    lead: 'A spiral galaxy that passed near the centre of the Virgo Cluster and lost gas on the way.',
    constellation: 'Virgo',
    m: 90,
    ly: 59000000,
    also: 'M90 Messier 90 NGC 4569 spiral galaxy Virgo cluster',
    cells: [
      { key: 'distance', value: 'About 59 million', unit: 'light years', note: 'NASA’s Messier catalogue figure. ESA/Hubble says 55 million.' },
      { key: 'type', value: 'Spiral galaxy', note: 'A flat, turning disc of stars with arms and a bright centre.' },
      { key: 'found', label: 'Found', value: '1781', note: 'By Charles Messier, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 90, also catalogued as NGC 4569, is a spiral galaxy in Virgo, 59 million light years away by NASA’s figure and 55 million by ESA/Hubble’s. NASA says Charles Messier found it in 1781 while looking at other Virgo galaxies, and that it holds about a trillion stars and about a thousand globular clusters.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'Both pages say it passed near the centre of the Virgo Cluster about 300 million years ago, and that dense gas between the cluster’s galaxies stripped its own gas away and created its diffuse halo. Star formation is now active only in the inner disc; NASA says interactions with neighbours likely stripped the material needed in the outer regions.',
          'NASA says M90 is escaping the cluster, and both pages say it is moving towards us,. NASA says it is expected to turn into a lenticular galaxy over billions of years and eventually fade. ESA’s picture uses Hubble’s Wide Field Camera 3, with hydrogen glow shown in the inner disc.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 9.5. NASA says binoculars show it in a clear, dark sky, larger telescopes show the arms and bright core, and May is best.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m90-galaxy-hubble.jpg', width: 1100, height: 999,
      alt: 'A tilted spiral galaxy with a bright centre, a dusty disc with red-brown lanes and blue and pink star-forming patches, and a pale halo, on a dark background.',
      caption: '<b data-k="photograph">A photograph in colours built from filters, some ultraviolet.</b> Messier 90, from the Hubble Space Telescope, reduced in size. Credit: ESA/Hubble &amp; NASA, D. Thilker, J. Lee and the PHANGS-HST Team. CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M90', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-90/' },
      { label: 'ESA/Hubble, potw2442a: A yet better view', url: 'https://esahubble.org/images/potw2442a/' },
    ],
  },
  {
    id: 'messier-95',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 95',
    kind: 'Spiral galaxy',
    summary: 'Messier 95 is a barred spiral galaxy in the constellation Leo, about 33 million light years away by NASA’s figure, found by Pierre Méchain in 1781.',
    lead: 'A barred spiral galaxy with an inner ring of new stars, in the Leo I group.',
    constellation: 'Leo',
    m: 95,
    ly: 33000000,
    also: 'M95 Messier 95 NGC 3351 barred spiral galaxy Leo Leo I group',
    cells: [
      { key: 'distance', value: 'About 33 million', unit: 'light years', note: 'NASA’s Messier catalogue figure. ESA/Hubble says 35 million.' },
      { key: 'type', value: 'Barred spiral galaxy', note: 'A spiral galaxy with a bar of stars across its centre.' },
      { key: 'found', label: 'Found', value: '1781', note: 'By Pierre Méchain, a colleague of Charles Messier, both NASA and ESA/Hubble say.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 95, also catalogued as NGC 3351, is a barred spiral galaxy in Leo, 33 million light years away by NASA’s figure and 35 million by ESA/Hubble’s. Pierre Méchain found it in 1781, and ESA says Messier catalogued it four days later. NASA says it holds about 40 billion stars and lies close to M96, M105 and fainter galaxies of the Leo I group.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'ESA says a bar cuts through its centre, with an inner ring that is forming new stars. NASA says its tightly wound, nearly circular arms are full of young blue stars. ESA also notes a supernova, SN 2012aw, in an outer spiral arm, whose progenitor was a red supergiant of up to 26 Suns.',
          'NASA says its close view, below, combines two Hubble programmes: one on links between young stars, cold gas and molecular clouds, and one on more than 50,000 gas clouds in 19 nearby galaxies. Together they aim to help astronomers understand star formation.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 9.7. NASA says a good pair of binoculars shows it as a hazy smudge on a clear, dark night, and suggests April.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m95-galaxy-hubble.jpg', width: 1100, height: 1056,
      alt: 'The bright centre and inner spiral arms of a galaxy at upper left, with a pale glow, red-brown dust lanes and scattered blue stars across the rest of the frame.',
      caption: '<b data-k="photograph">A photograph in colours built from filters.</b> Messier 95, from the Hubble Space Telescope, reduced in size. Credit: ESA/Hubble &amp; NASA. CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M95', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-95/' },
      { label: 'ESA/Hubble, potw1841a: Rings upon rings', url: 'https://esahubble.org/images/potw1841a/' },
      { label: 'ESO, potw1212a: The VLT goes lion hunting', url: 'https://www.eso.org/public/images/potw1212a/' },
    ],
  },
  {
    id: 'messier-96',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 96',
    kind: 'Spiral galaxy',
    summary: 'Messier 96 is a spiral galaxy in the constellation Leo, 35 million light years away, the brightest galaxy of its group.',
    lead: 'A lopsided spiral galaxy whose arms and off-centre core may owe their shape to its neighbours’ pull.',
    constellation: 'Leo',
    m: 96,
    ly: 35000000,
    also: 'M96 Messier 96 NGC 3368 spiral galaxy Leo Leo I group',
    cells: [
      { key: 'distance', value: '35 million', unit: 'light years', note: 'Both NASA and ESA/Hubble give this figure.' },
      { key: 'type', value: 'Spiral galaxy', note: 'A flat, turning disc of stars with arms and a bright centre.' },
      { key: 'found', label: 'Found', value: '1781', note: 'By Pierre Méchain, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 96, also catalogued as NGC 3368, is a spiral galaxy in Leo, 35 million light years away; NASA and ESA/Hubble agree. Pierre Méchain found it in 1781, and NASA says it was added to Messier’s catalogue four days later. NASA says it is about the same mass and size as the Milky Way. ESA calls it the brightest galaxy in its group, and NASA says the group includes M105, M95 and several fainter galaxies.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'Its dust and gas are unevenly spread, its arms are weak and its core is off-centre. NASA says the asymmetry is due to the gravitational pull of neighbouring galaxies, and ESA that it may be the result of a galactic tug of war.',
          'A ring of young, massive stars embedded in gas clouds lies in its outskirts. NASA says the 2025 picture adds filters that show ionised hydrogen, which traces star formation, and that this helps tell a starburst galaxy from one with an active nucleus. ESA says earlier Hubble pictures of the galaxy came out in 2015 and 2018.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 10.1, very dim. NASA says a medium-sized telescope shows it most easily, and suggests April.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m96-galaxy-hubble.jpg', width: 1100, height: 1046,
      alt: 'A nearly face-on spiral galaxy with a bright off-centre core, red-brown dust lanes, a ring of blue stars and pink gas bubbles, on a dark background.',
      caption: '<b data-k="photograph">A photograph in colours built from filters, some ultraviolet.</b> Messier 96, from the Hubble Space Telescope, reduced in size. Credit: ESA/Hubble &amp; NASA, F. Belfiore, D. Calzetti. CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M96', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-96/' },
      { label: 'ESA/Hubble, potw2534a: Taking a third look', url: 'https://esahubble.org/images/potw2534a/' },
    ],
  },
  {
    id: 'messier-98',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 98',
    kind: 'Spiral galaxy',
    summary: 'Messier 98 is a spiral galaxy in the constellation Coma Berenices, about 44 million light years away, found by Pierre Méchain in 1781.',
    lead: 'One of the faintest objects in Messier’s catalogue, a spiral galaxy that is moving towards the Milky Way.',
    constellation: 'Coma Berenices',
    m: 98,
    ly: 44000000,
    also: 'M98 Messier 98 NGC 4192 spiral galaxy Coma Berenices Virgo cluster',
    cells: [
      { key: 'distance', value: 'About 44 million', unit: 'light years', note: 'NASA’s Messier catalogue figure. ESA/Hubble says 45 million.' },
      { key: 'type', value: 'Spiral galaxy', note: 'A flat, turning disc of stars with arms and a bright centre.' },
      { key: 'found', label: 'Found', value: '1781', note: 'By Pierre Méchain, a colleague of Charles Messier, both NASA and ESA/Hubble say.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 98 is a spiral galaxy that NASA says belongs to the Virgo Cluster but appears in the neighbouring constellation Coma Berenices. NASA gives its distance as 44 million light years and ESA/Hubble as 45 million. Pierre Méchain found it in 1781, and both pages call it one of the faintest objects in Messier’s catalogue.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'NASA says it holds about a trillion stars, ESA says it is estimated to, and NASA says it is moving towards the Milky Way. NASA calls its nucleus active, meaning the centre is brighter than the rest of the galaxy. Both pages describe many star-forming regions, and ESA says the galaxy makes new stars at a high rate.',
          'The picture shows the whole galaxy, from ESO’s New Technology Telescope in Chile. ESO says the blue patches are full of very young, very hot stars.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 10.1. NASA says it takes at least a medium-sized telescope to see well, and suggests May.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m98-galaxy-ntt.jpg', width: 1020, height: 850,
      alt: 'A whole spiral galaxy seen nearly edge-on, a long slanting disc with a golden core, brown dust and blue patches of young stars.',
      caption: '<b data-k="photograph">A photograph in colours built from filters.</b> Messier 98, from ESO’s New Technology Telescope. Credit: ESO. Acknowledgements: Flickr user jbarring. CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M98', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-98/' },
      { label: 'ESA/Hubble, potw1925a: Trillions of stars', url: 'https://esahubble.org/images/potw1925a/' },
      { label: 'ESO, potw1636a: Why so blue?', url: 'https://www.eso.org/public/images/potw1636a/' },
    ],
  },
  {
    id: 'messier-99',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 99',
    kind: 'Spiral galaxy',
    summary: 'Messier 99 is a spiral galaxy in the constellation Coma Berenices, 55 million light years away by NASA’s figure, home to the unclassified outburst PTF 10fqs.',
    lead: 'A grand-design spiral galaxy in which an outburst called PTF 10fqs has defied classification.',
    constellation: 'Coma Berenices',
    m: 99,
    ly: 55000000,
    also: 'M99 Messier 99 NGC 4254 spiral galaxy Coma Berenices Virgo cluster PTF 10fqs',
    cells: [
      { key: 'distance', value: 'About 55 million', unit: 'light years', note: 'NASA’s Messier catalogue figure. ESA/Hubble says around 50 million.' },
      { key: 'type', value: 'Spiral galaxy', note: 'A flat, turning disc of stars with long, clearly defined arms.' },
      { key: 'found', label: 'Found', value: '1781', note: 'By Pierre Méchain, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 99 is a grand-design spiral galaxy in Coma Berenices, 55 million light years away by NASA’s figure and around 50 million by ESA/Hubble’s. Pierre Méchain found it in 1781, NASA says. ESA calls it one of over a thousand galaxies in the Virgo Cluster, the closest cluster to us.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'The yellow-orange star in the top-left corner of the picture below, PTF 10fqs, was first spotted by the Palomar Transient Facility. NASA says it was found in April 2010. Both pages say it is brighter than a nova but fainter than a supernova, and that it has so far defied classification. ESA says scientists have offered a number of possible explanations, including that a giant planet fell into its star, which NASA calls an intriguing suggestion.',
          'Both pages say Hubble’s measurements will let other telescopes locate the star later, after the afterglow of the outburst fades. That picture shows one side of the galaxy’s spiral arms in visible, infrared and ultraviolet light. ESA says it was entered in Hubble’s Hidden Treasures competition by Matej Novak.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 10.4. NASA says it takes a moderately sized telescope, and suggests May.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m99-galaxy-hubble.jpg', width: 1100, height: 909,
      alt: 'Part of a spiral galaxy filling the frame, with blue and white star clusters and pale gas along curving arms, and brown dust lanes between them.',
      caption: '<b data-k="photograph">A photograph in colours built from filters, some ultraviolet and infrared.</b> Part of Messier 99, from the Hubble Space Telescope, reduced in size. Credit: ESA/Hubble &amp; NASA. Acknowledgement: Matej Novak. CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M99', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-99/' },
      { label: 'ESA/Hubble, potw1223a: A bright spark in a nearby spiral galaxy', url: 'https://esahubble.org/images/potw1223a/' },
      { label: 'ESO, potw2123a: Grand designs', url: 'https://www.eso.org/public/images/potw2123a/' },
    ],
  },
  {
    id: 'messier-105',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 105',
    kind: 'Elliptical galaxy',
    summary: 'Messier 105 is an elliptical galaxy in the constellation Leo, 32 million light years away by NASA’s figure, found by Pierre Méchain in 1781.',
    lead: 'An elliptical galaxy that looked dead until Hubble found young stars in it.',
    constellation: 'Leo',
    m: 105,
    ly: 32000000,
    also: 'M105 Messier 105 NGC 3379 elliptical galaxy Leo Leo I group Méchain',
    cells: [
      { key: 'distance', value: 'About 32 million', unit: 'light years', note: 'NASA’s Messier catalogue figure. ESA/Hubble says about 30 million.' },
      { key: 'type', value: 'Elliptical galaxy', note: 'A smooth, rounded galaxy with little structure and older stars than a spiral.' },
      { key: 'found', label: 'Found', value: '1781', note: 'By Pierre Méchain. It was added to Messier’s catalogue in 1947, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 105, also catalogued as NGC 3379, is an elliptical galaxy in Leo, 32 million light years away by NASA’s figure and about 30 million by ESA/Hubble’s. Pierre Méchain found it in 1781, a few days after M95 and M96. NASA says it was not in Messier’s original catalogue and was added in 1947, after Helen S. Hogg found a letter by Méchain.',
          'NASA calls it the largest elliptical in the Messier catalogue that is not in the Virgo Cluster, and places it in the M96 group with M95 and M96. ESA calls it the brightest elliptical in the Leo I group.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'Stars near its centre move very rapidly, orbiting a supermassive black hole with an estimated mass of about 200 million Suns. ESA says the black hole makes the core shine far brighter than its surroundings, a system known as an active galactic nucleus.',
          'Hubble found young stars and star clusters in what was thought to be a dead galaxy. ESA says it is now thought to form roughly one Sun-like star every 10,000 years. ESA also says its closest neighbour is the lenticular galaxy NGC 3384, and that a ring of hydrogen gas encircles both, with star-forming activity spotted in it.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 10.2. NASA says a small telescope is enough, and that larger telescopes also show the fainter galaxies NGC 3384 and NGC 3389 nearby. April is best.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m105-galaxy-hubble.jpg', width: 1100, height: 1115,
      alt: 'A round, smooth, pale glow with a bright white centre, fading outwards, on a very dark background with a few faint specks.',
      caption: '<b data-k="photograph">A photograph in colours built from filters.</b> Messier 105, from the Hubble Space Telescope, reduced in size. Credit: ESA/Hubble &amp; NASA, C. Sarazin et al. CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M105', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-105/' },
      { label: 'ESA/Hubble, potw1901a: The heart of the Lion', url: 'https://esahubble.org/images/potw1901a/' },
    ],
  },
  {
    id: 'messier-107',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 107',
    kind: 'Globular cluster',
    summary: 'Messier 107 is a globular cluster of stars in the constellation Ophiuchus, 20,000 light years away, found by Pierre Méchain in 1782.',
    lead: 'A globular cluster that is not very dense, so its stars stand out one by one.',
    constellation: 'Ophiuchus',
    m: 107,
    ly: 20000,
    also: 'M107 Messier 107 NGC 6171 globular cluster Ophiuchus Méchain',
    cells: [
      { key: 'distance', value: '20,000', unit: 'light years', note: 'Both NASA and ESA/Hubble give this figure.' },
      { key: 'type', value: 'Globular cluster', note: 'A tight ball of very old stars held together by gravity.' },
      { key: 'found', label: 'Found', value: '1782', note: 'By Pierre Méchain, both NASA and ESA/Hubble say. William Herschel recorded it independently in 1783.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 107 is a globular cluster in Ophiuchus, 20,000 light years away; NASA and ESA/Hubble agree. Pierre Méchain found it in 1782, and William Herschel recorded it independently in 1783. ESA says Helen Sawyer Hogg added it to Messier’s catalogue in 1947.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'Both pages say it is not particularly dense, so its stars are not packed as tightly as in M53 or M54 and are easier to tell apart. Globular clusters hold hundreds of thousands of ancient stars that have shone for many billions of years, and both pages say their origin and effect are still somewhat unclear. NASA counts about 150 globular clusters in the Milky Way, and ESA more than 150.',
          'The picture combines visible and infrared exposures from the Wide Field Channel of the Advanced Camera for Surveys.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 8.9. NASA says a small telescope or binoculars show it, and suggests July.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m107-globular-cluster-hubble.jpg', width: 1100, height: 1123,
      alt: 'A loose ball of white and golden stars, denser at the centre, among scattered stars on a dark background.',
      caption: '<b data-k="photograph">A photograph in colours built from filters, some infrared.</b> Messier 107, from the Hubble Space Telescope, reduced in size. Credit: ESA/Hubble &amp; NASA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M107', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-107/' },
      { label: 'ESA/Hubble, potw1229a: An audience of stellar flashbulbs', url: 'https://esahubble.org/images/potw1229a/' },
    ],
  },
  {
    id: 'messier-110',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 110',
    kind: 'Dwarf elliptical galaxy',
    summary: 'Messier 110 is a dwarf elliptical galaxy in the constellation Andromeda, a satellite of the Andromeda Galaxy about 2.7 million light years away by NASA’s figure.',
    lead: 'A small elliptical companion of the Andromeda Galaxy that is not as dead as it looks.',
    constellation: 'Andromeda',
    m: 110,
    ly: 2700000,
    also: 'M110 Messier 110 NGC 205 dwarf elliptical galaxy Andromeda satellite Local Group',
    cells: [
      { key: 'distance', value: 'About 2.7 million', unit: 'light years', note: 'NASA’s Messier catalogue figure. ESA/Hubble’s data table says 3 million.' },
      { key: 'type', value: 'Dwarf elliptical galaxy', note: 'A small, smooth galaxy with no arms and mostly old stars.' },
      { key: 'found', label: 'Found', value: '1773', note: 'By Charles Messier, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 110 is a dwarf elliptical galaxy, a satellite of the Andromeda Galaxy (M31) and a member of the Local Group. NASA gives its distance as about 2.7 million light years and ESA/Hubble’s table as 3 million. Charles Messier found it in 1773, NASA says, and it holds about 10 billion stars and at least eight globular clusters.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'Elliptical galaxies are generally smooth, with no arms and no notable pockets of star formation, and are often called dead compared with spirals. ESA titled its picture “Not So Dead After All”: NASA says there is evidence of a population of young blue stars at the centre, and ESA that signs of young, blue stars hint it may not be so dead.',
          'The picture shows the whole galaxy, from the 0.9-metre telescope at Kitt Peak. NOIRLab says the marks near its centre are probably clouds of dust.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 8.0. NASA says it is fairly easy to spot with a telescope under dark skies, near the core of the Andromeda Galaxy. Small telescopes show a faint patch and larger ones an oval with a brighter core. November is best.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m110-galaxy-noirlab.jpg', width: 1100, height: 1222,
      alt: 'A smooth, pale oval glow with a small bright centre, standing upright among scattered stars.',
      caption: '<b data-k="photograph">A photograph.</b> Messier 110, from a ground-based telescope, cropped and reduced in size. Credit: NOIRLab/NSF/AURA. CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M110', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-110/' },
      { label: 'ESA/Hubble, potw1937a: Not So Dead After All', url: 'https://esahubble.org/images/potw1937a/' },
      { label: 'NOIRLab, noao-m110: M110, NGC 205', url: 'https://noirlab.edu/public/images/noao-m110/' },
    ],
  },
  {
    id: 'messier-61',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 61',
    kind: 'Spiral galaxy',
    summary: 'Messier 61 is a barred spiral galaxy in the constellation Virgo, 55 million light years away by NASA’s figure, found by Barnaba Oriani in 1779.',
    lead: 'A starburst spiral galaxy in which seven supernovae have been seen.',
    constellation: 'Virgo',
    m: 61,
    ly: 55000000,
    also: 'M61 Messier 61 NGC 4303 barred spiral galaxy Virgo cluster starburst Oriani',
    cells: [
      { key: 'distance', value: 'About 55 million', unit: 'light years', note: 'NASA’s Messier catalogue figure. ESA/Hubble says more than 52 million.' },
      { key: 'type', value: 'Barred spiral galaxy', note: 'A spiral galaxy with a bar of stars across its centre.' },
      { key: 'found', label: 'Found', value: '1779', note: 'By Barnaba Oriani, NASA says. Messier saw it the same night and took it for a comet.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 61 is a barred spiral galaxy in Virgo, 55 million light years away by NASA’s figure and more than 52 million by ESA/Hubble’s. NASA says it belongs to the Virgo Cluster. Barnaba Oriani found it in 1779, and Messier noticed it the same night but took it for a passing comet. ESA says it appears almost face-on.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'Both pages call it a starburst galaxy, with intense star formation and bright red patches in its arms. NASA says seven supernovae have been observed in it, the most of any Messier galaxy.',
          'An X-ray source at its heart leads astronomers to believe, NASA says, that it holds a supermassive black hole. ESA says the black hole is more than 5 million times the mass of the Sun. The ESA picture combines Hubble data with one band, hydrogen-alpha at 656 nanometres, from the FORS2 camera on ESO’s Very Large Telescope.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 10.2. NASA says it takes a moderately sized telescope, and suggests May.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m61-galaxy-hubble.jpg', width: 1100, height: 1073,
      alt: 'A nearly face-on spiral galaxy with a bright yellow core, red-brown dust lanes, blue star clusters and pink star-forming patches along its arms.',
      caption: '<b data-k="photograph">A photograph in colours built from filters, some ultraviolet.</b> Messier 61, from the Hubble Space Telescope, reduced in size. Credit: ESA/Hubble &amp; NASA, ESO, J. Lee and the PHANGS-HST Team. CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M61', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-61/' },
      { label: 'ESA/Hubble, potw2114a: Spiral Snapshot', url: 'https://esahubble.org/images/potw2114a/' },
    ],
  },
  {
    id: 'messier-79',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 79',
    kind: 'Globular cluster',
    summary: 'Messier 79 is a globular cluster of stars in the constellation Lepus, about 41,000 light years away by NASA’s figure, found by Pierre Méchain in 1780.',
    lead: 'A globular cluster that may have come to the Milky Way from a smaller galaxy.',
    constellation: 'Lepus',
    m: 79,
    ly: 41000,
    also: 'M79 Messier 79 NGC 1904 globular cluster Lepus Méchain Canis Major Dwarf',
    cells: [
      { key: 'distance', value: 'About 41,000', unit: 'light years', note: 'NASA’s Messier catalogue figure. ESA/Hubble says about 40,000.' },
      { key: 'type', value: 'Globular cluster', note: 'A tight ball of very old stars held together by gravity.' },
      { key: 'found', label: 'Found', value: '1780', note: 'By Pierre Méchain, both NASA and ESA/Hubble say.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 79, also catalogued as NGC 1904, is a globular cluster in Lepus, about 41,000 light years away by NASA’s figure and about 40,000 by ESA/Hubble’s. Pierre Méchain found it in 1780, and ESA says William Herschel resolved its stars about four years later. ESA gives about 150,000 stars and estimates its age at 11.7 billion years.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'NASA says it is one of two Messier globular clusters that the Milky Way might have taken from nearby galaxies, and that it may have come from the Canis Major Dwarf Galaxy. It is about 60,000 light years from the galactic centre, and NASA calls it one of few Milky Way globular clusters on the far side of the sky from the centre.',
          'NASA says it has blue stragglers, which astronomers suspect form from stellar mergers or from one star pulling material off a neighbour. ESA says most of the blue stars in its picture are ageing, helium-burning stars, and that the reddish stars are bright giants near the end of their lives.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is about 8. NASA says binoculars show its dense heart as a small fuzzy patch, at least a medium-sized telescope is needed to resolve its stars, and January is best.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m79-globular-cluster-hubble.jpg', width: 1100, height: 733,
      alt: 'A round ball of white stars, thickest at the centre, among orange, red and blue stars on a dark background.',
      caption: '<b data-k="photograph">A photograph in colours built from filters.</b> Messier 79, from the Hubble Space Telescope, reduced in size. Credit: NASA and ESA. Acknowledgement: S. Djorgovski (Caltech) and F. Ferraro (University of Bologna). CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M79', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-79/' },
      { label: 'ESA/Hubble, potw1751a: A snowstorm of stars', url: 'https://esahubble.org/images/potw1751a/' },
    ],
  },
  {
    id: 'messier-18',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 18',
    kind: 'Open cluster',
    summary: 'Messier 18 is a small, thinly populated open cluster in Sagittarius, about 5,000 light years away and only around 30 million years old.',
    lead: 'A sparse young cluster with fewer than two dozen stars.',
    constellation: 'Sagittarius',
    m: 18,
    ly: 5000,
    also: 'M18 Messier 18 NGC 6613 open cluster Sagittarius',
    cells: [
      { key: 'distance', value: 'About 5,000', unit: 'light years' },
      { key: 'type', value: 'Open cluster', note: 'A group of stars in the same part of the sky, loosely bound together.' },
      { key: 'seen', label: 'Age', value: 'About 30 million', unit: 'years', note: 'Young for a cluster. The Sun is about 4.6 billion years old.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 18 (NGC 6613) is an open cluster in the constellation Sagittarius, about 5,000 light years from us. It has fewer than two dozen member stars spread over a wide area, so astronomers call it a poor cluster. It is young, only around 30 million years old.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'The colours are close to true. The exposures were made in June 1996 through blue, visual and red filters with the Burrell Schmidt telescope of Case Western Reserve University, on Kitt Peak near Tucson in Arizona. It was taken at Kitt Peak, near Tucson, in Arizona, during the National Science Foundation’s Research Experiences for Undergraduates programme. The field is 22 arcminutes wide.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m18-noirlab.jpg', width: 1100, height: 1100,
      alt: 'A sparse scatter of white and blue-white stars of different brightness on a dark background, with no obvious centre.',
      caption: '<b data-k="photograph">A photograph.</b> Messier 18, from a ground-based telescope, reduced in size. Credit: Hillary Mathis, REU program/NOIRLab/NSF/AURA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NOIRLab, image noao-m18: M18', url: 'https://noirlab.edu/public/images/noao-m18/' },
    ],
  },
  {
    id: 'messier-19',
    checked: { what: 'Distance and size', on: '24 December 2026' },
    name: 'Messier 19',
    kind: 'Globular cluster',
    summary: 'Messier 19 is a globular cluster in Ophiuchus, over 28,000 light years away and one of the Messier globulars nearest the centre of the Milky Way.',
    lead: 'An elongated globular cluster that lies beyond the galactic centre.',
    constellation: 'Ophiuchus',
    m: 19,
    ly: 28000,
    also: 'M19 Messier 19 NGC 6273 globular cluster Ophiuchus',
    cells: [
      { key: 'distance', value: 'Over 28,000', unit: 'light years' },
      { key: 'size', value: 'About 65', unit: 'light years across', note: 'Along its long axis. It is one of the most elongated globular clusters.' },
      { key: 'type', value: 'Globular cluster', note: 'One of the oldest, densest and most populous kinds of star cluster in the Milky Way.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 19 (NGC 6273) is a globular cluster in Ophiuchus, about nine degrees north of the plane of the Milky Way. It lies a little to the west of the direction of the galactic centre, but on the far side of it. That puts it over 28,000 light years from us and a little over 5,000 light years from the centre, one of the closest Messier globulars to it.',
          'It is moving away from us at 146 kilometres per second. Of the Messier globulars it is one of the most elongated, about 65 light years along its long axis. Its brightest stars shine at magnitude 14.8, and the whole cluster at magnitude 6.8, bright enough to find with binoculars.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'Because it lies near the plane and the middle of the Galaxy, a faint haze of dust sits behind it and it appears among a crowd of stars.',
          'The stars of a globular cluster formed together, so they are all about the same age. In M19 that is around 13 billion years, among the oldest stars in the Galaxy. They are also all at nearly the same distance from us, which makes a globular cluster a good place to study how stars age.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m19-noirlab.jpg', width: 1100, height: 1073,
      alt: 'A dense, slightly oval ball of white and golden stars, brightest at the centre, in a crowded field of fainter stars.',
      caption: '<b data-k="photograph">A photograph.</b> Messier 19, from a ground-based telescope, reduced in size. Credit: NOIRLab/NSF/AURA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NOIRLab, image noao-m19: M19', url: 'https://noirlab.edu/public/images/noao-m19/' },
    ],
  },
  {
    id: 'messier-23',
    checked: { what: 'Distance and size', on: '24 December 2026' },
    name: 'Messier 23',
    kind: 'Open cluster',
    summary: 'Messier 23 is a bright, rich star cluster in Sagittarius, some 2,200 light years away and over 200 million years old.',
    lead: 'A large cluster in the Milky Way’s plane, with dust hiding stars behind it.',
    constellation: 'Sagittarius',
    m: 23,
    ly: 2200,
    also: 'M23 Messier 23 NGC 6494 open cluster Sagittarius',
    cells: [
      { key: 'distance', value: 'About 2,200', unit: 'light years' },
      { key: 'size', value: 'About 20', unit: 'light years across', note: 'About 30 arcminutes on the sky.' },
      { key: 'type', value: 'Open cluster', note: 'A group of stars in the same part of the sky, loosely bound together.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 23 (NGC 6494) is a bright, rich cluster in Sagittarius. It is some 2,200 light years away and about 20 light years across, which is around 30 arcminutes of sky. It is more than 200 million years old, and its outline is irregular.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'The cluster lies in the plane of the Milky Way, where dust dims and reddens the starlight behind it. In this picture you can see black patches where dust hides the more distant stars. The bright star at upper right is in front of the cluster.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'Six exposures in blue, visual and red filters make up this picture, taken in July 1995 with the Burrell Schmidt telescope of Case Western Reserve University on Kitt Peak. It was taken at Kitt Peak, near Tucson, in Arizona, during the National Science Foundation’s Research Experiences for Undergraduates programme. It covers 35 arcminutes.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m23-noirlab.jpg', width: 1100, height: 1100,
      alt: 'A rich, uneven scatter of white and blue-white stars with dark patches where dust blocks the light, and one bright star at upper right.',
      caption: '<b data-k="photograph">A photograph.</b> Messier 23, from a ground-based telescope, reduced in size. Credit: N.A.Sharp, REU program/NOIRLab/NSF/AURA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NOIRLab, image noao-m23: M23', url: 'https://noirlab.edu/public/images/noao-m23/' },
    ],
  },
  {
    id: 'messier-26',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 26',
    kind: 'Open cluster',
    summary: 'Messier 26 is a fairly compact open cluster in Scutum, about 5,000 light years away and around 90 million years old.',
    lead: 'A compact cluster set against a very crowded part of the Milky Way.',
    constellation: 'Scutum',
    m: 26,
    ly: 5000,
    also: 'M26 Messier 26 NGC 6694 open cluster Scutum',
    cells: [
      { key: 'distance', value: 'About 5,000', unit: 'light years' },
      { key: 'type', value: 'Open cluster', note: 'A group of stars in the same part of the sky, loosely bound together.' },
      { key: 'seen', label: 'Age', value: 'Around 90 million', unit: 'years' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 26 (NGC 6694) is an open cluster in the constellation Scutum. It is about 5,000 light years away and around 90 million years old. The cluster is fairly compact, and in a deep picture like this it has to stand out against a thick field of Milky Way stars behind it.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'The colours are close to true. The exposures were made in June 1996 through blue, visual and red filters with the Burrell Schmidt telescope of Case Western Reserve University, on Kitt Peak. It was taken at Kitt Peak, near Tucson, in Arizona, during the National Science Foundation’s Research Experiences for Undergraduates programme. The field is 23.7 arcminutes wide.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m26-noirlab.jpg', width: 1100, height: 1100,
      alt: 'A modest knot of white and blue-white stars against a dense, uneven carpet of fainter Milky Way stars.',
      caption: '<b data-k="photograph">A photograph.</b> Messier 26, from a ground-based telescope, reduced in size. Credit: Hillary Mathis, Vanessa Harvey, REU program/NOIRLab/NSF/AURA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NOIRLab, image noao-m26: M26', url: 'https://noirlab.edu/public/images/noao-m26/' },
    ],
  },
  {
    id: 'messier-29',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 29',
    kind: 'Open cluster',
    summary: 'Messier 29 is an open cluster in Cygnus, between 4,000 and 6,000 light years away, dimmed by dust.',
    lead: 'A coarse cluster in a crowded part of the Milky Way whose distance is uncertain.',
    constellation: 'Cygnus',
    m: 29,
    ly: 5000,
    also: 'M29 Messier 29 NGC 6913 open cluster Cygnus',
    cells: [
      { key: 'distance', value: '4,000 to 6,000', unit: 'light years', note: 'The range is wide because the dust in the way is strong and not well measured.' },
      { key: 'type', value: 'Open cluster', note: 'A group of stars in the same part of the sky, loosely bound together.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 29 (NGC 6913) is an open cluster in Cygnus. It lies in a crowded stretch of the Milky Way, and its stars are more widely spaced than in some other clusters.',
          'Nobody knows its distance exactly. It could be anywhere from 4,000 to 6,000 light years away, because dust between us and the cluster dims it by an amount that is not well measured. Without that dust it would look several times brighter.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'The picture combines sixteen frames taken with the 2.1-metre telescope at Kitt Peak on the night of 18 to 19 June 2003. Its colours are close to true.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m29-noirlab.jpg', width: 1100, height: 1100,
      alt: 'A loose group of bright white and blue-white stars at the centre of a field of fainter stars.',
      caption: '<b data-k="photograph">A photograph.</b> Messier 29, from a ground-based telescope, reduced in size. Credit: Hillary Mathis/NOIRLab/NSF/AURA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NOIRLab, image noao-m29: M29', url: 'https://noirlab.edu/public/images/noao-m29/' },
    ],
  },
  {
    id: 'messier-34',
    checked: { what: 'Distance and size', on: '24 December 2026' },
    name: 'Messier 34',
    kind: 'Open cluster',
    summary: 'Messier 34 is an open cluster in Perseus, 1,400 light years away, with about a hundred stars.',
    lead: 'A cluster of about a hundred stars that you can see without a telescope in good conditions.',
    constellation: 'Perseus',
    m: 34,
    ly: 1400,
    also: 'M34 Messier 34 NGC 1039 open cluster Perseus',
    cells: [
      { key: 'distance', value: '1,400', unit: 'light years' },
      { key: 'size', value: 'About a dozen', unit: 'light years across' },
      { key: 'type', value: 'Open cluster', note: 'A group of stars in the same part of the sky, loosely bound together.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 34 (NGC 1039) is an open cluster in the direction of Perseus, 1,400 light years away. It holds about a hundred stars in a region around a dozen light years across. Under good conditions you can see it without a telescope.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'The colours are close to true. The exposures were made in July 1996 through blue, visual and red filters with the Burrell Schmidt telescope of Case Western Reserve University, on Kitt Peak. It was taken at Kitt Peak, near Tucson, in Arizona, during the National Science Foundation’s Research Experiences for Undergraduates programme. The field is 34.6 arcminutes wide.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m34-noirlab.jpg', width: 1100, height: 1100,
      alt: 'A broad, loose scatter of bright white and blue-white stars of many brightnesses, spread across the whole frame.',
      caption: '<b data-k="photograph">A photograph.</b> Messier 34, from a ground-based telescope, reduced in size. Credit: REU program/NOIRLab/NSF/AURA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NOIRLab, image noao-m34: M34', url: 'https://noirlab.edu/public/images/noao-m34/' },
    ],
  },
  {
    id: 'messier-35',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 35',
    kind: 'Open cluster',
    summary: 'Messier 35 is an open cluster in Gemini, about 2,800 light years away and some 110 million years old, with a fainter, compact neighbour, NGC 2158.',
    lead: 'A cluster of a couple of hundred stars that is visible without a telescope in good conditions.',
    constellation: 'Gemini',
    m: 35,
    ly: 2800,
    also: 'M35 Messier 35 NGC 2168 NGC 2158 open cluster Gemini',
    cells: [
      { key: 'distance', value: 'About 2,800', unit: 'light years' },
      { key: 'type', value: 'Open cluster', note: 'A group of stars in the same part of the sky, loosely bound together.' },
      { key: 'seen', label: 'Age', value: 'Some 110 million', unit: 'years' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 35 is an open cluster in the constellation Gemini, with a couple of hundred stars. In good conditions you can see it without a telescope. It is about 2,800 light years away and some 110 million years old.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'Just south-west of M35, at lower right in the picture, lies NGC 2158. It is fainter and more compact, and it is hard to see in a small telescope, but it shows up clearly in a long exposure from a good mountain site like this one.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'Twelve exposures in blue, visual and red filters went into this picture, taken in January 1997 with the Burrell Schmidt telescope of Case Western Reserve University on Kitt Peak. Its colours are close to true.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m35-noirlab.jpg', width: 1100, height: 943,
      alt: 'A large, rich scatter of bright blue-white stars, with a small, dense knot of fainter stars near the lower right.',
      caption: '<b data-k="photograph">A photograph.</b> Messier 35, from a ground-based telescope, reduced in size. Credit: N.A.Sharp/NOIRLab/NSF/AURA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NOIRLab, image noao-m35: M35', url: 'https://noirlab.edu/public/images/noao-m35/' },
    ],
  },
  {
    id: 'messier-36',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 36',
    kind: 'Open cluster',
    summary: 'Messier 36 is an open cluster in Auriga, about 4,000 light years away, much younger than its neighbours M37 and M38 and with no evolved red giants.',
    lead: 'One of three bright Auriga clusters, and a good deal younger than the other two.',
    constellation: 'Auriga',
    m: 36,
    ly: 4000,
    also: 'M36 Messier 36 NGC 1960 open cluster Auriga',
    cells: [
      { key: 'distance', value: 'About 4,000', unit: 'light years', note: 'M37 and M38 lie at similar distances.' },
      { key: 'type', value: 'Open cluster', note: 'A group of stars in the same part of the sky, loosely bound together.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 36 (NGC 1960) is one of three bright open clusters in the southern part of Auriga. The other two are M37 and M38. All three are about 4,000 light years away.',
          'M36 is considerably younger than the other two. It has no red giants, which are stars that have swollen late in life.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'This colour picture combines CCD exposures taken in January 1997 with the 0.9-metre telescope at Kitt Peak, near Tucson in Arizona. The field is 20.4 arcminutes wide.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m36-noirlab.jpg', width: 1100, height: 1100,
      alt: 'A compact group of bright blue-white stars, with fainter stars scattered around it on a dark background.',
      caption: '<b data-k="photograph">A photograph in colours built from filters.</b> Messier 36, from a ground-based telescope, reduced in size. Credit: NOIRLab/NSF/AURA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NOIRLab, image noao-m36: M36', url: 'https://noirlab.edu/public/images/noao-m36/' },
    ],
  },
  {
    id: 'messier-37',
    checked: { what: 'Distance and size', on: '24 December 2026' },
    name: 'Messier 37',
    kind: 'Open cluster',
    summary: 'Messier 37 is an open cluster in Auriga, about 4,600 light years away, with some 200 stars across 27 light years; it is the richest of three in the region.',
    lead: 'The brightest and richest of the three Auriga clusters.',
    constellation: 'Auriga',
    m: 37,
    ly: 4600,
    also: 'M37 Messier 37 NGC 2099 open cluster Auriga',
    cells: [
      { key: 'distance', value: 'About 4,600', unit: 'light years' },
      { key: 'size', value: '27', unit: 'light years across' },
      { key: 'type', value: 'Open cluster', note: 'A group of stars in the same part of the sky, loosely bound together.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 37 (NGC 2099) is an open cluster in Auriga. It has around 200 stars across a width of 27 light years and lies some 4,600 light years away. Of the three clusters in this part of the sky, M36, M37 and M38, it is the brightest and the richest.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'This colour picture combines CCD exposures taken in December 1994 with the 0.9-metre telescope at Kitt Peak, near Tucson in Arizona. The field is 14.2 by 11.3 arcminutes.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m37-noirlab.jpg', width: 1100, height: 880,
      alt: 'A dense, rich cluster of many fine white and golden stars, concentrated at the centre of the frame.',
      caption: '<b data-k="photograph">A photograph in colours built from filters.</b> Messier 37, from a ground-based telescope, reduced in size. Credit: NOIRLab/NSF/AURA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NOIRLab, image noao-m37: M37', url: 'https://noirlab.edu/public/images/noao-m37/' },
    ],
  },
  {
    id: 'messier-38',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 38',
    kind: 'Open cluster',
    summary: 'Messier 38 is an open cluster in Auriga, a little over 4,000 light years away and about 200 million years old.',
    lead: 'A middle-aged cluster whose brightest stars some people see as a slanting cross or the Greek letter pi.',
    constellation: 'Auriga',
    m: 38,
    ly: 4000,
    also: 'M38 Messier 38 NGC 1912 open cluster Auriga',
    cells: [
      { key: 'distance', value: 'Somewhat over 4,000', unit: 'light years' },
      { key: 'type', value: 'Open cluster', note: 'A group of stars in the same part of the sky, loosely bound together.' },
      { key: 'seen', label: 'Age', value: 'About 200 million', unit: 'years', note: 'Intermediate age.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 38 (NGC 1912) is an open cluster in Auriga, a little over 4,000 light years away. It is about 200 million years old, which makes it middle-aged for a cluster. It lies near M36 and M37 on the sky. Others had found it before Messier put it on his list.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'Some observers see its brightest stars as a slanting cross, or as the Greek letter pi.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'Twelve exposures in blue, visual and red filters went into this picture, taken in January 1997 with the Burrell Schmidt telescope of Case Western Reserve University on Kitt Peak. Its colours are close to true, and the field is 47.4 arcminutes wide.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m38-noirlab.jpg', width: 1100, height: 1100,
      alt: 'A wide scatter of white and golden stars, with the brightest forming a loose slanting cross at the centre.',
      caption: '<b data-k="photograph">A photograph.</b> Messier 38, from a ground-based telescope, reduced in size. Credit: NOIRLab/NSF/AURA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NOIRLab, image noao-m38: M38', url: 'https://noirlab.edu/public/images/noao-m38/' },
    ],
  },
  {
    id: 'messier-39',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 39',
    kind: 'Open cluster',
    summary: 'Messier 39 is a loose open cluster in Cygnus, about 800 light years away, with around 30 members.',
    lead: 'A loose cluster with widely spaced stars, quite close to us.',
    constellation: 'Cygnus',
    m: 39,
    ly: 800,
    also: 'M39 Messier 39 NGC 7092 open cluster Cygnus',
    cells: [
      { key: 'distance', value: 'About 800', unit: 'light years', note: 'Quite close to Earth.' },
      { key: 'type', value: 'Open cluster', note: 'A group of stars in the same part of the sky, loosely bound together.' },
      { key: 'seen', label: 'Age', value: 'Two to three hundred million', unit: 'years' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 39 (NGC 7092) is an open cluster in Cygnus. Its stars are loosely and widely spaced. It is about 800 light years away, which is close for a cluster, and it has around 30 members. It is two to three hundred million years old.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'This picture combines 33 frames taken on the night of 15 September 2003 with the Mosaic camera on the WIYN 0.9-metre telescope at Kitt Peak. The camera has eight separate detectors, so the telescope was nudged a little between exposures to fill the gaps between them.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m39-noirlab.jpg', width: 1100, height: 1100,
      alt: 'A sparse, wide scatter of bright white and blue-white stars of varied brightness across a dark field.',
      caption: '<b data-k="photograph">A photograph in colours built from filters.</b> Messier 39, from a ground-based telescope, reduced in size. Credit: WIYN/KPNO/NOIRLab/NSF/AURA/H. Schweiker. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NOIRLab, image noao-m39: M39', url: 'https://noirlab.edu/public/images/noao-m39/' },
    ],
  },
  {
    id: 'messier-46',
    checked: { what: 'Distance and size', on: '24 December 2026' },
    name: 'Messier 46',
    kind: 'Open cluster',
    summary: 'Messier 46 is a rich open cluster in Puppis, 5,400 light years away, with a planetary nebula, NGC 2438, that is almost certainly not a true member.',
    lead: 'A rich cluster with over 150 bright stars, and a planetary nebula that is probably in front of it.',
    constellation: 'Puppis',
    m: 46,
    ly: 5400,
    also: 'M46 Messier 46 NGC 2437 NGC 2438 open cluster Puppis planetary nebula OH231.8+4.2',
    cells: [
      { key: 'distance', value: '5,400', unit: 'light years' },
      { key: 'size', value: 'About 30', unit: 'light years across', note: '28 arcminutes on the sky.' },
      { key: 'type', value: 'Open cluster', note: 'A group of stars in the same part of the sky, loosely bound together.' },
      { key: 'seen', label: 'Age', value: 'Probably around 300 million', unit: 'years' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 46 (NGC 2437) is a rich open cluster in Puppis. It is 5,400 light years away and spans 28 arcminutes, which is about 30 light years. It has over 150 bright stars and perhaps more than 500 in all. Its age is probably around 300 million years.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'On the cluster’s northern edge, up and to the left of centre, sits a planetary nebula, NGC 2438. It looks like part of the cluster but almost certainly is not. It moves at a different speed, and its distance is only a little over half that of M46, so it lies in front.',
          'Just to its left is a strikingly red object. This is not a flaw in the camera. It is a nebula of the kind called protoplanetary, named OH231.8+4.2 and also catalogued as IRAS 07399-1435, and it is closer to us than NGC 2438. Most of its material was shed by an ageing star at its centre. It has two lobes that are still expanding, and they shine both by their own glow and by reflected light.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'The colours are close to true. Eleven exposures in blue, visual and red filters make up the picture, taken with the Burrell Schmidt telescope of Case Western Reserve University on Kitt Peak.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m46-noirlab.jpg', width: 1100, height: 1100,
      alt: 'A rich field of white and blue-white stars with a small ring-shaped nebula at upper left of centre and a small red patch beside it.',
      caption: '<b data-k="photograph">A photograph.</b> Messier 46, from a ground-based telescope, reduced in size. Credit: N.A.Sharp/NOIRLab/NSF/AURA. CC BY 4.0.',
    },
    lessons: ['star-clusters', 'nebulae-and-star-birth'],
    sources: [
      { label: 'NOIRLab, image noao-m46: M46', url: 'https://noirlab.edu/public/images/noao-m46/' },
    ],
  },
  {
    id: 'messier-47',
    checked: { what: 'Distance and size', on: '24 December 2026' },
    name: 'Messier 47',
    kind: 'Open cluster',
    summary: 'Messier 47 is a bright, coarse open cluster of some 50 stars in Puppis, about 1,600 light years away.',
    lead: 'A bright, coarse cluster that a keen eye can just see as a faint smudge from a dark site.',
    constellation: 'Puppis',
    m: 47,
    ly: 1600,
    also: 'M47 Messier 47 NGC 2422 open cluster Puppis',
    cells: [
      { key: 'distance', value: 'About 1,600', unit: 'light years' },
      { key: 'size', value: 'About 14', unit: 'light years across', note: 'About 30 arcminutes, the size of the full Moon.' },
      { key: 'type', value: 'Open cluster', note: 'A group of stars in the same part of the sky, loosely bound together.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 47 (NGC 2422) is an open cluster in Puppis with some 50 bright stars. Several observers knew of it before Messier found it for himself. From a good dark site a well-practised eye can just see it as a dim, fuzzy spot.',
          'It is about 1,600 light years away. On the sky it covers about as much as the full Moon, 30 arcminutes, which is some 14 light years.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'The colours are close to true. Fifteen exposures in blue, visual and red filters make up the picture, taken in January 1997 with the Burrell Schmidt telescope of Case Western Reserve University on Kitt Peak. The field is 40.6 arcminutes wide.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m47-noirlab.jpg', width: 1100, height: 1100,
      alt: 'A coarse scatter of bright white and blue-white stars, with a few orange ones, in the middle of a dark field.',
      caption: '<b data-k="photograph">A photograph.</b> Messier 47, from a ground-based telescope, reduced in size. Credit: NOIRLab/NSF/AURA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NOIRLab, image noao-m47: M47', url: 'https://noirlab.edu/public/images/noao-m47/' },
    ],
  },
  {
    id: 'messier-48',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 48',
    kind: 'Open cluster',
    summary: 'Messier 48 is an open cluster in Hydra, 1,500 light years away and about 300 million years old, that went unidentified until the 1950s because of an error in Messier’s published position.',
    lead: 'A cluster that was lost to astronomers for generations because its published position was five degrees out.',
    constellation: 'Hydra',
    m: 48,
    ly: 1500,
    also: 'M48 Messier 48 NGC 2548 open cluster Hydra lost Messier object',
    cells: [
      { key: 'distance', value: '1,500', unit: 'light years' },
      { key: 'type', value: 'Open cluster', note: 'A group of stars in the same part of the sky, loosely bound together.' },
      { key: 'seen', label: 'Age', value: 'About 300 million', unit: 'years' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 48 (NGC 2548) is an open cluster in Hydra. It is 1,500 light years away and about 300 million years old. It holds close to a hundred stars spread across a wide patch of sky, and in good conditions you can see it without a telescope.',
        ],
      },
      {
        title: 'A lost object',
        paras: [
          'Messier’s published position for M48 was five degrees wrong, so astronomers could not match any cluster to it until the 1950s. That makes it perhaps the most missing of all the missing Messier objects.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'The colours are close to true. Twelve exposures in blue, visual and red filters make up the picture, taken in January 1997 with the Burrell Schmidt telescope of Case Western Reserve University on Kitt Peak. The field is 40.6 arcminutes wide.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m48-noirlab.jpg', width: 1100, height: 1100,
      alt: 'A broad, loose scatter of white and blue-white stars of many brightnesses, with a slightly denser middle.',
      caption: '<b data-k="photograph">A photograph.</b> Messier 48, from a ground-based telescope, reduced in size. Credit: NOIRLab/NSF/AURA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NOIRLab, image noao-m48: M48', url: 'https://noirlab.edu/public/images/noao-m48/' },
    ],
  },
  {
    id: 'messier-50',
    checked: { what: 'Distance and size', on: '24 December 2026' },
    name: 'Messier 50',
    kind: 'Open cluster',
    summary: 'Messier 50 is an open cluster in Monoceros, about 3,000 light years away and around 20 light years across.',
    lead: 'A modest cluster of perhaps a couple of hundred stars that some see as heart-shaped.',
    constellation: 'Monoceros',
    m: 50,
    ly: 3000,
    also: 'M50 Messier 50 NGC 2323 open cluster Monoceros',
    cells: [
      { key: 'distance', value: 'About 3,000', unit: 'light years' },
      { key: 'size', value: 'Around 20', unit: 'light years across' },
      { key: 'type', value: 'Open cluster', note: 'A group of stars in the same part of the sky, loosely bound together.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 50 (NGC 2323) is an open cluster in Monoceros. It has perhaps a couple of hundred stars in a space around 20 light years wide, and is about 3,000 light years away. Some observers see it as heart-shaped.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'The colours are close to true. Twelve exposures in blue, visual and red filters make up the picture, taken in September 1997 with the Burrell Schmidt telescope of Case Western Reserve University on Kitt Peak.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m50-noirlab.jpg', width: 1100, height: 1100,
      alt: 'A compact, rounded group of many white and blue-white stars against a field of fainter stars.',
      caption: '<b data-k="photograph">A photograph.</b> Messier 50, from a ground-based telescope, reduced in size. Credit: NOIRLab/NSF/AURA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NOIRLab, image noao-m50: M50', url: 'https://noirlab.edu/public/images/noao-m50/' },
    ],
  },
  {
    id: 'messier-52',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 52',
    kind: 'Open cluster',
    summary: 'Messier 52 is an open cluster in Cassiopeia, about 7,000 light years away, close on the sky to the Bubble Nebula.',
    lead: 'A distant cluster; the bright reddish star just right of centre is not a member.',
    constellation: 'Cassiopeia',
    m: 52,
    ly: 7000,
    also: 'M52 Messier 52 NGC 7654 open cluster Cassiopeia Bubble Nebula',
    cells: [
      { key: 'distance', value: 'About 7,000', unit: 'light years' },
      { key: 'type', value: 'Open cluster', note: 'A group of stars in the same part of the sky, loosely bound together.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 52 (NGC 7654) is an open cluster in Cassiopeia, about 7,000 light years away. The Bubble Nebula lies close by on the sky. The bright reddish star just right of the middle of this picture is not part of the cluster.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'The picture combines CCD exposures in red, green and blue light, taken at Kitt Peak near Tucson with the Burrell Schmidt telescope of Case Western Reserve University.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m52-noirlab.jpg', width: 1024, height: 683,
      alt: 'A dense cluster of white and blue-white stars with one conspicuous orange-red star just right of centre.',
      caption: '<b data-k="photograph">A photograph in colours built from filters.</b> Messier 52, from a ground-based telescope, reduced in size. Credit: NOIRLab/NSF/AURA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NOIRLab, image noao-m52: M52', url: 'https://noirlab.edu/public/images/noao-m52/' },
    ],
  },
  {
    id: 'messier-55',
    checked: { what: 'Distance and size', on: '24 December 2026' },
    name: 'Messier 55',
    kind: 'Globular cluster',
    summary: 'Messier 55 is a globular cluster in Sagittarius, about 18,000 light years away and 100 light years across, large on the sky and very loose.',
    lead: 'A globular cluster so loose that it hardly looks like one.',
    constellation: 'Sagittarius',
    m: 55,
    ly: 18000,
    also: 'M55 Messier 55 NGC 6809 globular cluster Sagittarius',
    cells: [
      { key: 'distance', value: 'About 18,000', unit: 'light years' },
      { key: 'size', value: 'About 100', unit: 'light years across', note: 'About two thirds of the Moon’s width on the sky.' },
      { key: 'type', value: 'Globular cluster', note: 'A ball of stars held together by gravity.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 55 (NGC 6809) is a globular cluster in Sagittarius, about 18,000 light years away and 100 light years across. On the sky it is large, about two thirds the width of the Moon. Its stars are so loosely gathered that it hardly looks like a globular cluster at all.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'This composite was made from exposures taken in June 1996 with the Burrell Schmidt telescope of Case Western Reserve University, as part of the National Science Foundation’s Research Experiences for Undergraduates programme at Kitt Peak.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m55-noirlab.jpg', width: 1100, height: 1100,
      alt: 'A loose, round swarm of white and golden stars, thinning gradually from the centre outwards.',
      caption: '<b data-k="photograph">A photograph.</b> Messier 55, from a ground-based telescope, reduced in size. Credit: Hillary Mathis, REU Program/NOIRLab/NSF/AURA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NOIRLab, image noao-m55: M55', url: 'https://noirlab.edu/public/images/noao-m55/' },
    ],
  },
  {
    id: 'messier-58',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 58',
    kind: 'Spiral galaxy',
    summary: 'Messier 58 is a barred spiral galaxy in Virgo, a member of the Virgo Cluster about 60 million light years away.',
    lead: 'A spiral galaxy with a weak bar, classed by some between plain and barred spirals.',
    constellation: 'Virgo',
    m: 58,
    ly: 60000000,
    also: 'M58 Messier 58 NGC 4579 spiral galaxy Virgo cluster',
    cells: [
      { key: 'distance', value: 'About 60', unit: 'million light years', note: 'The distance of the Virgo Cluster.' },
      { key: 'type', value: 'Spiral galaxy', note: 'A flat, turning disc of stars with arms and a bright centre.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 58 (NGC 4579) is a spiral galaxy in Virgo, listed as type SBc. Its bar is not strong, so some astronomers place it between ordinary and barred spirals.',
          'It belongs to the Virgo Cluster, the biggest galaxy cluster in our local supercluster, about 60 million light years away. The Messier galaxies in the cluster are M49, M59, M60, M61, M84, M85, M86, M87, M88, M89, M90, M91, M98, M99 and M100.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'This CCD composite was taken in April 1998 with the 0.9-metre telescope at Kitt Peak.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m58-noirlab.jpg', width: 1100, height: 1100,
      alt: 'A spiral galaxy seen at a slant, with a bright yellow-white centre, a faint bar and loose bluish arms on a dark background.',
      caption: '<b data-k="photograph">A photograph.</b> Messier 58, from a ground-based telescope, reduced in size. Credit: NOIRLab/NSF/AURA. CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NOIRLab, image noao-m58: M58', url: 'https://noirlab.edu/public/images/noao-m58/' },
    ],
  },
  {
    id: 'messier-73',
    name: 'Messier 73',
    kind: 'Open cluster',
    summary: 'Messier 73 is four bright stars in Aquarius that may be a sparse open cluster or only a chance alignment.',
    lead: 'A minor Messier object that nobody has settled as a real cluster.',
    constellation: 'Aquarius',
    m: 73,
    also: 'M73 Messier 73 NGC 6994 open cluster asterism Aquarius',
    cells: [
      { key: 'type', value: 'Open cluster or asterism', note: 'An asterism is a chance pattern of stars that are not really related.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 73 (NGC 6994) is a small group of four bright stars in Aquarius with little else around them. Messier’s early telescope probably showed it as a faint smudge, which is likely why he listed it.',
        ],
      },
      {
        title: 'Is it a cluster?',
        paras: [
          'Some people think the four stars are unrelated and only line up by chance, which astronomers call an asterism. Others think they may be a real group, though a very sparse one. Little research has gone into settling it.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'This picture was taken in July 1997 with the 0.9-metre telescope at Kitt Peak, as part of the National Science Foundation’s Research Experiences for Undergraduates programme.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m73-noirlab.jpg', width: 1100, height: 1100,
      alt: 'Four bright white stars in a small cluster at the centre of a field of fainter stars.',
      caption: '<b data-k="photograph">A photograph.</b> Messier 73, from a ground-based telescope, reduced in size. Credit: REU program/NOIRLab/NSF/AURA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NOIRLab, image noao-m73: M73', url: 'https://noirlab.edu/public/images/noao-m73/' },
    ],
  },
  {
    id: 'messier-78',
    checked: { what: 'Distance', on: '25 December 2026', by: 'the 2017 paper' },
    name: 'Messier 78',
    kind: 'Reflection nebula',
    summary: 'Messier 78 is the brightest diffuse reflection nebula in the sky, about 1,300 light years away and around 3 light years across, in the Orion complex.',
    lead: 'The brightest reflection nebula in the sky, part of Orion’s star-forming region.',
    constellation: 'Orion',
    m: 78,
    ly: 1300,
    also: 'M78 Messier 78 NGC 2068 reflection nebula Orion',
    cells: [
      { key: 'distance', value: 'About 1,300', unit: 'light years', note: 'Young stars in it are 388 ± 10 parsecs away, about 1,265 light years (Kounkel and others 2017, from radio positions). NASA’s and NOIRLab’s pages say about 1,600.' },
      { key: 'size', value: 'Around 3', unit: 'light years across', note: 'NOIRLab gives around 4 at the older distance of 1,600 light years. At this distance that is a little over 3.' },
      { key: 'type', value: 'Reflection nebula', note: 'A cloud of dust that shines by reflecting the light of nearby stars.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 78 (NGC 2068) is a cloud of dust that shines by reflecting the light of nearby stars. It is the brightest nebula of this kind in the sky. It lies about 1,300 light years away, as far as the Orion Nebula, and is around 3 light years across.',
          'It is part of the Orion complex, a large region of gas and dust where stars are forming.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'The picture below was taken in 2006 with the Mosaic camera on the 4-metre Mayall telescope at Kitt Peak.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m78-noirlab.jpg', width: 1100, height: 1117,
      alt: 'A bluish cloud of dust glowing around bright stars, with dark dust lanes threading across it and a rich field of stars around.',
      caption: '<b data-k="photograph">A photograph in colours built from filters.</b> Messier 78, from a ground-based telescope, reduced in size. Credit: T. A. Rector/University of Alaska Anchorage, H. Schweiker/WIYN and NOIRLab/NSF/AURA. CC BY 4.0.',
    },
    lessons: ['nebulae-and-star-birth'],
    sources: [
      { label: 'Kounkel and others 2017, GOBELINS survey (arXiv 1609.04041)', url: 'https://arxiv.org/abs/1609.04041' },
      { label: 'NOIRLab, image noao-m78: M78', url: 'https://noirlab.edu/public/images/noao-m78/' },
    ],
  },
  {
    id: 'messier-80',
    checked: { what: 'Distance and size', on: '24 December 2026' },
    name: 'Messier 80',
    kind: 'Globular cluster',
    summary: 'Messier 80 is a globular cluster in Scorpius, over 27,000 light years away and one of the densest, with several hundred thousand stars.',
    lead: 'In 1860 a new star flared up inside this tightly packed ball of stars, and faded again. Hubble helped to find the burnt-out star that did it.',
    constellation: 'Scorpius',
    m: 80,
    ly: 27000,
    also: 'M80 Messier 80 NGC 6093 globular cluster Scorpius',
    cells: [
      { key: 'distance', value: 'Over 27,000', unit: 'light years' },
      { key: 'size', value: 'Around 70', unit: 'light years across' },
      { key: 'type', value: 'Globular cluster', note: 'A tight ball of very old stars held together by gravity.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 80 (NGC 6093) is a globular cluster in Scorpius, over 27,000 light years away. It is one of the densest of its kind: several hundred thousand stars sit within a width of around seventy light years.',
        ],
      },
      {
        title: 'The star that flared in 1860',
        paras: [
          'In 1860 a nova was seen in Messier 80. A nova happens when a white dwarf, the burnt-out core of a star, draws hydrogen off a close companion until the hydrogen on its surface explodes. NASA says Hubble’s ultraviolet pictures helped astronomers find the hot, faint star that was left.',
          'NASA also says it holds more than twice as many blue stragglers, stars that look too young for their cluster, as the other globular clusters Hubble has surveyed.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'This is a Hubble picture. The bright orange stars are red giants: stars about as heavy as the Sun that are near the end of their lives.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m80-globular-cluster-hubble.jpg', width: 1100, height: 1047,
      alt: 'A dense ball of thousands of white stars, brilliant at the centre, sprinkled with bright orange ones.',
      caption: '<b data-k="photograph">A photograph.</b> Messier 80, from the Hubble Space Telescope, cropped and reduced in size. Credit: The Hubble Heritage Team (AURA/STScI/NASA/ESA). CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble’s Messier catalogue: Messier 80', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-80/' },
      { label: 'NOIRLab, image noao-m80: M80', url: 'https://noirlab.edu/public/images/noao-m80/' },
      { label: 'ESA/Hubble, opo9926a: Hubble images a swarm of ancient stars', url: 'https://esahubble.org/images/opo9926a/' },
    ],
  },
  {
    id: 'messier-91',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 91',
    kind: 'Spiral galaxy',
    summary: 'Messier 91 is a barred spiral galaxy in Coma Berenices, a member of the Virgo Cluster about 60 million light years away.',
    lead: 'A barred spiral with a clear bar, once thought of as the lost Messier object.',
    constellation: 'Coma Berenices',
    m: 91,
    ly: 60000000,
    also: 'M91 Messier 91 NGC 4548 barred spiral galaxy Coma Berenices Virgo cluster lost Messier object',
    cells: [
      { key: 'distance', value: 'About 60', unit: 'million light years', note: 'The distance of the Virgo Cluster.' },
      { key: 'type', value: 'Barred spiral galaxy', note: 'A spiral galaxy with a bar of stars across its centre.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 91 (NGC 4548) is a spiral galaxy in Coma Berenices, listed as type SBb. Its bar is easy to see. M91 was once regarded as the “lost” Messier object.',
          'It belongs to the Virgo Cluster, the biggest galaxy cluster in our local supercluster, about 60 million light years away. The Messier galaxies in the cluster are M49, M58, M59, M60, M61, M84, M85, M86, M87, M88, M89, M90, M98, M99 and M100.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'This CCD composite was taken in April 1998 with the 0.9-metre telescope at Kitt Peak.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m91-noirlab.jpg', width: 1100, height: 1100,
      alt: 'A barred spiral galaxy with a bright yellow centre, a bar of stars across it and faint spiral arms, on a dark background.',
      caption: '<b data-k="photograph">A photograph.</b> Messier 91, from a ground-based telescope, reduced in size. Credit: NOIRLab/NSF/AURA. CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NOIRLab, image noao-m91: M91', url: 'https://noirlab.edu/public/images/noao-m91/' },
    ],
  },
  {
    id: 'messier-93',
    checked: { what: 'Distance and size', on: '24 December 2026' },
    name: 'Messier 93',
    kind: 'Open cluster',
    summary: 'Messier 93 is a small, bright open cluster in Puppis, about 3,500 light years away, with maybe 100 members.',
    lead: 'A small, bright cluster of perhaps a hundred stars.',
    constellation: 'Puppis',
    m: 93,
    ly: 3500,
    also: 'M93 Messier 93 NGC 2447 open cluster Puppis',
    cells: [
      { key: 'distance', value: 'Around 3,500', unit: 'light years' },
      { key: 'size', value: 'About 25', unit: 'light years across' },
      { key: 'type', value: 'Open cluster', note: 'A group of stars in the same part of the sky, loosely bound together.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 93 (NGC 2447) is an open cluster in Puppis. It is small but bright, with maybe 100 stars spread over some 25 light years, and lies around 3,500 light years away.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'This colour picture was made from exposures taken on 20 and 21 September 1997 with the Burrell Schmidt telescope of Case Western Reserve University on Kitt Peak.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m93-noirlab.jpg', width: 1100, height: 756,
      alt: 'A compact group of bright white and blue-white stars in a field of fainter stars.',
      caption: '<b data-k="photograph">A photograph in colours built from filters.</b> Messier 93, from a ground-based telescope, reduced in size. Credit: NOIRLab/NSF/AURA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NOIRLab, image noao-m93: M93', url: 'https://noirlab.edu/public/images/noao-m93/' },
    ],
  },
  {
    id: 'messier-102',
    name: 'Messier 102',
    kind: 'Lenticular galaxy',
    summary: 'Messier 102 is the one disputed entry in Messier’s catalogue; this picture shows the Spindle Galaxy, NGC 5866, a lenticular galaxy in Draco.',
    lead: 'The one disputed entry in Messier’s list, which may be the Spindle Galaxy.',
    constellation: 'Draco',
    m: 102,
    also: 'M102 Messier 102 NGC 5866 Spindle Galaxy lenticular galaxy Draco Méchain',
    cells: [
      { key: 'type', value: 'Lenticular galaxy', note: 'Essentially a spiral galaxy without the spiral structure. Type S0.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 102 is the only entry in Messier’s catalogue whose identity is really in dispute. Some astronomers think it was a mistaken second sighting of M101, and Messier’s friend Méchain said as much some years after he first reported it.',
          'Others argue that both men did see the Spindle Galaxy, NGC 5866, in Draco, and that is the galaxy shown here. It is a lenticular galaxy, type S0: in effect a spiral galaxy without the spiral arms.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'The picture below was made in March 1995 with the T2KA CCD camera on the 0.9-metre telescope at Kitt Peak.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m102-noirlab.jpg', width: 1024, height: 1024,
      alt: 'A galaxy seen almost edge on, a thin bright disc with a dark dust lane along it and a glowing bulge at the centre.',
      caption: '<b data-k="photograph">A photograph.</b> Messier 102, from a ground-based telescope, reduced in size. Credit: NOIRLab/NSF/AURA. CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NOIRLab, image noao-m102: M102', url: 'https://noirlab.edu/public/images/noao-m102/' },
    ],
  },
  {
    id: 'messier-103',
    checked: { what: 'Distance and size', on: '24 December 2026' },
    name: 'Messier 103',
    kind: 'Open cluster',
    summary: 'Messier 103 is a distant open cluster in Cassiopeia, about 8,000 light years away and 14 light years across.',
    lead: 'A distant cluster that Messier added from his colleague Méchain’s observations.',
    constellation: 'Cassiopeia',
    m: 103,
    ly: 8000,
    also: 'M103 Messier 103 NGC 581 open cluster Cassiopeia Méchain',
    cells: [
      { key: 'distance', value: 'About 8,000', unit: 'light years' },
      { key: 'size', value: '14', unit: 'light years across' },
      { key: 'type', value: 'Open cluster', note: 'A group of stars in the same part of the sky, loosely bound together.' },
      { key: 'seen', label: 'Age', value: 'Perhaps over 20 million', unit: 'years', note: 'NOIRLab says there is some dispute over its age.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 103 (NGC 581) is an open cluster in Cassiopeia. It is one of the more distant open clusters, about 8,000 light years away. It looks small on the sky, but at that distance it is 14 light years across. This picture covers only 8.6 arcminutes.',
          'It may be more than 20 million years old, though astronomers disagree about its age. Messier did not observe it himself: it is one of the extra objects added from Méchain’s observations. The bright pair of stars at upper right are not part of it.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'The colours are close to true. Fifteen exposures in blue, visual and red filters make up the picture, taken on the night of 24 December 2000 with the 2.1-metre telescope at Kitt Peak.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m103-noirlab.jpg', width: 1100, height: 1100,
      alt: 'A small, tight group of bright blue-white stars in a rich field, with a bright pair of stars at upper right.',
      caption: '<b data-k="photograph">A photograph.</b> Messier 103, from a ground-based telescope, reduced in size. Credit: Hillary Mathis, N.A.Sharp/NOIRLab/NSF/AURA. CC BY 4.0.',
    },
    unknown: ['Its age is disputed. It may be more than 20 million years old, but astronomers disagree.'],
    lessons: ['star-clusters'],
    sources: [
      { label: 'NOIRLab, image noao-m103: M103', url: 'https://noirlab.edu/public/images/noao-m103/' },
    ],
  },
  {
    id: 'messier-108',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 108',
    kind: 'Spiral galaxy',
    summary: 'Messier 108 is a nearly edge-on spiral galaxy in Ursa Major, around 40 to 50 million light years away.',
    lead: 'A nearly edge-on spiral that is often called very dusty, with little or no bulge.',
    constellation: 'Ursa Major',
    m: 108,
    ly: 45000000,
    also: 'M108 Messier 108 NGC 3556 spiral galaxy Ursa Major',
    cells: [
      { key: 'distance', value: '40 to 50', unit: 'million light years', note: 'In a loose group of galaxies that includes M109 and possibly M106.' },
      { key: 'type', value: 'Spiral galaxy', note: 'A flat, turning disc of stars with arms.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 108 (NGC 3556) is a spiral galaxy in Ursa Major, listed as type Sc. We see it almost edge on. It has little or no central bulge and no strong centre, and its spiral arms are not clearly defined. NOIRLab’s caption calls it, with some understatement, very dusty.',
          'It is around 40 to 50 million light years away, in a loose group of galaxies that includes M109 and possibly M106.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'This picture was made in January 1997 with the T2KA CCD camera on the 0.9-metre telescope at Kitt Peak.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m108-noirlab.jpg', width: 1100, height: 734,
      alt: 'A long, narrow galaxy seen almost edge on, with a mottled, dusty disc and no bright central bulge.',
      caption: '<b data-k="photograph">A photograph.</b> Messier 108, from a ground-based telescope, reduced in size. Credit: NOIRLab/NSF/AURA. CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NOIRLab, image noao-m108: M108', url: 'https://noirlab.edu/public/images/noao-m108/' },
    ],
  },
  {
    id: 'messier-109',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 109',
    kind: 'Barred spiral galaxy',
    summary: 'Messier 109 is a barred spiral galaxy in Ursa Major, around 40 to 50 million light years away.',
    lead: 'A barred spiral in a loose group with M108.',
    constellation: 'Ursa Major',
    m: 109,
    ly: 45000000,
    also: 'M109 Messier 109 NGC 3992 barred spiral galaxy Ursa Major',
    cells: [
      { key: 'distance', value: '40 to 50', unit: 'million light years', note: 'In a loose group of galaxies that includes M108 and possibly M106.' },
      { key: 'type', value: 'Barred spiral galaxy', note: 'A spiral galaxy with a bar of stars across its centre.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 109 (NGC 3992) is a barred spiral galaxy in Ursa Major, listed as type SBc. It is around 40 to 50 million light years away, in a loose group of galaxies that includes M108 and possibly M106.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'This picture was made in January 1997 with the T2KA CCD camera on the 0.9-metre telescope at Kitt Peak.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m109-noirlab.jpg', width: 1100, height: 734,
      alt: 'A barred spiral galaxy seen at a slant, with a bright bar across a yellow centre and faint, loosely wound arms.',
      caption: '<b data-k="photograph">A photograph.</b> Messier 109, from a ground-based telescope, reduced in size. Credit: NOIRLab/NSF/AURA. CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NOIRLab, image noao-m109: M109', url: 'https://noirlab.edu/public/images/noao-m109/' },
    ],
  },
  {
    id: 'messier-14',
    checked: { what: 'Distance and size', on: '24 December 2026' },
    name: 'Messier 14',
    kind: 'Globular cluster',
    summary: 'Messier 14 is a globular cluster in Ophiuchus, about 29,000 light years away and about 72 light years across, somewhat looser than many.',
    lead: 'A globular cluster that is a little looser than most, and almost perfectly round.',
    constellation: 'Ophiuchus',
    m: 14,
    ly: 29000,
    also: 'M14 Messier 14 NGC 6402 globular cluster Ophiuchus',
    cells: [
      { key: 'distance', value: 'About 29,000', unit: 'light years' },
      { key: 'size', value: 'About 72', unit: 'light years across' },
      { key: 'type', value: 'Globular cluster', note: 'A ball of stars held together by gravity.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 14 (NGC 6402) is a globular cluster in Ophiuchus, about 29,000 light years away and about 72 light years across. It is somewhat looser than many globular clusters. Its outline is very nearly circular on the sky.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'This picture was made from CCD exposures taken in April 1998 with the 0.9-metre telescope at Kitt Peak. The field is 11.6 arcminutes wide.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m14-noirlab.jpg', width: 1100, height: 1100,
      alt: 'A round ball of white and golden stars, brightest and densest at the centre and thinning outwards, in a field of fainter stars.',
      caption: '<b data-k="photograph">A photograph.</b> Messier 14, from a ground-based telescope, reduced in size. Credit: NOIRLab/NSF/AURA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NOIRLab, image noao-m14: M14', url: 'https://noirlab.edu/public/images/noao-m14/' },
    ],
  },
  {
    id: 'messier-32',
    checked: { what: 'Size', on: '24 December 2026' },
    name: 'Messier 32',
    kind: 'Dwarf elliptical galaxy',
    summary: 'Messier 32 is a dwarf elliptical galaxy in Andromeda, a companion of the Andromeda Galaxy and only 2,400 light years across.',
    lead: 'A small elliptical companion of the Andromeda Galaxy.',
    constellation: 'Andromeda',
    m: 32,
    also: 'M32 Messier 32 NGC 221 dwarf elliptical galaxy Andromeda companion of M31',
    cells: [
      { key: 'size', value: '2,400', unit: 'light years across', note: 'A dwarf by galactic standards.' },
      { key: 'type', value: 'Dwarf elliptical galaxy', note: 'A small, smooth galaxy with no arms. E2 is its shape class: a mildly flattened oval.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 32 (NGC 221) is a dwarf elliptical galaxy of type E2, one of the companions of the great Andromeda Galaxy, M31. It also lies in the constellation Andromeda. By galaxy standards it is tiny, only 2,400 light years across.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'Messier 32 is the small bright oval near the bottom, and the great glow above it is the Andromeda Galaxy. The picture was made from photographic plates taken in 1979 with the Burrell Schmidt telescope on Kitt Peak.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m32-beside-andromeda-noirlab.jpg', width: 1100, height: 880,
      alt: 'The bright middle of the Andromeda Galaxy slanting across the frame, with a small bright oval galaxy below it and many stars.',
      caption: '<b data-k="photograph">A photograph.</b> Messier 32, the small oval near the bottom, beside the Andromeda Galaxy. From a ground-based telescope, cropped and reduced in size. Credit: Bill Schoening, Vanessa Harvey/REU program/NOIRLab/NSF/AURA. CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NOIRLab, image noao-02326: M32', url: 'https://noirlab.edu/public/images/noao-02326/' },
      { label: 'NOIRLab, noao0001a: The Andromeda Galaxy', url: 'https://noirlab.edu/public/images/noao0001a/' },
    ],
  },
  {
    id: 'messier-67',
    checked: { what: 'Distance and size', on: '24 December 2026' },
    name: 'Messier 67',
    kind: 'Open cluster',
    summary: 'Messier 67 is an open cluster in Cancer, some 2,500 light years away and believed to be 10 billion years old, one of the oldest known.',
    lead: 'One of the oldest known open clusters.',
    constellation: 'Cancer',
    m: 67,
    ly: 2500,
    also: 'M67 Messier 67 NGC 2682 open cluster Cancer',
    cells: [
      { key: 'distance', value: 'Some 2,500', unit: 'light years' },
      { key: 'size', value: '12', unit: 'light years across' },
      { key: 'type', value: 'Open cluster', note: 'A group of stars in the same part of the sky, loosely bound together.' },
      { key: 'seen', label: 'Age', value: 'Believed 10 billion', unit: 'years', note: 'Very old for an open cluster.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 67 (NGC 2682) is an open cluster in Cancer. It is believed to be 10 billion years old, which makes it one of the oldest open clusters known. It holds about 500 stars in a space 12 light years across and lies some 2,500 light years away.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'This picture was taken in 1975 with the 4-metre Mayall telescope at Kitt Peak.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m67-noirlab.jpg', width: 1100, height: 880,
      alt: 'A rich, rounded cluster of many white and golden stars, concentrated towards the centre of the frame.',
      caption: '<b data-k="photograph">A photograph.</b> Messier 67, from a ground-based telescope, reduced in size. Credit: NOIRLab/NSF/AURA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NOIRLab, image noao-02463: M67', url: 'https://noirlab.edu/public/images/noao-02463/' },
    ],
  },
  {
    id: 'messier-7',
    checked: { what: 'Distance and size', on: '24 December 2026' },
    name: 'Messier 7',
    kind: 'Open cluster',
    summary: 'Messier 7 is an open cluster in Scorpius, about 800 to 1,000 light years away, known since Ptolemy mentioned it in the year 130.',
    lead: 'A cluster set against the Milky Way that Ptolemy mentioned nearly 1,900 years ago.',
    constellation: 'Scorpius',
    m: 7,
    ly: 1000,
    also: 'M7 Messier 7 NGC 6475 Ptolemy cluster open cluster Scorpius',
    cells: [
      { key: 'distance', value: '800 to 1,000', unit: 'light years', note: 'The distance is uncertain. 800 is the usual figure, and recent work suggests 1,000.' },
      { key: 'size', value: '20 to 25', unit: 'light years across', note: 'About 20 at 800 light years, and about 25 at 1,000.' },
      { key: 'type', value: 'Open cluster', note: 'A group of stars in the same part of the sky, loosely bound together.' },
      { key: 'seen', label: 'Age', value: 'Over 200 million', unit: 'years', note: 'The age does not depend on which distance is right.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 7 (NGC 6475) is an open cluster in Scorpius, set against the Milky Way, with stars scattered behind it like dust. It lies close to its neighbour M6 on the sky.',
          'The astronomer Ptolemy mentioned it in the year 130, so it has been known for a very long time. Its 80-odd stars are more than 200 million years old.',
        ],
      },
      {
        title: 'How far away is it?',
        paras: [
          'The distance is uncertain. At 800 light years the stars spread over about 20 light years. Recent work suggests 1,000 light years, which makes the cluster about 25 light years across. Either way, the age stays the same.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'This colour composite was made from CCD images taken in June and July 1995 with the Burrell Schmidt telescope of Case Western Reserve University, on Kitt Peak, in Arizona. It was taken during the National Science Foundation’s Research Experiences for Undergraduates programme at Kitt Peak National Observatory.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m7-noirlab.jpg', width: 1100, height: 1100,
      alt: 'A tight group of bright blue-white stars at the centre of a dense, dusty, golden Milky Way star field with dark lanes of dust.',
      caption: '<b data-k="photograph">A photograph.</b> Messier 7, from a ground-based telescope, reduced in size. Credit: N.A.Sharp, REU program/NOIRLab/NSF/AURA. CC BY 4.0.',
    },
    unknown: ['Its distance is uncertain. The usual figure is 800 light years and recent work suggests 1,000, which would change the cluster’s width from about 20 to about 25 light years. The age is the same either way.'],
    lessons: ['star-clusters'],
    sources: [
      { label: 'NOIRLab, image noao-m7: M7', url: 'https://noirlab.edu/public/images/noao-m7/' },
    ],
  },
  {
    id: 'messier-21',
    name: 'Messier 21',
    kind: 'Open cluster',
    summary: 'Messier 21 is a young open cluster in Sagittarius, with probably fewer than 60 stars, close on the sky to the Trifid Nebula.',
    lead: 'A small, young cluster with its stars packed towards the middle, close to the Trifid Nebula on the sky.',
    constellation: 'Sagittarius',
    m: 21,
    also: 'M21 Messier 21 NGC 6531 open cluster Sagittarius Trifid',
    cells: [
      { key: 'type', value: 'Open cluster', note: 'A group of stars in the same part of the sky, loosely bound together.' },
      { key: 'seen', label: 'Age', value: 'A few million', unit: 'years', note: 'Most likely. That is young for a star cluster.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 21 (NGC 6531) is an open cluster in Sagittarius. It has probably fewer than 60 stars, but they range widely in brightness and gather strongly towards the middle.',
          'It is most likely young, only a few million years old, which counts as young for a cluster. Its distance is uncertain.',
        ],
      },
      {
        title: 'A neighbour',
        paras: [
          'On the sky M21 lies close to M20, the Trifid Nebula. A wider but lower-resolution picture shows the two together.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'The colours are close to true. Eleven exposures through blue, visual and red filters make up the picture, taken in July 1995 and June 1996 with the Burrell Schmidt telescope of Case Western Reserve University, on Kitt Peak in Arizona, during the National Science Foundation’s Research Experiences for Undergraduates programme at Kitt Peak National Observatory. The field is 28.8 arcminutes wide.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m21-noirlab.jpg', width: 1100, height: 1100,
      alt: 'A compact knot of white and blue-white stars in the middle of a rich field of fainter stars.',
      caption: '<b data-k="photograph">A photograph.</b> Messier 21, from a ground-based telescope, reduced in size. Credit: REU program/NOIRLab/NSF/AURA. CC BY 4.0.',
    },
    unknown: ['Its age is not settled. It is most likely only a few million years old, which counts as young for a cluster. Its distance is uncertain too.'],
    lessons: ['star-clusters'],
    sources: [
      { label: 'NOIRLab, image noao-m21: M21', url: 'https://noirlab.edu/public/images/noao-m21/' },
    ],
  },
  {
    id: 'messier-25',
    checked: { what: 'Distance and size', on: '24 December 2026' },
    name: 'Messier 25',
    kind: 'Open cluster',
    summary: 'Messier 25 is a middle-aged open cluster in Sagittarius, around 2,000 light years away and about 90 million years old, which has only an Index Catalogue number.',
    lead: 'A conspicuous cluster that, oddly, never got an NGC number.',
    constellation: 'Sagittarius',
    m: 25,
    ly: 2000,
    also: 'M25 Messier 25 IC 4725 open cluster Sagittarius',
    cells: [
      { key: 'distance', value: 'Around 2,000', unit: 'light years' },
      { key: 'size', value: 'Twenty-odd', unit: 'light years across' },
      { key: 'type', value: 'Open cluster', note: 'A group of stars in the same part of the sky, loosely bound together.' },
      { key: 'seen', label: 'Age', value: 'About 90 million', unit: 'years', note: 'Middle-aged for a cluster.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 25 is a fairly conspicuous open cluster in Sagittarius. It is about 90 million years old, which is middle-aged for a cluster, about 2,000 light years off and roughly twenty-odd light years wide.',
          'It is catalogued as IC 4725, a number from the Index Catalogue, rather than as an NGC object. NOIRLab says it is unclear why a reasonably conspicuous cluster was left out of the New General Catalogue.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'Six frames through blue, visual and red filters make up the picture, taken in June 1996 with the Burrell Schmidt telescope of Case Western Reserve University, on Kitt Peak in Arizona, during the National Science Foundation’s Research Experiences for Undergraduates programme at Kitt Peak National Observatory. The field is 42.3 arcminutes wide.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m25-noirlab.jpg', width: 1100, height: 1100,
      alt: 'A loose cluster of bright white stars near the centre of a dense field of golden and white stars.',
      caption: '<b data-k="photograph">A photograph in colours built from filters, some infrared.</b> Messier 25, from a ground-based telescope, reduced in size. Credit: Hillary Mathis, Vanessa Harvey, REU program/NOIRLab/NSF/AURA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NOIRLab, image noao-m25: M25', url: 'https://noirlab.edu/public/images/noao-m25/' },
    ],
  },
  {
    id: 'messier-41',
    checked: { what: 'Distance and size', on: '24 December 2026' },
    name: 'Messier 41',
    kind: 'Open cluster',
    summary: 'Messier 41 is an open cluster in Canis Major, roughly 2,300 light years away and about 200 million years old, with only about a hundred stars.',
    lead: 'A cluster of about a hundred stars with several orange red giants.',
    constellation: 'Canis Major',
    m: 41,
    ly: 2300,
    also: 'M41 Messier 41 NGC 2287 open cluster Canis Major',
    cells: [
      { key: 'distance', value: 'Roughly 2,300', unit: 'light years' },
      { key: 'size', value: 'Around 25', unit: 'light years across' },
      { key: 'type', value: 'Open cluster', note: 'A group of stars in the same part of the sky, loosely bound together.' },
      { key: 'seen', label: 'Age', value: 'About 200 million', unit: 'years' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 41 (NGC 2287) is an open cluster in Canis Major. It holds only about a hundred stars, and several of them are red giants, which look orange. It is roughly 2,300 light years away, around 25 light years across, and about 200 million years old.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'The bright star at lower left is a blue giant that lies in front of the cluster. It is not a member.',
          'The colours are close to true. Eleven exposures through blue, visual and red filters make up the picture, taken in September 1997 with the Burrell Schmidt telescope of Case Western Reserve University, on Kitt Peak in Arizona. The field is 42.3 arcminutes wide.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m41-noirlab.jpg', width: 1100, height: 1100,
      alt: 'A loose cluster of white and orange stars scattered across a dark field.',
      caption: '<b data-k="photograph">A photograph.</b> Messier 41, from a ground-based telescope, reduced in size. Credit: NOIRLab/NSF/AURA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NOIRLab, image noao-m41: M41', url: 'https://noirlab.edu/public/images/noao-m41/' },
    ],
  },
  {
    id: 'messier-44',
    checked: { what: 'Distance and size', on: '24 December 2026', by: 'NASA’s page' },
    name: 'The Beehive Cluster',
    kind: 'Open cluster',
    summary: 'Messier 44, the Beehive Cluster or Praesepe, is among the closest open clusters, close to 600 light years away, and easy to see without a telescope.',
    lead: 'Easy to see by eye, and one of the first things Galileo looked at.',
    constellation: 'Cancer',
    m: 44,
    ly: 600,
    also: 'M44 Messier 44 Beehive Cluster Praesepe NGC 2632 open cluster Cancer',
    cells: [
      { key: 'distance', value: 'Close to 600', unit: 'light years', note: 'Among the closest open clusters.' },
      { key: 'size', value: 'About three', unit: 'full Moons wide on the sky', note: 'About 1.5 degrees, by NASA’s figure.' },
      { key: 'type', value: 'Open cluster', note: 'A group of stars in the same part of the sky, loosely bound together.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 44 (NGC 2632) is the Beehive Cluster, also called Praesepe, a Latin word for a manger. You can see it easily without a telescope, and it covers about as much sky as three full Moons side by side. People have noted it since prehistoric times.',
          'Galileo was among the first to point his new telescope at it. At close to 600 light years it is among the closest open clusters to us.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'The colours are close to true. Fifteen exposures through blue, visual and red filters make up the picture, taken in January 1997 with the Burrell Schmidt telescope of Case Western Reserve University, on Kitt Peak in Arizona.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m44-noirlab.jpg', width: 1100, height: 1100,
      alt: 'A scatter of white, golden and a few orange stars across a dark field, with no obvious centre.',
      caption: '<b data-k="photograph">A photograph.</b> Messier 44, from a ground-based telescope, reduced in size. Credit: NOIRLab/NSF/AURA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NASA, Hubble Messier catalog: M44', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-44/' },
      { label: 'NOIRLab, image noao-m44: M44', url: 'https://noirlab.edu/public/images/noao-m44/' },
    ],
  },
  {
    id: 'messier-45',
    checked: { what: 'Distance', on: '26 December 2026', by: 'the 2014 paper' },
    name: 'The Pleiades',
    kind: 'Open cluster',
    summary: 'Messier 45, the Pleiades, is an open cluster in Taurus, easy to see without a telescope and wrapped in blue nebulosity.',
    lead: 'Also called the Seven Sisters: hot, bright stars lit up in a blue haze of dust.',
    constellation: 'Taurus',
    m: 45,
    ly: 444,
    also: 'M45 Messier 45 Pleiades Seven Sisters Subaru open cluster Taurus',
    cells: [
      { key: 'distance', value: 'About 444', unit: 'light years', note: 'Measured by radio telescopes in 2014: 136.2 ± 1.2 parsecs (Melis and others, Science 345, 1029). NASA rounds it to about 445.' },
      { key: 'type', value: 'Open cluster', note: 'A group of stars in the same part of the sky, loosely bound together.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: ['The Pleiades are an open cluster, easy to see without a telescope. It has over a thousand stars, but a handful of the hottest and brightest stand out. People also call it the Seven Sisters, and in Japan it is Subaru.'],
      },
      {
        title: 'The blue haze',
        paras: [
          'This is Merope, one of the brightest stars, with fine wisps of dust combed out round it. The dust does not glow. It scatters the star’s blue light.',
          'The stars were not born from this dust. NASA says it is a separate cloud that happens to be drifting through the cluster, at about 11 kilometres a second.',
        ],
        view: {
          src: '/img/open/pleiades-merope.webp', width: 1600, height: 1200,
          alt: 'A brilliant blue-white star wrapped in fine, curved, parallel wisps of blue haze that spread to the left.',
          caption: '<b data-k="photograph">A photograph in colours built from filters.</b> Merope and the dust round it. North is to the right and east is up. Credit: <a href="https://noirlab.edu/public/images/noao-m45/" rel="noopener">NOIRLab/NSF/AURA/T.A. Rector (University of Alaska Anchorage), R. Cool (University of Arizona) and WIYN, CC BY 4.0</a>, a small part of the picture.',
        },
      },
      {
        title: 'How to see it',
        paras: ['Its apparent magnitude is 1.6. NASA suggests December.'],
      },
    ],
    photo: {
      src: '/img/learn/m45-noirlab.jpg', width: 1100, height: 803,
      alt: 'Bright blue-white stars wrapped in soft blue wisps of nebulosity, with fainter reddish stars scattered around them.',
      caption: '<b data-k="photograph">A photograph.</b> Messier 45, from a ground-based telescope, reduced in size. Credit: NOIRLab/NSF/AURA/T.A. Rector (University of Alaska Anchorage), R. Cool (University of Arizona) and WIYN. CC BY 4.0.',
    },
    lessons: ['star-clusters', 'nebulae-and-star-birth'],
    sources: [
      { label: 'NASA, Ghostly reflections in the Pleiades', url: 'https://science.nasa.gov/asset/hubble/ghostly-reflections-in-the-pleiades/' },
      { label: 'NASA, Hubble Messier catalog: M45', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-45/' },
      { label: 'Melis and others (2014), A VLBI resolution of the Pleiades distance controversy', url: 'https://arxiv.org/abs/1408.6544' },
      { label: 'NOIRLab, image noao-m45: M45', url: 'https://noirlab.edu/public/images/noao-m45/' },
    ],
  },
  {
    id: 'messier-76',
    checked: { what: 'Distance and size', on: '24 December 2026' },
    name: 'The Little Dumbbell',
    kind: 'Planetary nebula',
    summary: 'Messier 76, the Little Dumbbell, is a planetary nebula in Perseus, about 2,500 light years away by a very uncertain estimate and among the faintest objects in Messier’s list.',
    lead: 'Among the faintest objects in Messier’s list, with a shape astronomers cannot yet fully explain.',
    constellation: 'Perseus',
    m: 76,
    ly: 2500,
    also: 'M76 Messier 76 Little Dumbbell Cork Butterfly Barbell NGC 650 NGC 651 planetary nebula Perseus',
    cells: [
      { key: 'distance', value: 'About 2,500', unit: 'light years', note: 'Very uncertain.' },
      { key: 'size', value: 'About 0.7', unit: 'light years across', note: 'Also uncertain.' },
      { key: 'type', value: 'Planetary nebula', note: 'A shell of gas thrown off by a dying star.' },
      { key: 'seen', label: 'Brightness', value: 'Needs a telescope', note: 'Fainter than magnitude 12, and its light is spread thinly.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 76 is a planetary nebula in Perseus. It has been called the Cork, the Butterfly and the Barbell Nebula, but most often it is called the Little Dumbbell. NOIRLab puts it about 2,500 light years away and about 0.7 light years across, and calls both figures very uncertain. ESA/Hubble gives the distance as 3,400 light years.',
          'Herschel thought it was two nebulae that he could not separate, so it has two NGC numbers, 650 and 651. It is among the faintest objects in Messier’s list: fainter than magnitude 12 in total light, with its glow spread thinly.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'The middle of the nebula is a rectangle with sharp edges. Around it run faint, wispy extensions that look like two overlapping ovals centred on the rectangle’s short axis.',
          'The star that made it is still there, at photographic magnitude 16.5. Estimates of its mass run from 0.6 to 0.9 times the Sun’s, and of its temperature from below 100,000 to above 170,000 kelvin.',
          'How the star blew off its gas into this shape is not yet known. Two explanations are on the table: a pair of rings that share an axis, or a lopsided version of those rings lying on a cone. Neither fits the measured brightness and gas speeds perfectly, though the cone fits a little better.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'The Hubble Space Telescope took this picture for its 34th anniversary in April 2024. The bright bar in the middle is a ring of gas seen edge-on, ESA/Hubble says, and the two lobes are hot gas escaping from either side of it. Red is light from nitrogen and blue is light from oxygen.',
          'ESA/Hubble says the ring was probably shaped by a companion star. No companion can be seen, so the dying star may have swallowed it.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m76-little-dumbbell-hubble.jpg', width: 1100, height: 694,
      alt: 'A glowing nebula with a bright pink and white bar in the middle and a round blue lobe edged with orange on each side, among stars.',
      caption: '<b data-k="photograph">A photograph in colours built from filters.</b> The Little Dumbbell, from the Hubble Space Telescope, reduced in size. Credit: NASA, ESA, STScI, A. Pagan (STScI). CC BY 4.0.',
    },
    unknown: ['Both its distance and its size are very uncertain. The distance is given as about 2,500 light years by one source and 3,400 by another, and the size as about 0.7 light years.',
      'It is still unclear how the central star shaped the gas it shed. The candidates are a pair of rings sharing an axis, or a warped pair of rings on a cone. Neither matches the measured brightness and speeds exactly, and the cone matches slightly better.'],
    lessons: ['nebulae-and-star-birth', 'how-stars-live-and-die'],
    sources: [
      { label: 'NOIRLab, image noao-m76-kpno-0-9-meter: M76', url: 'https://noirlab.edu/public/images/noao-m76-kpno-0-9-meter/' },
      { label: 'ESA/Hubble, heic2408a: Little Dumbbell Nebula (M76)', url: 'https://esahubble.org/images/heic2408a/' },
    ],
  },
  {
    id: 'messier-97',
    name: 'The Owl Nebula',
    kind: 'Planetary nebula',
    summary: 'Messier 97, the Owl Nebula, is a fairly intricate planetary nebula in Ursa Major, dimmer than most of Messier’s objects.',
    lead: 'A round shell of gas about three light years across, thrown off by a dying star about 6,000 years ago.',
    constellation: 'Ursa Major',
    m: 97,
    ly: 2600,
    also: 'M97 Messier 97 Owl Nebula NGC 3587 planetary nebula Ursa Major',
    cells: [
      { key: 'distance', value: 'About 2,600', unit: 'light years', note: 'NOIRLab’s figure. Distances to nebulae like this one are hard to measure, and other published figures differ.' },
      { key: 'size', value: 'About 3', unit: 'light years across', note: 'NOIRLab’s figure, at that distance.' },
      { key: 'type', value: 'Planetary nebula', note: 'A shell of gas thrown off by a dying star.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 97 (NGC 3587) is the Owl Nebula, a planetary nebula in Ursa Major. It is a fairly intricate planetary nebula, and dimmer than most of Messier’s objects.',
          'It lies about 2,600 light years away and is about three light years across. The gas has been spreading for about 6,000 years, NOIRLab says.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'The Gemini North telescope took the picture this page opens on, for a Canadian contest for high school students. The colours stand for the light that came through different filters, so the nebula would not look this pink to the eye.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m97-owl-nebula-gemini.jpg', width: 1100, height: 990,
      alt: 'A round pink ball of glowing gas with an orange rim and two darker patches near the middle, among faint stars.',
      caption: '<b data-k="photograph">A photograph in colours built from filters.</b> The Owl Nebula, from the Gemini North telescope, cropped and reduced in size. Credit: International Gemini Observatory/NOIRLab/NSF/AURA/Émilie Storer (Collège Charlemagne, QUE)/André-Nicolas Chené (HIA/NRC of Canada)/T. Rector (U. Alaska, Anchorage). CC BY 4.0.',
    },
    lessons: ['nebulae-and-star-birth', 'how-stars-live-and-die'],
    sources: [
      { label: 'NOIRLab, image noao-m97: M97', url: 'https://noirlab.edu/public/images/noao-m97/' },
      { label: 'NOIRLab, geminiann10008a: Gemini North image of the planetary nebula M97', url: 'https://noirlab.edu/public/images/geminiann10008a/' },
    ],
  },
  {
    id: 'messier-106',
    checked: { what: 'Distance', on: '24 December 2026' },
    name: 'Messier 106',
    kind: 'Spiral galaxy',
    summary: 'Messier 106 is a spiral galaxy of type Sb in Canes Venatici, around 25 million light years away, and a Seyfert galaxy.',
    lead: 'A spiral galaxy with strong dust lanes and a nucleus whose spectrum shows strong emission lines.',
    constellation: 'Canes Venatici',
    m: 106,
    ly: 25000000,
    also: 'M106 Messier 106 NGC 4258 spiral galaxy Canes Venatici Seyfert',
    cells: [
      { key: 'distance', value: 'Around 25', unit: 'million light years' },
      { key: 'type', value: 'Spiral galaxy', note: 'A flat, turning disc of stars with arms. Sb means moderately tight arms.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 106 (NGC 4258) is a spiral galaxy of type Sb, in Canes Venatici. We see it more edge on than face on, at about the same tilt as the Andromeda Galaxy, and strong dust lanes trace its spiral structure back almost to the nucleus.',
          'It is around 25 million light years away. It is possibly part of a loose group with M108 and M109, though others assign it elsewhere.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'It is a somewhat peculiar spiral, and is sometimes thought to hint at a bar. It is also a Seyfert galaxy, which means the spectrum of its nucleus shows strong emission lines.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'The picture below is in full colour, made from nine images through blue, visual and red filters, taken in June 1996 with the Burrell Schmidt telescope of Case Western Reserve University, on Kitt Peak in Arizona, during the National Science Foundation’s Research Experiences for Undergraduates programme at Kitt Peak National Observatory. North is at the top and east is to the left.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m106-noirlab.jpg', width: 1100, height: 1100,
      alt: 'A tilted spiral galaxy with a bright centre and dark dust lanes along its arms, with a smaller galaxy at upper right.',
      caption: '<b data-k="photograph">A photograph in colours built from filters, some infrared.</b> Messier 106, from a ground-based telescope, reduced in size. Credit: N.A.Sharp, REU program/NOIRLab/NSF/AURA. CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy'],
    sources: [
      { label: 'NOIRLab, image noao-m106: M106', url: 'https://noirlab.edu/public/images/noao-m106/' },
    ],
  },
  {
    id: 'messier-24',
    checked: { what: 'Size', on: '24 December 2026' },
    name: 'The Sagittarius Star Cloud',
    kind: 'Star cloud',
    summary: 'Messier 24, the Sagittarius Star Cloud, is a patch of the Milky Way in Sagittarius that Messier listed as a nebulosity.',
    lead: 'A patch of the Milky Way’s Sagittarius arm, made of many stars at different distances.',
    constellation: 'Sagittarius',
    m: 24,
    also: 'M24 Messier 24 Sagittarius Star Cloud NGC 6603 Barnard 92 Barnard 93 star cloud',
    cells: [
      { key: 'size', value: 'A degree and a half', unit: 'across on the sky' },
      { key: 'type', value: 'Star cloud', note: 'A patch of the Milky Way where many stars at different distances lie in the same direction.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 24 is something of an oddity. In Messier’s own catalogue it is described as a nebulosity about one and a half degrees wide. It is really countless stars lying at many different distances in the same direction. It is part of the Sagittarius arm of our Galaxy.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'The picture shows most of the central part of the cloud. The small open cluster NGC 6603 is at upper left. At upper right are two dark nebulae, Barnard 92 and Barnard 93.',
          'It combines seven frames through blue, visual and red filters, taken in June 1996 with the Burrell Schmidt telescope of Case Western Reserve University, on Kitt Peak in Arizona, with a further nine frames from September 1997. The 1996 frames were taken during the National Science Foundation’s Research Experiences for Undergraduates programme.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m24-noirlab.jpg', width: 1100, height: 1018,
      alt: 'A dense field of countless faint white and golden stars, with dark patches of dust at the top and a small cluster at upper left.',
      caption: '<b data-k="photograph">A photograph in colours built from filters, some infrared.</b> Messier 24, from a ground-based telescope, reduced in size. Credit: Vanessa Harvey, REU program/NOIRLab/NSF/AURA. CC BY 4.0.',
    },
    lessons: ['star-clusters'],
    sources: [
      { label: 'NOIRLab, image noao-m24: M24', url: 'https://noirlab.edu/public/images/noao-m24/' },
    ],
  },
  {
    id: 'messier-87',
    checked: { what: 'Distance and size', on: '24 December 2026', by: 'NASA’s pages' },
    name: 'Messier 87',
    kind: 'Elliptical galaxy',
    summary: 'Messier 87 is a giant elliptical galaxy in the constellation Virgo, about 54 million light years away, with a black hole at its centre that fires out a jet.',
    lead: 'The giant at the heart of the Virgo Cluster, and home of the first black hole ever pictured.',
    constellation: 'Virgo',
    m: 87,
    ly: 54000000,
    also: 'M87 Messier 87 NGC 4486 Virgo A elliptical galaxy Virgo Cluster jet black hole',
    cells: [
      { key: 'distance', value: 'About 54', unit: 'million light years', note: 'NASA and the text of the ESA/Hubble page say 54. ESA/Hubble’s data table says 55.' },
      { key: 'size', value: 'More than 120,000', unit: 'light years across', note: 'NASA’s figure, from its Astronomy Picture of the Day.' },
      { key: 'type', value: 'Elliptical galaxy', note: 'A smooth, rounded galaxy. ESA/Hubble describes the bulk of M87 as a smooth population of older stars.' },
      { key: 'found', label: 'Found', value: '1781', note: 'By Charles Messier, NASA says.' },
    ],
    chapters: [
      {
        title: 'What it is',
        paras: [
          'Messier 87 is a giant elliptical galaxy in Virgo. It is the dominant galaxy at the middle of the Virgo Cluster, a family of about 2,000 galaxies. NASA and ESA both give its distance as 54 million light years in their text, though ESA’s data table says 55 million. NASA’s Astronomy Picture of the Day puts it at more than 120,000 light years across.',
          'Charles Messier found it in 1781, NASA says. It holds several trillion stars. For comparison, NASA says the Milky Way holds only a few hundred billion.',
        ],
      },
      {
        title: 'Its black hole',
        paras: [
          'On 10 April 2019 the Event Horizon Telescope team published the picture at the top of this page, the first ever made of a black hole. Radio telescopes far apart, in Hawaii, Arizona, Mexico, Chile and Spain among other places, watched the centre of M87 together in 2017, at a wavelength of 1.3 millimetres. Their signals were combined as if they came from one dish as wide as the Earth.',
          'The dark middle is the black hole’s shadow. The glow round it comes from very hot matter close by, and its light is bent by gravity. The black hole itself is smaller than the shadow: ESO says its edge, the event horizon, is just under 40 billion kilometres across, and the shadow about two and a half times as wide. Its mass is about 6.5 billion times that of the Sun.',
          'Seen from here, the ring is about 40 microarcseconds across. ESO compares that to the length of a credit card on the Moon.',
        ],
      },
      {
        title: 'What stands out',
        paras: [
          'Gas falls towards the black hole at the centre of M87, and the energy released is thrown back out as a stream of subatomic particles moving at close to the speed of light. This is the jet, and in the Hubble pictures it shows up as a blue streak pointing away from the core.',
          'M87 also has a huge crowd of globular clusters, which are tight balls of very old stars. ESA/Hubble says there are 13,000. NASA says roughly 15,000. Either way it is far more than the Milky Way’s 150 or so, which is NASA’s figure. Both agencies say M87 may have gathered some of them by pulling them from dwarf galaxies nearby, which today seem to have none of their own.',
        ],
      },
      {
        title: 'The galaxy itself',
        paras: [
          'This photograph was taken in 2014 from Kitt Peak in Arizona, in the observing programme of its visitor centre. The smooth glow is billions of stars that are too faint to pick out one by one. Many of the small dots round it are globular clusters, each a ball of hundreds of thousands of stars. The short pale streak at the centre is the jet. The field is about 8 arcminutes wide, a quarter of the width of the full Moon.',
        ],
      },
      {
        title: 'Seeing it',
        paras: [
          'Its apparent magnitude is 9.6, and NASA says a small telescope can show it, most easily in May.',
        ],
      },
    ],
    photo: {
      src: '/img/learn/m87-kitt-peak.jpg', width: 1100, height: 1100,
      alt: 'A smooth, round, yellow-white glow, brightest at the centre, where a short pale streak points out. Faint dots and two small galaxies lie round it.',
      caption: '<b data-k="photograph">A photograph in colours built from filters.</b> Messier 87 from Kitt Peak, cropped and reduced in size. Credit: KPNO/NOIRLab/NSF/AURA/Adam Block, CC BY 4.0.',
    },
    photo2: {
      src: '/img/learn/m87-jet-hubble.jpg', width: 1222, height: 1276, beside: 'What stands out',
      alt: 'A narrow blue streak, broken into knots, running out from the bright yellow centre of a galaxy.',
      caption: '<b data-k="photograph">A photograph in colours built from filters, some ultraviolet and infrared.</b> The centre of M87. The blue streak is the jet of particles thrown out from just outside the black hole. Credit: The Hubble Heritage Team (STScI/AURA) and NASA/ESA, CC BY 4.0.',
    },
    lessons: ['kinds-of-galaxy', 'active-galaxies-and-quasars'],
    sources: [
      { label: 'NASA, Astronomy Picture of the Day, 20 May 2010: M87', url: 'https://science.nasa.gov/image-article/apod-2010-may-20-m87-elliptical-galaxy-with-jet/' },
      { label: 'NASA, Hubble Messier catalog: M87', url: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-87/' },
      { label: 'ESO, Astronomers capture first image of a black hole (eso1907, 2019): the picture and the mass', url: 'https://www.eso.org/public/news/eso1907/' },
      { label: 'NOIRLab, noao-m87block: M87', url: 'https://noirlab.edu/public/images/noao-m87block/' },
      { label: 'ESA/Hubble, heic0815f: Lord of the stars', url: 'https://esahubble.org/images/heic0815f/' },
    ],
  },
  {
    id: 'sagittarius-a-star',
    checked: { what: 'Distance and size', on: '24 December 2026' },
    name: 'Sagittarius A*',
    kind: 'Supermassive black hole',
    summary: 'Sagittarius A* is the black hole at the centre of the Milky Way, about 27,000 light years away and about four million times the mass of the Sun, in the direction of the constellation Sagittarius.',
    lead: 'The black hole at the middle of our own galaxy, seen as a dark shadow inside a ring of glowing gas.',
    constellation: 'Sagittarius',
    also: 'Sgr A* Sgr A star Sagittarius A star Milky Way black hole galactic centre supermassive black hole Event Horizon Telescope S2 GRAVITY',
    cells: [
      { key: 'distance', value: 'About 27,000', unit: 'light years',
        note: 'Worked out from the paths of stars that circle it. Older pages say 26,000.',
        prov: { measure: 'Distance to Sagittarius A*: 8,277 parsecs, which is just under 27,000 light years', kind: 'Measured from the orbits of stars, S2 above all', also: 'ESO, eso1825 (2018), rounded it down to 26,000 light years. ESO, eso2208 (2022): 27,000 light years.', unc: '± 9 parsecs from the fit; the paper says the systematic error is about 30 parsecs', source: 'GRAVITY Collaboration 2022, Astronomy & Astrophysics 657, L12', url: 'https://arxiv.org/abs/2112.07478', updated: '2022', checked: '19 December 2026' } },
      { key: 'mass', value: 'About 4.3 million', unit: 'times the mass of the Sun',
        note: 'From the paths of four stars. The ring in the picture gives about the same.',
        prov: { measure: 'Mass of the black hole: 4.30 million Suns, from the stars S2, S29, S38 and S55 together, whose paths agree with general relativity round one central mass', kind: 'Measured from stellar orbits', also: 'EHT Collaboration 2022: 4.0 (+1.1, −0.6) million, from the ring size and a separate distance. NASA’s Chandra page says 4.5 million, an older figure.', unc: '± 0.012 million in the GRAVITY fit, or about 0.25 per cent; statistical only', source: 'GRAVITY Collaboration 2022, Astronomy & Astrophysics 657, L12', url: 'https://arxiv.org/abs/2112.07478', updated: '2022', checked: '19 December 2026' } },
      { key: 'size', label: 'The bright ring is', value: 'About 64 million', unit: 'km wide',
        note: 'It would fit inside Mercury’s path round the Sun. Worked out from how wide it looks and how far away it is.',
        prov: { measure: 'Width of the bright ring in the Event Horizon Telescope’s picture: 51.8 microarcseconds, a microarcsecond being a millionth of an arcsecond. We worked out the width in kilometres from this angle and a distance of 8,277 parsecs: 0.43 times the Earth’s distance from the Sun.', kind: 'Measured from radio observations made in 2017, at a wavelength of 1.3 millimetres', unc: '± 2.3 microarcseconds, at 68 per cent confidence', source: 'EHT Collaboration 2022, Astrophysical Journal Letters 930, L12', url: 'https://arxiv.org/abs/2311.08680', updated: '2022', checked: '24 December 2026' } },
      { key: 'orbit', label: 'The star S2 goes round in', value: 'About 16', unit: 'years', note: 'Its last close pass was in May 2018.',
        prov: { measure: 'S2 came within 20 billion kilometres, about 120 times the distance from the Earth to the Sun, at more than 25 million kilometres an hour, almost three per cent of the speed of light', kind: 'Measured from its path and its light', also: 'GRAVITY Collaboration 2020, Astronomy & Astrophysics 636, L5: its path turns by about 12 arcminutes each time round, the first detection of Schwarzschild precession there. They found 1.10 ± 0.19 on a scale where 0 is Newton’s gravity and 1 is general relativity.', unc: 'Not given in the release; the paper gives the closest pass as 2018.379', source: 'ESO, eso1825', url: 'https://www.eso.org/public/news/eso1825/', updated: '2018', checked: '26 December 2026' } },
    ],
    chapters: [
      {
        title: 'Stars racing round nothing',
        stars: true,
        paras: [
          'At the middle of our galaxy, stars whip round a place where no star shines. The best known is S2, which goes round once in about 16 years.',
          'In May 2018 it came within 20 billion kilometres of the centre, about four times as far as Neptune is from the Sun. It was going at more than 25 million kilometres an hour.',
          'To hold on to stars that fast, something in that small gap must weigh as much as 4.3 million Suns. A black hole is the only thing we know of that fits.',
        ],
      },
      {
        title: 'What the telescopes see',
        paras: [
          'Dust hides the centre of the galaxy from ordinary light, so it is watched in infrared. Four big telescopes in Chile, working as one, can tell these stars apart and see them move from night to night.',
          'S2 has also tested Einstein. As it passed the black hole its light was stretched by the strong gravity, by as much as his theory says. Its path does not quite close either. It turns a little each time round, again as he predicted.',
        ],
      },
      {
        title: 'The picture',
        paras: [
          'On 12 May 2022 the Event Horizon Telescope Collaboration published the picture at the top of this page. It was made in 2017 from radio signals, by eight radio telescopes round the world working as one.',
          'The bright ring is glowing gas. The dark middle is a shadow: light that passes too close is bent by the black hole’s gravity. ESO says the size of the ring is what Einstein’s theory predicts.',
          'The gas goes round in minutes, so the picture changed while it was being taken. That made it much harder to make than the picture of the black hole in Messier 87, which is more than a thousand times bigger and heavier.',
        ],
      },
      {
        title: 'Flares',
        paras: [
          'The black hole gives off almost no light of its own. What we see is gas, heated as it falls in. In X-rays it is faint, but now and then it flares.',
          'On 14 September 2013 NASA’s Chandra telescope saw it about 400 times brighter than usual, and in October 2014 about 200 times. Nobody knows why. NASA gives two ideas: gravity tearing an asteroid apart, or magnetic fields near the black hole snapping and joining again.',
        ],
      },
      {
        title: 'Where it is in the sky',
        paras: [
          'No telescope for the eye will show it, but you can look towards it. It lies just off the spout of the Teapot, the best-known shape in Sagittarius, about four and a half degrees from Alnasl, the star at the tip, on the side towards Antares.',
          'The thickest part of the Milky Way is there. From Britain it stays within about ten degrees of the southern horizon, on summer nights. From southern Africa or Australia it passes nearly overhead.',
        ],
        map: { ra: 266.4168, dec: -29.0078, label: 'Sagittarius A*', near: ['Alnasl', 'Antares'], lines: ['Scorpius'] },
      },
    ],
    photo: {
      src: '/img/learn/sagittarius-a-star-eht.jpg', width: 1200, height: 1200,
      alt: 'A fuzzy orange-yellow ring of glowing gas on a black background, with a dark centre.',
      caption: '<b data-k="measured">A picture made from radio signals.</b> The first picture of Sagittarius A*, from the Event Horizon Telescope, reduced in size. The orange is a colour chosen for the radio signal. Credit: EHT Collaboration, by way of ESO. CC BY 4.0.',
    },
    photo2: {
      src: '/img/learn/stars-round-sagittarius-a-gravity-2021.jpg', width: 1280, height: 1280, beside: 'What the telescopes see',
      alt: 'Five fuzzy orange dots on black, four of them close together. One of the four is at the centre of the picture.',
      caption: '<b data-k="measured">A picture made from four telescopes’ light.</b> The dot in the middle is Sagittarius A* itself: not the black hole, which gives off no light, but the glow of hot gas close round it. The other bright dots are stars circling it. It was made at the end of July 2021 with the four big telescopes of the Very Large Telescope. The colour was chosen. Credit: ESO/GRAVITY collaboration, CC BY 4.0.',
    },
    lessons: ['what-a-black-hole-is', 'the-centre-of-the-galaxy', 'the-event-horizon'],
    sources: [
      { label: 'Reid and Brunthaler 2004: its place in the sky', url: 'https://arxiv.org/abs/astro-ph/0408107' },
      { label: 'GRAVITY Collaboration 2022, Astronomy & Astrophysics 657, L12: the distance and mass from four stars', url: 'https://arxiv.org/abs/2112.07478' },
      { label: 'GRAVITY Collaboration 2020, Astronomy & Astrophysics 636, L5: Schwarzschild precession of S2', url: 'https://arxiv.org/abs/2004.07187' },
      { label: 'EHT Collaboration 2022, Astrophysical Journal Letters 930, L12: the ring and the mass', url: 'https://arxiv.org/abs/2311.08680' },
      { label: 'ESO, Astronomers reveal first image of the black hole at the heart of our galaxy (2022)', url: 'https://www.eso.org/public/news/eso2208/' },
      { label: 'ESO, First successful test of Einstein’s general relativity near a supermassive black hole (2018)', url: 'https://www.eso.org/public/news/eso1825/' },
      { label: 'NASA’s Chandra X-ray Observatory, Sagittarius A*: record-breaking outburst (2015)', url: 'https://chandra.harvard.edu/photo/2015/sgra/' },
    ],
  },
];

export const deepSky = (id: string) => DEEP_SKY.find((d) => d.id === id);
