/**
 * Where a world's page ends: one other world, chosen because of something this page (or its neighbour) has just told, and one
 * sentence that says why. `from` is where that sentence can be checked; it joins the page's own list of sources.
 * Only worlds with a true link are here, and only pictures the site already holds at a size that fills a window: the other
 * pages keep the plain list of names.
 */
interface Source { label: string; url: string }
interface NextWorld { id: string; why: string; from: Source; /** a second source, on the planets, where the reason sets two worlds side by side */ and?: Source }
const nasa = (label: string, path: string) => ({ label: `NASA, ${label}`, url: `https://science.nasa.gov/${path}/` });
const nssdc = (label: string, sheet: string) => ({ label: `NASA fact sheet, ${label}`, url: `https://nssdc.gsfc.nasa.gov/planetary/factsheet/${sheet}.html` });
const EUROPA = nasa('Europa: ingredients for life', 'mission/europa-clipper/why-europa-ingredients-for-life');
const ENCELADUS = nasa('Enceladus', 'saturn/moons/enceladus');
const DAWN = nasa('Dawn', 'mission/dawn');
const TRITON = nasa('Triton', 'neptune/moons/triton');
const PHOEBE = nasa('Phoebe', 'saturn/moons/phoebe');
const PHOBOS = nasa('Phobos', 'mars/moons/phobos');
const HALLEY = nasa('1P/Halley', 'solar-system/comets/1p-halley');
const TEMPEL = nasa('comet Tempel 1', 'solar-system/comets/9p-tempel-1');
const ROSETTA = { label: 'ESA, Rosetta factsheet', url: 'https://www.esa.int/Science_Exploration/Space_Science/Rosetta/Rosetta_factsheet' };
const OSIRIS = nasa('OSIRIS-REx', 'mission/osiris-rex');

