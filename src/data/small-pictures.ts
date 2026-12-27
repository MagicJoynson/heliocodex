import { existsSync } from 'node:fs';
import { discOf } from './discs';
import { OPEN_PHOTOS } from './open-photos';
import { portraits } from '../lib/portraits';

/** The small round pictures on the Atlas charts, and who took each one. */
export interface SmallPicture { src: string; credit: string; source?: string }

const CASSINI = 'NASA/JPL-Caltech/Space Science Institute', CASSINI_EARLY = 'NASA/JPL/Space Science Institute';
const NEW_HORIZONS = 'NASA/Johns Hopkins University Applied Physics Laboratory/Southwest Research Institute';
const pia = (n: string) => `https://images.nasa.gov/details/${n}`;
/** Moons with no page of their own: cut from NASA's closest pictures by scripts/build-atlas-pictures.py. */
const OWN: Record<string, { credit: string; source: string }> = {
  pan: { credit: CASSINI, source: pia('PIA21436') },
  atlas: { credit: CASSINI, source: pia('PIA21449') },
  daphnis: { credit: CASSINI, source: pia('PIA21449') },
  helene: { credit: CASSINI_EARLY, source: pia('PIA12773') },
  telesto: { credit: CASSINI_EARLY, source: pia('PIA07696') },
  calypso: { credit: CASSINI_EARLY, source: pia('PIA07633') },
  methone: { credit: CASSINI, source: pia('PIA14633') },
  metis: { credit: 'NASA/JPL/Cornell University', source: pia('PIA02531') },
  hydra: { credit: NEW_HORIZONS, source: pia('PIA19847') },
  kerberos: { credit: NEW_HORIZONS, source: pia('PIA20034') },
};
const IRWIN = { credit: 'Voyager 2 pictures put into their true colours by P. Irwin and others (2024), CC BY 4.0', source: 'https://doi.org/10.1093/mnras/stad3761' };
/** Pictures that show no more than a dot, a comet's glow or a patch of ground, so the chart says there is none. */
const NOT_THE_WORLD = new Set(['makemake', 'nereid', 'encke', 'halley', 'hale-bopp', 'didymos']);

export function smallPicture(id: string): SmallPicture | null {
  if (OWN[id]) return { src: `/img/thumbs/atlas/${id}.webp`, ...OWN[id] };
  if (NOT_THE_WORLD.has(id) || !existsSync(`public/img/thumbs/worlds/${id}.webp`)) return null;
  const src = `/img/thumbs/worlds/${id}.webp`;
  if (id === 'uranus' || id === 'neptune') return { src, ...IRWIN };
  const planet = portraits.find((p) => p.slug === id);
  if (planet) return { src, credit: planet.credit.split('Credit: ').at(-1)!.replace(/\.$/, '') };
  const photo = discOf(id)?.photo ?? OPEN_PHOTOS[id];
  if (!photo) throw new Error(`the small picture of ${id} has no credit`);
  return { src, credit: photo.credit, source: photo.source };
}

/** One line for a page: the worlds under each credit, in the order given. */
export function smallCredits(worlds: { id: string; name: string }[]): { credit: string; of: { name: string; source?: string }[] }[] {
  const out = new Map<string, { name: string; source?: string }[]>();
  for (const w of worlds) {
    const p = smallPicture(w.id);
    if (p) out.set(p.credit, [...(out.get(p.credit) ?? []), { name: w.name, source: p.source }]);
  }
  return [...out].map(([credit, of]) => ({ credit, of }));
}
