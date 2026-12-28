/** The short dated list on the About page, which shows the newest six. Newest first. Add a line when something a visitor can use goes live; keep the wording plain and true. */
export interface News { date: string; text: string; href: string }
export const WHATS_NEW: News[] = [
  { date: '2026-12-28', text: 'The Atlas is drawn again: real orbits, with every named world where it stands today.', href: '/atlas' },
  { date: '2026-12-28', text: 'Compare any two well-known stars, side by side and to one scale.', href: '/stars/compare' },
  { date: '2026-12-28', text: 'Sky events opens on the next night worth going out for, drawn for where you are.', href: '/sky/events' },
  { date: '2026-12-27', text: 'Type the year you were born and find a star whose light set off that year.', href: '/stars' },
  { date: '2026-12-27', text: 'Halley’s Comet in the 3D view, as it was in 1986: a dark, lumpy heart and a long tail.', href: '/explore?go=halley' },
  { date: '2026-12-26', text: 'Five places worth seeing in the 3D view, and a button that picks somewhere for you.', href: '/explore' },
  { date: '2026-12-26', text: 'Space in ten lessons: one trip, from the ground to the edge of what can be seen.', href: '/learn/packs/start-here' },
  { date: '2026-12-26', text: 'Galaxies, nebulae and clusters say when and where to look for them tonight.', href: '/deep-sky/messier' },
  { date: '2026-12-26', text: 'Follow Cassini’s last orbits of Saturn in 3D, down to its dive into the planet.', href: '/explore?go=craft:cassini' },
  { date: '2026-12-26', text: 'All 88 constellations have a map, and the things worth finding inside each.', href: '/stars#constellations' },
  { date: '2026-12-14', text: 'The Stars page opens on a live map of tonight’s sky.', href: '/stars' },
  { date: '2026-12-14', text: 'Worlds shows each planet as a large round picture, in order from the Sun.', href: '/worlds' },
  { date: '2026-12-14', text: 'Deep sky is laid out as a mosaic, with the Messier objects in a compact list.', href: '/deep-sky' },
  { date: '2026-12-13', text: 'The home page now opens on a zoom out from the Earth to the edge of what can be seen.', href: '/' },
  { date: '2026-12-13', text: 'Every word in the Glossary now has a page of its own.', href: '/glossary' },
  { date: '2026-12-08', text: 'A new Near to far page walks outward from a planet to a galaxy.', href: '/universe' },
  { date: '2026-12-06', text: 'Save pages and mark lessons as read. They stay in your browser and nowhere else.', href: '/saved' },
  { date: '2026-12-05', text: 'The Messier catalogue: a page for nearly every object, and a table you can sort.', href: '/deep-sky/messier' },
  { date: '2026-12-04', text: 'Pages on the spacecraft and telescopes, and on moments in the history of astronomy.', href: '/spacecraft' },
  { date: '2026-12-04', text: 'A Corrections page says how to report a mistake and lists what has been fixed.', href: '/corrections' },
];
