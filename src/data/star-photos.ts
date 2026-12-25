// The stars with a real picture of their own, shown at the top of the star's page. Each was checked against the
// terms on its own page (ESO: CC BY 4.0; NASA/STScI for Sirius) and is listed on the sources page.
export interface StarPhoto { src: string; width: number; height: number; alt: string; kind: 'photograph' | 'composite' | 'measured'; what: string; words: string; credit: string }

// drawn no wider than the pixels of the ESA/Hubble original (1026 across), though our copy is a little larger
const ALPHA_CEN: StarPhoto = {
  src: '/img/learn/alpha-centauri-a-b-hubble.jpg', width: 1026, height: 670,
  alt: 'Two brilliant stars side by side on black, each with four long spikes of light.',
  kind: 'photograph', what: 'A photograph.',
  words: 'Alpha Centauri A, also called Rigil Kentaurus, on the left, and B, called Toliman, on the right, by the Hubble Space Telescope. The spikes are made inside the telescope. It was taken through a blue filter and an infrared one, so the colours are not quite what an eye would see.',
  credit: 'ESA/Hubble & NASA, CC BY 4.0',
};

export const STAR_PHOTOS: Record<string, StarPhoto> = {
  betelgeuse: {
    src: '/img/learn/betelgeuse-four-faces-vlt.webp', width: 1866, height: 878,
    alt: 'Four pictures of a blurred orange disc side by side. The first is evenly bright. In the second and third the lower half is much darker, and in the fourth only the middle is bright.',
    kind: 'composite', what: 'A composite of four photographs.',
    words: 'Betelgeuse in January 2019, December 2019, January 2020 and March 2020, from left to right, by the SPHERE instrument on ESO’s Very Large Telescope in Chile. The first shows its usual brightness. Its light was back to normal in April 2020.',
    credit: 'ESO/M. Montargès et al., CC BY 4.0',
  },
  antares: {
    src: '/img/learn/antares-surface-vlti.jpg', width: 1100, height: 1100,
    alt: 'A blurred orange disc with lighter and darker patches, on black.',
    kind: 'measured', what: 'A picture made from several telescopes’ light.',
    words: 'The face of Antares, made at the European Southern Observatory and released in 2017.',
    credit: 'ESO/K. Ohnaka, CC BY 4.0',
  },
  sirius: {
    src: '/img/learn/sirius-a-b-nasa.jpg', width: 1073, height: 1100,
    alt: 'A brilliant star with four long spikes of light, and a tiny dot beside it at lower left.',
    kind: 'photograph', what: 'A photograph.',
    words: 'Sirius by the Hubble Space Telescope on 15 October 2003. The tiny dot at lower left is its companion, Sirius B, a white dwarf. The spikes are made inside the telescope. It was taken through one near-infrared filter, so the blue was added in processing: Sirius itself looks white.',
    credit: 'NASA, H.E. Bond and E. Nelan (Space Telescope Science Institute, Baltimore, Md.); M. Barstow and M. Burleigh (University of Leicester, U.K.); and J.B. Holberg (University of Arizona)',
  },
  'rigil-kentaurus': ALPHA_CEN,
  toliman: ALPHA_CEN,
  'proxima-centauri': {
    src: '/img/learn/proxima-centauri-hubble.jpg', width: 604, height: 592,
    alt: 'A bright white star with four long spikes of light, on a black sky with a scattering of faint stars.',
    kind: 'photograph', what: 'A photograph.',
    words: 'Proxima Centauri by the Hubble Space Telescope. Even to Hubble it is a point of light: the spikes are made inside the telescope. It was taken through a red filter and an infrared one, so the white is not the star\u2019s own colour, which is red.',
    credit: 'ESA/Hubble & NASA, CC BY 4.0',
  },
  mira: {
    src: '/img/learn/mira-surface-alma.jpg', width: 786, height: 852,
    alt: 'A lumpy orange and yellow glow on black, with a bright spot below it and a curving arc of light round the upper right.',
    kind: 'measured', what: 'A picture made with radio telescopes.',
    words: 'The lumpy glowing patch at the centre is the surface of the red giant Mira A. Round it is material the star has thrown off, including a great loop. Seen by the ALMA telescopes in Chile, in millimetre waves, which the eye cannot see, so the colours were chosen.',
    credit: 'ALMA (ESO/NAOJ/NRAO)/W. Vlemmings et al., CC BY 4.0',
  },
  fomalhaut: {
    src: '/img/learn/fomalhaut-ring-alma.jpg', width: 1100, height: 712,
    alt: 'A thin tilted orange ring on black, with a small bright oval inside it, left of the middle.',
    kind: 'measured', what: 'A picture made with radio telescopes.',
    words: 'Fomalhaut, the bright spot, and the ring of dust from colliding comets round it, seen by the ALMA telescopes in Chile. ALMA sees millimetre waves, which the eye cannot, so the colours were chosen.',
    credit: 'ALMA (ESO/NAOJ/NRAO)/L. Matrà/M. A. MacGregor, CC BY 4.0',
  },
  'zeta-ophiuchi': {
    src: '/img/learn/zeta-ophiuchi-spitzer.jpg', width: 1200, height: 1087,
    alt: 'A bright blue star beside a great curved arc of red and white dust, among faint green clouds and small stars.',
    kind: 'composite', what: 'An infrared picture.',
    words: 'Zeta Ophiuchi, the bright star beside the curve, and the dust round it, by NASA’s Spitzer Space Telescope. The star is sending a shock through the dust. Infrared light cannot be seen by eye, so the colours were chosen.',
    credit: 'NASA/JPL-Caltech',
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
    kind: 'photograph', what: 'A photograph.',
    words: 'Polaris and its close companion, the first direct view of it, by the Hubble Space Telescope in ultraviolet light. The labels are NASA’s.',
    credit: 'NASA, ESA, N. Evans (Harvard-Smithsonian CfA), and H. Bond (STScI)',
  },
};
