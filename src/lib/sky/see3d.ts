/**
 * "See it in 3D": a link from a dated sky event to the 3D view, set to that moment and flown to the planet the event
 * is about. Only events whose subject is a planet get one: the Moon's nearest and farthest points, eclipses, seasons and
 * meteor showers are left out, because the 3D view would not show them. For two planets close together the link goes to the first.
 */
const PLANETS = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'];

export function see3d(title: string, at: Date): { href: string; planet: string } | null {
  if (/^Moon\b/.test(title) || /eclipse|peak|equinox|solstice/i.test(title)) return null;
  const hit = PLANETS.map((p) => ({ p, i: title.indexOf(p) })).filter((x) => x.i >= 0).sort((a, b) => a.i - b.i)[0];
  if (!hit || isNaN(+at)) return null;
  // the day at noon UT is enough: the planets move little in a day, and the Time panel then shows a plain date
  const t = at.toISOString().slice(0, 10);
  return { href: `/explore?go=${hit.p.toLowerCase()}&t=${t}`, planet: hit.p };
}
