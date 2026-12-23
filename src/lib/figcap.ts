// One caption for every picture (HR-031). The kinds are fixed at four:
//   photograph: what a camera recorded, including frames joined into one view
//   composite:  separate pictures put together into something no camera saw at once
//   model:      a picture worked out by computer from measurements
//   diagram:    a chart, map or drawing that explains, not to be read as a view
export const KINDS = { photograph: 'A photograph.', composite: 'A composite.', model: 'A model.', diagram: 'A diagram.' } as const;
export type Kind = keyof typeof KINDS;
// size (how big or how far) is only given when it tells the reader something
export type Caption = { kind: Kind; what: string; size?: string; credit: string; colour?: string };

/** The inside of a figcaption. The strings are the site's own and may hold links. */
export const figcap = (c: Caption) =>
  `<b data-k="${c.kind}">${KINDS[c.kind]}</b> <span class="cap-what">${c.what}</span>${c.size ? `<span class="cap-scale">${c.size}</span>` : ''}<span class="cap-credit">${c.credit}</span>${c.colour ? `<span class="cap-colour">${c.colour}</span>` : ''}`;
