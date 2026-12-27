// Read at build time only: every star in the star file's list, with its name, its page and where it is.
import { readFileSync } from 'node:fs';
import { type Star, type PageStar, slugOf, nameOf, starHref, MODERN, LY_PER_PC } from './star';
import { pleiadesOff, PLEIADES_PC } from './pleiades';

export type { PageStar };

let cache: PageStar[] | null = null;
/** Every star the site knows by more than a dot: all those the eye can see, and the fainter ones that have names. */
export function allStars(): PageStar[] {
  if (cache) return cache;
  const meta = JSON.parse(readFileSync('public/data/deep/stars-meta.json', 'utf8')) as { fields: string[]; stars: unknown[][] };
  const figures = JSON.parse(readFileSync('public/data/deep/constellations.json', 'utf8')) as { id: string; name: string }[];
  const bin = readFileSync('public/data/deep/stars.bin'), names = new Map(figures.map((f) => [f.id, f.name]));
  const seen = new Set<string>(['catalogue', 'in', 'table']), out: PageStar[] = [];
  for (const row of meta.stars) {
    const s = Object.fromEntries(meta.fields.map((f, i) => [f, row[i]])) as unknown as Star;
    const constellation = names.get(s.con) ?? '';
    let { name, numbered } = nameOf(s, constellation), slug = '';
    if (!numbered) {
      slug = slugOf(name);
      if (seen.has(slug)) {
        // two stars of a close pair can share a name by constellation: the fainter is told apart by its number, or as the companion
        const tag = s.hip ? `HIP ${s.hip}` : s.hd ? `HD ${s.hd}` : 'the fainter of a pair';
        name = `${name} (${tag})`; slug = slugOf(name);
        if (seen.has(slug)) slug = '';
      }
      if (slug) seen.add(slug);
    }
    const modern = s.proper || s.catalogue ? MODERN[slug] : undefined;
    if (modern) {
      // the same light seen from farther off means a brighter star
      const grow = (modern.pc / s.distPc) ** 2;
      s.lumSun *= grow; s.absMag -= 2.5 * Math.log10(grow); s.distPc = modern.pc;
    }
    // the star file's frame has y to the ecliptic pole; the sky sums want z there
    const x = bin.readFloatLE(s.index * 20), y = bin.readFloatLE(s.index * 20 + 4), z = bin.readFloatLE(s.index * 20 + 8), r = Math.hypot(x, y, z);
    // a star of the Pleiades is given the cluster's one distance, as the 3D view draws it, with its own figure kept beside
    let ownLy: number | undefined;
    if (pleiadesOff(x, y, z) !== null) {
      ownLy = s.distPc * LY_PER_PC;
      const grow = (PLEIADES_PC / s.distPc) ** 2;
      s.lumSun *= grow; s.absMag -= 2.5 * Math.log10(grow); s.distPc = PLEIADES_PC;
    }
    out.push({ ...s, slug, name, dir: [x / r, -z / r, y / r], constellation, ownLy });
  }
  // a star with no name or number that sits right beside a named one is that star's companion
  const titled = out.filter((s) => s.proper || s.catalogue);
  for (const s of out) {
    if (s.proper || s.catalogue || s.hip || s.hd) continue;
    let best: PageStar | null = null, gap = Math.cos(Math.PI / 180);          // within one degree
    for (const t of titled) { const c = s.dir[0] * t.dir[0] + s.dir[1] * t.dir[1] + s.dir[2] * t.dir[2]; if (c > gap) { gap = c; best = t; } }
    if (best) { s.companionOf = { name: best.name, href: starHref(best) }; s.name = `A companion of ${best.name}`; }
  }
  // two stars closer than three quarters of an arcminute look like one to the eye, so the fainter names the brighter
  const ONE = Math.cos((0.75 / 60) * Math.PI / 180), byEye = titled.filter((s) => s.appMag <= 6.5);
  for (const s of byEye) {
    const t = byEye.filter((o) => o !== s && o.appMag < s.appMag && s.dir[0] * o.dir[0] + s.dir[1] * o.dir[1] + s.dir[2] * o.dir[2] > ONE).sort((a, b) => a.appMag - b.appMag)[0];
    if (t) s.beside = t.name;
  }
  // brightness ranks count each star system once, so companions are left out
  let rank = 0;
  for (const s of out) s.rank = s.companionOf ? undefined : ++rank;
  return (cache = out);
}
/** The stars with a page of their own: those with a name, or a name by constellation. */
export const pageStars = (): PageStar[] => allStars().filter((s) => s.slug);
/** The stars people have given a name of their own. */
export const properStars = (): PageStar[] => allStars().filter((s) => s.slug && s.proper);

let whole: Buffer | null = null;
/** How far north (plus) or south (minus) of the sky's equator a star sits, in degrees. */
export function declination(index: number): number {
  whole ??= readFileSync('public/data/deep/stars.bin');
  const x = whole.readFloatLE(index * 20), y = whole.readFloatLE(index * 20 + 4), z = whole.readFloatLE(index * 20 + 8), tilt = (23.4392911 * Math.PI) / 180;
  // ecliptic (x, -z, y) turned about x by the tilt of the Earth's axis
  return (Math.asin((-z * Math.sin(tilt) + y * Math.cos(tilt)) / Math.hypot(x, y, z)) * 180) / Math.PI;
}
