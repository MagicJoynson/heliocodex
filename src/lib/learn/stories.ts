/**
 * Which lessons have been rebuilt in the visual style: a moving picture that follows the first
 * look, and each deeper level on a page of its own. Lessons not listed here keep the plain page.
 */
import type { Scene } from './stage';
import type { Step } from './steps';

export const STORY_LESSONS: readonly string[] = Object.keys(import.meta.glob('./scenes/*.ts')).map((f) => f.slice(9, -3));

/** Which lessons have each deeper level on a page of its own. The three plain lessons here go first; the rest follow once these are agreed. */
const FIRST_MOVED: readonly string[] = ['trappist-1', 'seasons', 'dark-matter-and-dark-energy'];
export const hasLevelPages = (id: string) => STORY_LESSONS.includes(id) || FIRST_MOVED.includes(id);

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
