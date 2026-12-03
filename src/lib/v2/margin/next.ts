// "Where to next": a few places worth flying to from wherever the camera is, each with the reason it is worth the trip.
// Pure, so it runs in a node test. Every line is a plain statement that the site already makes elsewhere (the world pages,
// the facts, the lessons) or a figure from the same JPL and NASA data; nothing here is new science.
//
// Keys are the subjects the guide uses (a body id or a scale place, see margin/pick.ts). The first subject in the chain
// that has an entry wins, so a visitor over a moon of Jupiter gets Jupiter's moons, and one between the planets gets the
// Solar System's list. A suggestion is dropped when the visitor is already there or the 3D view cannot place it.
export interface Next { target: string; why: string }

export const NEXT: Record<string, Next[]> = {
  earth: [
    { target: 'moon', why: 'The only world beyond the Earth that people have walked on.' },
    { target: 'mars', why: 'Home of Olympus Mons, about 22 km high, the tallest volcano known.' },
    { target: 'sun', why: 'Our star: 109 Earths would fit across it.' },
  ],
  moon: [
    { target: 'earth', why: 'The only world known to have life, seen from its own Moon.' },
    { target: 'mars', why: 'The next world out, with ice caps, dry river beds and two small moons.' },
    { target: 'sun', why: 'Our star, which the Moon passes in front of at a total eclipse.' },
  ],
  sun: [
    { target: 'mercury', why: 'The nearest planet to the Sun: its light takes about three minutes to arrive.' },
    { target: 'earth', why: 'The third planet: sunlight takes 8 minutes 19 seconds to reach it.' },
    { target: 'neighbourhood', why: 'The nearest stars, each one a Sun of its own.' },
  ],
  mercury: [
    { target: 'venus', why: 'Hotter than Mercury, under air so thick it hides the ground.' },
    { target: 'sun', why: 'The star it circles every 88 days.' },
  ],
  venus: [
    { target: 'earth', why: 'Venus’s neighbour and near twin in size, with a very different sky.' },
    { target: 'mercury', why: 'The only planet closer to the Sun.' },
  ],
  mars: [
    { target: 'phobos', why: 'A lumpy moon about 22 km across that goes round Mars in under eight hours.' },
    { target: 'jupiter', why: 'The biggest planet, with more than twice the mass of all the others together.' },
    { target: 'ceres', why: 'The largest object in the asteroid belt, 939 km across.' },
  ],
  phobos: [
    { target: 'mars', why: 'The planet Phobos circles faster than Mars itself turns.' },
    { target: 'deimos', why: 'Mars’s other, smaller moon.' },
  ],
  jupiter: [
    { target: 'europa', why: 'An ice-covered moon with a salty ocean underneath, thought to hold about twice the water of all the Earth’s oceans.' },
    { target: 'io', why: 'A moon heated by Jupiter’s pull until it erupts: the most volcanically active world known.' },
    { target: 'ganymede', why: 'The largest moon in the Solar System, wider than Mercury.' },
    { target: 'saturn', why: 'The next planet out, with the most extensive rings.' },
  ],
  io: [
    { target: 'europa', why: 'The next moon out, ice outside and an ocean beneath.' },
    { target: 'jupiter', why: 'The planet whose pull flexes Io and heats it.' },
  ],
  europa: [
    { target: 'ganymede', why: 'The largest moon in the Solar System, next out from Europa.' },
    { target: 'io', why: 'The moon closer in, kept molten by tides.' },
    { target: 'jupiter', why: 'The giant they all circle.' },
  ],
  ganymede: [
    { target: 'callisto', why: 'The outermost of the four big moons, and one of the most heavily cratered worlds known.' },
    { target: 'europa', why: 'The ocean moon one step in.' },
    { target: 'jupiter', why: 'The giant they all circle.' },
  ],
  callisto: [
    { target: 'ganymede', why: 'The largest moon in the Solar System, one step in.' },
    { target: 'jupiter', why: 'The giant they all circle.' },
  ],
  saturn: [
    { target: 'titan', why: 'The only moon with thick air, and the only world besides the Earth known to have rain, rivers and seas.' },
    { target: 'enceladus', why: 'A small ice moon that sprays water into space from cracks near its south pole.' },
    { target: 'iapetus', why: 'A moon with one dark side and one bright side.' },
    { target: 'uranus', why: 'The next planet out, tipped over on its side.' },
  ],
  titan: [
    { target: 'enceladus', why: 'A small ice moon with water jets, closer to Saturn.' },
    { target: 'saturn', why: 'The ringed planet Titan circles every sixteen days.' },
  ],
  enceladus: [
    { target: 'titan', why: 'Saturn’s largest moon, with a thick orange sky.' },
    { target: 'saturn', why: 'The ringed planet it circles in a day and a third.' },
  ],
  uranus: [
    { target: 'miranda', why: 'A small moon with a patchwork of very different landscapes.' },
    { target: 'neptune', why: 'The last planet, found by sums before it was seen.' },
  ],
  neptune: [
    { target: 'triton', why: 'A large moon that goes round Neptune backwards, probably a captured Kuiper belt world.' },
    { target: 'pluto', why: 'The best known of the dwarf planets, out in the Kuiper belt.' },
  ],
  triton: [
    { target: 'neptune', why: 'The planet Triton circles against the direction Neptune spins.' },
    { target: 'pluto', why: 'A dwarf planet of the kind Triton probably began as.' },
  ],
  pluto: [
    { target: 'charon', why: 'So large beside Pluto that the two circle a point in the space between them.' },
    { target: 'neptune', why: 'The planet Pluto keeps time with, going round twice for every three of its orbits.' },
  ],
  charon: [
    { target: 'pluto', why: 'The dwarf planet Charon is locked face to face with.' },
  ],
  'solar-system': [
    { target: 'jupiter', why: 'The biggest planet, and the best place to start with moons.' },
    { target: 'saturn', why: 'The planet with the rings, and with Titan, a moon that has seas.' },
    { target: 'pluto', why: 'The best known of the dwarf planets, far out in the Kuiper belt.' },
    { target: 'oort-cloud', why: 'The far edge, where long-period comets are thought to begin.' },
  ],
  'oort-cloud': [
    { target: 'neighbourhood', why: 'The nearest stars, beyond the Sun’s own cloud of comets.' },
    { target: 'solar-system', why: 'Back in to the planets.' },
  ],
  neighbourhood: [
    { target: 'milky-way', why: 'Pull back to see the whole galaxy these stars belong to.' },
    { target: 'solar-system', why: 'Back to the Sun and its planets.' },
  ],
  'night-sky': [
    { target: 'neighbourhood', why: 'Most of the stars you can see by eye lie in the Sun’s own part of the galaxy.' },
    { target: 'milky-way', why: 'The band across the sky is the galaxy seen edge-on from inside.' },
  ],
  'milky-way': [
    { target: 'local-group', why: 'The galaxies near ours, with Andromeda the largest.' },
    { target: 'neighbourhood', why: 'In to the Sun’s own corner of the galaxy.' },
  ],
  'local-group': [
    { target: 'cosmic-web', why: 'Pull back until galaxies form threads and walls with great gaps between.' },
    { target: 'milky-way', why: 'Back to our own galaxy.' },
  ],
  'cosmic-web': [
    { target: 'cmb', why: 'The oldest light there is, from when the universe was about 380,000 years old.' },
    { target: 'local-group', why: 'Back to our own cluster of galaxies.' },
  ],
  cmb: [
    { target: 'cosmic-web', why: 'The great structures that grew from the faint ripples in that light.' },
  ],
};

/** The suggestions for a visitor whose guide chain is `chain` (nearest subject first), at most `max`. */
export function nextFor(chain: string[], here: string, canFly: (id: string) => boolean, max = 4): Next[] {
  const at = chain.find((c) => NEXT[c]);
  if (!at) return [];
  return NEXT[at].filter((n) => n.target !== here && n.target !== chain[0] && canFly(n.target)).slice(0, max);
}
