// Worlds that are not round, by their measured lengths in km.
import type { Shape } from '../lib/turning';

/** Drawn turning at the top of the page, where nobody has a close photograph but the shape is known. */
export const TURNING: Record<string, { shape: Shape; hours: number; says: string; label: string; credit: string }> = {
  haumea: {
    shape: { a: 1161, b: 852, c: 513, ring: { km: 2287, wide: 70 }, above: 13.8 },
    hours: 3.9,
    label: 'A long, smooth egg shape inside a thin ring',
    says: 'Nobody has photographed Haumea closely. Its shape is worked out from the way its brightness changes as it turns, and from the moment in 2017 when it passed in front of a star: about 2,320 km long, 1,700 km wide and 1,030 km thick. The lines are only there to show the turning, and which way it turns is our choice.',
    credit: 'drawn by Heliocodex from the measurements in <a href="https://doi.org/10.1038/nature24051" rel="noopener">Ortiz and others 2017</a>',
  },
};

/** For the drawing of size: a plain outline, `long` by `other`. `seen`: which of its lengths the second one is. */
export const OUTLINES: Record<string, { long: number; other: number; seen: 'width' | 'thickness'; lobes?: [number, number][]; from: string }> = {
  haumea: { long: 2322, other: 1704, seen: 'width', from: 'Ortiz and others 2017' },
  eros: { long: 34.4, other: 11.2, seen: 'width', from: 'Veverka and others 2000' },
  bennu: { long: .505, other: .457, seen: 'thickness', from: 'Daly and others 2020' },
  itokawa: { long: .535, other: .294, seen: 'width', from: 'Fujiwara and others 2006' },
  ryugu: { long: 1.004, other: .876, seen: 'thickness', from: 'Watanabe and others 2019' },
  lutetia: { long: 121, other: 101, seen: 'width', from: 'Sierks and others 2011' },
  vesta: { long: 573, other: 446, seen: 'thickness', from: 'Russell and others 2012' },
  pallas: { long: 568, other: 448, seen: 'thickness', from: 'Marsset and others 2020' },
  psyche: { long: 278, other: 238, seen: 'width', from: 'Shepard and others 2021' },
  ida: { long: 59.8, other: 25.4, seen: 'width', from: 'Thomas and others 1996' },
  gaspra: { long: 18.2, other: 10.5, seen: 'width', from: 'Thomas and others 1994' },
  halley: { long: 14.9, other: 8.2, seen: 'width', from: 'Keller and others 1987' },
  'tempel-1': { long: 7.6, other: 4.9, seen: 'width', from: 'A’Hearn and others 2005' },
  // two lobes that touch: each one's length and width
  arrokoth: { long: 34.5, other: 19.8, seen: 'width', lobes: [[20.1, 19.8], [15, 14.4]], from: 'Porter and others 2026' },
};
