/**
 * The photograph an object's page opens on. One entry per object, by the id in its address; a page without one keeps the ordinary record head.
 * Files in public/img/open: `<id>.webp` is the whole photograph, at most 2,560 px wide (3,200 for a long panorama, which a tall window cuts at the ends); `<id>-tall.webp` is the part shown on a phone.
 * `widest` is the widest shape (width over height) the picture may be cut to with its subject still whole. On a wider window it stops growing and fades into the page; a globe on black has its own shape here and is never cut.
 * Every licence was read on the source page on the date given.
 */
export interface OpenPhoto {
  width: number; height: number; tallWidth: number; tallHeight: number;
  /** the part shown on a phone, where it is not `<id>-tall.webp` */
  tall?: string;
  widest: number;
  /** the shape the picture is cut to on an ordinary window, where that is taller than the photograph itself: a panorama may lose its empty ends */
  shape?: number;
  /** empty black under the picture on a phone, as a share of its height, so that the name does not cover the subject */
  under?: number;
  /** where the subject sits, as object-position */
  at: string;
  /** how far the picture is moved to the right on a wide window, as a share of the window: for a whole globe on black, so the name stands beside it */
  shift?: number;
  /** a whole globe on black: on a phone no shade may cut across its lower edge */
  ball?: boolean;
  /** how far the shade behind the name reaches on a wide window, where the usual reach would cut across the subject */
  reach?: string;
  /** how strong the shade behind the name is on a wide window: half for a globe, whose name stands on black, and full for the rest */
  shade?: number;
  /** what we changed, for the licences that ask for it */
  changed?: string;
  /** the middle of the subject, as shares of the width and height: where "Zoom in" goes */
  middle: [number, number];
  alt: string;
  kind: 'photograph' | 'composite';
  kindSays: string;
  caption: string;
  credit: string;
  source: string;
  licenceRead: string;
  /** what the picture shows, for the Sources page, where the id is not the name of an object */
  name?: string;
  /** the chapter that takes the picture the page used to open on, when that is a different photograph ('*' is the first chapter, on a world's page) */
  oldPhotoIn?: string;
}

