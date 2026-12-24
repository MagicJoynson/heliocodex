/**
 * Which lessons have been rebuilt in the visual style: a moving picture that follows the first
 * look. Lessons not listed here keep the plain first page. Every lesson has each deeper level on a page of its own.
 */
import type { Scene } from './stage';
import type { Step } from './steps';

export const STORY_LESSONS: readonly string[] = Object.keys(import.meta.glob('./scenes/*.ts')).map((f) => f.slice(9, -3));

/** Lessons whose first look ends with one thing the reader can change (src/components/learn/TryIt.astro). */
export const TRY_IT: Record<string, 'tilt' | 'cannon' | 'startemp' | 'phases' | 'kepler' | 'transit' | 'zone' | 'doppler' | 'lens' | 'tides' | 'model' | 'hole' | 'dwarf' | 'expand' | 'rings' | 'ship' | 'fuel' | 'pulsar' | 'life' | 'parallax' | 'chirp' | 'halo' | 'arm' | 'mirror' | 'cluster' | 'sky' | 'balance' | 'moons' | 'impact' | 'spectrum'> = { 'why-the-sky-turns': 'sky', 'balance-points': 'balance', 'moons-in-step': 'moons', 'things-that-hit-the-earth': 'impact', 'the-whole-spectrum': 'spectrum', 'dark-matter-and-dark-energy': 'halo', 'spiral-arms': 'arm', telescopes: 'mirror', 'star-clusters': 'cluster', 'neutron-stars-and-pulsars': 'pulsar', 'how-stars-live-and-die': 'life', 'measuring-distance': 'parallax', 'gravitational-waves': 'chirp', 'how-a-rocket-works': 'fuel', 'space-and-time-are-not-fixed': 'ship', rings: 'rings', 'the-expanding-universe': 'expand', 'white-dwarfs': 'dwarf', 'falling-into-a-black-hole': 'hole', 'gravity-as-a-lens': 'lens', tides: 'tides', 'how-big-is-space': 'model', 'how-planets-are-found': 'transit', 'the-habitable-zone': 'zone', 'redshift-and-the-doppler-effect': 'doppler', 'phases-and-eclipses': 'phases', 'keplers-laws': 'kepler', seasons: 'tilt', 'what-an-orbit-is': 'cannon', 'colour-and-brightness': 'startemp' };

/** Extra pictures placed above the text of one level of one lesson. */
export const LEVEL_FIGURES: Record<string, string> = {
  'what-a-black-hole-is/how-it-works': 'black-hole-sizes',
  'what-a-black-hole-is/the-physics': 'horizon-calculator',
  'what-gravity-is/the-physics': 'gravity-calculator',
  'what-an-orbit-is/how-it-works': 'orbit-calculator',
  'how-big-is-space/how-it-works': 'light-calculator',
};

/** The pictures for a lesson, fetched only when its page is open. One file in ./scenes for each lesson, named after it. */
const files = import.meta.glob<{ lens: Scene; steps: Step[] }>('./scenes/*.ts');
export const loadScenes: Record<string, () => Promise<{ lens: Scene; steps: Step[] }>> = Object.fromEntries(Object.entries(files).map(([f, load]) => [f.slice(9, -3), load]));

/** Lessons whose control stands inside the story, after this step (counted from 0), in place of the moving picture
 *  that showed the same thing. */
export const TRY_AFTER: Record<string, number> = { 'how-planets-are-found': 2, 'the-habitable-zone': 0, 'redshift-and-the-doppler-effect': 1, 'gravity-as-a-lens': 4, 'how-big-is-space': 5, 'falling-into-a-black-hole': 4, 'space-and-time-are-not-fixed': 2, 'how-a-rocket-works': 4 };

/** The words under the opening picture, known when the page is built, so that the script writing them later moves nothing. */
export const openingCaption = async (id: string) => (await files[`./scenes/${id}.ts`]?.())?.lens.caption ?? '';
