// One caption for every picture (HR-031). The kinds are fixed at five:
//   photograph: what a camera recorded, including frames joined into one view
//   composite:  separate pictures put together into something no camera saw at once
//   model:      worked out from theory or by computer: a simulation, or our own drawing of a thing from its figures
//   measured:   a picture made from measurements that no ordinary camera took; its words say from what
//   diagram:    a chart, map or drawing that explains, not to be read as a view
export const KINDS = { photograph: 'A photograph.', composite: 'A composite.', model: 'A model.', diagram: 'A diagram.', measured: 'A picture made from measurements.' } as const;
export type Kind = keyof typeof KINDS;
// size (how big or how far) is only given when it tells the reader something
export type Caption = { kind: Kind; what: string; size?: string; credit: string; colour?: string };

/** The inside of a figcaption. The strings are the site's own and may hold links. */
export const figcap = (c: Caption) =>
  `<b data-k="${c.kind}">${KINDS[c.kind]}</b> <span class="cap-what">${c.what}</span>${c.size ? `<span class="cap-scale">${c.size}</span>` : ''}<span class="cap-credit">${c.credit}</span>${c.colour ? `<span class="cap-colour">${c.colour}</span>` : ''}`;

/** The credit and licence out of a caption, for the short line a phone shows under an opening picture. */
export const creditOf = (caption: string) => {
  const own = /<span class="cap-credit">([\s\S]*?)<\/span>/.exec(caption)?.[1];
  if (own) return own;
  const at = caption.indexOf('Credit:');
  if (at >= 0) return caption.slice(at).replace(/<\/?(span|b)\b[^>]*>/g, '');
  return /(By [^.]+University of Technology, \d{4}, released into the public domain\.|Photograph by [^.]+, public domain, by way of Wikimedia Commons\.|Photographer unknown\. Public domain, by way of Wikimedia Commons\.|Drawn from the Sloan Digital Sky Survey, [^.]+public domain\.|Public domain, by way of Wikimedia Commons\.|Smithsonian Libraries and Archives, CC0, cropped\.|By [A-Z][^.]+, released into the public domain\.)\s*$/.exec(caption)?.[1];
};

/** Pictures that are not plain photographs, by file name. A picture has the same kind wherever it is shown. */
const NOT_PHOTOGRAPHS: Record<string, Kind> = {
  'black-hole-disc-simulation-nasa': 'model',
  'beta-pictoris-b-vlt': 'composite', 'betelgeuse-dimming-vlt': 'composite', 'gliese-229b-discovery': 'composite', 'hubble-sequence-through-time': 'composite',
  'jupiter-aurora-hubble': 'composite', 'lunar-eclipse-sequence-2025': 'composite', 'm100-before-after-repair-1993': 'composite', 'pillars-hubble-and-webb': 'composite',
  'chicxulub-yucatan-heights': 'diagram', 'cmb-wmap-9-year': 'diagram', 'fermi-gamma-ray-sky': 'diagram', 'luhman-16b-weather-map': 'diagram',
};
/** Pictures made from measurements, and what each was made from. */
const RADIO = 'A picture made from radio signals.';
const MADE_FROM: Record<string, string> = {
  'm87-black-hole-eht': RADIO, 'm87-polarised-eht': RADIO, 'sagittarius-a-star-eht': RADIO, 'hl-tauri-disc-alma': RADIO,
  'antares-surface-vlti': 'A picture made from several telescopes’ light.',
  'woh-g64-vlti': 'A picture made from four telescopes’ light.', 'stars-round-sagittarius-a-gravity-2021': 'A picture made from four telescopes’ light.',
  'earth-at-night-black-marble': 'A picture made from satellite readings.',
  'solar-spectrum-kitt-peak': 'A picture made from a spectrograph’s readings.',
  'gold-atoms-stm': 'A picture made from a scanning microscope’s readings.',
  'tardigrade-sem': 'A picture made from an electron microscope’s signals.',
  'venus-maat-mons': 'A picture made from radar readings.',
};
const nameOf = (src: string) => src.replace(/^.*\/|\.\w+$/g, '');
export const kindOf = (src: string): Kind => (nameOf(src) in MADE_FROM ? 'measured' : NOT_PHOTOGRAPHS[nameOf(src)] ?? 'photograph');

/** The words of the kind line: what a measured picture was made from, or else the plain word. */
export const wordsOf = (src: string) => MADE_FROM[nameOf(src)] ?? KINDS[kindOf(src)];