export const OPEN_PHOTOS: Record<string, OpenPhoto> = {
  'orion-nebula': {
    width: 2560, height: 1988, tallWidth: 1170, tallHeight: 1322, widest: 2.7, at: '50% 40%', middle: [.46, .38],
    alt: 'A great bowl of pink, orange and blue-grey gas with a brilliant white centre, a smaller round cloud above it, and dark sky on both sides.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'The Orion Nebula in visible light and near infrared, from ESO’s VLT Survey Telescope in Chile. The small round cloud above the bright centre is Messier 43.',
    credit: 'ESO/G. Beccari, CC BY 4.0', source: 'https://www.eso.org/public/images/eso1723a/', licenceRead: '2026-12-25',
    oldPhotoIn: 'What you are looking at',
  },
  'andromeda-galaxy': {
    width: 3200, height: 1163, tallWidth: 1170, tallHeight: 1462, widest: 2.75, shape: 2.1, under: .14, at: '46% 50%', middle: [.505, .45],
    alt: 'The Andromeda Galaxy as a long tilted oval, golden in the middle and blue-violet at the ends, wound with lanes of dark dust, with a small bright galaxy above it and stars all round.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'The galaxy from the Kitt Peak Visitor Center in Arizona. The small bright oval above it, left of the middle, is another galaxy, M32. The separate stars are in our own galaxy.',
    credit: 'KPNO/NOIRLab/NSF/AURA/Adam Block, CC BY 4.0', source: 'https://noirlab.edu/public/images/noao-m31fsqblock/', licenceRead: '2026-12-25',
  },
  europa: {
    width: 2300, height: 1700, tallWidth: 1170, tallHeight: 865, widest: 1.62, under: .3, at: '50% 20%', middle: [.5, .38],
    alt: 'Europa’s sunlit half as a pale blue-white dome criss-crossed by long rust-brown lines, its lower edge fading into night.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'Europa, pieced together from pictures taken by NASA’s Galileo spacecraft in 1995 and 1998, in colours close to what the eye would see. The brown lines are cracks in the ice. The poles are at the left and right.',
    credit: 'NASA/JPL-Caltech/SETI Institute', source: 'https://science.nasa.gov/photojournal/europas-stunning-surface-2/', licenceRead: '2026-12-25',
  },
  'sombrero-galaxy': {
    width: 2560, height: 1435, tallWidth: 1170, tallHeight: 820, widest: 3, under: .5, at: '50% 44%', middle: [.49, .49],
    alt: 'A galaxy seen edge-on: a wide white glow, a dark band of dust across its middle and a thin disc stretching to either side.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'A Hubble mosaic of the Sombrero Galaxy. We see it from just six degrees off the plane of its disc.',
    credit: 'NASA/ESA and The Hubble Heritage Team (STScI/AURA), CC BY 4.0', source: 'https://esahubble.org/images/opo0328a/', licenceRead: '2026-12-25',
  },
  'whirlpool-galaxy': {
    width: 2560, height: 1777, tallWidth: 1170, tallHeight: 812, widest: 3, under: .5, at: '50% 42%', middle: [.39, .5],
    alt: 'A spiral galaxy seen face on, with two long arms lined with pink and blue, and a smaller yellow galaxy at the end of one arm.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'The Whirlpool Galaxy by the Hubble Space Telescope in January 2005. The smaller galaxy at the right is its companion, NGC 5195.',
    credit: 'NASA, ESA, S. Beckwith (STScI), and The Hubble Heritage Team (STScI/AURA), CC BY 4.0', source: 'https://esahubble.org/images/heic0506a/', licenceRead: '2026-12-25',
  },
  'messier-81': {
    width: 2560, height: 1720, tallWidth: 1170, tallHeight: 1034, widest: 3, under: .22, at: '50% 46%', middle: [.51, .48],
    alt: 'A tilted spiral galaxy with a large cream-coloured core and thin blue arms winding round it against a dark sky.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'Bode’s Galaxy, a mosaic from the Hubble Space Telescope, taken between 2004 and 2006 in blue, visible and infrared light.',
    credit: 'NASA, ESA and the Hubble Heritage Team (STScI/AURA). Acknowledgment: A. Zezas and J. Huchra (Harvard-Smithsonian Center for Astrophysics), CC BY 4.0', source: 'https://esahubble.org/images/heic0710a/', licenceRead: '2026-12-25',
  },
  'cigar-galaxy': {
    width: 2560, height: 1994, tallWidth: 1170, tallHeight: 949, widest: 3, under: .32, at: '50% 48%', middle: [.5, .47],
    alt: 'A bright, dusty galaxy seen from the side as a slanting streak of light, with ragged red plumes of gas above and below its middle.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'The Cigar Galaxy, a mosaic from the Hubble Space Telescope. The red plumes are glowing hydrogen, blown out from the centre, where stars are forming fast.',
    credit: 'NASA, ESA and the Hubble Heritage Team (STScI/AURA). Acknowledgment: J. Gallagher (University of Wisconsin), M. Mountain (STScI) and P. Puxley (NSF), CC BY 4.0', source: 'https://esahubble.org/images/heic0604a/', licenceRead: '2026-12-25',
    oldPhotoIn: 'What stands out',
  },
  'southern-pinwheel': {
    width: 2560, height: 1665, tallWidth: 1170, tallHeight: 1228, widest: 3, under: .22, at: '50% 50%', middle: [.47, .51],
    alt: 'A spiral galaxy filling the frame, with a yellow-white core and curving arms full of pink clouds, blue stars and dark dust.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'The Southern Pinwheel Galaxy, Messier 83, from the Hubble Space Telescope. The pink patches are clouds where stars are forming.',
    credit: 'NASA, ESA, and the Hubble Heritage Team (STScI/AURA). Acknowledgement: William Blair (Johns Hopkins University), CC BY 4.0', source: 'https://esahubble.org/images/heic1403a/', licenceRead: '2026-12-25',
    oldPhotoIn: 'What stands out',
  },
  'triangulum-galaxy': {
    width: 2560, height: 2147, tallWidth: 1170, tallHeight: 1115, widest: 3, under: .34, at: '50% 47%', middle: [.51, .5],
    alt: 'A loose spiral galaxy with a pale centre and ragged arms dotted with red clouds, in a field of stars.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'The Triangulum Galaxy from ESO’s VLT Survey Telescope in Chile. The red spots along its arms are glowing clouds of gas.',
    credit: 'ESO, CC BY 4.0', source: 'https://www.eso.org/public/images/eso1424a/', licenceRead: '2026-12-25',
    oldPhotoIn: 'What it is',
  },
  'eagle-nebula': {
    width: 2560, height: 2560, tallWidth: 1170, tallHeight: 1376, widest: 3, under: .12, at: '50% 64%', middle: [.48, .5],
    alt: 'A red glowing cloud full of stars, with dark columns of dust in the middle and a cluster of bright blue stars to their upper right.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'The Eagle Nebula by the Wide-Field Imager on the MPG/ESO 2.2-metre telescope at La Silla. The small dark columns at the centre are the Pillars of Creation.',
    credit: 'ESO, CC BY 4.0', source: 'https://www.eso.org/public/images/eso0926a/', licenceRead: '2026-12-25',
  },
  'lagoon-nebula': {
    width: 2560, height: 1714, tallWidth: 1170, tallHeight: 931, widest: 3, under: .36, at: '50% 62%', middle: [.5, .66],
    alt: 'A bright pink cloud with a white heart, crossed by dark threads of dust, in a dense brown field of stars.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'The Lagoon Nebula and the stars round it, from the MPG/ESO 2.2-metre telescope at La Silla in Chile.',
    credit: 'ESO, CC BY 4.0', source: 'https://www.eso.org/public/images/eso0936a/', licenceRead: '2026-12-25',
    oldPhotoIn: 'What stands out',
  },
  'omega-nebula': {
    width: 2560, height: 2560, tallWidth: 1170, tallHeight: 1263, widest: 3, under: .18, at: '50% 46%', middle: [.52, .5],
    alt: 'A pale swan-shaped glow in the middle of a wide field of green and rust-coloured gas, thick with stars.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'The Omega Nebula and its fainter outer parts, from ESO’s VLT Survey Telescope in Chile. This was the first picture released from it.',
    credit: 'ESO/INAF-VST/OmegaCAM. Acknowledgement: OmegaCen/Astro-WISE/Kapteyn Institute, CC BY 4.0', source: 'https://www.eso.org/public/images/eso1119a/', licenceRead: '2026-12-25',
    oldPhotoIn: 'What stands out',
  },
  'helix-nebula': {
    width: 2560, height: 2560, tallWidth: 1170, tallHeight: 1355, widest: 3, under: .12, at: '50% 50%', middle: [.48, .5],
    alt: 'A ring of orange threads round a dark blue centre, like an eye, among bright blue-white stars.',
    kind: 'photograph', kindSays: 'A photograph in infrared light, with the colours chosen.',
    caption: 'The Helix Nebula from ESO’s VISTA telescope in Chile. Infrared light shows strands of cold gas that are mostly hidden in ordinary pictures.',
    credit: 'ESO/VISTA/J. Emerson. Acknowledgment: Cambridge Astronomical Survey Unit, CC BY 4.0', source: 'https://www.eso.org/public/images/eso1205a/', licenceRead: '2026-12-25',
    oldPhotoIn: 'What it is',
  },
  'crab-nebula': {
    width: 2560, height: 1969, tallWidth: 1170, tallHeight: 1170, widest: 1.3, under: .28, at: '50% 50%', middle: [.5, .5], shift: .13, shade: .9,
    alt: 'A ragged oval cloud laced with orange and green threads, glowing blue inside.',
    kind: 'photograph', kindSays: 'A photograph, with the colours chosen.',
    caption: 'The whole Crab Nebula, put together from 24 exposures by the Hubble Space Telescope.',
    credit: 'NASA, ESA and Allison Loll/Jeff Hester (Arizona State University). Acknowledgement: Davide De Martin (ESA/Hubble), CC BY 4.0', source: 'https://esahubble.org/images/heic0515a/', licenceRead: '2026-12-25',
    changed: 'cut down in size, with black added round the edge',
  },
  'ring-nebula': {
    width: 2560, height: 1969, tallWidth: 1170, tallHeight: 1197, widest: 1.3, under: .2, at: '50% 50%', middle: [.5, .5], shift: .13,
    alt: 'A glowing oval ring of blue, green and orange gas with a faint dot at its centre.',
    kind: 'photograph', kindSays: 'A photograph, with the colours chosen.',
    caption: 'The Ring Nebula, from the Hubble Space Telescope with views from the ground added.',
    credit: 'NASA, ESA, and C. Robert O’Dell (Vanderbilt University), CC BY 4.0', source: 'https://esahubble.org/images/heic1310a/', licenceRead: '2026-12-25',
    changed: 'cut down in size, with the faint sky round the nebula faded into black',
  },
  io: {
    width: 2560, height: 1969, tallWidth: 1170, tallHeight: 1170, widest: 1.3, under: .34, at: '50% 50%', middle: [.5, .5], shift: .13, ball: true,
    alt: 'Io as a yellow, orange and pale green globe dotted with black spots and red rings.',
    kind: 'photograph', kindSays: 'A photograph, stitched together from many.',
    caption: 'Io, from NASA’s Galileo spacecraft on 3 July 1999, in colours close to what the eye would see. The dark spots are volcanoes.',
    credit: 'NASA/JPL/University of Arizona', source: 'https://science.nasa.gov/photojournal/global-image-of-io-true-color/', licenceRead: '2026-12-25',
    changed: 'cut down in size, with black added round the edge',
  },
  enceladus: {
    width: 2560, height: 1969, tallWidth: 1170, tallHeight: 1366, widest: 1.3, under: .3, at: '50% 50%', middle: [.5, .55], shift: .13, ball: true,
    alt: 'A white, icy globe, smooth in places and cratered in others, with long blue-green cracks running down to its south pole.',
    kind: 'photograph', kindSays: 'A photograph, stitched together from many, with the colours changed.',
    caption: 'Enceladus from NASA’s Cassini spacecraft on 14 July 2005, made from 21 pictures. Ultraviolet and infrared light were added, which turns the long cracks blue: the ice there has coarser grains.',
    credit: 'NASA/JPL/Space Science Institute', source: 'https://science.nasa.gov/photojournal/zooming-in-on-enceladus-mosaic/', licenceRead: '2026-12-25',
    changed: 'cut down in size, with black added round the edge',
    oldPhotoIn: '*',
  },
  triton: {
    width: 2560, height: 1600, tallWidth: 1170, tallHeight: 925, widest: 1.6, under: .42, at: '50% 50%', middle: [.45, .5], shift: .12,
    alt: 'A lit part of a globe, pinkish and pale grey, its lower half covered in bright patchy frost and its upper half in a wrinkled texture.',
    kind: 'photograph', kindSays: 'A photograph, stitched together from many.',
    caption: 'Triton from NASA’s Voyager 2 in August 1989. The colours were made from pictures through orange, violet and ultraviolet filters, so they are close to, but not exactly, what the eye would see. The pale frost at the bottom is the southern ice cap.',
    credit: 'NASA/JPL/USGS', source: 'https://science.nasa.gov/photojournal/global-color-mosaic-of-triton/', licenceRead: '2026-12-25',
    changed: 'cut down in size, with black added round the edge',
  },
  pluto: {
    width: 2560, height: 2048, tallWidth: 1170, tallHeight: 1170, widest: 1.25, under: .32, at: '50% 50%', middle: [.52, .52], shift: .13, ball: true,
    alt: 'The globe of Pluto: a large pale, smooth, heart-shaped plain on the right, dark reddish ground at the lower left, and cratered country round the rest.',
    kind: 'photograph', kindSays: 'A photograph, with the colours stretched.',
    caption: 'Pluto on 14 July 2015, from NASA’s New Horizons spacecraft, which combined blue, red and infrared pictures. The colours are enhanced so that the differences between one kind of ground and another show up. The pale heart is Sputnik Planitia.',
    credit: 'NASA/Johns Hopkins University Applied Physics Laboratory/Southwest Research Institute', source: 'https://science.nasa.gov/photojournal/the-rich-color-variations-of-pluto/', licenceRead: '2026-12-25',
    changed: 'cut down in size, with black added at the sides',
  },
  charon: {
    width: 2500, height: 2000, tallWidth: 1170, tallHeight: 1196, widest: 1.25, under: .32, at: '50% 50%', middle: [.48, .48], shift: .13, ball: true,
    alt: 'A grey globe with a rust-red cap at the top, a broad belt of cracked ground across its middle and craters scattered below.',
    kind: 'photograph', kindSays: 'A photograph, with the colours stretched.',
    caption: 'Charon just before the closest approach of NASA’s New Horizons spacecraft on 14 July 2015. Blue, red and infrared pictures were combined, and the colours are enhanced to bring out differences in the ground.',
    credit: 'NASA/Johns Hopkins University Applied Physics Laboratory/Southwest Research Institute', source: 'https://science.nasa.gov/photojournal/charon-in-enhanced-color/', licenceRead: '2026-12-25',
    changed: 'cut down in size, with black added at the sides',
  },
  'black-eye-galaxy': {
    width: 2560, height: 2211, tallWidth: 1170, tallHeight: 1263, widest: 3, under: .2, at: '50% 46%', middle: [.49, .47],
    alt: 'A tilted spiral galaxy with a bright golden heart, a thick dark brown band of dust curling round one side of it, and smooth blue-grey arms outside.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'The Black Eye Galaxy from the Hubble Space Telescope, in visible and ultraviolet light. The dark band is dust in front of the bright middle.',
    credit: 'ESA/Hubble & NASA, J. Lee and the PHANGS-HST Team. Acknowledgement: Judy Schmidt, CC BY 4.0', source: 'https://esahubble.org/images/potw2108a/', licenceRead: '2026-12-25',
  },
  'messier-61': {
    width: 2200, height: 2147, tallWidth: 1170, tallHeight: 1297, widest: 3, under: .2, at: '50% 52%', middle: [.52, .55],
    alt: 'A spiral galaxy seen face-on, with a small bright yellow core and wide arms of blue stars, brown dust and pink glowing patches.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'Messier 61, from the Hubble Space Telescope and ESO’s Very Large Telescope, in visible and ultraviolet light. The red patches are clouds where stars have just formed.',
    credit: 'ESA/Hubble & NASA, ESO, J. Lee and the PHANGS-HST Team, CC BY 4.0', source: 'https://esahubble.org/images/potw2114a/', licenceRead: '2026-12-25',
  },
  'messier-74': {
    width: 2200, height: 1990, tallWidth: 1170, tallHeight: 1208, widest: 3, under: .2, at: '50% 82%', middle: [.47, .62],
    alt: 'A spiral galaxy seen face-on, with a pale gold core and long, even arms threaded with dark dust and dotted with pink clouds of gas.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'Messier 74, from the Hubble Space Telescope. The pink patches are clouds of hydrogen lit by hot young stars, and the dark threads along the arms are dust.',
    credit: 'ESA/Hubble & NASA, R. Chandar, CC BY 4.0', source: 'https://esahubble.org/images/potw2235a/', licenceRead: '2026-12-25',
  },
  'messier-77': {
    width: 2560, height: 2782, tallWidth: 1170, tallHeight: 1258, widest: 3, under: .2, at: '50% 50%', middle: [.52, .53],
    alt: 'A round spiral galaxy seen face-on, with a white core, tightly curled arms full of pink patches, and a bright spiked star at the lower left.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'Messier 77, sometimes called the Squid Galaxy, from the Hubble Space Telescope, in visible and ultraviolet light. The pink patches are clouds where stars are forming.',
    credit: 'ESA/Hubble & NASA, L. C. Ho, D. Thilker, CC BY 4.0', source: 'https://esahubble.org/images/potw2515a/', licenceRead: '2026-12-25',
  },
  'messier-66': {
    width: 2560, height: 1772, tallWidth: 1170, tallHeight: 1246, widest: 3, under: .2, at: '50% 24%', middle: [.38, .25],
    alt: 'A close view of a tilted spiral galaxy with a long bright core, thick brown lanes of dust, blue star clusters and pink glowing clouds.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'Part of Messier 66, from the Hubble Space Telescope, in green light, near infrared and the red glow of hydrogen. Its core sits off-centre.',
    credit: 'NASA, ESA and the Hubble Heritage (STScI/AURA)-ESA/Hubble Collaboration. Acknowledgement: Davide De Martin and Robert Gendler, CC BY 4.0', source: 'https://esahubble.org/images/heic1006a/', licenceRead: '2026-12-25',
  },
  'messier-88': {
    width: 2560, height: 1225, tallWidth: 1170, tallHeight: 778, widest: 3, under: .42, at: '50% 50%', middle: [.5, .41],
    alt: 'A wide, tilted spiral galaxy with a glowing cream centre and tightly wound arms of blue stars, rust-brown dust and pink dots.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'Messier 88, from the Hubble Space Telescope, in visible and ultraviolet light. The pink dots are clouds where stars are forming.',
    credit: 'ESA/Hubble & NASA, D. Thilker and the MAUVE-HST Team, CC BY 4.0', source: 'https://esahubble.org/images/potm2605a/', licenceRead: '2026-12-25',
  },
  'messier-90': {
    width: 2560, height: 2324, tallWidth: 1170, tallHeight: 1142, widest: 3, under: .22, at: '50% 42%', middle: [.52, .45],
    alt: 'A tilted spiral galaxy with a bright centre, a disc crowded with red-brown dust and blue and pink patches, and a pale halo round it.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'Messier 90, from the Hubble Space Telescope, in visible and ultraviolet light. The faint glow round the disc is gas pulled out of the galaxy as it passed near the middle of the Virgo Cluster.',
    credit: 'ESA/Hubble & NASA, D. Thilker, J. Lee and the PHANGS-HST Team, CC BY 4.0', source: 'https://esahubble.org/images/potw2442a/', licenceRead: '2026-12-25',
  },
  'messier-96': {
    width: 2560, height: 2435, tallWidth: 1170, tallHeight: 1196, widest: 3, under: .2, at: '50% 66%', middle: [.5, .53],
    alt: 'A spiral galaxy with a bright cream core set off-centre, threads of dark red dust, and an oval ring of blue stars and pink bubbles of gas round it.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'Messier 96, from the Hubble Space Telescope, in visible and ultraviolet light. The pink bubbles are gas round hot young stars.',
    credit: 'ESA/Hubble & NASA, F. Belfiore, D. Calzetti, CC BY 4.0', source: 'https://esahubble.org/images/potw2534a/', licenceRead: '2026-12-25',
  },
  'messier-106': {
    width: 2560, height: 1999, tallWidth: 1170, tallHeight: 1097, widest: 3, under: .24, at: '50% 42%', middle: [.48, .45],
    alt: 'A tilted spiral galaxy with a bright yellow heart, blue and pink outer arms, and two extra arms of red gas reaching out across it.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'Messier 106, from the Hubble Space Telescope with pictures added by the amateur astronomers Robert Gendler and Jay GaBany.',
    credit: 'NASA, ESA, the Hubble Heritage Team (STScI/AURA), and R. Gendler (for the Hubble Heritage Team). Acknowledgment: J. GaBany, CC BY 4.0', source: 'https://esahubble.org/images/heic1302a/', licenceRead: '2026-12-25',
    oldPhotoIn: 'The picture',
  },
  'messier-102': {
    width: 2560, height: 3014, tallWidth: 1170, tallHeight: 1136, widest: 1.25, under: .24, at: '50% 54%', middle: [.5, .53], shift: .13, shade: .8,
    alt: 'A galaxy seen edge-on: a thin, crisp line of dark dust across a long glowing disc, with a smooth pale halo above and below.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'The Spindle Galaxy, NGC 5866, which may be Messier 102, from the Hubble Space Telescope. The dark line is dust in its disc, seen from the edge.',
    credit: 'NASA, ESA, and The Hubble Heritage Team (STScI/AURA), CC BY 4.0', source: 'https://esahubble.org/images/opo0624a/', licenceRead: '2026-12-25',
    oldPhotoIn: 'The picture',
  },
  'trifid-nebula': {
    width: 2560, height: 2358, tallWidth: 1170, tallHeight: 1232, widest: 3, under: .2, at: '50% 58%', middle: [.42, .55],
    alt: 'A round pink cloud split by dark lanes of dust that meet near its bright middle, with a soft blue cloud above it and stars all round.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'The Trifid Nebula by the Wide-Field Imager on the MPG/ESO 2.2-metre telescope at La Silla in Chile. The name means split in three, after the dark lanes of dust.',
    credit: 'ESO, CC BY 4.0', source: 'https://www.eso.org/public/images/eso0930a/', licenceRead: '2026-12-25',
    changed: 'cropped and cut down in size',
    oldPhotoIn: 'What stands out',
  },
  'messier-78': {
    width: 2560, height: 2481, tallWidth: 1170, tallHeight: 1346, widest: 3, under: .16, at: '50% 62%', middle: [.47, .52],
    alt: 'Two pale blue clouds glowing among dark brown ridges of dust, on a dim red sky full of stars.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'Messier 78 by the Wide Field Imager on the MPG/ESO 2.2-metre telescope at La Silla in Chile. The blue clouds are dust, shining with the light of stars nearby.',
    credit: 'ESO/Igor Chekalin, CC BY 4.0', source: 'https://www.eso.org/public/images/eso1105a/', licenceRead: '2026-12-25',
    oldPhotoIn: 'The picture',
  },
  'pillars-of-creation': {
    width: 2560, height: 2670, tallWidth: 1170, tallHeight: 1495, widest: 3, under: .1, at: '50% 27%', middle: [.48, .4],
    alt: 'Three tall columns of brown dust with glowing edges, rising against blue-green gas and a few pink stars.',
    kind: 'photograph', kindSays: 'A photograph, with the colours chosen.',
    caption: 'The Pillars of Creation from the Hubble Space Telescope, in light from oxygen, hydrogen and sulphur, each given a colour of its own.',
    credit: 'NASA, ESA/Hubble and the Hubble Heritage Team, CC BY 4.0', source: 'https://esahubble.org/images/heic1501a/', licenceRead: '2026-12-25',
    oldPhotoIn: 'What they are',
  },
  'messier-45': {
    width: 2560, height: 1869, tallWidth: 1170, tallHeight: 971, widest: 3, under: .3, at: '50% 50%', middle: [.52, .6],
    alt: 'A handful of brilliant blue-white stars wrapped in soft blue haze, with small orange stars scattered between them.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'The Pleiades from the WIYN 0.9-metre telescope at Kitt Peak in Arizona. The blue haze is dust, lit by the stars.',
    credit: 'NOIRLab/NSF/AURA/T.A. Rector (University of Alaska Anchorage), R. Cool (University of Arizona) and WIYN, CC BY 4.0', source: 'https://noirlab.edu/public/images/noao-m45/', licenceRead: '2026-12-25',
  },
  'hercules-cluster': {
    width: 1700, height: 1700, tallWidth: 1170, tallHeight: 1300, widest: 3, under: .16, at: '50% 50%', middle: [.5, .5],
    alt: 'Thousands of white, blue and orange stars, packed more and more closely towards the middle.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'The middle of the Hercules Cluster, Messier 13, from the Hubble Space Telescope, in blue, red and near-infrared light.',
    credit: 'ESA/Hubble and NASA, CC BY 4.0', source: 'https://esahubble.org/images/potw1011a/', licenceRead: '2026-12-25',
  },
  'messier-30': {
    width: 2200, height: 1940, tallWidth: 1170, tallHeight: 1199, widest: 3, under: .2, at: '50% 50%', middle: [.48, .5],
    alt: 'A crowd of gold and blue stars that thickens to a pale blue-white glow in the middle.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'Messier 30, from the Hubble Space Telescope, in light from ultraviolet to near infrared. The bluest stars gather towards the middle.',
    credit: 'ESA/Hubble & NASA, M. Libralato, G. Piotto, A. Sarajedini, CC BY 4.0', source: 'https://esahubble.org/images/potm2610a/', licenceRead: '2026-12-25',
  },
  'dumbbell-nebula': {
    width: 2100, height: 1764, tallWidth: 1170, tallHeight: 1365, widest: 1.6, under: .2, at: '50% 28%', middle: [.48, .47], shift: .17, shade: .95, reach: '47rem',
    alt: 'A bright white and pink oval of gas inside a much wider, ragged halo of blue and red, among thousands of stars.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'The whole Dumbbell Nebula in light from oxygen (blue), hydrogen (red) and sulphur (green), from the Mayall telescope at Kitt Peak. The faint outer halo shows only in a long exposure.',
    credit: 'T.A. Rector (University of Alaska Anchorage) and H. Schweiker (WIYN and NOIRLab/NSF/AURA), CC BY 4.0', source: 'https://noirlab.edu/public/images/noao-m27-kpno-mayall-4-m/', licenceRead: '2026-12-25',
    changed: 'cut down in size',
    oldPhotoIn: 'What stands out',
  },
  'messier-76': {
    width: 2560, height: 1615, tallWidth: 1170, tallHeight: 863, widest: 1.62, under: .5, at: '50% 50%', middle: [.52, .5], shift: .15, shade: .45,
    alt: 'A glowing nebula with a bright pink and white bar in the middle and a round blue lobe edged with orange on each side, among stars.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'The Little Dumbbell from the Hubble Space Telescope. The bright bar is a ring of gas seen edge-on. Red is light from nitrogen and blue is light from oxygen.',
    credit: 'NASA, ESA, STScI, A. Pagan (STScI), CC BY 4.0', source: 'https://esahubble.org/images/heic2408a/', licenceRead: '2026-12-25',
    changed: 'cut down in size',
  },
  'messier-97': {
    width: 2257, height: 1894, tallWidth: 1170, tallHeight: 1263, widest: 1.55, under: .25, at: '50% 0%', middle: [.6, .41], shift: .13, shade: .45,
    alt: 'A round pink ball of glowing gas with an orange rim and two darker patches near the middle, and a small spiral galaxy far off at the lower left.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'The Owl Nebula from the Gemini North telescope, with colours standing for light through different filters. The smudge at the lower left is a distant galaxy.',
    credit: 'International Gemini Observatory/NOIRLab/NSF/AURA/Émilie Storer (Collège Charlemagne, QUE)/André-Nicolas Chené (HIA/NRC of Canada)/T. Rector (U. Alaska, Anchorage), CC BY 4.0', source: 'https://noirlab.edu/public/images/geminiann10008a/', licenceRead: '2026-12-25',
    changed: 'cropped at one edge',
  },
  'messier-65': {
    width: 2560, height: 1595, tallWidth: 1170, tallHeight: 968, widest: 3, under: .35, at: '50% 45%', middle: [.5, .48],
    alt: 'A pale spiral galaxy seen steeply tilted, a long oval with a bright centre and a thin brown lane of dust along its near side, among stars.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'Messier 65, cut from a picture of the Leo Triplet by ESO’s VLT Survey Telescope in Chile. The galaxy is a round disc that we see steeply tilted.',
    credit: 'ESO/INAF-VST/OmegaCAM. Acknowledgement: OmegaCen/Astro-WISE/Kapteyn Institute, CC BY 4.0', source: 'https://www.eso.org/public/images/eso1126a/', licenceRead: '2026-12-25',
    changed: 'cropped and cut down in size',
  },
  'messier-60': {
    width: 2560, height: 2160, tallWidth: 1170, tallHeight: 1125, widest: 1.5, under: .25, at: '50% 20%', middle: [.51, .52], shift: 0.16,
    alt: 'A huge, smooth, pale glow with a brilliant centre, and a much smaller blue spiral galaxy at its upper right.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'Messier 60 and, at the upper right, the smaller spiral galaxy NGC 4647, from the Hubble Space Telescope. The two are together known as Arp 116.',
    credit: 'NASA, ESA, CC BY 4.0', source: 'https://esahubble.org/images/heic1213a/', licenceRead: '2026-12-25',
    changed: 'cut down in size',
    oldPhotoIn: 'What stands out',
  },
  'messier-95': {
    width: 2043, height: 2044, tallWidth: 1170, tallHeight: 1197, widest: 2.4, under: .2, at: '50% 55%', middle: [.5, .5],
    alt: 'A spiral galaxy seen nearly face-on, with a golden centre inside a bright ring and faint blue arms spreading out into the dark.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'Messier 95 from ESO’s Very Large Telescope in Chile. Its arms form an almost perfect circle round the centre before they spread out.',
    credit: 'ESO, CC BY 4.0', source: 'https://www.eso.org/public/images/potw1212a/', licenceRead: '2026-12-25',
    oldPhotoIn: 'What stands out',
  },
  'messier-99': {
    width: 1660, height: 1659, tallWidth: 1170, tallHeight: 1223, widest: 2, under: .2, at: '50% 60%', middle: [.47, .51],
    alt: 'A whole spiral galaxy seen face-on, with a gold core, arms dotted with pink and blue, and one arm swinging out wide on the right.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'The whole of Messier 99, from an ESO telescope in Chile. Only about one spiral galaxy in ten has arms as clear as these.',
    credit: 'ESO, CC BY 4.0', source: 'https://www.eso.org/public/images/potw2123a/', licenceRead: '2026-12-25',
    oldPhotoIn: 'What stands out',
  },
  'messier-100': {
    width: 2560, height: 2536, tallWidth: 1170, tallHeight: 1317, widest: 3, under: .2, at: '50% 42%', middle: [.37, .42],
    alt: 'The middle of a spiral galaxy filling the frame, with a small golden core and blue arms and brown dust lanes winding round it.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'The middle of Messier 100, taken with the Hubble Space Telescope’s Wide Field Camera 3.',
    credit: 'NASA, ESA, CC BY 4.0', source: 'https://esahubble.org/images/potw1850a/', licenceRead: '2026-12-25',
    changed: 'cut down in size',
  },
  dione: {
    width: 2560, height: 1969, tallWidth: 1170, tallHeight: 1134, widest: 1.3, under: .3, at: '50% 50%', middle: [.5, .5], shift: 0.13, ball: true,
    alt: 'Dione as a whole pale grey ball covered in craters, with thin straight cracks near the right edge and faint bright streaks at the left.',
    kind: 'photograph', kindSays: 'A photograph, stitched together from many.',
    caption: 'Dione from NASA’s Cassini spacecraft on 11 October 2005. The thin black mark near the top is a gap between the pictures. The bright streaks at the left edge are part of its cliffs of ice.',
    credit: 'NASA/JPL/Space Science Institute', source: 'https://science.nasa.gov/photojournal/dione-in-full-view/', licenceRead: '2026-12-25',
    changed: 'cut down in size, with black added round the edge',
    oldPhotoIn: '*',
  },
  iapetus: {
    width: 2560, height: 1969, tallWidth: 1170, tallHeight: 1207, widest: 1.3, under: .3, at: '50% 50%', middle: [.5, .5], shift: 0.13, ball: true,
    alt: 'Iapetus as a whole ball, cream and white, with dark brown ground spreading in from the right in thousands of small patches and a huge old crater near the bottom.',
    kind: 'photograph', kindSays: 'A photograph, stitched together from many, with the colours exaggerated.',
    caption: 'The bright side of Iapetus from NASA’s Cassini spacecraft on 10 September 2007, with the dark side beginning at the right. The brown is much weaker to the eye.',
    credit: 'NASA/JPL/Space Science Institute', source: 'https://science.nasa.gov/photojournal/the-other-side-of-iapetus/', licenceRead: '2026-12-25',
    changed: 'cut down in size, with black added round the edge',
    oldPhotoIn: '*',
  },
  mimas: {
    width: 2560, height: 1969, tallWidth: 1170, tallHeight: 1170, widest: 1.3, under: .32, at: '50% 50%', middle: [.53, .48], shift: 0.13, ball: true,
    alt: 'A small grey moon covered in craters, with one enormous crater facing us that has steep walls and a peak in the middle.',
    kind: 'photograph', kindSays: 'A photograph, stitched together from many.',
    caption: 'Mimas from NASA’s Cassini spacecraft, released in 2010, looking straight at the crater Herschel, 130 km wide.',
    credit: 'NASA/JPL/Space Science Institute', source: 'https://science.nasa.gov/photojournal/examining-herschel-crater/', licenceRead: '2026-12-25',
    changed: 'cut down in size, with black added round the edge',
    oldPhotoIn: '*',
  },
  tethys: {
    width: 2560, height: 1969, tallWidth: 1170, tallHeight: 1125, widest: 1.3, under: .34, at: '50% 50%', middle: [.5, .5], shift: 0.13, ball: true,
    alt: 'Tethys as a whole pale grey ball covered in craters, brightest at the lower left, with a long worn canyon down one side.',
    kind: 'photograph', kindSays: 'A photograph, stitched together from nine.',
    caption: 'Tethys from NASA’s Cassini spacecraft on 24 September 2005. The long canyon at the lower left is Ithaca Chasma.',
    credit: 'NASA/JPL/Space Science Institute', source: 'https://science.nasa.gov/photojournal/tethys-in-full-view/', licenceRead: '2026-12-25',
    changed: 'cut down in size, with black added round the edge',
    oldPhotoIn: '*',
  },
  phobos: {
    width: 2560, height: 1969, tallWidth: 1170, tallHeight: 1112, widest: 1.3, under: .34, at: '50% 50%', middle: [.62, .52], shift: 0.13, ball: true,
    alt: 'A lumpy, reddish-brown moon with shallow grooves and small craters, and a wide crater at its right edge with paler, bluer ground beside it.',
    kind: 'photograph', kindSays: 'A photograph, with processed colour.',
    caption: 'Phobos on 23 March 2008, from the HiRISE camera on NASA’s Mars Reconnaissance Orbiter, about 6,800 km away. The big crater at the right is Stickney. The colours come from blue-green, red and near-infrared light.',
    credit: 'NASA/JPL-Caltech/University of Arizona', source: 'https://science.nasa.gov/photojournal/phobos-from-6800-kilometers-color/', licenceRead: '2026-12-25',
    changed: 'cut down in size, with black added round the edge, and the faint streaks in the black sky removed',
  },
};

