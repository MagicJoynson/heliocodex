/**
 * The moons each planet's page leads on to, the best known first. The lines keep to what the moon's own page says and sources.
 * `pic`: the moon has an opening photograph (open-photos.ts, public/img/open/<id>-tall.webp), and its credit is taken from there.
 * `tile`: a moon whose page does not open on a photograph brings its own.
 * `seen`: a few words under the line, where the picture would puzzle a reader.
 * `w`: how wide the picture is shown on a wide window, in twelfths. They are not to one scale, and the caption says so.
 */
export interface MoonPic { id: string; name: string; line: string; w: number; seen?: string; tile?: { src: string; w: number; h: number; credit: string } }
export interface PlanetMoons { title?: string; intro: string; first: MoonPic; pics: MoonPic[]; more: [string, string][]; note: string }

export const PLANET_MOONS: Record<string, PlanetMoons> = {
  earth: {
    title: 'Its moon',
    intro: 'The Earth has one, and it is the only other world that people have walked on.',
    first: { id: 'moon', name: 'The Moon', line: 'Its dark patches are plains of old lava, ice lies in craters that sunlight never reaches, and it drifts 3.8 cm farther away every year.', w: 7 },
    pics: [],
    more: [],
    note: 'The Moon from Apollo 11 in July 1969, on the way home. We never see quite this side of it from the Earth. Turned so that north is at the top.',
  },
  mars: {
    intro: '{n} are known, both of them small dark lumps, too light to have pulled themselves into balls.',
    first: { id: 'phobos', name: 'Phobos', line: 'It goes round three times a day, and is slowly falling towards Mars.', w: 6 },
    pics: [
      { id: 'deimos', name: 'Deimos', line: 'A smooth little rock that hangs in the Martian sky for days at a time.', w: 4 },
    ],
    more: [],
    note: 'Photographs by NASA’s Mars Reconnaissance Orbiter, not to one scale. The colours are stronger than an eye would see.',
  },
  jupiter: {
    intro: '{n} are known. The four large ones were the first moons ever found round another planet.',
    first: { id: 'io', name: 'Io', line: 'The most volcanic world known, kneaded and heated by Jupiter’s tides. The dark spots are volcanoes.', w: 5 },
    pics: [
      { id: 'europa', name: 'Europa', line: 'An ocean under its ice may hold twice as much water as all of the Earth’s.', w: 4 },
      { id: 'ganymede', name: 'Ganymede', line: 'The largest moon of all, wider than Mercury.', w: 3 },
      { id: 'callisto', name: 'Callisto', line: 'Its craters have hardly changed for four billion years.', w: 3 },
      { id: 'amalthea', name: 'Amalthea', line: 'A red moon, though this picture of it is black and white.', w: 2 },
      { id: 'thebe', name: 'Thebe', line: 'Dust from it makes one of Jupiter’s faint rings.', w: 2 },
    ],
    more: [['himalia', 'Himalia']],
    note: 'Photographs by NASA’s Galileo spacecraft, not to one scale. The poles of Europa are at the left and right here, and its lower half is in the dark.',
  },
  saturn: {
    intro: '{n} are known. Most are only a few kilometres wide. These six are worlds of their own.',
    first: { id: 'titan', name: 'Titan', line: 'Wider than Mercury, with thick orange air. Under it lie rivers and seas of liquid methane.', seen: 'Seen here in infrared light, through the haze.', w: 5 },
    pics: [
      { id: 'enceladus', name: 'Enceladus', line: 'It sprays a hidden ocean out into space.', w: 4 },
      { id: 'iapetus', name: 'Iapetus', line: 'One side is as dark as coal, the other as bright as snow.', w: 3 },
      { id: 'mimas', name: 'Mimas', line: 'One blow left a crater a third of its width.', w: 2 },
      { id: 'hyperion', name: 'Hyperion', line: 'A battered sponge of ice that tumbles as it goes.', w: 2 },
      { id: 'rhea', name: 'Rhea', line: 'Second only to Titan in size, with cliffs of clean ice.', w: 3 },
    ],
    more: [['dione', 'Dione'], ['tethys', 'Tethys'], ['phoebe', 'Phoebe'], ['janus', 'Janus'], ['epimetheus', 'Epimetheus'], ['prometheus', 'Prometheus'], ['pandora', 'Pandora']],
    note: 'Photographs by NASA’s Cassini spacecraft, not to one scale. Titan is seen in infrared light, which passes through its haze, and the colours of Enceladus, Iapetus and Hyperion are strengthened or changed.',
  },
  uranus: {
    intro: '{n} are known, most of them named after characters in Shakespeare. Only one spacecraft has ever seen them close to.',
    first: { id: 'miranda', name: 'Miranda', line: 'A patchwork of grooves, ridges and cliffs unlike any other moon.', w: 5 },
    pics: [
      { id: 'titania', name: 'Titania', line: 'The largest, with a canyon near its edge.', w: 4, tile: { src: '/img/open/titania-tile.webp', w: 395, h: 434, credit: 'NASA/JPL' } },
      { id: 'ariel', name: 'Ariel', line: 'The brightest, cut by long canyons where ice may once have flowed.', w: 3 },
      { id: 'oberon', name: 'Oberon', line: 'The farthest out of the big five, old and full of craters.', w: 3, tile: { src: '/img/open/oberon-tile.webp', w: 270, h: 313, credit: 'NASA/JPL' } },
      { id: 'umbriel', name: 'Umbriel', line: 'The darkest, with one bright ring that is still a puzzle.', w: 2, tile: { src: '/img/open/umbriel-tile.webp', w: 195, h: 248, credit: 'NASA/JPL' } },
      { id: 'puck', name: 'Puck', line: 'Found in Voyager 2’s own pictures.', w: 2 },
    ],
    more: [],
    note: 'Photographs by NASA’s Voyager 2 in January 1986, not to one scale.',
  },
  neptune: {
    intro: '{n} are known. Only Triton is large, and it was almost certainly born somewhere else.',
    first: { id: 'triton', name: 'Triton', line: 'The only large moon that goes round its planet backwards, with geysers of nitrogen rising from the ice.', w: 6 },
    pics: [
      { id: 'proteus', name: 'Proteus', line: 'Dark and lumpy, and unknown until Voyager 2 flew past in 1989.', w: 3 },
      { id: 'larissa', name: 'Larissa', line: 'First noticed when it briefly dimmed a star.', w: 2 },
    ],
    more: [['nereid', 'Nereid']],
    note: 'Photographs by NASA’s Voyager 2 in August 1989, not to one scale, and still the best there are. Triton’s colours are close to what an eye would see.',
  },
};
