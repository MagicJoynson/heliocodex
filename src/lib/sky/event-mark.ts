/** Small drawn marks for the Sky events page: what kind of event a line is, at a glance. */
import type { Item } from './calendar';

const PLANET: Record<string, string> = { Mercury: '#b9b2a8', Venus: '#f0dfb0', Mars: '#dd7a50', Jupiter: '#d9bc93', Saturn: '#e3cd8f', Uranus: '#9fd6dc', Neptune: '#7f9fe8' };
const SUN = '#ffb347', MOON = '#d8d4cb', SHADE = '#a5502f', NIGHT = '#0b0c12';
const dot = (x: number, y: number, r: number, fill: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;

function drawing(e: Item): string {
  const planets = Object.keys(PLANET).filter((n) => e.title.includes(n)).sort((a, b) => e.title.indexOf(a) - e.title.indexOf(b));
  const tint = PLANET[planets[0]] ?? MOON;
  if (e.kind === 'opposition') {
    if (planets[0] === 'Saturn') return `${dot(16, 16, 7.5, tint)}<ellipse cx="16" cy="16" rx="14" ry="4.2" fill="none" stroke="${tint}" stroke-width="1.6" transform="rotate(-18 16 16)"/>`;
    return dot(16, 16, 10, tint) + (planets[0] === 'Jupiter' ? '<path d="M7 13h18M7.5 19.5h17" stroke="#9c7350" stroke-width="2.2"/>' : '');
  }
  if (e.kind === 'elongation') {
    // the sunset or sunrise horizon, with the planet as far up and to one side as it gets
    const east = e.title.endsWith('east');
    return `<path d="M${east ? 16 : 4} 25a6 6 0 0 1 12 0z" fill="${SUN}"/><path d="M2 25.5h28" stroke="#8d8a84" stroke-width="1.2"/>${dot(east ? 9 : 23, 9, 4.5, tint)}`;
  }
  if (e.kind === 'sun') {
    const front = e.title.includes('inferior');
    return `${front ? '' : dot(25, 9, 4, tint)}<circle cx="16" cy="16" r="9.5" fill="${NIGHT}" stroke="${SUN}" stroke-width="1.8"/>${front ? dot(16, 16, 3.2, tint) : ''}`;
  }
  if (e.kind === 'meteors') return `<path d="M5 24L17 12M12 28l9-9M15 16l11-11" stroke="${MOON}" stroke-width="1.6" stroke-linecap="round" fill="none"/>${dot(18, 11, 2, MOON)}${dot(22, 18, 1.6, MOON)}${dot(27, 4.5, 2, MOON)}`;
  if (e.kind === 'pair') return dot(11, 19, 6, tint) + dot(22, 12, 4.5, PLANET[planets[1]] ?? MOON);
  if (e.title.includes('solar')) {
    if (e.title.startsWith('Total')) return `<circle cx="16" cy="16" r="12.5" fill="none" stroke="${MOON}" stroke-opacity=".45" stroke-width="3"/><circle cx="16" cy="16" r="9.5" fill="${NIGHT}" stroke="${MOON}" stroke-width="1"/>`;
    if (e.title.startsWith('Partial')) return dot(16, 16, 10.5, SUN) + dot(22, 11, 9.5, NIGHT);
    return dot(16, 16, 11.5, SUN) + dot(16, 16, 8, NIGHT);
  }
  // an eclipse of the Moon: the Earth's shadow on it, all over, in part, or only faintly
  if (e.title.startsWith('Total')) return dot(16, 16, 10.5, SHADE);
  if (e.title.startsWith('Partial')) return `${dot(16, 16, 10.5, MOON)}<path d="M16 5.5a10.5 10.5 0 0 1 0 21a14 14 0 0 0 0-21z" fill="${SHADE}"/>`;
  return `${dot(16, 16, 10.5, MOON)}<path d="M16 5.5a10.5 10.5 0 0 1 0 21a20 20 0 0 0 0-21z" fill="#77736c"/>`;
}

export const eventMark = (e: Item) => `<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true" focusable="false">${drawing(e)}</svg>`;
