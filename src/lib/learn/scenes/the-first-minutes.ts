/**
 * The lesson "The first minutes and the oldest light" opens on a real photograph of the antenna that first
 * picked the light up, beside the words. Its timeline further down is an ordinary figure in the text.
 */
import { type Step, NONE } from '../steps';
import { photoScene } from '../kit';
import { beside } from '../beside';

const horn = photoScene({
  src: '/img/learn/holmdel-horn-antenna-1962.jpg',
  caption: 'A photograph. The horn antenna at Bell Telephone Laboratories in Holmdel, New Jersey, in June 1962. Two years later Arno Penzias and Robert Wilson found the oldest light with it. Credit: NASA.',
  say: ['', ''], hero: true, zoom: [1, 1.06], focus: [0.5, 0.5],
});
export const lens = beside(horn, '/img/learn/holmdel-horn-antenna-1962.jpg', 'A photograph.');

export const steps: Step[] = [NONE, NONE, NONE, NONE, NONE];
