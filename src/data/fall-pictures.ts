/**
 * A real picture for each passage of the four giant planets' fall, so that the drawn clouds never fill a whole phone screen by themselves.
 * Files in public/img/fall. Each source's own page was read on 25 December 2026. Nothing here is by Gerald Eichstädt, whose terms do not suit us.
 */
export interface FallPicture { src: string; width: number; height: number; alt: string; kind: 'photograph' | 'composite'; says: string; text: string; credit: string; page: string; round?: boolean }
const P = 'https://images.nasa.gov/details/';
const HUBBLE = 'NASA, ESA, A. Simon (Goddard Space Flight Center), and M.H. Wong (University of California, Berkeley) and the OPAL team, CC BY 4.0';
export const FALL_PICTURES: Record<string, FallPicture> = {
  'jupiter-clouds': {
    src: '/img/fall/jupiter-clouds-juno-2019.webp', width: 1273, height: 865, kind: 'photograph', says: 'A photograph, with its colours strengthened.',
    alt: 'Cream, brown and grey cloud on Jupiter, twisted into long curls and folds, with a small blue-grey oval near the middle.',
    text: 'Clouds in the north of Jupiter, joined from four pictures the Juno spacecraft took on 29 May 2019, from 18,600 km down to 8,600 km above them.',
    credit: 'Enhanced image by Kevin M. Gill (CC BY), based on images provided courtesy of NASA/JPL-Caltech/SwRI/MSSS, cropped', page: `${P}PIA22949`,
  },
  'jupiter-lightning': {
    src: '/img/fall/jupiter-lightning-juno-2020.webp', width: 1024, height: 770, kind: 'photograph', says: 'A photograph.',
    alt: 'Blue-grey cloud near Jupiter’s north pole, with an oval whirl of cloud in the middle and a small bright green dot of light inside it.',
    text: 'The green dot is a flash of lightning, inside a whirl of cloud near the north pole. Juno took the picture on 30 December 2020, from about 32,000 km up.',
    credit: 'NASA/JPL-Caltech/SwRI/MSSS, processed by Kevin M. Gill © CC BY, cropped', page: `${P}PIA25020`,
  },
  'saturn-rings': {
    src: '/img/fall/saturn-rings-cassini.webp', width: 1800, height: 695, kind: 'composite', says: 'A photograph, joined from many.',
    alt: 'The right-hand end of Saturn’s rings: hundreds of fine pale bands curving round, with one broad dark gap and a thin one near the edge.',
    text: 'One end of the rings in natural colour, from the Cassini spacecraft. The broad dark band is the Cassini Division.',
    credit: 'NASA/JPL/Space Science Institute, cropped', page: `${P}PIA06175`,
  },
  'saturn-squashed': {
    src: '/img/fall/saturn-hubble-2021.webp', width: 1180, height: 620, kind: 'photograph', says: 'A photograph.',
    alt: 'The whole of Saturn with its rings, a banded globe of gold and brown that is plainly wider than it is tall.',
    text: 'Saturn on 12 September 2021, from the Hubble Space Telescope. The globe is wider than it is tall.',
    credit: `${HUBBLE}, cropped`, page: 'https://esahubble.org/images/heic2113c/',
  },
  'uranus-found': {
    src: '/img/history/herschel-telescope.webp', width: 959, height: 1230, kind: 'photograph', says: 'A model of the telescope.',
    alt: 'A long wooden telescope with eight flat sides, tilted up on a tall wooden stand with brass fittings.',
    text: 'Herschel found Uranus with a telescope seven feet long, like this one in the Herschel Museum of Astronomy in Bath.',
    credit: 'photograph by Mike Young, public domain, background removed', page: 'https://commons.wikimedia.org/wiki/File:HerschelTelescope.jpg',
  },
  'uranus-haze': {
    src: '/img/fall/uranus-hubble-2021.webp', width: 650, height: 650, kind: 'photograph', round: true, says: 'A photograph, in colours that bring out the haze.',
    alt: 'Uranus as a soft blue ball with a large white and pink cap covering its top half.',
    text: 'The bright cap is haze over the north pole, which is turned towards the Sun. The Hubble Space Telescope, 25 October 2021.',
    credit: HUBBLE, page: 'https://esahubble.org/images/heic2113d/',
  },
  'neptune-wind': {
    src: '/img/fall/neptune-webb-2022.webp', width: 1100, height: 730, kind: 'photograph', says: 'Infrared light, in colours that were chosen.',
    alt: 'Neptune as a pale glowing ball with bright patches in its lower half and two thin rings round it.',
    text: 'The bright patches are high clouds of methane ice, and the fine lines are rings. The James Webb Space Telescope, 12 July 2022.',
    credit: 'NASA, ESA, CSA, and STScI, CC BY 4.0, cropped', page: 'https://esawebb.org/images/weic2214c/',
  },
  'neptune-crescents': {
    src: '/img/fall/neptune-triton-voyager-1989.webp', width: 800, height: 600, kind: 'photograph', says: 'A photograph.',
    alt: 'A great thin crescent of Neptune at the top left, and far below it the tiny crescent of its moon Triton.',
    text: 'Neptune and its moon Triton as crescents, a little over three days after Voyager 2 had passed. North is to the right.',
    credit: 'NASA/JPL', page: `${P}PIA02215`,
  },
};
