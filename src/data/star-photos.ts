// Real pictures shown further down a star's page, or at its top where nothing opens it (src/data/open-photos.ts, STAR_OPENINGS). Each was checked against the
// terms on its own page (ESO: CC BY 4.0; NASA/STScI for Sirius) and is listed on the sources page.
export interface StarPhoto { src: string; width: number; height: number; alt: string; kind: 'photograph' | 'composite' | 'measured'; what: string; words: string; credit: string }

export const STAR_PHOTOS: Record<string, StarPhoto> = {
  betelgeuse: {
    src: '/img/learn/betelgeuse-four-faces-vlt.webp', width: 1866, height: 878,
    alt: 'Four pictures of a blurred orange disc side by side. The first is evenly bright. In the second and third the lower half is much darker, and in the fourth only the middle is bright.',
    kind: 'composite', what: 'A composite of four photographs.',
    words: 'Betelgeuse in January 2019, December 2019, January 2020 and March 2020, from left to right, by the SPHERE instrument on ESO’s Very Large Telescope in Chile. The first shows its usual brightness. Its light was back to normal in April 2020.',
    credit: 'ESO/M. Montargès et al., CC BY 4.0',
  },
  merope: {
    src: '/img/learn/merope-nebula-hubble.jpg', width: 900, height: 1011,
    alt: 'A ragged blue and white cloud on black, with bright streaks running to it from the top right corner.',
    kind: 'photograph', what: 'A photograph.',
    words: 'A cloud of gas and dust close to Merope, by the Hubble Space Telescope. The star’s light is slowly destroying it. Merope itself lies just off the top right edge, and the coloured rays are made inside the telescope.',
    credit: 'NASA/STScI/George H. Herbig and Theodore Simon (IfA, U. Hawaii)',
  },
  polaris: {
    src: '/img/learn/polaris-a-ab-hubble.jpg', width: 1220, height: 938,
    alt: 'A bright star on black with a much fainter one close beside it, labelled Polaris A and Polaris Ab.',
    kind: 'photograph', what: 'A photograph in ultraviolet light.',
    words: 'Polaris and its close companion, the first direct view of it, by the Hubble Space Telescope in ultraviolet light. The labels are NASA’s.',
    credit: 'NASA, ESA, N. Evans (Harvard-Smithsonian CfA), and H. Bond (STScI)',
  },
};
