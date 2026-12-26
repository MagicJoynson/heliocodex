import type { WorldPage } from '../data/world-pages';
export type Chapter = WorldPage['chapters'][number];
/** The chapters of a world's own page by the picture each goes with, and the plain ones that follow. A layout that asks for one that is not there stops the build. */
export const partsOf = (page: WorldPage) => ({
  part: (name: string): Chapter => { const c = page.chapters.find((x) => x.part === name); if (!c) throw new Error(`No chapter for the part called ${name}`); return c; },
  plain: page.chapters.filter((c) => !c.part),
});
