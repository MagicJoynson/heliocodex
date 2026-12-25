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
    src: '/img/history/neptune-chart.webp', tall: '/img/history/neptune-chart-tall.webp', width: 1310, height: 448, tallSize: [487, 250], shape: 'chart',
    alt: 'Part of a printed star chart on yellowed paper. A small pencilled square and a small pencilled circle lie close together among the stars, joined by lines to German notes in the margin.',
    caption: `<b data-k="photograph">The chart that gave Neptune away.</b> It was new in 1846, and the planet was a point of light in the sky that was not on it. The square is where Neptune was worked out to be, the circle where it was seen: pencilled in some time after, it is thought by Johann Galle, who found it. The two printed labels are ours. Carl Bremiker’s chart, Library of the Leibniz Institute for Astrophysics Potsdam, from <a href="https://arxiv.org/abs/2108.06305">Krajnović 2021</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, cropped and darkened slightly.`,
    marks: [{ says: 'Worked out', wide: [41.4, 35.9], tall: [67.3, 51.5], side: 'right' }, { says: 'Seen', wide: [34.7, 38.8], tall: [49.4, 56.8], side: 'left' }],
  },
};

/** Table 1 of Hubble’s paper of 1929: distance in millions of parsecs and velocity in km/s, for his 24 nebulae. */
export const HUBBLE_1929: [string, number, number][] = [
  ['Small Magellanic Cloud', .032, 170], ['Large Magellanic Cloud', .034, 290], ['NGC 6822', .214, -130], ['Messier 33', .263, -70], ['Messier 32', .275, -185], ['Andromeda', .275, -220],
  ['Messier 101', .45, 200], ['Messier 94', .5, 290], ['Messier 51', .5, 270], ['NGC 4449', .63, 200], ['NGC 4214', .8, 300], ['Messier 81', .9, -30], ['Messier 66', .9, 650], ['Messier 64', .9, 150],
  ['Messier 83', .9, 500], ['Messier 77', 1, 920], ['Messier 63', 1.1, 450], ['NGC 7331', 1.1, 500], ['Messier 106', 1.4, 500], ['NGC 4151', 1.7, 960], ['Messier 85', 2, 500], ['Messier 49', 2, 850], ['Messier 87', 2, 800], ['Messier 60', 2, 1090],
];
