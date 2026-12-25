// One fact from each subject that a reader can check on a photograph, for /learn/facts. The words of the fact are in src/content/facts.
// `marks` is drawn over the picture in units of a thousandth of its width. Each measure comes from the fact and from the picture itself:
// the Sun's disc is 923 units wide, the hexagon 758, the crater 258 and the black Moon 530.
export interface FactPicture {
  fact: string; src: string; small: string; width: number; height: number; alt: string;
  /** what to look for */
  look: string;
  marks: string; caption: string;
}
const N = 'NASA/JPL-Caltech';
export const FACT_PICTURES: Record<string, FactPicture> = {
  sun: {
    fact: 'sun-size', src: '/img/facts/sun-spots.webp', small: '/img/facts/sun-spots-800.webp', width: 1024, height: 1024,
    alt: 'The whole Sun as an orange disc with a large cluster of dark sunspots below the middle, and beside the cluster a pale dot no bigger than one of the small spots, which is the Earth drawn to the same scale.',
    look: 'The pale dot in the ring is the Earth at the same scale. The dark patch beside it is a group of sunspots that was there in October 2014.',
    marks: '<circle class="fp-fill" cx="690" cy="655" r="4.2"/><circle cx="690" cy="655" r="19"/><text x="690" y="718" text-anchor="middle">The Earth</text>',
    caption: '<b data-k="photograph">A photograph, with our dot added.</b> The Sun from NASA’s Solar Dynamics Observatory, with the lettering in one corner covered. Credit: <a href="https://images.nasa.gov/details/GSFC_20171208_Archive_e000923">NASA/SDO</a>.',
  },
  'earth-and-moon': {
    fact: 'eclipse-coincidence', src: '/img/facts/eclipse.webp', small: '/img/facts/eclipse-800.webp', width: 1280, height: 1280,
    alt: 'A total eclipse: a perfectly black disc with a thin bright edge and soft white streamers spreading out from it on every side.',
    look: 'The black disc is the Moon. The whole Sun is behind it, and only its thin outer air, the corona, shows round the edge.',
    marks: '<text x="501" y="490" text-anchor="middle">The Moon,</text><text x="501" y="534" text-anchor="middle">and behind it the Sun</text>',
    caption: '<b data-k="photograph">A photograph.</b> The total eclipse of 21 August 2017 over Madras, Oregon, cropped. Credit: <a href="https://images.nasa.gov/details/NHQ201708210100">NASA/Aubrey Gemignani</a>.',
  },
  'inner-planets': {
    fact: 'mars-valles-marineris', src: '/img/facts/mars-canyon.webp', small: '/img/facts/mars-canyon-800.webp', width: 1500, height: 1500,
    alt: 'The whole orange globe of Mars with a white polar cap at the top and a long dark scar running across it below the middle, marked by a line beneath it.',
    look: 'The canyon is the long scar below the middle. The line under it is 4,000 km long, measured round the curve of the planet.',
    marks: '<path d="M168 752 166 768Q430 870 738 838L736 822"/><text x="440" y="908" text-anchor="middle">4,000 km</text>',
    caption: '<b data-k="composite">Many photographs joined.</b> Mars from the Viking orbiters, with our line added. Credit: <a href="https://photojournal.jpl.nasa.gov/catalog/PIA00407">NASA/JPL/USGS</a>.',
  },
  'giant-planets': {
    fact: 'saturn-hexagon', src: '/img/facts/saturn-hexagon.webp', small: '/img/facts/saturn-hexagon-800.webp', width: 1024, height: 1024,
    alt: 'Saturn’s north pole from straight above, in false colours: a deep blue six-sided shape with rounded corners, flecked with pink clouds, round a dark whirlpool at the pole. Two circles side by side inside it show the size of the Earth.',
    look: 'Each ring is the size of the Earth, and two fit side by side with room to spare. The dark eye in the middle is a hurricane, sitting on the pole.',
    marks: '<circle cx="336" cy="500" r="161"/><circle cx="658" cy="500" r="161"/><text x="318" y="512" text-anchor="middle">The Earth</text><text x="680" y="512" text-anchor="middle">The Earth</text>',
    caption: `<b data-k="composite">Photographs joined, in false colours, with our rings added.</b> Saturn’s north pole from Cassini, released in 2013. The colours stand for ultraviolet, visible and infrared light. Credit: <a href="https://photojournal.jpl.nasa.gov/catalog/PIA17652">${N}/SSI/Hampton University</a>.`,
  },
  moons: {
    fact: 'enceladus-jets', src: '/img/learn/enceladus-jets-cassini.jpg', small: '/img/learn/enceladus-jets-cassini.jpg', width: 1100, height: 680,
    alt: 'The curved edge of a dark moon with four bright jets of spray fanning up from it into black space.',
    look: 'The pale fans standing on the edge of the moon are the jets. They show up because the Sun is behind them.',
    marks: ['347 300', '432 285', '648 262', '950 276'].map((p) => { const [x, y] = p.split(' ').map(Number); return `<path d="M${x} ${y - 150}V${y - 90}"/>`; }).join('') + '<text x="540" y="92" text-anchor="middle">Four of the jets</text>',
    caption: '<b data-k="photograph">Two photographs joined, with our marks added.</b> The south pole of Enceladus from Cassini in November 2009. Credit: <a href="https://photojournal.jpl.nasa.gov/catalog/PIA11688">NASA/JPL/Space Science Institute</a>.',
  },
  'small-bodies': {
    fact: 'meteor-crater', src: '/img/facts/meteor-crater.webp', small: '/img/facts/meteor-crater-800.webp', width: 940, height: 940,
    alt: 'A round crater with steep fluted walls in a flat brown desert, seen from straight above, with thin straight roads near it. A tiny dot in the middle shows the size of the asteroid that made it.',
    look: 'The pale dot in the middle is 50 metres wide, the most the asteroid is thought to have been. The hole it made is 24 times wider.',
    marks: '<circle class="fp-fill" cx="502" cy="502" r="5.4"/><circle cx="502" cy="502" r="20"/><text x="502" y="466" text-anchor="middle">The asteroid</text><path d="M373 668V690H631V668"/><text x="502" y="738" text-anchor="middle">1.2 km</text>',
    caption: '<b data-k="photograph">A photograph, with our marks added.</b> Meteor Crater from the International Space Station in January 2026, cropped. Credit: <a href="https://images.nasa.gov/details/iss074e0208832">NASA</a>.',
  },
  beyond: {
    fact: 'ultra-deep-field', src: '/img/telescopes/hubble-ultra-deep-field.webp', small: '/img/telescopes/hubble-ultra-deep-field-800.webp', width: 1700, height: 1699,
    alt: 'Black sky crowded with thousands of galaxies, some large spirals, most of them small smudges and dots of orange, white and blue. A small square is marked on it.',
    look: 'Almost every speck is a whole galaxy. A square like this one is a hundredth of the picture, so it holds about 100 of them.',
    marks: '<path d="M560 600h100v100h-100z"/><text x="610" y="752" text-anchor="middle">About 100 galaxies</text>',
    caption: '<b data-k="photograph">A photograph, with our square added.</b> The Hubble Ultra Deep Field, cut down in size. Credit: <a href="https://science.nasa.gov/asset/hubble/the-hubble-ultra-deep-field/">NASA, ESA, S. Beckwith (STScI) and the HUDF Team</a>.',
  },
};
