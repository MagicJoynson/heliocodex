// Prints what each link picture is made from, as JSON. Used by scripts/build-link-pictures.mjs.
import { readdirSync, readFileSync } from 'node:fs';
import { LESSON_CREDITS, LESSON_CROPS, LESSON_PICTURES, LESSON_SHOWS } from '../src/data/lesson-link-cards';
import { OPEN_PHOTOS, OWN_OPENINGS, SCOPE_OPENINGS, CRAFT_OPENINGS, STAR_OPENINGS, CLOSER_OPENINGS, type OpenPhoto } from '../src/data/open-photos';
import { deepOpening } from '../src/data/deep-openings';
import { DEEP_SKY } from '../src/data/deep-sky';
import { WORLD_PAGES } from '../src/data/world-pages';
import { compareEntries, comparePairs } from '../src/lib/sky/compare';
import { draw, plan, type Entry } from '../src/lib/sky/compare-draw';
import { LINK_CLOSE, LINK_PICTURES } from '../src/data/link-cards';

type Card = { path: string; src?: string; width?: number; height?: number; kindSays?: string; credit?: string; alt?: string; at?: string; whole?: boolean; drawn?: boolean; sky?: boolean; /** a drawing that runs off the foot of the picture, faded under the credit */ fade?: boolean; /** a drawing made for the link, 1200 by 630 */ svg?: string; changed?: string; close?: number; middle?: [number, number]; ring?: string;
  /** shown by itself where the drawn sky's credit would run past two lines */
  photo?: { src: string; alt: string; caption: string };
  /** the tone at the sides of a picture shown whole, taken from the picture, where black would look like a fault */
  bg?: string };
const of = (path: string, id: string, p: OpenPhoto): Card => ({
  path, src: `/img/open/${id}.webp`, width: p.width, height: p.height, kindSays: p.kindSays, credit: p.credit, alt: p.alt, at: p.at, whole: !!p.shift || !!p.ball, sky: !!(p.sky || p.over), changed: p.changed, middle: p.middle,
});
// a lesson's picture, with the kind and credit its own caption gives
const words = readdirSync('src/content/lessons', { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.md')).sort().map((f) => readFileSync(`src/content/lessons/${f}`, 'utf8')).join('\n');
const figures = words.match(/<figure[^>]*>[\s\S]*?<\/figure>/g) ?? [];
// a lesson that opens on a drawn canvas has no figure in its words: the built page says what its opening picture is
const opening = (id: string) => {
  const m = readFileSync(`dist/learn/${id}.html`, 'utf8').match(/<div class="pic-short"><p><b>(.*?)<\/b> <span>(?:Credit: )?([\s\S]*?)\.?<\/span><\/p><details><summary>About this picture<\/summary><p>([\s\S]*?)<\/p>/);
  return { kind: m?.[1], credit: m?.[2].replace(/<[^>]+>/g, ''), alt: m?.[3].replace(/<[^>]+>/g, '').replace(/^\s*A (real )?(photograph|composite[^.]*)[.:]\s*/, '').split('. ')[0].trim() };
};
const lesson = ([id, [src]]: [string, [string]]): Card => {
  const fig = figures.find((f) => f.includes(`src="${src}"`) && /<b data-k=/.test(f)), from = fig ? undefined : opening(id);
  const kindSays = fig?.match(/<b data-k="\w+">(.*?)<\/b>/)?.[1] ?? from?.kind;
  const credit = LESSON_CREDITS[src] ?? fig?.match(/Credit: ([\s\S]*?)\.?(?:<\/span>|<\/figcaption>)/)?.[1].replace(/<[^>]+>/g, '').replace(/\.$/, '') ?? from?.credit;
  return { path: `/learn/${id}`, src, kindSays: LESSON_SHOWS[id] ? `${LESSON_SHOWS[id]}. ${kindSays}` : kindSays, credit, alt: fig?.match(/alt="([^"]*)"/)?.[1] ?? from?.alt, ...LESSON_CROPS[id] };
};
const pairFrame = { w: 1200, h: 530, left: 0, phone: false, type: 38 };
const pair = (path: string, a: Entry, b: Entry): Card => {
  const p = plan(a, b, pairFrame);
  return { path, svg: `<svg viewBox="0 0 1200 630">${draw(p, pairFrame, 0)}</svg>`, fade: p.split, kindSays: 'A model.', credit: 'Drawn by Heliocodex', alt: `${a.name} and ${b.name} drawn side by side, to one scale.` };
};
const cards: Card[] = [
  ...Object.entries(LESSON_PICTURES).map(lesson),
  pair('/stars/compare', compareEntries.find((e) => e.id === 'sun')!, compareEntries.find((e) => e.id === 'sirius')!),
  ...comparePairs.map(([a, b]) => pair(`/stars/compare/${a.id}-and-${b.id}`, a, b)),
  ...[...Object.keys(WORLD_PAGES), '2012-vp113', 'leleakuhonua'].map((id): Card => {
    const own = OWN_OPENINGS[id], p = OPEN_PHOTOS[id], path = `/worlds/${id}`;
    return own ? of(path, own.id, own.photo) : p ? of(path, id, p) : { path, drawn: true };
  }),
  ...DEEP_SKY.map((d) => {
    const [id, p] = CLOSER_OPENINGS[d.id] ?? [d.id, OPEN_PHOTOS[d.id] ?? deepOpening(d)], card = of(`/deep-sky/${d.id}`, id, p!);
    // a page that opens on its place in the sky: the drawn sky has makers of its own, beside the photograph's
    return p!.over ? { ...card, photo: d.photo, kindSays: /circle/.test(p!.kindSays) ? 'A drawn sky; photograph in the circle.' : 'A photograph beside a drawn sky.', credit: `${p!.credit}. Sky: Heliocodex, HYG, CC BY-SA 4.0; ESO/S. Brunier, CC BY 4.0` } : card;
  }),
  ...Object.entries(CRAFT_OPENINGS).map(([id, o]) => of(`/spacecraft/${id}`, o.id, o.photo)),
  ...Object.entries(SCOPE_OPENINGS).map(([id, o]) => of(`/telescopes/${id}`, o.id, o.photo)),
  ...Object.entries(STAR_OPENINGS).map(([id, p]) => of(`/stars/${id}`, id, p)),
].map((c) => { const mine = LINK_PICTURES[c.path]; const near = LINK_CLOSE[c.path]; return mine ? { path: c.path, ...mine } : near ? { ...c, close: near[0], middle: [near[1], near[2]] as [number, number] } : c; });
process.stdout.write(JSON.stringify(cards));
