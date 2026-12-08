/** The one list of sections, used by every header on the site: ordinary pages, the planet pages and the 3D view. */
import { SHOW_OUTLINES } from './site';
export type Group = 'explore' | 'universe' | 'sky' | 'learn' | 'ref';
export interface Section { href: string; label: string; about: string; group: Group; match: (path: string) => boolean; outline?: boolean }
const PLANETS = /^\/(sun|mercury|venus|earth|mars|jupiter|saturn|uranus|neptune)$/;
export const sections: Section[] = [
  { href: '/universe', group: 'universe', label: 'Near to far', about: 'The universe in three steps, from a planet to a galaxy', match: (p) => p === '/universe' },
  { href: '/worlds', group: 'universe', label: 'The Solar System', about: 'Every planet, moon and small world, by distance from the Sun', match: (p) => (p.startsWith('/worlds') && !p.startsWith('/worlds/catalogue')) || PLANETS.test(p) },
  { href: '/worlds/catalogue', group: 'universe', label: 'Catalogue of worlds', about: 'Every world in one table: filter by kind, size, orbit and when it was found', match: (p) => p.startsWith('/worlds/catalogue') },
  { href: '/explore', group: 'explore', label: 'Explore in 3D', about: 'The Sun and its worlds at their true size and distance', match: (p) => p.startsWith('/explore') },
  { href: '/atlas', group: 'explore', label: 'The Atlas', about: 'Charts of everything, drawn to scale, from the planets to the cosmic web', match: (p) => p.startsWith('/atlas') },
  { href: '/sky', group: 'sky', label: 'Tonight’s sky', about: 'What is above you right now, wherever you are', match: (p) => p.startsWith('/sky') && !p.startsWith('/sky/week') && !p.startsWith('/sky/events') },
  { href: '/sky/week', group: 'sky', label: 'Sky this week', about: 'The Moon, planets and meteor showers over the next seven days, and the eclipses ahead', match: (p) => p.startsWith('/sky/week') },
  { href: '/sky/events', group: 'sky', label: 'Sky events', about: 'Oppositions, close pairings and the Moon’s nearest and farthest, over the next two years', match: (p) => p.startsWith('/sky/events') },
  { href: '/stars', group: 'universe', label: 'Stars', about: 'Every star you can see, and how to meet one', match: (p) => p === '/stars' || (p.startsWith('/stars/') && !p.startsWith('/stars/in/')) },
  { href: '/deep-sky', group: 'universe', label: 'Galaxies and nebulae', about: 'A real photograph and the measured figures for each', match: (p) => p.startsWith('/deep-sky') },
  { href: '/stars#constellations', group: 'sky', label: 'Constellations', about: 'All 88, and the stars in each', match: (p) => p.startsWith('/stars/in/') },
  { href: '/learn', group: 'learn', label: 'Lessons', about: 'From a first look to the deep end', match: (p) => p.startsWith('/learn') && !p.startsWith('/learn/facts') },
  { href: '/learn/facts', group: 'learn', label: 'Facts', about: 'Short, checked facts with their sources', match: (p) => p.startsWith('/learn/facts') },
  { href: '/spacecraft', group: 'learn', label: 'Spacecraft', about: 'The craft that went to look, and what each found', match: (p) => p.startsWith('/spacecraft') },
  { href: '/telescopes', group: 'learn', label: 'Telescopes', about: 'Hubble, Webb and the others: what each sees', match: (p) => p.startsWith('/telescopes') },
  { href: '/history', group: 'learn', label: 'How we found out', about: 'Moments when astronomers found something out', match: (p) => p.startsWith('/history') },
  { href: '/glossary', group: 'ref', label: 'Glossary', about: 'Every word, plainly', match: (p) => p.startsWith('/glossary') },
  { href: '/discovery', group: 'learn', label: 'Discovery', about: 'The missions, people and telescopes behind it all', match: (p) => p.startsWith('/discovery'), outline: true },
  { href: '/sources', group: 'ref', label: 'Sources', about: 'Where every figure and picture comes from', match: (p) => p.startsWith('/sources') },
];

/** The five top-level headings, each with the page it opens. */
export const GROUP_NAMES: Record<Group, string> = { explore: 'Explore', universe: 'Universe', sky: 'Sky', learn: 'Learn', ref: 'Reference' };
export const GROUP_HREF: Record<Group, string> = { explore: '/explore', universe: '/universe', sky: '/sky', learn: '/learn', ref: '/glossary' };
export const groups = (Object.keys(GROUP_NAMES) as Group[]).map((g) => ({ id: g, name: GROUP_NAMES[g], href: GROUP_HREF[g], sections: sections.filter((s) => s.group === g && (SHOW_OUTLINES || !s.outline)) }));
