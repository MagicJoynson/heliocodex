/**
 * The brightest things above the horizon at a moment, in order: the Moon, the planets the eye can see and the named stars.
 * The same sums and the same rule for "up" as Home, the sky map and Sky this week. Nothing is fetched or stored.
 */
import { moment, moonSky, toSky, planetFromEarth, fromEngine, type Moment } from './place';
import { planetLook, NAKED, NAME } from './week';
import { UP } from './glance';

export interface Bright { name: string; kind: 'the Moon' | 'planet' | 'star'; alt: number; az: number; mag: number; href: string | null }
const slug = (name: string) => name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** `stars` is the sky map's own list, five numbers a star; `called` gives a star's name and, where it has one, its page. */
export function brightest(m: Moment, at: Date, stars: Float32Array, placed: number, called: (i: number) => [string, string?] | null, most = 8): Bright[] {
  const out: Bright[] = [], moon = moonSky(m), dirs = new Map<Bright, [number, number, number]>();
  if (moon.altDeg >= UP) out.push({ name: 'Moon', kind: 'the Moon', alt: moon.altDeg, az: moon.azDeg, mag: -13, href: '/worlds/moon' });
  for (const id of NAKED) {
    const p = toSky(planetFromEarth(id, m.T).dir, m), { mag } = planetLook(id, at);
    if (p.altDeg >= UP && mag <= 3) out.push({ name: NAME[id], kind: 'planet', alt: p.altDeg, az: p.azDeg, mag, href: `/${id}` });
  }
  // every star brighter than the second magnitude or so, then only as many as are asked for
  for (let i = 0; i * 5 < stars.length; i++) {
    const o = i * 5, x = stars[o], y = stars[o + 1], z = stars[o + 2];
    const mag = i < placed ? stars[o + 3] + 5 * Math.log10(Math.hypot(x, y, z) / 10) : stars[o + 3];
    if (!(mag <= 2.2)) continue;
    const who = called(i);
    // a faint partner is not a second light to the eye
    if (!who || /companion/i.test(who[0])) continue;
    const s = toSky(fromEngine(x, y, z), m);
    if (s.altDeg < UP) continue;
    const [name, page] = who;
    const star: Bright = { name, kind: 'star', alt: s.altDeg, az: s.azDeg, mag, href: i < placed ? `/stars/${page || slug(name)}` : null }, d = Math.hypot(x, y, z);
    out.push(star); dirs.set(star, [x / d, y / d, z / d]);
  }
  // two stars closer than the eye can part (0.75 arcminutes) are one light to it: only the brighter is listed
  const beside = (a: Bright, b: Bright) => { const p = dirs.get(a), q = dirs.get(b); return !!p && !!q && p[0] * q[0] + p[1] * q[1] + p[2] * q[2] > Math.cos((0.75 / 60) * (Math.PI / 180)); };
  return out.sort((a, b) => a.mag - b.mag).filter((b, i, all) => all.findIndex((o) => o.name === b.name) === i && !all.slice(0, i).some((o) => beside(o, b))).slice(0, most);
}
