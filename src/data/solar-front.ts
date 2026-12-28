/**
 * The pictures on the Solar System page that differ from the ones in lib/portraits.ts. There each planet stands alone;
 * here all eight stand in one row beside the Sun, so they need even light, level bands and colours that can be compared.
 * `disc` is the globe's mean diameter as a share of the picture's height.
 */
export interface FrontPicture { src: string; width: number; height: number; disc: number }
const B = '/img/front/';
export const FRONT: Record<string, FrontPicture> = {
  jupiter: { src: `${B}jupiter.webp`, width: 900, height: 900, disc: 0.938 },
  saturn: { src: `${B}saturn.webp`, width: 1200, height: 531, disc: 0.937 },
  uranus: { src: `${B}uranus.jpg`, width: 290, height: 290, disc: 0.95 },
  neptune: { src: `${B}neptune.jpg`, width: 289, height: 289, disc: 0.95 },
};
export const FRONT_CREDITS: { what: string; credit: string; href?: string; also?: { what: string; href: string } }[] = [
  { what: 'The Sun’s edge', credit: 'photographed on 25 December 2026 in visible light by NASA’s Solar Dynamics Observatory, and coloured orange. Courtesy of NASA/SDO and the AIA, EVE, and HMI science teams', href: 'https://sdo.gsfc.nasa.gov/data/' },
  { what: 'Mercury', credit: 'NASA/Johns Hopkins University Applied Physics Laboratory/Carnegie Institution of Washington' },
  { what: 'Venus', credit: 'NASA/JPL-Caltech' },
  { what: 'The Earth', credit: 'NASA' },
  { what: 'Mars', credit: 'NASA/JPL/USGS' },
  { what: 'Jupiter', also: { what: 'Saturn', href: 'https://esahubble.org/images/heic1917a/' }, credit: 'NASA, ESA, A. Simon (Goddard Space Flight Center) and M. H. Wong (University of California, Berkeley), June 2019, CC BY 4.0. We turned Jupiter so that its bands lie level', href: 'https://esahubble.org/images/heic1914a/' },
  { what: 'Uranus and Neptune', credit: 'Voyager 2 pictures put into their true colours by P. Irwin and others, Monthly Notices of the Royal Astronomical Society 527 (2024), figure 8, CC BY 4.0', href: 'https://doi.org/10.1093/mnras/stad3761' },
];
