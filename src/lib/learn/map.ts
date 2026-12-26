/**
 * How the Learn pages are laid out. The subjects that are places are set out by how long their
 * light takes to reach us, from the ground under your feet to the oldest light there is. The
 * subjects that are ideas run through all of those places, so they stand apart.
 */
import { FRONT } from '../../data/solar-front';
import tones from '../../data/image-tones.json';
import subjects from '../../data/image-subjects.json';
import { portraits } from '../portraits';
import { PACKS, packLessons } from './packs';
import type { Lesson } from '../v2/margin/content';

export interface Place {
  strand: string;
  /** light-travel time to the near and far ends, in seconds; 0 means here, on the ground */
  from: number;
  to: number;
  /** said in words, for the row */
  reach: string;
}

const YEAR = 3.156e7;
export const PLACES: Place[] = [
  { strand: 'finding-your-way', from: 0, to: 0, reach: 'Here, on the ground' },
  { strand: 'moons', from: 1.28, to: 4.2 * 3600, reach: '1.3 light seconds to our Moon' },
  { strand: 'the-sun', from: 499, to: 499, reach: '8 light minutes 19 seconds' },
  { strand: 'planets', from: 138, to: 4.2 * 3600, reach: '2 light minutes to 4 light hours' },
  { strand: 'small-bodies', from: 15 * 60, to: 1.6 * YEAR, reach: 'Out to about 1.6 light years' },
  { strand: 'stars', from: 4.24 * YEAR, to: 5000 * YEAR, reach: 'From 4.25 light years' },
  { strand: 'other-worlds', from: 4.24 * YEAR, to: 27000 * YEAR, reach: 'From 4.25 light years' },
  { strand: 'stellar-remnants', from: 8.6 * YEAR, to: 27000 * YEAR, reach: 'From 8.6 light years' },
  { strand: 'the-galaxy', from: 26700 * YEAR, to: 26700 * YEAR, reach: '26,700 light years to its middle' },
  { strand: 'galaxies', from: 163000 * YEAR, to: 1e10 * YEAR, reach: 'From 163,000 light years' },
  { strand: 'the-universe', from: 13.8e9 * YEAR, to: 13.8e9 * YEAR, reach: 'Light 13.8 billion years old' },
];
export const IDEAS = ['gravity-and-orbits', 'light', 'what-everything-is-made-of', 'life', 'exploring-space', 'how-we-found-out'];

/** where a light-travel time sits along the scale, from 0 (here) to 1 (the oldest light) */
const TOP = Math.log10(13.8e9 * YEAR);
export const along = (s: number) => (s <= 1 ? Math.max(0, s) * 0.02 : Math.min(1, 0.02 + (0.98 * Math.log10(s)) / TOP));
export const TICKS = [
  { s: 1, label: '1 second' },
  { s: 60, label: 'minute' },
  { s: 3600, label: 'hour' },
  { s: YEAR, label: 'year' },
  { s: 1000 * YEAR, label: '1,000 years' },
  { s: 1e6 * YEAR, label: 'million' },
  { s: 1e9 * YEAR, label: 'billion' },
];

/** order of the subject pages, place by place and then the ideas, for "next subject" links */
export const SUBJECT_ORDER = [...PLACES.map((p) => p.strand), ...IDEAS];

const lit = tones as Record<string, number>;
/** A lesson's small picture: its first photograph that is not mostly black, else its first
 *  photograph, else a portrait of the world it is about, else its pack's photograph. */
export function thumb(l: Lesson, shown?: Set<string>): { src: string; face: boolean } | null {
  const found: string[] = [];
  for (const lv of l.levels) for (const m of (lv.body ?? '').matchAll(/src="(\/img\/learn\/[^"]+\.(?:jpg|png|webp))"/g)) found.push(m[1]);
  // where pictures stand together, a lesson takes the first that is not on the page already
  const good = found.find((s) => (lit[s] ?? 1) >= 0.08 && !shown?.has(s));
  if (good) return { src: good, face: false };
  const target = (l.data as { view?: { target?: string } }).view?.target;
  const face = portraits.find((p) => p.slug === target);
  if (face && !shown?.has(face.src)) return { src: face.src, face: true };
  if (found[0]) return { src: found[0], face: false };
  const pack = PACKS.find((p) => packLessons(p).includes(l.id));
  return pack ? { src: pack.photo.src, face: false } : null;
}

