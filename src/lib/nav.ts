/** The one list of sections, used by every header on the site: ordinary pages, the planet pages and the 3D view. */
import { SHOW_OUTLINES } from './site';
export type Group = 'explore' | 'universe' | 'sky' | 'learn' | 'ref';
export interface Section { href: string; label: string; about: string; group: Group; match: (path: string) => boolean; outline?: boolean }
const PLANETS = /^\/(sun|mercury|venus|earth|mars|jupiter|saturn|uranus|neptune)$/;
export const sections: Section[] = [
  { href: '/universe', group: 'universe', label: 'Near to far', about: 'From the Earth to the oldest light, in steps you can walk through', match: (p) => p === '/universe' },
  { href: '/worlds', group: 'universe', label: 'The Solar System', about: 'Every planet, moon and small world, by distance from the Sun', match: (p) => (p.startsWith('/worlds') && !p.startsWith('/worlds/catalogue')) || PLANETS.test(p) },
  { href: '/worlds/catalogue', group: 'universe', label: 'Catalogue of worlds', about: 'Every world in one table: filter by kind, size, orbit and when it was found', match: (p) => p.startsWith('/worlds/catalogue') },
  { href: '/explore', group: 'explore', label: 'Explore in 3D', about: 'Fly from the Sun out to the far galaxies', match: (p) => p.startsWith('/explore') },
  { href: '/atlas', group: 'explore', label: 'The Atlas', about: 'Charts of everything, drawn to scale, from the planets to the cosmic web', match: (p) => p.startsWith('/atlas') },
  { href: '/sky', group: 'sky', label: 'Tonight’s sky', about: 'What is above you right now, wherever you are', match: (p) => p.startsWith('/sky') && !p.startsWith('/sky/week') && !p.startsWith('/sky/events') },
  { href: '/sky/week', group: 'sky', label: 'Sky this week', about: 'The Moon, planets and meteor showers over the next seven days, and the eclipses ahead', match: (p) => p.startsWith('/sky/week') },
  { href: '/sky/events', group: 'sky', label: 'Sky events', about: 'Oppositions, close pairings and the Moon’s nearest and farthest, over the next two years', match: (p) => p.startsWith('/sky/events') },
  { href: '/stars', group: 'universe', label: 'Stars', about: 'The stars you can see, and how to meet one', match: (p) => p === '/stars' || (p.startsWith('/stars/') && !p.startsWith('/stars/in/') && !p.startsWith('/stars/table') && !p.startsWith('/stars/compare')) },
  { href: '/stars/table', group: 'universe', label: 'Star table', about: 'Every star in one table you can sort and filter', match: (p) => p.startsWith('/stars/table') },
  { href: '/stars/compare', group: 'universe', label: 'Compare stars', about: 'Put two stars side by side, drawn to scale', match: (p) => p.startsWith('/stars/compare') },
  { href: '/exoplanets', group: 'universe', label: 'Planets round other stars', about: 'Photographed where we can, drawn from what is measured where we can’t', match: (p) => p.startsWith('/exoplanets') },
  { href: '/deep-sky', group: 'universe', label: 'Galaxies and nebulae', about: 'A real photograph and the measured figures for each', match: (p) => p.startsWith('/deep-sky') && !p.startsWith('/deep-sky/messier') },
  { href: '/deep-sky/messier', group: 'universe', label: 'Messier catalogue', about: 'Galaxies, nebulae and clusters with a Messier number, in one table', match: (p) => p.startsWith('/deep-sky/messier') },
  { href: '/stars/in', group: 'sky', label: 'Constellations', about: 'All 88, and the stars in each', match: (p) => p === '/stars/in' || p.startsWith('/stars/in/') },
  { href: '/learn', group: 'learn', label: 'Lessons', about: 'From a first look to the deep end', match: (p) => p.startsWith('/learn') && !p.startsWith('/learn/facts') && !p.startsWith('/learn/packs/start-here') },
  { href: '/learn/packs/start-here', group: 'learn', label: 'Space in ten lessons', about: 'The shortest way round the whole subject, from how big it all is to how it began', match: (p) => p.startsWith('/learn/packs/start-here') },
  { href: '/glossary', group: 'ref', label: 'Glossary', about: 'Every word, plainly', match: (p) => p.startsWith('/glossary') },
  { href: '/learn/facts', group: 'ref', label: 'Facts', about: 'Short, checked facts with their sources', match: (p) => p.startsWith('/learn/facts') },
  { href: '/spacecraft', group: 'ref', label: 'Spacecraft', about: 'The craft that went to look, and what each found', match: (p) => p.startsWith('/spacecraft') },
  { href: '/telescopes', group: 'ref', label: 'Telescopes', about: 'Hubble, Webb and the others: what each sees', match: (p) => p.startsWith('/telescopes') },
  { href: '/history', group: 'ref', label: 'How we found out', about: 'Moments when astronomers found something out', match: (p) => p.startsWith('/history') },
  { href: '/discovery', group: 'ref', label: 'Discovery', about: 'The missions, people and telescopes behind it all', match: (p) => p.startsWith('/discovery'), outline: true },
  { href: '/sources', group: 'ref', label: 'Sources', about: 'Where every figure and picture comes from', match: (p) => p.startsWith('/sources') },
];

/** The five top-level headings, each with the page it opens. */
export const GROUP_NAMES: Record<Group, string> = { explore: 'Explore', universe: 'Universe', sky: 'Sky', learn: 'Learn', ref: 'Reference' };
export const GROUP_HREF: Record<Group, string> = { explore: '/explore', universe: '/universe', sky: '/sky', learn: '/learn', ref: '/glossary' };
export const groups = (Object.keys(GROUP_NAMES) as Group[]).map((g) => ({ id: g, name: GROUP_NAMES[g], href: GROUP_HREF[g], sections: sections.filter((s) => s.group === g && (SHOW_OUTLINES || !s.outline)) }));
