/** The short dated list on the home page. Newest first. Add a line when something a visitor can use goes live; keep the wording plain and true. */
export interface News { date: string; text: string; href: string }
export const WHATS_NEW: News[] = [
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
