/**
 * The photograph an object's page opens on. One entry per object, by the id in its address; a page without one keeps the ordinary record head.
 * Files in public/img/open: `<id>.webp` is the whole photograph, at most 2,560 px wide; `<id>-tall.webp` is the part shown on a phone.
 * `widest` is the widest shape (width over height) the picture may be cut to with its subject still whole. On a wider window it stops growing and fades into the page.
 * Every licence was read on the source page on the date given.
 */
export interface OpenPhoto {
  width: number; height: number; tallWidth: number; tallHeight: number;
  widest: number;
  /** empty black under the picture on a phone, as a share of its height, so that the name does not cover the subject */
  under?: number;
  /** where the subject sits, as object-position */
  at: string;
  /** the middle of the subject, as shares of the width and height: where "Zoom in" goes */
  middle: [number, number];
  alt: string;
  kind: 'photograph' | 'composite';
  kindSays: string;
  caption: string;
  credit: string;
  source: string;
  licenceRead: string;
  /** the chapter that takes the picture the page used to open on */
  oldPhotoIn?: string;
}

export const OPEN_PHOTOS: Record<string, OpenPhoto> = {
  'orion-nebula': {
    width: 2560, height: 1988, tallWidth: 1170, tallHeight: 1322, widest: 1.95, at: '50% 48%', middle: [.46, .38],
    alt: 'A great bowl of pink, orange and blue-grey gas with a brilliant white centre, a smaller round cloud above it, and dark sky on both sides.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'The whole nebula in visible light and near infrared, from ESO’s VLT Survey Telescope in Chile. The small round cloud above the bright centre is Messier 43.',
    credit: 'ESO/G. Beccari, CC BY 4.0', source: 'https://www.eso.org/public/images/eso1723a/', licenceRead: '2026-12-25',
    oldPhotoIn: 'What you are looking at',
  },
  'andromeda-galaxy': {
    width: 2560, height: 1656, tallWidth: 1170, tallHeight: 1455, widest: 2.2, under: .14, at: '50% 55%', middle: [.51, .5],
    alt: 'The whole Andromeda Galaxy as a long tilted oval with a glowing centre, among countless stars, with two small bright galaxies close to it.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'The whole galaxy, from the Digitized Sky Survey, taken from the ground. The two bright ovals beside it are smaller galaxies, M32 just below the centre and M110 to the upper right. The separate stars are in our own galaxy.',
    credit: 'ESA/Hubble & Digitized Sky Survey 2. Acknowledgment: Davide De Martin (ESA/Hubble), CC BY 4.0', source: 'https://esahubble.org/images/heic1112f/', licenceRead: '2026-12-25',
  },
  europa: {
    width: 2300, height: 1700, tallWidth: 1170, tallHeight: 865, widest: 1.62, under: .3, at: '50% 20%', middle: [.5, .38],
    alt: 'Europa’s sunlit half as a pale blue-white dome criss-crossed by long rust-brown lines, its lower edge fading into night.',
    kind: 'photograph', kindSays: 'A photograph.',
    caption: 'Europa, pieced together from pictures taken by NASA’s Galileo spacecraft in 1995 and 1998, in colours close to what the eye would see. The brown lines are cracks in the ice. The poles are at the left and right.',
    credit: 'NASA/JPL-Caltech/SETI Institute', source: 'https://science.nasa.gov/photojournal/europas-stunning-surface-2/', licenceRead: '2026-12-25',
  },
};
