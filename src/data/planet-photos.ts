/**
 * The one great photograph on each planet's page and the Sun's, straight after the figures (components/PlanetPhoto.astro).
 * Files in public/img/planet-photos: <slug>.webp, <slug>-<mid>.webp for middling windows, and <slug>-tall.webp for a phone,
 * cropped so that the whole subject still shows. The same list feeds the credits on /sources.
 */
import type { Kind } from '../lib/figcap';
export interface PlanetPhoto {
  width: number; height: number;
  /** Width of the middle size, where there is one. */
  mid?: number;
  tall: [number, number];
  kind: Kind;
  /** The first words of the caption: what sort of picture this is. */
  says: string;
  alt: string;
  /** The rest of the caption, as HTML. */
  text: string;
  credit: string;
  source: string;
  /** The name the source gives the picture, for /sources. */
  title: string;
  /** 'foot': the picture stops at a flat cut below, so it thins out there. 'round': its black is not quite black, so every side does. */
  fade?: 'foot' | 'round';
  /** Never drawn wider than the file. */
  own?: boolean;
  /** Pictures already on the page, which its lesson card should not repeat. */
  shown?: string[];
}
export const PLANET_PHOTOS: Record<string, PlanetPhoto> = {
  sun: {
    width: 2560, height: 1349, mid: 1440, tall: [1200, 1282], kind: 'composite', says: 'Two ultraviolet pictures in one.',
    alt: 'The edge of the Sun in orange and gold. A long dark rope of gas rises off the lower left and curls out into space beside a white-hot patch.',
    text: 'On 31 August 2012 a long rope of gas that had been hanging above the Sun broke loose and flew off into space, at more than 1,400 km every second. Your eyes could not see this light, so the colours were chosen.',
    credit: 'NASA/GSFC/SDO, cropped and cut down in size', source: 'https://images.nasa.gov/details/GSFC_20171208_Archive_e001661', title: 'Magnificent CME Erupts on the Sun',
  },
  mercury: {
    width: 2147, height: 1009, mid: 1440, tall: [1200, 1176], kind: 'photograph', says: 'A photograph, joined from many.', fade: 'foot',
    alt: 'Mercury, grey and covered in craters, with a broad smooth plain ringed by rough ground in the upper left.',
    text: 'The side of Mercury with the Caloris basin, the wide smooth plain at the upper left. The MESSENGER spacecraft took the pictures it is joined from.',
    credit: 'NASA/Johns Hopkins University Applied Physics Laboratory/Carnegie Institution of Washington, cropped and cut down in size', source: 'https://science.nasa.gov/photojournal/mercury-globe-0n-180e/', title: 'Mercury Globe: 0°N, 180°E',
  },
  venus: {
    width: 2560, height: 1208, mid: 1440, tall: [1200, 704], kind: 'measured', says: 'Made from radar, not a photograph.',
    alt: 'A crater seen from above and to one side, with a dark flat floor and a bright, ragged apron of thrown-out rock on a dark orange plain.',
    text: 'Howe crater, 37 km across. Clouds hide the ground from cameras in orbit, so the Magellan spacecraft mapped it with radar, and a computer drew this view from the map. The colour is simulated, after colour pictures sent back by the Soviet landers Venera 13 and 14.',
    credit: 'NASA/JPL, cropped and cut down in size', source: 'https://photojournal.jpl.nasa.gov/catalog/PIA00103', title: '3-D Perspective View of Lavinia Planitia',
  },
  earth: {
    width: 2560, height: 1160, mid: 1440, tall: [1200, 1046], kind: 'photograph', says: 'A photograph.',
    alt: 'The curved edge of the Earth at night under a sheet of green light, with a red glow and stars above it.',
    text: 'The northern lights over Manitoba in Canada, seen from the International Space Station on 30 October 2024, 414 km up.',
    credit: 'NASA, cropped and cut down in size', source: 'https://images.nasa.gov/details/iss072e159172', title: 'The aurora borealis blankets the Earth',
  },
  mars: {
    width: 2560, height: 827, mid: 1440, tall: [1200, 775], kind: 'photograph', says: 'A photograph, joined from many.',
    alt: 'A stony red-brown plain running up to a broad smooth mountain under a grey-blue sky.',
    text: 'Looking up at Mount Sharp, from the Curiosity rover in January 2018. The colours were shifted so that the rocks look as they would in daylight on Earth. That is why the sky looks grey-blue.',
    credit: 'NASA/JPL-Caltech/MSSS, cut down in size', source: 'https://photojournal.jpl.nasa.gov/catalog/PIA22313', title: 'Curiosity is Ready for Clay',
  },
  jupiter: {
    width: 3200, height: 1083, mid: 1440, tall: [1200, 508], kind: 'photograph', says: 'A photograph, with its colours strengthened.', fade: 'foot',
    alt: 'The curve of Jupiter against black, streaked with white, blue-grey and orange bands of cloud that fold into each other.',
    text: 'Cloud belts in the south of Jupiter, from the Juno spacecraft on 16 December 2017, about 13,600 km above them.',
    credit: 'enhanced image by Kevin M. Gill (CC BY), based on images provided courtesy of NASA/JPL-Caltech/SwRI/MSSS, cut down in size', source: 'https://photojournal.jpl.nasa.gov/catalog/PIA21974', title: 'Jupiter’s Colorful Cloud Belts',
  },
  saturn: {
    width: 3200, height: 1294, mid: 1920, tall: [1280, 606], kind: 'photograph', says: 'A photograph, joined from many.', shown: ['/img/learn/saturn-cassini-portrait-2004.jpg'],
    alt: 'Saturn lit from the right, pale gold with a blue north, inside wide grey-brown rings. The planet’s shadow cuts the rings in two at the left.',
    text: 'Saturn in natural colour: 126 pictures taken by Cassini in two hours on 6 October 2004, from about 6.3 million km away. The black gap in the rings at the left is the planet’s own shadow. The rings cast shadows too, across the blue north at the top.',
    credit: 'NASA/JPL/Space Science Institute, cropped and cut down in size', source: 'https://science.nasa.gov/photojournal/the-greatest-saturn-portrait-yet/', title: 'The Greatest Saturn Portrait … Yet',
  },
  uranus: {
    width: 1015, height: 1205, tall: [1015, 1205], kind: 'photograph', says: 'Infrared light, in colours that were chosen.', fade: 'round', own: true,
    alt: 'A pale blue globe with a white cap on its right side, standing inside a set of bright, nearly upright rings.',
    text: 'Uranus and its rings, from the Webb telescope in 2023. The planet lies on its side, so the rings stand almost upright. The white patch is the brightening at the pole that faces the Sun.',
    credit: 'NASA, ESA, CSA, STScI, J. DePasquale (STScI), CC BY 4.0, cropped', source: 'https://esawebb.org/images/weic2310a/', title: 'Uranus',
  },
  neptune: {
    width: 1600, height: 1598, tall: [1200, 1198], kind: 'photograph', says: 'Much bluer than the real planet.', fade: 'round', own: true, shown: ['/img/learn/neptune-voyager-2.jpg', '/img/bodies/neptune.jpg'],
    alt: 'A deep blue globe with a dark oval storm near the middle, white streaks of cloud beside it and fainter bands above and below.',
    text: 'To the eye Neptune is a pale greenish blue, as it is drawn <a href="/worlds">among the other planets</a>. This picture was made through green and orange filters by Voyager 2 in August 1989, a few days before it flew past. The stronger colour shows up the Great Dark Spot and the white clouds round it.',
    credit: 'NASA/JPL, cut down in size', source: 'https://science.nasa.gov/photojournal/neptune-full-disk-view/', title: 'Neptune Full Disk View',
  },
};
