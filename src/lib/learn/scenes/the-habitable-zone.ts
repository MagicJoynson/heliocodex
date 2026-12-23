/**
 * Pictures for the lesson "The habitable zone". The four photographs are real. The zone itself is the control in the
 * story (see stories.ts).
 */
import { type Step, NONE } from '../steps';
import { photoScene } from '../kit';

const VENUS = 'A real photograph with chosen colours: Venus, by NASA’s Mariner 10 spacecraft in February 1974. The colour was built from pictures taken through orange and ultraviolet filters. Credit: NASA/JPL-Caltech.';

export const lens = photoScene({
  src: '/img/learn/earth-blue-marble-apollo-17.jpg',
  caption: 'A real photograph: the whole Earth, taken by the crew of Apollo 17 on 7 December 1972 on their way to the Moon. Credit: NASA.',
  say: ['', ''], hero: true, zoom: [0.9, 1], focus: [0.5, 0.5],
});

// ---- 2 to 4. three planets
const venus = photoScene({ src: '/img/learn/venus-mariner-10.jpg', caption: VENUS, say: ['Venus: too close', 'About 464 °C at the ground, under crushing air'], zoom: [0.8, 0.95], focus: [0.5, 0.5] });
const mars = photoScene({
  src: '/img/learn/mars-viking-global.jpg',
  caption: 'A real picture pieced together from about 1,000 photographs by NASA’s Viking 1 orbiter, taken through red and violet filters, with the green worked out from those two. The long scar below the middle is the canyon Valles Marineris. Credit: NASA/JPL/USGS.',
  say: ['Mars: in the zone, and frozen', 'About −59 °C, with hardly any air'], zoom: [0.8, 0.95], focus: [0.5, 0.5], tag: 'Photo mosaic',
});
const earth = photoScene({
  src: '/img/learn/earth-blue-marble-apollo-17.jpg',
  caption: 'A real photograph: the whole Earth, taken by the crew of Apollo 17 on 7 December 1972 on their way to the Moon. Credit: NASA.',
  say: ['The Earth: only just inside', 'Its air adds about 33 degrees. Without it, the seas would freeze'], zoom: [0.8, 0.95], focus: [0.5, 0.5],
});

// ---- 6. water outside the zone
const enceladus = photoScene({
  src: '/img/learn/enceladus-jets-cassini.jpg',
  caption: 'A real photograph: jets of water ice spraying from cracks near the south pole of Saturn’s moon Enceladus, with the Sun behind them. Two pictures by NASA’s Cassini spacecraft joined together. Credit: NASA/JPL/Space Science Institute.',
  say: ['Enceladus, far outside the zone', 'Liquid water all the same, under the ice'], zoom: [0.95, 1.1], focus: [0.6, 0.6],
});

export const steps: Step[] = [NONE, venus, mars, earth, NONE, enceladus, NONE, NONE, NONE];
/** Old name, kept until the lesson layout reads `steps`. */
