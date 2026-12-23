/**
 * The kind line under a moving lesson picture. Most are drawn here; some show a real picture, and their caption
 * opens by saying what it is, so the line is read from those opening words.
 */
export function sceneKind(caption: string): { kind: 'photograph' | 'composite' | 'model' | 'diagram'; words: string; drawn: boolean } {
  const of = (kind: 'photograph' | 'composite' | 'model' | 'diagram', words: string) => ({ kind, words, drawn: false });
  if (/^A picture made from radio/.test(caption)) return of('model', 'A picture made from radio signals.');
  if (/^A picture made with an electron/.test(caption)) return of('model', 'A picture made with an electron microscope.');
  if (/^(A computer simulation|A model|A picture made by touch)/.test(caption)) return of('model', 'A model.');
  if (/^(A real map|A map|Not a photograph: a map)/.test(caption)) return of('diagram', 'A diagram.');
  // two separate pictures shown together
  if (/^(Two (real )?|Real )(photograph|picture)/.test(caption)) return of('composite', 'A composite.');
  if (/^.{0,40}\breal (photograph|picture|X-ray picture)/.test(caption)) return of('photograph', 'A photograph.');
  return { kind: 'diagram', words: 'A diagram.', drawn: true };
}
