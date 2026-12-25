// One picture from each telescope on /telescopes, in order of how much sky it takes in. `sky` is the picture's own
// width and height in minutes of arc, from the page the picture comes from; the full Moon is about 31 across
// (3,475 km at an average 384,400 km).
export const MOON = 31;
export interface Look {
  /** the telescope's id in telescopes.ts */
  id: string;
  /** the light it gathers, and from where */
  light: string;
  head: string;
  say: string;
  src: string; small: string; width: number; height: number; alt: string;
  caption: string;
  sky?: [number, number];
  /** how the size compares, in words */
  size: string;
}
export const LOOKS: Look[] = [
  {
    id: 'webb', light: 'Infrared, from 1.5 million km away', head: 'Light bent on its way here',
    say: 'The white galaxies in the middle belong to one cluster. Its gravity bends the light of galaxies far behind it and stretches them into arcs.',
    src: '/img/telescopes/webb-first-deep-field.webp', small: '/img/telescopes/webb-first-deep-field-800.webp', width: 1500, height: 1531,
    alt: 'Thousands of galaxies on black. White, hazy ones gather in the middle, with thin orange arcs curving round them. A few nearer stars have six long spikes.',
    caption: '<b data-k="photograph">A photograph, in infrared light, with the colours chosen.</b> The galaxy cluster SMACS 0723, released in July 2022, cut down in size. <a href="https://esawebb.org/images/weic2209a/">NASA, ESA, CSA, and STScI</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.',
    sky: [2.27, 2.31], size: 'About thirteen of these would fit side by side across the full Moon.',
  },
  {
    id: 'hubble', light: 'Ultraviolet to near infrared, from orbit', head: 'Nearly 10,000 galaxies',
    say: 'Almost every point here is a galaxy. The smallest and reddest may be seen as they were when the Universe was only about 800 million years old.',
    src: '/img/telescopes/hubble-ultra-deep-field.webp', small: '/img/telescopes/hubble-ultra-deep-field-800.webp', width: 1700, height: 1699,
    alt: 'A black sky crowded with small galaxies of many shapes and colours: spirals, smudges and red dots.',
    caption: '<b data-k="photograph">A photograph.</b> The Hubble Ultra Deep Field, cut down in size. Credit: <a href="https://science.nasa.gov/asset/hubble/the-hubble-ultra-deep-field/">NASA, ESA, S. Beckwith (STScI) and the HUDF Team</a>.',
    sky: [3, 3], size: 'About ten would fit side by side across the full Moon.',
  },
  {
    id: 'chandra', light: 'X-rays, from high above the Earth', head: 'Gas at millions of degrees',
    say: 'Two clusters of galaxies have run through each other. What shows here is only the hot gas between the galaxies, and the bright bullet on the right is the gas of the smaller of the two.',
    src: '/img/telescopes/chandra-bullet-cluster.webp', small: '/img/telescopes/chandra-bullet-cluster-800.webp', width: 1700, height: 1376,
    alt: 'A deep red glow on black with a white-hot patch at its centre and a small, bright, cone-shaped bullet to the right of it.',
    caption: '<b data-k="photograph">A photograph, in X-rays, with the colour chosen.</b> The Bullet Cluster, cut down in size. Credit: <a href="https://chandra.harvard.edu/photo/2006/1e0657/more.html">NASA/CXC/CfA/M. Markevitch et al.</a>',
    sky: [13.5, 10.6], size: 'A little under half the width of the full Moon.',
  },
  {
    id: 'vera-rubin-observatory', light: 'Ultraviolet to near infrared, from a mountain in Chile', head: 'A whole stretch of the Milky Way',
    say: 'The Trifid Nebula is the small pink one ringed with blue, and the Lagoon is the big bright one at the bottom. Rubin took 678 exposures for this in 7.2 hours.',
    src: '/img/telescopes/rubin-trifid-lagoon.webp', small: '/img/telescopes/rubin-trifid-lagoon-1000.webp', width: 2200, height: 1349,
    alt: 'A dense field of stars in orange, brown and blue with dark dust lanes. Two pink clouds of gas glow at the bottom and a smaller pink cloud ringed with blue above them. The full Moon is set in one corner to show the scale.',
    caption: '<b data-k="composite">Many photographs joined, with the Moon added by us to show the scale.</b> Taken from 1 to 4 May 2025, cut down in size. <a href="https://rubinobservatory.org/gallery/image-releases/rubin-first-look/trifid-lagoon">NSF–DOE Vera C. Rubin Observatory/NOIRLab/SLAC/AURA</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Moon: NASA/JPL/USGS.',
    sky: [280.2, 171.6], size: 'Nine full Moons side by side.',
  },
  {
    id: 'gaia', light: 'Starlight, measured from 1.5 million km away', head: 'All of it',
    say: 'The whole sky, seen from inside our Galaxy and laid out flat like a map of the Earth. It is drawn from the brightness and colour of more than 1.8 billion stars. The two smudges at the lower right are the Magellanic Clouds.',
    src: '/img/telescopes/gaia-sky.webp', small: '/img/telescopes/gaia-sky-1000.webp', width: 2400, height: 1200,
    alt: 'An oval map of the whole sky. The Milky Way runs across the middle as a bright band with dark dust in it, brightest at the centre. Two small galaxies glow below it on the right.',
    caption: '<b data-k="composite">A map made from measurements, not one photograph.</b> Gaia’s Early Data Release 3, December 2020, cut down in size and shared under the same licence. <a href="https://www.esa.int/ESA_Multimedia/Images/2020/12/The_colour_of_the_sky_from_Gaia_s_Early_Data_Release_3">ESA/Gaia/DPAC</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0/igo/">CC BY-SA 3.0 IGO</a>. Acknowledgement: A. Moitinho.',
    size: 'On this map the full Moon would be a speck.',
  },
];
