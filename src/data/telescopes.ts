// The telescope pages: each is a short, sourced account of one observatory, written from the operator's own pages
// (listed on each entry). A figure is only here if one of those pages gives it. "Status" is tied to a dated
// statement and `asOf` is that date; a live status is never written without one. The pictures are ones already on
// the site, with the credit the sources page gives for them.
import type { Craft } from './spacecraft';

export interface Scope extends Craft {
  /** What to call the first date on the index: 'Launched' for a spacecraft, 'First look' for a telescope on the ground. */
  began?: string;
  /** Where the operator's own pages disagree, and which figure we use. Shown with the sources. */
  differs?: string;
}

export const SCOPES: Scope[] = [
  {
    id: 'hubble',
    checked: { what: 'The launch date, mirror width, height and time per orbit', on: '24 December 2026' },
    differs: 'NASA’s Hubble pages give its height as 483 km, or 300 miles. NASA’s Webb pages give 560 km and 600 km, and we have not found a page that explains the difference, so we use the Hubble pages’ figure.',
    name: 'Hubble Space Telescope',
    kind: 'Space telescope, NASA',
    launched: '1990-04-24',
    to: 'Orbit round the Earth',
    status: 'active',
    asOf: '22 December 2026',
    lead: 'A telescope that has circled the Earth for more than thirty years, seeing from above the air that blurs every telescope on the ground.',
    cells: [
      { key: 'found', label: 'Launched', value: '24 April 1990', note: 'Aboard the space shuttle Discovery, on mission STS-31.' },
      { key: 'size', label: 'Main mirror', value: '2.4', unit: 'm across', note: 'About 7.8 feet, as NASA’s Hubble figures give it. NASA says both mirrors are made of a high-silicon, ultra-low expansion glass developed by Corning Glass Works.' },
      { key: 'distance', label: 'Height', value: '483', unit: 'km', note: 'Above the Earth’s surface, going round once every 95 minutes.' },
      { key: 'seen', label: 'Status', value: 'One gyroscope', note: 'NASA’s Hubble design page of 25 November 2024 says that Hubble has three working gyroscopes but uses one. NASA’s observatory page, updated 15 June 2026, says Hubble has more than doubled its original lifespan. NASA’s Hubble page, updated 21 December 2026, lists it as an active mission.' },
      { key: 'type', label: 'Sees', value: 'Ultraviolet to near infrared', note: 'Light from just beyond violet to just beyond red.' },
    ],
    picture: {
      src: '/img/learn/hubble-in-orbit-2009.jpg', width: 1100, height: 730,
      alt: 'The Hubble Space Telescope, a silver tube with two wing-like solar panels, floating above the Earth.',
      caption: '<b data-k="photograph">A photograph.</b> Hubble in orbit in 2009, after its last visit from astronauts, cut down in size. Credit: NASA.',
    },
    tookIt: 'Hubble itself, photographed in 2009',
    chapters: [
      { title: 'Eleven days on one patch of sky', paras: [
        'The picture at the top is part of the Hubble Ultra Deep Field. The camera’s shutter opened 800 times, over 400 trips round the Earth, and together those looks add up to 11.3 days.',
        'There are nearly 10,000 galaxies in the whole picture. The smallest and reddest may be seen as they were when the Universe was only about 800 million years old.',
      ] },
      { title: 'It began with a fault', paras: [
        'Hubble’s first pictures were blurred. Its main mirror had been polished very smoothly to slightly the wrong curve: the edge was too flat by about a fiftieth of the width of a human hair.',
        'In December 1993 astronauts flew up to it and fitted equipment that put the fault right.',
      ], view: {
        src: '/img/telescopes/hubble-m100-before-after.webp', width: 1016, height: 502,
        alt: 'The middle of the same spiral galaxy twice. On the left it is a soft blur; on the right its arms are sharp, with dust lanes and separate points of light.',
        caption: '<b data-k="photograph">Two photographs.</b> The middle of the galaxy Messier 100 before the repair (left) and after it (right), cut from one comparison picture. Credit: <a href="https://esahubble.org/images/opo9401a/">NASA, ESA and STScI</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.',
        link: ['/deep-sky/messier-100', 'More about Messier 100'],
      } },
      { title: 'What it was built to do', paras: [
        'Hubble was launched on 24 April 1990 aboard the space shuttle Discovery. Above the air, it sees ultraviolet light, which the atmosphere blocks, and its pictures are not blurred by moving air.',
        'It has been visited five times by astronauts, between 1993 and 2009. The last visit was in May 2009.',
      ] },
      { title: 'What it carries', paras: [
        'NASA lists six instruments: the Advanced Camera for Surveys, the Cosmic Origins Spectrograph, the Space Telescope Imaging Spectrograph, Wide Field Camera 3, the Fine Guidance Sensors and the Near Infrared Camera and Multi-Object Spectrometer. The last is in hibernation, and NASA says most of its work is done by the others. NASA calls Wide Field Camera 3 the main imager on the telescope. The list is from a NASA page last updated in September 2024.',
        'Many of the pictures of galaxies and nebulae on this site were taken by Hubble, and are credited to it where they appear.',
      ] },
      { title: 'Where it is now', paras: [
        'Gyroscopes keep Hubble pointing steadily, and NASA says they eventually wear out and fail. Its design page of 25 November 2024 says that Hubble has three working gyroscopes of its six, but uses one. NASA’s observatory page, updated on 15 June 2026, describes the telescope without announcing an end date.',
      ] },
    ],
    more: [['Telescopes in space (lesson)', '/learn/telescopes-in-space'], ['Telescopes (lesson)', '/learn/telescopes']],
    sources: [
      { label: 'ESA/Hubble, the Hubble Ultra Deep Field', url: 'https://esahubble.org/images/heic0611b/' },
      { label: 'NASA, the first servicing mission', url: 'https://science.nasa.gov/mission/hubble/observatory/missions-to-hubble/servicing-mission-1/' },
      { label: 'NASA, Hubble', url: 'https://science.nasa.gov/mission/hubble/' },
      { label: 'NASA, Hubble by the numbers', url: 'https://science.nasa.gov/mission/hubble/overview/about-hubble/hubble-by-the-numbers/' },
      { label: 'NASA, Hubble’s instruments', url: 'https://science.nasa.gov/mission/hubble/observatory/design/instruments/' },
      { label: 'NASA, Hubble’s observatory page', url: 'https://science.nasa.gov/mission/hubble/observatory/' },
      { label: 'NASA, Hubble’s optics', url: 'https://science.nasa.gov/mission/hubble/observatory/design/optics/' },
      { label: 'NASA, Hubble’s design', url: 'https://science.nasa.gov/mission/hubble/observatory/design/' },
      { label: 'NASA, missions to Hubble', url: 'https://science.nasa.gov/mission/hubble/observatory/missions-to-hubble/' },
    ],
  },
  {
    id: 'webb',
    checked: { what: 'The launch date, mirror, distance and wavelengths', on: '24 December 2026' },
    name: 'James Webb Space Telescope',
    kind: 'Space telescope, NASA with ESA and CSA',
    launched: '2021-12-25',
    to: 'The Sun–Earth second Lagrange point, L2',
    status: 'active',
    asOf: '23 November 2026',
    lead: 'A telescope with a gold mirror 6.5 metres across, kept cold in the shade of a sunshield so that it can see heat from the first galaxies.',
    cells: [
      { key: 'found', label: 'Launched', value: '25 December 2021', note: 'On an Ariane 5 rocket from Europe’s Spaceport near Kourou, French Guiana.' },
      { key: 'size', label: 'Main mirror', value: '6.5', unit: 'm across', note: 'Eighteen hexagonal pieces of beryllium coated with gold, each 1.32 metres across, flat side to flat side.' },
      { key: 'distance', label: 'Orbit', value: '1.5 million', unit: 'km from Earth', note: 'It circles the Sun at the second Lagrange point, L2, taking about six months to go round once. NASA gives 24 January 2022 as its arrival there.' },
      { key: 'seen', label: 'Status', value: 'Active mission', note: 'NASA’s Webb page lists it as an active mission, with a feature story dated 23 November 2026. NASA’s fact sheet, updated 20 November 2026, gives a mission duration of 5 to 10 years.' },
      { key: 'type', label: 'Sees', value: 'Infrared', note: 'Wavelengths from 0.6 to 28.5 microns, which is from orange light to deep infrared. It works below 50 kelvin, about minus 370 degrees Fahrenheit.' },
    ],
    picture: {
      src: '/img/learn/webb-mirror-goddard-2017.jpg', width: 1100, height: 1100,
      alt: 'A huge mirror made of gold six-sided pieces standing upright in a hall, with two people in white suits on orange lifts in front of it.',
      caption: '<b data-k="photograph">A photograph.</b> The mirror of the James Webb Space Telescope at NASA’s Goddard Space Flight Center in Maryland, before launch, cut down in size. The two people show its size. Credit: NASA’s Goddard Space Flight Center.',
    },
    tookIt: 'Webb’s mirror, photographed in 2017',
    chapters: [
      { title: 'A star still being made', paras: [
        'In the neck of the hourglass at the top of this page is a star about 100,000 years old. That is very young. It is still pulling in the gas it will be made of, and it does not yet shine by turning hydrogen into helium as the Sun does.',
        'The dark line across the neck is a disc of gas and dust seen from its edge, about as wide as our Solar System. Planets may form in it one day. The cloud round the star hides all this from ordinary light, but infrared light gets through.',
        'The colours show the dust. Where it is thin the cloud looks blue, and where it is thick it looks orange.',
      ] },
      { title: 'What it was built to do', paras: [
        'Webb looks in infrared light, the heat that warm things give off. Light from the earliest galaxies has been stretched by the expansion of the Universe until it arrives as infrared, so a telescope that sees it has to be cold itself.',
        'It was launched on 25 December 2021 and travelled to L2, a point about 1.5 million kilometres from the Earth, on the side away from the Sun. NASA says it took about 30 days to reach the start of its orbit there.',
      ], view: {
        src: '/img/telescopes/webb-first-deep-field.webp', width: 1500, height: 1531,
        alt: 'Thousands of galaxies on black. White, hazy ones gather in the middle, with thin orange arcs curving round them. A few nearer stars have six long spikes.',
        caption: '<b data-k="photograph">A photograph, in infrared light, with the colours chosen.</b> Galaxies behind the cluster SMACS 0723, whose gravity bends their light into arcs. Released in July 2022, cut down in size. Credit: <a href="https://esawebb.org/images/weic2209a/">NASA, ESA, CSA, and STScI</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.',
      } },
      { title: 'What it carries', paras: [
        'Webb has four instruments: the Near Infrared Camera, the Near Infrared Spectrograph, the Mid Infrared Instrument, and the Fine Guidance Sensor with the Near Infrared Imager and Slitless Spectrograph.',
        'It is a partnership of NASA, the European Space Agency and the Canadian Space Agency.',
      ] },
      { title: 'Where it is now', paras: [
        'NASA’s Webb page lists it as an active mission, and its news items include a story on 23 November 2026 about the dust from the supernova remnant Cassiopeia A. NASA’s fact sheet, updated 20 November 2026, gives a mission duration of 5 to 10 years. A NASA FAQ last updated in August 2024 says Webb carries enough propellant for more than 20 years of science.',
      ] },
    ],
    more: [['See it in 3D, as we draw it', '/explore?go=craft:webb'], ['Telescopes in space (lesson)', '/learn/telescopes-in-space'], ['The whole spectrum (lesson)', '/learn/the-whole-spectrum']],
    sources: [
      { label: 'ESA/Webb, the protostar in L1527', url: 'https://esawebb.org/news/weic2219/' },
      { label: 'NASA, Webb', url: 'https://science.nasa.gov/mission/webb/' },
      { label: 'NASA, Webb fact sheet', url: 'https://science.nasa.gov/mission/webb/fact-sheet/' },
      { label: 'NASA, Webb launch', url: 'https://science.nasa.gov/mission/webb/launch/' },
      { label: 'NASA, Webb’s orbit', url: 'https://science.nasa.gov/mission/webb/orbit/' },
      { label: 'NASA, Webb’s mirrors', url: 'https://science.nasa.gov/mission/webb/webbs-mirrors/' },
      { label: 'NASA, Webb FAQ', url: 'https://science.nasa.gov/mission/webb/faqs-full/' },
    ],
  },
  {
    id: 'chandra',
    checked: { what: 'The launch date, mirrors and orbit', on: '24 December 2026' },
    name: 'Chandra X-ray Observatory',
    kind: 'Space telescope, NASA',
    launched: '1999-07-23',
    to: 'A long orbit round the Earth',
    status: 'active',
    asOf: '22 December 2026',
    lead: 'NASA’s X-ray telescope, which sees the hottest gas in the Universe, from exploded stars to the space between galaxies.',
    cells: [
      { key: 'found', label: 'Launched', value: '23 July 1999', note: 'By the space shuttle Columbia, on mission STS-93.' },
      { key: 'size', label: 'Mirrors', value: '4', unit: 'nested pairs', note: 'X-rays pass straight through an ordinary mirror, so Chandra’s mirrors are set almost edge-on, as nested tubes. The outer one is 1.2 metres across and the focal length is 10 metres.' },
      { key: 'distance', label: 'Orbit', value: '10,000 × 140,000', unit: 'km', note: 'The lowest and highest points of its egg-shaped orbit, as NASA’s Chandra team gave them. Its specifications page was revised in 2008.' },
      { key: 'seen', label: 'Status', value: 'Active mission', note: 'NASA’s Chandra page lists it as an active mission, last updated 14 April 2026.' },
      { key: 'type', label: 'Sees', value: 'X-rays', note: 'Light that carries far more energy than visible light, given off by gas at millions of degrees. The atmosphere blocks it, so it can only be seen from space.' },
    ],
    picture: {
      src: '/img/telescopes/chandra-leaving-columbia-1999.webp', width: 1400, height: 1400,
      alt: 'A long silver tube on top of a white and gold rocket stage, standing up out of the open cargo bay of a space shuttle, with cloud over the Earth behind.',
      caption: '<b data-k="photograph">A photograph.</b> Chandra in the cargo bay of the space shuttle Columbia on 23 July 1999, just before it was let go. The white and gold part under it is the rocket that carried it higher. Cut down in size. Credit: <a href="https://images.nasa.gov/details/sts093-703-011">NASA</a>.',
    },
    close: {
      src: '/img/telescopes/chandra-leaving-columbia-close.webp', width: 600, height: 840,
      alt: 'A long silver tube standing up out of the open cargo bay of a space shuttle, with cloud over the Earth behind.',
      caption: '<b data-k="photograph">A photograph.</b> Chandra in the cargo bay of the space shuttle Columbia on 23 July 1999. Credit: NASA.',
    },
    tookIt: 'Chandra itself, photographed in 1999 as it left the space shuttle',
    chapters: [
      { title: 'The inside of an exploded star', paras: [
        'The star at the top of this page blew up. The light of it would have reached the Earth in about 1680. The star had started out about 16 times as heavy as the Sun and had already lost most of that as wind.',
        'What is left is about 29 light years across, and so hot that it shines in X-rays. Each element gives off X-rays of its own, so Chandra can show where each one went. All the oxygen in the Solar System, and about half of the calcium, came from explosions of heavy stars like this one.',
        'Chandra watched it for 14 days and 17 hours in all, between 2000 and 2010. No telescope on the ground could have done it, because the air stops X-rays.',
      ] },
      { title: 'What it was built to do', paras: [
        'Much of the Universe’s ordinary matter is very hot gas, and it shines in X-rays. The Earth’s air blocks X-rays, so they cannot be seen from the ground. Chandra was launched on 23 July 1999 to look at them from above the air.',
        'NASA says it has eight times the resolution of any earlier X-ray telescope, and can detect sources more than 20 times fainter.',
      ] },
      { title: 'What it found', paras: [
        'The Chandra team says it has looked at the region round the supermassive black hole at the centre of our Galaxy and found black holes across the Universe. It has traced the separation of dark matter from ordinary matter in the collision of galaxies in a cluster, and imaged the glowing remains of exploded stars.',
      ], view: {
        src: '/img/telescopes/chandra-bullet-cluster.webp', width: 1700, height: 1376,
        alt: 'A deep red glow on black with a white-hot patch at its centre and a small, bright, cone-shaped bullet to the right of it.',
        caption: '<b data-k="photograph">A photograph, in X-rays, with the colour chosen.</b> The Bullet Cluster: hot gas from two clusters of galaxies that have run through each other. Cut down in size. Credit: <a href="https://chandra.harvard.edu/photo/2006/1e0657/more.html">NASA/CXC/CfA/M. Markevitch et al.</a>',
      } },
      { title: 'Where it is now', paras: [
        'NASA’s Chandra page, last updated on 14 April 2026, lists it as an active mission. The Chandra team told its users’ committee on 6 May 2026 that the observatory was working normally apart from one of its detectors, HRC-S. It said the United States budget for 2026 set aside at least $63 million for Chandra, enough for a reduced programme that it expected to move to during 2027.',
      ] },
    ],
    more: [['The whole spectrum (lesson)', '/learn/the-whole-spectrum'], ['Telescopes in space (lesson)', '/learn/telescopes-in-space']],
    sources: [
      { label: 'Chandra X-ray Center, Cassiopeia A', url: 'https://chandra.harvard.edu/photo/2017/casa_life/' },
      { label: 'Chandra Users’ Committee report, 6 May 2026', url: 'https://cxc.harvard.edu/cdo/cuc/cuc_file26/may6/CUC_260506.pdf' },
      { label: 'NASA, Chandra', url: 'https://science.nasa.gov/mission/chandra/' },
      { label: 'Chandra X-ray Center, about Chandra', url: 'https://chandra.harvard.edu/about/' },
      { label: 'Chandra X-ray Center, specifications', url: 'https://chandra.harvard.edu/about/specs.html' },
      { label: 'Chandra X-ray Center, the top ten', url: 'https://chandra.harvard.edu/about/top_ten.html' },
    ],
  },
  {
    id: 'gaia',
    checked: { what: 'The launch date, distance and observing dates', on: '24 December 2026' },
    name: 'Gaia',
    kind: 'Space telescope, ESA',
    launched: '2013-12-19',
    to: 'The Sun–Earth second Lagrange point, L2',
    status: 'ended',
    asOf: '27 March 2025',
    shows: 'Every line is the path one star will take across our sky in the next 400,000 years.',
    lead: 'Gaia, a European spacecraft, measured where nearly two billion stars are and how they move, and was switched off in 2025.',
    cells: [
      { key: 'found', label: 'Launched', value: '19 December 2013', note: 'On a Soyuz-Fregat rocket from Europe’s Spaceport in French Guiana.' },
      { key: 'distance', label: 'Orbit', value: '1.5 million', unit: 'km from Earth', note: 'Round the second Lagrange point, L2, on the side of the Earth away from the Sun.' },
      { key: 'size', label: 'Observed', value: '25 July 2014 to 15 January 2025', note: 'ESA says Gaia started science operations on 25 July 2014 and stopped taking new science observations on 15 January 2025, when its cold gas was running out. Its planned lifetime was five years.' },
      { key: 'seen', label: 'Status', value: 'Switched off', note: 'On 27 March 2025 ESA’s control team switched off its systems and sent it into a retirement orbit round the Sun.' },
      { key: 'type', label: 'Measured', value: 'Position and motion', note: 'Where each star is, how far away, and how it moves.' },
    ],
    chapters: [
      { title: 'Where the stars are going', paras: [
        'The stars look fixed, but every one of them is moving. Each white line at the top of this page is the path one star will take across our sky in the next 400,000 years.',
        'There are 40,000 of them, all within 326 light years of the Sun. A long line is a star that is close, or fast, or both.',
        'To draw this, Gaia had to measure the place of each star again and again, until the tiny change showed.',
      ] },
      { title: 'What it was built to do', paras: [
        'Gaia was built to make a map of the Galaxy in three dimensions: the position, distance and motion of each star it could see. It was launched on 19 December 2013 and began its science operations on 25 July 2014.',
        'ESA says it mapped the positions, distances, motions and properties of nearly two billion stars and other objects, and that it far exceeded its planned lifetime of five years.',
      ], view: {
        src: '/img/telescopes/gaia-sky.webp', width: 2400, height: 1200,
        alt: 'An oval map of the whole sky, with the Milky Way a bright band across the middle and dark dust in it.',
        caption: '<b data-k="composite">A map made from measurements, not one photograph.</b> The whole sky, from the brightness and colour of more than 1.8 billion stars in Gaia’s Early Data Release 3, cut down in size and shared under the same licence. <a href="https://www.esa.int/ESA_Multimedia/Images/2020/12/The_colour_of_the_sky_from_Gaia_s_Early_Data_Release_3">ESA/Gaia/DPAC</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0/igo/">CC BY-SA 3.0 IGO</a>. Acknowledgement: A. Moitinho.',
      } },
      { title: 'How it ended', paras: [
        'Gaia stopped taking new science observations on 15 January 2025. ESA said the remaining cold gas, which keeps it spinning and scanning the sky, was falling by about a dozen grams a day and was reaching its end in early 2025.',
        'Two burns of its thrusters moved it away from L2, the first on 7 March and the last on 27 March 2025. On 27 March the team switched off its instruments and systems one at a time. ESA says its retirement orbit round the Sun will make it unlikely to come within 10 million kilometres of the Earth for at least the next century.',
        'While it worked, a telescope in Chile photographed it to pin down its path, which made its map of the stars more accurate.',
      ], view: {
        src: '/img/telescopes/gaia-from-chile.webp', width: 1241, height: 761,
        alt: 'A grey field of blurred stars. A small square is enlarged at the top right, where a row of very faint dots can just be seen.',
        caption: '<b data-k="photograph">Several photographs added together.</b> Gaia itself, as a row of faint dots, seen from Chile by the VLT Survey Telescope. The square at the top right is the small one enlarged. Credit: <a href="https://www.eso.org/public/images/eso1908b/">ESO</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.',
      } },
      { title: 'About its data', paras: [
        'This page is about the spacecraft. We have not used Gaia’s star catalogue on this site, and we say nothing here about the terms for using it.',
      ] },
    ],
    more: [['Telescopes in space (lesson)', '/learn/telescopes-in-space'], ['The stars', '/stars']],
    sources: [
      { label: 'ESA, Gaia’s star trails', url: 'https://www.cosmos.esa.int/web/gaia/edr3-startrails' },
      { label: 'ESO, finding Gaia in the sky', url: 'https://www.eso.org/public/images/eso1908a/' },
      { label: 'ESA, Gaia launch', url: 'https://www.cosmos.esa.int/web/gaia/launch' },
      { label: 'ESA, Gaia mission numbers', url: 'https://www.cosmos.esa.int/web/gaia/mission-numbers' },
      { label: 'ESA, end of Gaia’s observations', url: 'https://www.cosmos.esa.int/web/gaia/end-of-observations' },
      { label: 'ESA, Gaia’s passivation', url: 'https://www.cosmos.esa.int/web/gaia/spacecraft-passivation' },
      { label: 'ESA, Farewell Gaia (27 March 2025)', url: 'https://www.esa.int/Enabling_Support/Operations/Farewell_Gaia!_Spacecraft_operations_come_to_an_end' },
    ],
  },
  {
    id: 'vera-rubin-observatory',
    checked: { what: 'The first-look date, mirror width and camera', on: '24 December 2026' },
    name: 'Vera C. Rubin Observatory',
    kind: 'Survey telescope on a mountain, NSF and DOE',
    launched: '2025-06-23',
    began: 'First pictures',
    to: 'Cerro Pachón, Chile',
    status: 'active',
    asOf: '22 December 2026',
    lead: 'A telescope in Chile with the largest digital camera ever built, which will photograph the whole southern sky every few nights for ten years.',
    cells: [
      { key: 'found', label: 'First look', value: '23 June 2025', note: 'The date the observatory released its first pictures.' },
      { key: 'size', label: 'Mirror', value: '8.4', unit: 'm across', note: 'The Simonyi Survey Telescope’s combined primary and tertiary mirror.' },
      { key: 'distance', label: 'Camera', value: '3,200', unit: 'megapixels', note: 'The observatory calls it the largest digital camera ever built, about the size of an SUV and weighing around 2,800 kg. Its field of view is 3.5 degrees across, about 10 square degrees.' },
      { key: 'seen', label: 'Status', value: 'Survey under way', note: 'The observatory announced on 30 June 2026 that its 10-year Legacy Survey of Space and Time had officially started. Its page about the survey, read on 22 December 2026, says it began in June 2026 and is taking images every night.' },
      { key: 'type', label: 'Kind', value: 'Ground telescope', note: 'On the mountain Cerro Pachón in Chile, run by NSF NOIRLab and SLAC for the US National Science Foundation and Department of Energy.' },
    ],
    picture: {
      src: '/img/telescopes/rubin-by-moonlight.webp', width: 2000, height: 767,
      alt: 'A pale, angular building with a tall dome on a bare mountain top, lit by the Moon, under a dark sky with a few stars.',
      caption: '<b data-k="photograph">A photograph.</b> The Rubin Observatory on Cerro Pachón in Chile, by moonlight, cut down in size. Credit: <a href="https://noirlab.edu/public/images/iotw2229a/">NSF–DOE Vera C. Rubin Observatory/NOIRLab/SLAC/AURA/B. Quint</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.',
    },
    close: {
      src: '/img/telescopes/rubin-by-moonlight-close.webp', width: 900, height: 627,
      alt: 'A pale, angular building with a tall dome on a bare mountain top, lit by the Moon.',
      caption: '<b data-k="photograph">A photograph.</b> The Rubin Observatory by moonlight. Credit: NSF–DOE Vera C. Rubin Observatory/NOIRLab/SLAC/AURA/B. Quint, CC BY 4.0.',
    },
    tookIt: 'The Rubin Observatory itself, photographed by moonlight',
    chapters: [
      { title: 'A wide sky, all at once', paras: [
        'Webb and Hubble each look at a patch of sky much smaller than the Moon. One exposure from Rubin takes in a circle about seven full Moons across.',
        'The picture at the top was made in 7.2 hours of exposures over four nights. The large pink cloud is the Lagoon Nebula, and the small one ringed with blue is the Trifid.',
      ] },
      { title: 'What it was built to do', paras: [
        'Most telescopes look at one small patch of sky at a time. Rubin is built to look at a huge patch, again and again. Its survey, the Legacy Survey of Space and Time, will observe the entire southern sky every few nights, so that each area is seen about 800 times over ten years.',
        'Comparing those pictures shows what has changed or moved: exploding stars, asteroids, and objects that brighten and fade.',
      ] },
      { title: 'The name', paras: [
        'It is named for the astronomer Vera Rubin. The observatory says her work provided convincing evidence for dark matter. With Kent Ford she studied more than 60 galaxies and found that stars at the outer edges were moving as fast as those near the centre.',
      ] },
      { title: 'What it has found', paras: [
        'In a news item of 30 June 2026 the observatory said that in about six weeks of early surveys it had discovered over 11,000 never-before-seen asteroids, including 33 near-Earth objects and 380 trans-Neptunian objects.',
        'The observatory says its pictures are licensed under the Creative Commons Attribution 4.0 licence, with a credit line.',
      ] },
    ],
    more: [['Vera Rubin, in the Discovery timeline', '/discovery'], ['Telescopes in space (lesson)', '/learn/telescopes-in-space']],
    sources: [
      { label: 'Rubin Observatory, the Legacy Survey of Space and Time', url: 'https://rubinobservatory.org/explore/how-rubin-works/lsst' },
      { label: 'Rubin Observatory, about', url: 'https://rubinobservatory.org/about' },
      { label: 'Rubin Observatory, how Rubin works', url: 'https://rubinobservatory.org/explore/how-rubin-works/technology' },
      { label: 'Rubin Observatory, First Look', url: 'https://rubinobservatory.org/gallery/image-releases/rubin-first-look' },
      { label: 'Rubin Observatory, the survey begins', url: 'https://rubinobservatory.org/news/action-rubin-lsst-begins' },
      { label: 'Rubin Observatory, media use policy', url: 'https://rubinobservatory.org/gallery/media-policy' },
      { label: 'Rubin Observatory, Vera Rubin', url: 'https://rubinobservatory.org/about/vera-rubin' },
    ],
  },
];
