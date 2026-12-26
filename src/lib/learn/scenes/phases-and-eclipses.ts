/**
 * The lesson "Phases and eclipses" opens on a real photograph of a total eclipse, on the wide page. Its
 * drawings and photographs further down are ordinary figures in the text, so no step here has a moving picture.
 */
import { type Step, NONE } from '../steps';
import { photoScene } from '../kit';
import { beside } from '../beside';

const eclipse = photoScene({
  src: '/img/learn/total-solar-eclipse-2017.jpg',
  caption: 'A photograph. Never look at the Sun without eclipse glasses. The total eclipse of 21 August 2017, seen from Madras in Oregon. The black disc is the Moon; the white glow is the Sun’s outer air. Credit: NASA/Aubrey Gemignani.',
  say: ['', ''], hero: true, zoom: [1, 1.06], focus: [0.5, 0.5],
});
export const lens = beside(eclipse, '/img/learn/total-solar-eclipse-2017.jpg', 'A photograph. Never look at the Sun without eclipse glasses.', 1.35);

export const steps: Step[] = [NONE, NONE, NONE, NONE, NONE, NONE, NONE];