export const NEXT_WORLD: Record<string, NextWorld> = {
  // the Sun and the planets: nine different reasons, and not simply the next one out. None of the pages they lead to ends on a planet
  sun: { id: 'hale-bopp', why: 'Sunlight pushes its dust into one tail, and the Sun’s wind carries its gas into another.', from: nasa('the dust and ion tails of Comet Hale-Bopp', 'image-article/apod-2005-may-22-the-dust-and-ion-tails-of-comet-hale-bopp') },
  // 1,481.9 against 3,301 × 10²⁰ kg, and 2,631 against 2,440 km in radius
  mercury: { id: 'ganymede', why: 'This moon of Jupiter is wider than Mercury, yet less than half as heavy.', from: nssdc('Jupiter’s moons', 'joviansatfact'), and: nssdc('Mercury', 'mercuryfact') },
  venus: { id: 'titan', why: 'Another thick sky that hides the ground, but bitterly cold where Venus is crushingly hot. ESA’s Huygens came down through it by parachute.', from: nasa('Huygens probe', 'mission/cassini/spacecraft/huygens-probe'), and: nasa('facts about Titan', 'saturn/moons/titan/facts') },
  earth: { id: 'moon', why: 'It was probably made from the wreckage when another world hit the young Earth.', from: nasa('Moon formation', 'moon/formation') },
  // "Vesta's peak is the second tallest known in the solar system. Olympus Mons on Mars is (slightly) higher."
  mars: { id: 'vesta', why: 'This asteroid has the second highest mountain known. Only Olympus Mons is higher.', from: { label: 'NASA, the giant asteroid', url: 'https://www.jpl.nasa.gov/blog/2013/1/the-giant-asteroid-a-retrospective' } },
  jupiter: { id: 'churyumov-gerasimenko', why: 'In 1959 Jupiter pulled this comet on to a path nearer the Sun. In 2014 a small European lander, Philae, came down on it.', from: { label: 'ESA, comet 67P', url: 'https://sci.esa.int/web/rosetta/-/14615-comet-67p' }, and: ROSETTA },
  saturn: { id: 'enceladus', why: 'One of Saturn’s rings is made of the ice that this moon sprays into space.', from: nasa('a celestial snowblower', 'missions/cassini/how-a-celestial-snowblower-runs-a-ring-around-saturn') },
  uranus: { id: 'pluto', why: 'Another world that spins almost on its side.', from: nasa('facts about Pluto', 'dwarf-planets/pluto/facts') },
  neptune: { id: 'triton', why: 'The only large moon that goes round backwards. Neptune probably caught it.', from: TRITON },
  // Mars and the Earth
  moon: { id: 'phobos', why: 'Our Moon is drifting slowly away. This moon of Mars is coming down.', from: nasa('facts about the Moon', 'moon/facts') },
  phobos: { id: 'triton', why: 'Another moon that is falling towards its planet, only far more slowly.', from: { label: 'Chyba and others 1989, Astronomy and Astrophysics 219, L23', url: 'https://ui.adsabs.harvard.edu/abs/1989A%26A...219L..23C' } },
  deimos: { id: 'phobos', why: 'The other moon of Mars. Deimos stays up there; this one is falling.', from: PHOBOS },
  // Jupiter
  io: { id: 'europa', why: 'Its tugs keep Io hot, and the same squeezing probably keeps an ocean liquid under its ice.', from: EUROPA },
  europa: { id: 'enceladus', why: 'Another ocean under ice. This one sprays out into space, where a spacecraft has flown through it.', from: ENCELADUS },
  ganymede: { id: 'europa', why: 'It goes round Jupiter twice while Ganymede goes round once, and it hides an ocean too.', from: nasa('facts about Europa', 'jupiter/jupiter-moons/europa/europa-facts') },
  callisto: { id: 'io', why: 'Callisto stands outside the rhythm of pulls that keeps this moon molten.', from: nasa('Io', 'jupiter/jupiter-moons/io') },
  amalthea: { id: 'io', why: 'Amalthea’s red probably comes, in part, from what the volcanoes here throw out.', from: nasa('comparison of Amalthea to Io', 'photojournal/comparison-of-amalthea-to-io') },
  himalia: { id: 'phoebe', why: 'Saturn has a dark outer moon that was most likely caught as well.', from: PHOEBE },
  // Saturn
  mimas: { id: 'tethys', why: 'Another moon with one enormous crater, and this one is wider than the whole of Mimas.', from: { label: 'NASA, Mighty Odysseus (PIA21613)', url: 'https://images.nasa.gov/details/PIA21613' } },
  tethys: { id: 'enceladus', why: 'The fine ice that keeps Tethys so bright seems to come from here.', from: ENCELADUS },
  dione: { id: 'enceladus', why: 'Dione’s pull stretches its path, and that warms the sea under its ice.', from: ENCELADUS },
  enceladus: { id: 'europa', why: 'Another sea under ice, thought to hold more water than all the Earth’s oceans.', from: nasa('facts about Europa', 'jupiter/jupiter-moons/europa/europa-facts') },
  rhea: { id: 'titan', why: 'Rhea’s air is far too thin to feel. The air here is thicker than ours.', from: nasa('facts about Titan', 'saturn/moons/titan/facts') },
  titan: { id: 'pluto', why: 'Sunlight makes a haze out of nitrogen and methane here too, and this one is blue.', from: nasa('Pluto’s blue sky', 'photojournal/plutos-blue-sky') },
  hyperion: { id: 'titan', why: 'Hyperion keeps step with it: three times round Saturn for every four of Titan’s.', from: nasa('Hyperion', 'saturn/moons/hyperion') },
  iapetus: { id: 'phoebe', why: 'The dust that darkens one side of Iapetus is thought to come from here.', from: nasa('Iapetus', 'saturn/moons/iapetus') },
  phoebe: { id: 'iapetus', why: 'Phoebe’s dust drifts inwards, and is thought to have turned half of this moon black.', from: nasa('Iapetus', 'saturn/moons/iapetus') },
  // Uranus
  umbriel: { id: 'ariel', why: 'Nearly the same size, found on the same night, and far brighter. Nobody is sure why.', from: nasa('Ariel', 'uranus/moons/ariel') },
  titania: { id: 'ariel', why: 'It has canyons too, on what looks like the youngest ground of any moon of Uranus.', from: nasa('Ariel', 'uranus/moons/ariel') },
  ariel: { id: 'miranda', why: 'The cliff here may be the tallest known, as much as 20 km high.', from: nasa('Verona Rupes', 'image-article/apod-2016-november-27-verona-rupes-tallest-known-cliff-in-the-solar-system') },
  miranda: { id: 'ariel', why: 'Another moon of Uranus whose ground has been made over since it formed.', from: nasa('Ariel', 'uranus/moons/ariel') },
  // Neptune
  triton: { id: 'pluto', why: 'Probably what Triton was like before Neptune caught it: a world of the same kind, still going round the Sun.', from: TRITON },
  nereid: { id: 'triton', why: 'When Neptune caught this moon, it may have thrown Nereid on to its long, stretched path.', from: nasa('Nereid', 'neptune/moons/nereid') },
  // Pluto and beyond
  pluto: { id: 'triton', why: 'Almost certainly a world like Pluto, frozen nitrogen and all, until Neptune caught it.', from: TRITON },
  charon: { id: 'pluto', why: 'The red on Charon’s pole is thought to begin as gas escaping from the thin air here.', from: { label: 'NASA, Pluto paints its largest moon red', url: 'https://www.nasa.gov/missions/pluto-paints-its-largest-moon-red/' } },
  nix: { id: 'charon', why: 'Nix tumbles because two worlds pull on it: Pluto, and this one.', from: nasa('two chaotically tumbling Pluto moons', 'missions/hubble/hubble-finds-two-chaotically-tumbling-pluto-moons') },
  hydra: { id: 'charon', why: 'Hydra is thought to come from the same great crash that made this moon.', from: nasa('facts about Pluto’s moons', 'dwarf-planets/pluto/moons/facts') },
  vanth: { id: 'charon', why: 'Vanth and Orcus are more a pair than a moon and its world. So are Charon and Pluto.', from: nasa('Charon', 'dwarf-planets/pluto/moons/charon') },
  orcus: { id: 'pluto', why: 'Orcus takes the same time to go round, and tends to be on the opposite side of the Sun.', from: { label: 'JPL Small-Body Database, Pluto', url: 'https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=134340' } },
  eris: { id: 'pluto', why: 'Eris turned out to be about as big, which helped cost this world its place as a planet.', from: nasa('Eris', 'dwarf-planets/eris') },
  makemake: { id: 'pluto', why: 'Webb has found a trace of gas at Makemake. Pluto has enough air for a blue haze.', from: nasa('Pluto’s blue sky', 'photojournal/plutos-blue-sky') },
  arrokoth: { id: 'pluto', why: 'Where New Horizons went first. Arrokoth was found in a search for somewhere to go next.', from: nasa('New Horizons', 'mission/new-horizons') },
  chiron: { id: 'phoebe', why: 'This moon of Saturn may once have been a centaur like Chiron, until it was caught.', from: PHOEBE },
  // the asteroid belt
  vesta: { id: 'ceres', why: 'Dawn left Vesta for this world, and found brilliant patches of salt.', from: DAWN },
  ceres: { id: 'vesta', why: 'Dawn came to Ceres from here, the only spacecraft to go into orbit round both.', from: DAWN },
  pallas: { id: 'ceres', why: 'Heinrich Olbers had been following Ceres for three months when he came across Pallas.', from: { label: 'Linda Hall Library, Heinrich Olbers', url: 'https://www.lindahall.org/about/news/scientist-of-the-day/heinrich-olbers/' } },
  hygiea: { id: 'ceres', why: 'Hygiea may be round enough to count as a dwarf planet. This is the one asteroid that does.', from: nasa('Ceres', 'dwarf-planets/ceres') },
  lutetia: { id: 'vesta', why: 'Lutetia was the largest asteroid a spacecraft had been to, until Dawn came here in 2011.', from: nasa('Vesta sizes up', 'photojournal/vesta-sizes-up') },
  gaspra: { id: 'ida', why: 'Galileo passed it two years after Gaspra, and found that it has a moon of its own.', from: nasa('243 Ida', 'solar-system/asteroids/243-ida') },
  didymos: { id: 'ida', why: 'The first asteroid known to have a moon.', from: nasa('243 Ida', 'solar-system/asteroids/243-ida') },
  // asteroids that come near the Earth
  apophis: { id: 'bennu', why: 'The spacecraft on its way to Apophis came here first, and sent a piece home.', from: nasa('OSIRIS-APEX', 'mission/osiris-apex') },
  ryugu: { id: 'bennu', why: 'Another dark heap of rubble, and pieces of it have been brought home too.', from: OSIRIS },
  itokawa: { id: 'bennu', why: 'Another heap of rubble that a spacecraft has brought pieces home from.', from: OSIRIS },
  eros: { id: 'churyumov-gerasimenko', why: 'Eros was the first asteroid to be landed on. This was the first comet.', from: ROSETTA },
  // comets
  halley: { id: 'hale-bopp', why: 'Halley is back in 2061. This one is not due for more than two thousand years.', from: { label: 'JPL Small-Body Database, C/1995 O1 (Hale-Bopp)', url: 'https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=C%2F1995%20O1' } },
  'hale-bopp': { id: 'halley', why: 'A comet you may live to see: it is back in July 2061.', from: HALLEY },
  encke: { id: 'halley', why: 'Encke was the second comet shown to return. This was the first.', from: { label: 'NASA Planetary Data System, comets for the Contour mission', url: 'https://pds-smallbodies.astro.umd.edu/holdings/con-cal-all-6-doc-set-v1.0/document/yeomans/contour_target_bodies.asc' } },
  'tempel-1': { id: 'churyumov-gerasimenko', why: 'We hit Tempel 1 to see inside it. On this comet we landed.', from: ROSETTA },
  'churyumov-gerasimenko': { id: 'tempel-1', why: 'A comet that was hit on purpose, to see what lies under the surface.', from: TEMPEL },
  'hartley-2': { id: 'tempel-1', why: 'The same spacecraft came here first, and fired a lump of copper into it.', from: TEMPEL },
  'wild-2': { id: 'tempel-1', why: 'Where Stardust went next, to photograph a crater that another spacecraft had made.', from: TEMPEL },
};

/** Where each picture is black, for the words to stand on, and how far it is let down to clear them, as a share of its height. `sky` is a picture full of stars, darkened behind the words. */
export const NEXT_LOOK: Record<string, { photo?: string; side?: 'left' | 'right'; down?: number; sky?: true }> = {
  ganymede: { down: .15 }, moon: { down: .16 }, vesta: { down: .13 }, enceladus: { down: .13 }, pluto: { down: .13 },
  triton: { side: 'right', down: .13 }, europa: { down: .16 }, ceres: { photo: 'ceres-occator' }, titan: { down: .19 }, tethys: { down: .15 }, phoebe: { down: .16 },
  miranda: { down: .15 }, 'churyumov-gerasimenko': { side: 'right' }, 'tempel-1': { side: 'right' },
  // comets against the stars: moved up, so that the head is in the window
  'hale-bopp': { down: -.2, sky: true }, halley: { down: -.03, sky: true },
};
