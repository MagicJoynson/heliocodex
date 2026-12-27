// The thing itself for each moment on /history: the page, sketch, telescope, chart or figures the discovery rests on.
// Every file's licence page was read before it was used; the credits are repeated on /sources.
export type Evidence = { src: string; tall?: string; width: number; height: number; tallSize?: [number, number]; alt: string; caption: string; shape: 'page' | 'object' | 'chart';
  /** Our own labels over the picture, placed in per cent of its width and height on a wide screen and on a phone. */
  marks?: { says: string; wide: [number, number]; tall: [number, number]; side: 'left' | 'right' }[] };

const C = 'https://commons.wikimedia.org/wiki/File:';
export const EVIDENCE: Record<string, Evidence> = {
  'galileo-1610': {
    src: '/img/history/galileo-page-23.webp', width: 1400, height: 1030, shape: 'page',
    alt: 'Part of a printed page in Latin with two small drawings. Each shows a circle for Jupiter with two stars on either side of it; in the second drawing the stars have moved.',
    caption: `<b data-k="photograph">Galileo’s own book, page 23.</b> The night of 4 February 1610, twice. The circle is Jupiter and the stars are its moons, two on each side. Five hours later, in the lower drawing, they have moved. <a href="https://library.si.edu/digital-library/book/sidereusnuncius00gali">Smithsonian Libraries and Archives</a>, CC0, cropped and darkened slightly.`,
  },
  'transits-of-venus-1761-1769': {
    src: '/img/history/cook-appearances-of-venus.webp', width: 1500, height: 1067, shape: 'page',
    alt: 'An old engraving headed Appearances of Venus by Capt. Cook: six drawings of a black disc at the curved edge of the Sun. In two of them a dark neck joins the disc to the edge.',
    caption: `<b data-k="photograph">What James Cook saw at Tahiti in June 1769.</b> Read it from the bottom up. Figure 1 is Venus just touching the Sun, at 9:21 and 50 seconds by the clock. In figure 2, at 9:39 and 20 seconds, a dark neck still joins it to the edge. By figure 3, a minute later, it is clear. That neck made the time hard to judge. Philosophical Transactions, volume 61, <a href="https://archive.org/details/philosophicaltra6117roya">Natural History Museum Library, London</a>, public domain, cropped, its yellow reduced.`,
  },
  'herschel-uranus-1781': {
    src: '/img/history/herschel-telescope.webp', width: 959, height: 1230, shape: 'object',
    alt: 'A long wooden telescope with eight flat sides, tilted up on a tall wooden stand with brass fittings.',
    caption: `<b data-k="photograph">A model of the telescope.</b> Herschel found Uranus with a telescope seven feet long, like this one in the Herschel Museum of Astronomy in Bath. The mirror sits at the bottom of the tube, and he looked in at the side, near the top. Photograph by <a href="${C}HerschelTelescope.jpg">Mike Young</a>, public domain, background removed.`,
  },
  'neptune-1846': {
    src: '/img/history/neptune-chart-whole.webp', tall: '/img/history/neptune-chart-tall.webp', width: 1702, height: 582, tallSize: [487, 250], shape: 'chart',
    alt: 'Part of a printed star chart on yellowed paper. A small pencilled square and a small pencilled circle lie close together among the stars, joined by lines to German notes in the margin.',
    caption: `<b data-k="photograph">The chart that gave Neptune away.</b> It was new in 1846, and the planet was a point of light in the sky that was not on it. The square is where Neptune was worked out to be, the circle where it was seen: pencilled in some time after, it is thought by Johann Galle, who found it. The two printed labels are ours. The chart is Carl Bremiker’s and is out of copyright. Our picture of it is figure 6.5 of <a href="https://arxiv.org/abs/2108.06305">Davor Krajnović’s chapter of 2021</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, cropped and darkened slightly. The copy it shows is in the Library of the Leibniz Institute for Astrophysics Potsdam.`,
    marks: [{ says: 'Worked out', wide: [31.9, 50.7], tall: [67.3, 51.5], side: 'right' }, { says: 'Seen', wide: [26.7, 52.9], tall: [49.4, 56.8], side: 'left' }],
  },
};

