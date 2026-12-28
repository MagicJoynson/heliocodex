// Stars with a page whose brightness swings by a magnitude or more, far enough that one figure would mislead.
// Ranges are from the General Catalogue of Variable Stars (Samus and others, GCVS 5.1), rounded to one decimal,
// matched to our pages by position, read on 25 December 2026. Flare stars are left out: their flares are brief.
// Mira's usual range is from the British Astronomical Association's Variable Star Section predictions, read on 28 December 2026.
export interface StarVariable { bright: number; faint: number; more?: string }

export const STAR_VARIABLES: Record<string, StarVariable> = {
  mira: { bright: 2, faint: 10, more: 'It swells and shrinks about once in 11 months. In most cycles it runs from about magnitude 3.4 to 9.3.' },
  'la-superba': { bright: 4.9, faint: 7.3 },
  '30-herculis': { bright: 4.3, faint: 6.3 },
  betelgeuse: { bright: 0, faint: 1.6 },
  tiansi: { bright: 1.6, faint: 3 },
  'pi-1-gruis': { bright: 5.4, faint: 6.7 },
  algol: { bright: 2.1, faint: 3.4, more: 'A dimmer companion passes in front of it about every 2.87 days, and for a few hours it fades.' },
  rasalgethi: { bright: 2.7, faint: 4 },
  '13-lyrae': { bright: 3.9, faint: 5 },
  sheliak: { bright: 3.3, faint: 4.4 },
};

/** It fades below what the eye can see (magnitude 6.5), and we hold no forecast of when. */
export const fades = (slug: string): boolean => (STAR_VARIABLES[slug]?.faint ?? 0) > 6.5;

/** What a reader can do at each end of the range. */
export function rangeSight({ bright, faint, more }: StarVariable): string {
  const eye = bright <= 3.5 ? 'it is easy to see by eye' : 'the eye can see it from a dark place';
  const low = faint > 9.5 ? 'at its faintest only a telescope shows it' : faint > 6.5 ? 'at its faintest you need binoculars' : faint > 5 ? 'at its faintest it can just be seen by eye from a really dark place' : 'it stays visible to the eye when faintest';
  return `Its brightness changes. At its brightest ${eye}, and ${low}.${more ? ` ${more}` : ''} Range from the General Catalogue of Variable Stars.`;
}
