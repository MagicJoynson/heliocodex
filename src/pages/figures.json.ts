// The figures search gives for a name and a figure ("m13 size"): the same ones the pages print, built from the same sums.
import type { APIRoute } from 'astro';
import { DEEP_SKY } from '../data/deep-sky';
import { pageStars } from '../lib/sky/starlist';
import { calledBy } from '../data/common-names';
import { deepFigures, starFigures } from '../lib/telescope-pages';
import type { Figure } from '../lib/telescope';

const words = (f?: Figure) => (f ? `${f.value}${f.unit ? ` ${f.unit}` : ''}` : '');
const entry = (name: string, href: string, list: Figure[], star: boolean) => {
  const of = (label: string) => list.find((f) => f.label === label);
  return { name, href, star: star || undefined, position: words(of('Position')), brightness: of('Brightness') ? `Magnitude ${of('Brightness')!.value}` : '', size: words(of('Size in the sky')), why: of('Size in the sky')?.note };
};

export const GET: APIRoute = () => {
  const out: Record<string, ReturnType<typeof entry>> = {};
  const add = (key: string, e: ReturnType<typeof entry>) => { out[key.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().replace(/^the /, '')] ??= e; };
  for (const d of DEEP_SKY) {
    const list = deepFigures(d.id);
    if (!list.length) continue;
    const e = entry(d.name, `/deep-sky/${d.id}`, list, false);
    for (const k of [d.name, ...(d.m ? [`m${d.m}`, `m ${d.m}`, `messier ${d.m}`] : [])]) add(k, e);
  }
  // stars with names of their own: a catalogue number is found in search, and its figures are on its page
  for (const s of pageStars()) if (s.proper) for (const k of [s.name, ...calledBy(s.slug)]) add(k, entry(s.name, `/stars/${s.slug}`, starFigures(s), true));
  return new Response(JSON.stringify(out), { headers: { 'content-type': 'application/json' } });
};