/** A lesson whose own photographs are all too dark to open on, and the picture we hold that does it instead. */
const CHOSEN: Record<string, { src: string; caption: string; width: number; height: number }> = {
  'phases-and-eclipses': {
    src: '/img/learn/total-solar-eclipse-2017.jpg', width: 1100, height: 872,
    caption: '<b data-k="photograph">A photograph.</b> Never look at the Sun without eclipse glasses. The total eclipse of the Sun of 21 August 2017, seen from Madras in Oregon. The black disc is the Moon. The white glow is the corona, the Sun’s outer air. Even when most of it is covered, the rest can damage your eyes. Credit: NASA/Aubrey Gemignani.',
  },
  'the-first-minutes': {
    src: '/img/learn/cmb-wmap-9-year.jpg', width: 1280, height: 640,
    caption: '<b data-k="diagram">A diagram: a map in chosen colours, not a photograph.</b> The oldest light over the whole sky, from nine years of measurements by NASA’s WMAP spacecraft. Microwaves have no colour: red was chosen for slightly warmer patches and blue for slightly cooler. Credit: NASA/WMAP Science Team.',
  },
  'the-expanding-universe': {
    src: '/img/learn/webb-first-deep-field.jpg', width: 1100, height: 1122,
    caption: '<b data-k="photograph">A photograph, in infrared light.</b> Distant galaxies, by the James Webb Space Telescope, first shown in July 2022: the cluster SMACS 0723 and thousands of galaxies beyond it. The stars with spikes are in our own galaxy. The colours were chosen. Credit: NASA, ESA, CSA, STScI, CC BY 4.0.',
  },
};

/** A lesson's opening picture: its first good photograph, lifted out of the text together with its caption
 *  and credit, so the page shows it once, at the top. Charts and mostly black photographs are passed over. */
export function cover(l: Lesson): { src: string; caption: string; width?: number; height?: number } | null {
  if (CHOSEN[l.id]) return CHOSEN[l.id];
  for (const lv of l.levels) {
    for (const m of (lv.body ?? '').matchAll(/<figure[^>]*>([\s\S]*?)<\/figure>/g)) {
      const src = /src="(\/img\/learn\/(?!charts\/)[^"]+\.(?:jpg|png|webp))"/.exec(m[1])?.[1];
      if (!src || (lit[src] ?? 1) < 0.08) continue;
      const size = (k: string) => Number(new RegExp(`\\s${k}="(\\d+)"`).exec(m[1])?.[1]) || undefined;
      return { src, width: size('width'), height: size('height'), caption: /<figcaption>([\s\S]*?)<\/figcaption>/.exec(m[1])?.[1].trim() ?? '' };
    }
  }
  return null;
}

const tagged = subjects as Record<string, string[]>;
/**
 * The small picture on a world page's "Lessons about ..." card. It must show that world: a photograph in the lesson that is tagged
 * with the world in src/data/image-subjects.json, else the world's own portrait. A picture with no tag for this world never gets through.
 * `shown`: pictures the page already carries, passed over so that the card brings a new one.
 * Throws if the chosen picture is neither, so a mismatched card (a Mars photograph on the Jupiter page) fails the build.
 */
export function worldThumb(l: Lesson, world: string, shown: string[] = []): { src: string; face: boolean } | null {
  const found: string[] = [];
  for (const lv of l.levels) for (const m of (lv.body ?? '').matchAll(/src="(\/img\/learn\/[^"]+\.(?:jpg|png|webp))"/g)) found.push(m[1]);
  const own = found.find((s) => (lit[s] ?? 1) >= 0.08 && tagged[s]?.includes(world) && !shown.includes(s));
  // where the portrait is on the page already, the one from the Solar System page stands in, if there is one
  const portrait = [portraits.find((p) => p.slug === world), FRONT[world]].find((p) => p && !shown.includes(p.src));
  const pick = own ? { src: own, face: false } : portrait ? { src: portrait.src, face: true } : null;
  if (pick && !pick.face && !tagged[pick.src]?.includes(world)) throw new Error(`worldThumb: ${pick.src} is not tagged with ${world}`);
  return pick;
}