/** Table 1 of Hubble’s paper of 1929: distance in millions of parsecs and velocity in km/s, for his 24 nebulae. */
export const HUBBLE_1929: [string, number, number][] = [
  ['Small Magellanic Cloud', .032, 170], ['Large Magellanic Cloud', .034, 290], ['NGC 6822', .214, -130], ['Messier 33', .263, -70], ['Messier 32', .275, -185], ['Andromeda', .275, -220],
  ['Messier 101', .45, 200], ['Messier 94', .5, 290], ['Messier 51', .5, 270], ['NGC 4449', .63, 200], ['NGC 4214', .8, 300], ['Messier 81', .9, -30], ['Messier 66', .9, 650], ['Messier 64', .9, 150],
  ['Messier 83', .9, 500], ['Messier 77', 1, 920], ['Messier 63', 1.1, 450], ['NGC 7331', 1.1, 500], ['Messier 106', 1.4, 500], ['NGC 4151', 1.7, 960], ['Messier 85', 2, 500], ['Messier 49', 2, 850], ['Messier 87', 2, 800], ['Messier 60', 2, 1090],
];

/** Table I of Harvard Circular 173 (1912): the period in days, then the magnitude at brightest and at faintest, of 25 stars in the
 *  Small Magellanic Cloud. The two lines are hers too: the slope is the one she prints, one magnitude brighter for each 0.48 in the
 *  logarithm of the period, and their heights are set by the differences she prints beside each star, not by a fit of ours.
 *  Star 1374 (8.397 days) is right as it stands: its faintest value, 15.2, disagrees with its own printed difference by 0.6, but
 *  15.2 is where her graph puts it. */
export const LEAVITT_1912: [number, number, number][] = [[1.25336, 14.8, 16.1], [1.6637, 14.8, 16.4], [1.762, 14.8, 16.4], [1.87502, 15.1, 16.3], [2.17352, 14.7, 15.6], [2.913, 14.4, 15.7], [3.501, 14.7, 15.9], [4.2897, 14.6, 16.1], [4.547, 14.3, 15.3], [4.9866, 14.3, 15.5], [5.311, 14.4, 15.4], [5.323, 14.3, 15.2], [6.2926, 13.8, 14.8], [6.65, 14.1, 14.8], [7.483, 14.0, 14.8], [8.397, 13.9, 15.2], [10.336, 13.6, 14.7], [11.645, 13.4, 14.6], [12.417, 13.8, 14.8], [13.08, 13.4, 14.4], [13.47, 13.4, 14.3], [16.75, 13.0, 14.6], [31.94, 12.2, 14.1], [65.8, 11.4, 12.8], [127, 11.2, 12.1]];
export const LEAVITT_LINES = { step: .48, brightest: 15.6, faintest: 16.8 };

/** The captions of the moments we draw ourselves, in src/components/MomentDrawing.astro. */
export const DRAWN: Record<string, { shape: 'graph' | 'chart'; caption: string }> = {
  'leavitt-1912': { shape: 'graph', caption: '<b data-k="diagram">A diagram, from Leavitt’s own figures.</b> Each upright line is one star, from its faintest to its brightest, and the two sloping lines are the ones she found. The time along the bottom is squeezed up as it grows, which is what turns the curve into a straight line. Credit: drawn by Heliocodex from the 25 stars in the table of the <a href="https://articles.adsabs.harvard.edu/pdf/1912HarCi.173....1L">1912 circular</a>.' },
  'eclipse-1919': { shape: 'graph', caption: '<b data-k="diagram">A diagram, from the measurements of 1919.</b> Seven stars photographed from Sobral in Brazil. The stars and the Sun are to scale, but the shifts are drawn 600 times too long: the largest was about 1 second of arc, the width of a penny 4 km away. Figures from <a href="https://archive.org/details/philtrans06337895">Dyson, Eddington and Davidson (1920)</a>. Credit: drawn by Heliocodex.' },
  'hubble-1929': { shape: 'graph', caption: '<b data-k="diagram">A diagram, from Hubble’s own figures.</b> The 24 galaxies in the table of his paper of 1929, and the line he settled on: 500 km a second faster for every million parsecs. A parsec is 3.26 light years. Credit: drawn by Heliocodex.' },
  'waves-2015': { shape: 'chart', caption: '<b data-k="measured">Drawn from the detectors’ own readings.</b> Space stretching and squeezing at two places 3,000 km apart. To lay one over the other, as the discovery paper does, Hanford’s is moved 7 thousandths of a second earlier and turned upside down, because the wave reached it later and it faces another way. Noise outside the wave’s own range is filtered out. Data: <a href="https://gwosc.org/eventapi/html/GWTC-1-confident/GW150914/v3/">Gravitational Wave Open Science Center</a>, LIGO, Virgo and KAGRA, CC BY 4.0. Credit: drawn by Heliocodex.' },
};
