import { OPEN_PHOTOS } from './open-photos';
/** Worlds whose whole ball is in a photograph, cut out for the size drawings by scripts/build-discs.py. The part in shadow is plain dark grey. */
const BALLS = ['moon', 'io', 'europa', 'ganymede', 'callisto', 'titan', 'enceladus', 'mimas', 'tethys', 'dione', 'rhea', 'iapetus', 'charon', 'pluto', 'triton', 'ceres'];
type Picture = { credit: string; source: string };
/** The two worlds cut from a different picture from the one their page opens on. */
const OTHER: Record<string, Picture> = {
  titan: { credit: 'NASA/JPL-Caltech/Space Science Institute', source: 'https://science.nasa.gov/photojournal/hazy-orange-orb/' },
  europa: { credit: 'NASA/JPL/DLR', source: 'https://science.nasa.gov/photojournal/natural-and-false-color-views-of-europa/' },
};
/** What the caption says about the colours, wherever the picture does not show them as the eye would see them, or where that needs saying. */
const COLOURS: Record<string, string> = {
  titan: 'Titan is in natural colour: this is the top of its haze, not its ground.',
  europa: 'Europa is in about its natural colour.',
  enceladus: 'The colours of Enceladus are changed: ultraviolet and infrared light were added. To the eye it is almost pure white.',
  iapetus: 'The colours of Iapetus are exaggerated: to the eye the brown is much weaker.',
  charon: 'The colours of Charon are strengthened: to the eye it is much greyer.',
  pluto: 'The colours of Pluto are strengthened: to the eye they are much closer to one another.',
  triton: 'The colours of Triton come partly from ultraviolet light, so they are close to what the eye would see, but not exact.',
};
export const discOf = (id: string): { src: string; photo: Picture; colours: string } | null => (BALLS.includes(id) ? { src: `/img/discs/${id}.webp`, photo: OTHER[id] ?? OPEN_PHOTOS[id], colours: COLOURS[id] ?? '' } : null);
/** The edge of a planet in a moon's size drawing, close to the planet's own colour (the same tints as the sky map). */
export const EDGES: Record<string, string> = { earth: '#8fb8e0', mars: '#ff9b6b', jupiter: '#ffe2b8', saturn: '#f1dca0', uranus: '#bfe9ee', neptune: '#a9d3e8' };
