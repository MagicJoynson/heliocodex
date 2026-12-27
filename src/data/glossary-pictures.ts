// Which glossary words keep a picture. The lesson's opening photograph often does not show the word it sat beside
// (26 December 2026), so a word keeps it only if it is named here; ELSEWHERE names, for other words, a picture the site already holds that does show it.
export const SHOWS_LESSON = new Set(['gravitational-lensing', 'binary-star', 'tide', 'exoplanet', 'comet', 'cosmic-web', 'void', 'neutron-star', 'rover-lander', 'axial-tilt', 'solstice', 'white-dwarf', 'interferometer', 'lunar-eclipse', 'globular-cluster', 'star-cluster', 'supermassive-black-hole', 'planet', 'terrestrial-planet', 'galaxy-merger', 'tidal-tail', 'milky-way', 'nebula', 'constellation', 'meteor', 'infrared', 'dwarf-planet', 'cepheid', 'variable-star', 'event-horizon-telescope', 'ring-system', 'celestial-pole', 'sunspot', 'photosphere', 'star', 'atmosphere', 'asteroid', 'galaxy', 'spiral-galaxy']);
/** Where the picture comes from: a figure in any lesson, a page's opening photograph (public/img/open), a deep-sky object, a checkable fact, a lesson level's opening, or one page's own picture. Captions and credits are the source's. */
export type From = { lesson: string } | { open: string; file?: string } | { deep: string } | { fact: string } | { opening: string } | { own: { src: string; width: number; height: number; alt: string; caption: string } };
const lesson = (file: string): From => ({ lesson: file });
export const ELSEWHERE: Record<string, From> = {
  'cosmic-microwave-background': lesson('cmb-wmap-9-year.jpg'),
  'pale-blue-dot': lesson('pale-blue-dot-voyager.jpg'),
  'golden-record': lesson('voyager-golden-record-1977.jpg'),
  'aurora': lesson('aurora-from-iss.jpg'),
  'gas-giant': lesson('jupiter-aurora-hubble.jpg'),
  'planetary-nebula': lesson('ring-nebula-hubble.jpg'),
  'protoplanetary-disc': lesson('hl-tauri-disc-alma.jpg'),
  'impact-crater': lesson('moon-south-pole-clementine.jpg'),
  'jet': lesson('m87-jet-hubble.jpg'),
  'black-hole': lesson('m87-black-hole-eht.jpg'),
  'aperture': lesson('webb-mirror-goddard-2017.jpg'),
  'moon': lesson('moon-galileo-1992.jpg'),
  'irregular-moon': { open: 'phoebe' },
  'galaxy-cluster': lesson('abell-370-hubble.jpg'),
  'comet-tail': lesson('comet-hale-bopp-1997-eso.jpg'),
  'coma': lesson('comet-hale-bopp-1997-eso.jpg'),
  'ice-giant': lesson('neptune-voyager-2.jpg'),
  'supernova': lesson('supernova-1994d-hubble.jpg'),
  'molecular-cloud': lesson('barnard-68-visible-vlt.jpg'),
  'zodiacal-light': lesson('zodiacal-light-la-silla-eso.jpg'),
  'phase': lesson('earth-crescent-over-moon-artemis-ii.jpg'),
  'umbra': lesson('lunar-eclipse-sequence-2025.jpg'),
  'andromeda-galaxy': { open: 'andromeda-galaxy', file: 'andromeda-galaxy-square' },
  'magellanic-clouds': { open: 'large-magellanic-cloud' },
  'starburst': { open: 'cigar-galaxy' },
  'trans-neptunian-object': { open: 'pluto' },
  'open-cluster': { deep: 'messier-37' },
  'elliptical-galaxy': { deep: 'messier-89' },
  'solar-eclipse': { fact: 'earth-and-moon' },
  'corona': { fact: 'earth-and-moon' },
  'regolith': { opening: 'the-moon/how-it-works' },
  'lagrange-point': lesson('charts/five-balance-points.svg'),
  'transit': lesson('charts/transit-dip-diagram.svg'),
  'electromagnetic-spectrum': lesson('charts/the-whole-spectrum.svg'),
  'great-red-spot': { own: { src: '/img/jupiter-red-spot-voyager-1979.jpg', width: 895, height: 376, alt: 'The Great Red Spot, an oval of orange cloud, with waves of cream and brown cloud trailing to its left.', caption: '<b data-k="photograph">A photograph.</b> The Great Red Spot from Voyager 1, 25 February 1979. The storm was larger then than it is now. Image: NASA/JPL.' } },
};