/** The photographs that whole sections open on, by the id of the file. Each opens on a picture that no other page opens on, but Galaxies and nebulae, which opens on its first galaxy, cut square on a phone so that the list is near. */
export const SECTION_PHOTOS: Record<string, OpenPhoto> = {
  'andromeda-galaxy': { ...OPEN_PHOTOS['andromeda-galaxy'], tall: '/img/open/andromeda-galaxy-square.webp', tallWidth: 1170, tallHeight: 1170, under: .2 },
  'milky-way': {
    name: 'The Milky Way, the whole sky', width: 2560, height: 1109, tallWidth: 1170, tallHeight: 1040, widest: 3, shape: 2, under: .1, at: '50% 50%', shade: .4, middle: [.5, .5],
    alt: 'The whole night sky in one picture: the Milky Way as a bright band crossed by dark dust, thickest in the middle, with two small hazy patches below it.',
    kind: 'composite', kindSays: 'A photograph, joined from many.',
    caption: 'The sky all the way round the Earth, laid out flat. The band is our own galaxy, seen from inside. On the whole picture, two hazy patches below it are its small neighbours, the Magellanic Clouds.',
    credit: 'ESO/S. Brunier, CC BY 4.0', source: 'https://www.eso.org/public/images/eso0932a/', licenceRead: '2026-12-25',
    changed: 'cropped at the top and bottom and cut down in size',
  },
  'venus-transit': {
    name: 'Venus passing the Sun, 2012', width: 2340, height: 1400, tallWidth: 1170, tallHeight: 999, widest: 2.7, under: .16, at: '50% 0%', middle: [.3, .3],
    alt: 'The edge of the Sun in gold, with bright loops of hot gas rising from it, and Venus as a small black disc just outside the edge.',
    kind: 'photograph', kindSays: 'A photograph in ultraviolet light, coloured gold.',
    caption: 'Venus, the black disc, about to cross the Sun on 5 June 2012, seen by NASA’s Solar Dynamics Observatory. In 1761 and 1769 astronomers timed the same event to measure how far away the Sun is.',
    credit: 'NASA/SDO, AIA', source: 'https://images.nasa.gov/details/GSFC_20171208_Archive_e001745', licenceRead: '2026-12-25',
    changed: 'brightened evenly',
  },
  'vlt-lasers': {
    name: 'Lasers of the Very Large Telescope', width: 2560, height: 1704, tallWidth: 1170, tallHeight: 1123, widest: 2.7, under: .12, at: '50% 62%', middle: [.52, .55],
    alt: 'Looking up from inside a dark telescope dome: four bright orange laser beams run from the telescope to a point in a starry sky, seen through the open roof.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'Four lasers leaving one of the telescopes of ESO’s Very Large Telescope in Chile, in 2016. They make points of light high in the air, and the telescope watches those to undo the blur of the atmosphere.',
    credit: 'ESO/F. Kamphues, CC BY 4.0', source: 'https://www.eso.org/public/images/eso1613a/', licenceRead: '2026-12-25',
  },
  'saturn-backlit': {
    name: 'Saturn from behind', width: 3200, height: 1244, tallWidth: 1170, tallHeight: 952, widest: 2.57, shape: 2.1, under: .36, at: '50% 50%', shade: .6, middle: [.5, .54],
    alt: 'The dark disc of Saturn with the Sun hidden behind it, circled by golden rings and by wide, faint blue rings outside them.',
    kind: 'composite', kindSays: 'A photograph, joined from many.',
    caption: 'Saturn with the Sun behind it, taken by the Cassini spacecraft on 19 July 2013. It is joined from 141 pictures, in natural colour.',
    credit: 'NASA/JPL-Caltech/SSI', source: 'https://images.nasa.gov/details/PIA17172', licenceRead: '2026-12-25',
  },
};
