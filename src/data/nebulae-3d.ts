/** The nebulae drawn in the 3D view, each a photograph the site holds (public/textures/nebula-*.webp, made by
 *  scripts/data/build-nebulae.py). `arcmin`: how much sky the square picture covers, from its publisher's field of view.
 *  `tip`: degrees the picture's up is turned from north towards west. `high` and `across`: how far to stand and how much
 *  of an upright screen it fills, both in picture widths. */
export type Nebula = {
  id: string; name: string; file: string; ra: number; dec: number; ly: number; arcmin: number; tip: number; high: number; across: number;
  in: string; what: string; from: string; also: string[];
  infrared?: boolean; unstarred?: boolean; over?: boolean; darkened?: boolean; /** lies in the plane of our galaxy, where its model reads as part of the picture */ inBand?: boolean; credit: string; page?: string;
};

export const NEBULAE_3D: Nebula[] = [
  { id: 'ring-nebula', page: '/deep-sky/ring-nebula', name: 'The Ring Nebula', file: 'nebula-ring', ra: 283.396, dec: 33.029, ly: 2000, arcmin: 2.1, tip: 11.7, high: 1.15, across: 0.78, in: 'Lyra', what: 'A shell of gas cast off by a dying star like the Sun.', from: 'NASA’s Messier catalogue', also: ['M57', 'Messier 57', 'NGC 6720'],
    credit: 'NASA, ESA, C. Robert O’Dell and the Hubble Heritage (STScI/AURA)-ESA/Hubble Collaboration' },
  { id: 'crab-nebula', page: '/deep-sky/crab-nebula', name: 'The Crab Nebula', file: 'nebula-crab', ra: 83.6355, dec: 22.0152, ly: 6500, arcmin: 6.41, tip: 0, high: 1.55, across: 0.95, in: 'Taurus', what: 'The remains of a star seen to explode in 1054.', from: 'ESA/Hubble', also: ['Crab', 'M1', 'Messier 1', 'NGC 1952'],
    credit: 'NASA, ESA, J. Hester and A. Loll (Arizona State University)' },
  { id: 'helix-nebula', page: '/deep-sky/helix-nebula', name: 'The Helix Nebula', file: 'nebula-helix', ra: 337.4109, dec: -20.8372, ly: 650, arcmin: 37.51, tip: 0, high: 1.1, across: 0.85, in: 'Aquarius', what: 'A shell of gas cast off by a dying star like the Sun.', from: 'NASA', also: ['NGC 7293', 'Caldwell 63'], infrared: true, unstarred: true,
    credit: 'ESO/VISTA/J. Emerson. Acknowledgment: Cambridge Astronomical Survey Unit' },
  { id: 'dumbbell-nebula', page: '/deep-sky/dumbbell-nebula', name: 'The Dumbbell Nebula', file: 'nebula-dumbbell', ra: 299.901, dec: 22.721, ly: 1200, over: true, arcmin: 20.62, tip: 90, high: 1.55, across: 0.7, in: 'Vulpecula', what: 'The glowing gas shed by a dying star.', from: 'NASA and ESA/Hubble', also: ['M27', 'Messier 27', 'NGC 6853'], darkened: true,
    credit: 'T.A. Rector (University of Alaska Anchorage) and H. Schweiker (WIYN and NOIRLab/NSF/AURA)' },
  { id: 'southern-ring', name: 'The Southern Ring Nebula', file: 'nebula-southern-ring', ra: 151.757, dec: -40.4364, ly: 2500, arcmin: 2.42, tip: -112, high: 1.15, across: 0.82, in: 'Vela', what: 'A shell of gas thrown off by a dying star.', from: 'ESA/Webb', also: ['NGC 3132', 'Eight-Burst Nebula'], infrared: true,
    credit: 'NASA, ESA, CSA, STScI, and the Webb ERO Production Team' },
  { id: 'little-dumbbell', page: '/deep-sky/messier-76', name: 'The Little Dumbbell', file: 'nebula-little-dumbbell', ra: 25.554, dec: 51.586, ly: 2500, arcmin: 5, tip: -18.9, high: 0.95, across: 0.85, in: 'Perseus', what: 'Gas thrown off by a dying star.', from: 'our page on it; very uncertain', also: ['M76', 'Messier 76', 'NGC 650'],
    credit: 'NASA, ESA, STScI, A. Pagan (STScI)' },
  { id: 'owl-nebula', page: '/deep-sky/messier-97', name: 'The Owl Nebula', file: 'nebula-owl', ra: 168.706, dec: 55.0095, ly: 2600, arcmin: 5.1, tip: -25.1, high: 1.65, across: 0.85, in: 'Ursa Major', what: 'A ball of gas thrown off by a dying star.', from: 'NOIRLab', also: ['M97', 'Messier 97', 'NGC 3587'],
    credit: 'International Gemini Observatory/NOIRLab/NSF/AURA/Émilie Storer (Collège Charlemagne, QUE)/André-Nicolas Chené (HIA/NRC of Canada)/T. Rector (U. Alaska, Anchorage)' },
  { id: 'cassiopeia-a', name: 'Cassiopeia A', file: 'nebula-cas-a', ra: 350.85, dec: 58.815, ly: 11000, arcmin: 7, tip: -27.2, high: 1.55, across: 0.82, in: 'Cassiopeia', what: 'The wreck of a heavy star that exploded.', from: 'ESA/Webb', also: ['Cas A'], infrared: true, inBand: true,
    credit: 'NASA, ESA, CSA, STScI, D. Milisavljevic (Purdue University), T. Temim (Princeton University), I. De Looze (University of Gent)' },
];

export const nebula = (id: string): Nebula | undefined => NEBULAE_3D.find((n) => n.id === id);

/** the one line shown beside it: what is photograph, what is not drawn, and whose picture, altered how */
export const nebulaNote = (n: Nebula) =>
  `${n.infrared ? 'An infrared photograph from our side, in chosen colours' : 'A photograph from our side, colours from filters'}.${n.unstarred ? ' Many stars in front of it have been removed.' : ''} Nothing is drawn behind it: nobody has seen the other side. Picture: ${n.credit}, CC BY 4.0. Altered by us: cut down, edges faded${n.unstarred ? ', stars removed' : ''}${n.darkened ? ', bright parts toned down, the sky round it darkened' : ''}`;

/** its distance as the site words it */
export const nebulaFar = (n: Nebula) => `${n.over ? 'more than' : 'about'} ${n.ly.toLocaleString('en-GB')} light years`;
