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

/** Pictures that are not plain photographs, by file name. A picture has the same kind wherever it is shown. */
const NOT_PHOTOGRAPHS: Record<string, Kind> = {
  'antares-surface-vlti': 'model', 'black-hole-disc-simulation-nasa': 'model', 'earth-at-night-black-marble': 'model', 'gold-atoms-stm': 'model',
  'm87-black-hole-eht': 'model', 'm87-polarised-eht': 'model', 'hl-tauri-disc-alma': 'model', 'stars-round-sagittarius-a-gravity-2021': 'model', 'tardigrade-sem': 'model', 'sagittarius-a-star-eht': 'model', 'woh-g64-vlti': 'model',
  'beta-pictoris-b-vlt': 'composite', 'betelgeuse-dimming-vlt': 'composite', 'gliese-229b-discovery': 'composite', 'hubble-sequence-through-time': 'composite',
  'jupiter-aurora-hubble': 'composite', 'lunar-eclipse-sequence-2025': 'composite', 'm100-before-after-repair-1993': 'composite', 'pillars-hubble-and-webb': 'composite',
  'chicxulub-yucatan-heights': 'diagram', 'cmb-wmap-9-year': 'diagram', 'fermi-gamma-ray-sky': 'diagram', 'luhman-16b-weather-map': 'diagram',
};
const nameOf = (src: string) => src.replace(/^.*\/|\.\w+$/g, '');
export const kindOf = (src: string): Kind => NOT_PHOTOGRAPHS[nameOf(src)] ?? 'photograph';

/** Some pictures say how they were made instead of naming the kind alone. */
const RADIO = 'A picture made from radio signals.';
const OWN_WORDS: Record<string, string> = {
  'm87-black-hole-eht': RADIO, 'm87-polarised-eht': RADIO, 'sagittarius-a-star-eht': RADIO, 'hl-tauri-disc-alma': RADIO,
  'tardigrade-sem': 'A picture made with an electron microscope.',
};
export const wordsOf = (src: string) => OWN_WORDS[nameOf(src)] ?? KINDS[kindOf(src)];
