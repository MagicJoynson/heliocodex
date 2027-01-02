// The names Go to answers to, beyond the one it shows.

/** the near galaxies: the engine's name, the name shown, and the everyday, full and catalogue names */
const g = (engine: string, shown: string, others: string): [string, string, string] => [`galaxy:${engine}`, shown, others];
export const GALAXY_NAMES: [string, string, string][] = [
  g('Andromeda', 'Andromeda', 'andromeda galaxy andromeda nebula messier 31 m31 m 31 ngc 224'),
  g('Triangulum', 'Triangulum', 'triangulum galaxy messier 33 m33 m 33 ngc 598'),
  g('LMC', 'Large Magellanic Cloud', 'large magellanic clouds lmc large cloud of magellan'),
  g('SMC', 'Small Magellanic Cloud', 'small magellanic clouds smc small cloud of magellan'),
  g('M32', 'M32', 'messier 32 m 32 ngc 221'),
  g('NGC 205', 'NGC 205', 'messier 110 m110 m 110'),
  g('NGC 147', 'NGC 147', 'caldwell 17'),
  g('NGC 185', 'NGC 185', 'caldwell 18'),
  g('IC 10', 'IC 10', ''),
  g('IC 1613', 'IC 1613', 'caldwell 51'),
  g('NGC 6822', 'Barnard’s Galaxy', 'ngc 6822 caldwell 57'),
  g('Pegasus dIrr', 'Pegasus Dwarf Irregular', 'pegasus dwarf galaxy pegasus dirr'),
  g('WLM (Wolf-Lundmark-Melotte)', 'Wolf-Lundmark-Melotte', 'wlm galaxy'),
  g('Leo A', 'Leo A', 'leo a dwarf galaxy'),
  g('Leo I', 'Leo I', 'leo 1 dwarf galaxy'),
  g('Leo II', 'Leo II', 'leo 2 dwarf galaxy'),
  g('Phoenix', 'Phoenix Dwarf', 'phoenix dwarf galaxy'),
  g('Canis Major', 'Canis Major Dwarf', 'canis major dwarf galaxy'),
  g('Sagittarius dSph', 'Sagittarius Dwarf', 'sagittarius dwarf galaxy sgr dsph'),
  g('Bootes (I)', 'Boötes Dwarf', 'bootes dwarf galaxy bootes i'),
  g('Draco', 'Draco Dwarf', 'draco dwarf galaxy'),
  g('Ursa Minor', 'Ursa Minor Dwarf', 'ursa minor dwarf galaxy'),
  g('Sculptor', 'Sculptor Dwarf', 'sculptor dwarf galaxy'),
  g('Sextans (I)', 'Sextans Dwarf', 'sextans dwarf galaxy'),
  g('Carina', 'Carina Dwarf', 'carina dwarf galaxy'),
  g('Fornax', 'Fornax Dwarf', 'fornax dwarf galaxy'),
];
/** what the view calls a galaxy once you are there: its name shown here, with "the" where English wants one */
export function galaxyLabel(engine: string): string {
  const shown = GALAXY_NAMES.find(([id]) => id === `galaxy:${engine}`)?.[1] ?? engine;
  return /Cloud$|Dwarf|Irregular$/.test(shown) ? `the ${shown}` : shown;
}

/** case, quotes, hyphens and a leading "the" evened out */
export const plain = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['‘’]/g, '’').replace(/-/g, ' ').trim();
const bare = (t: string) => plain(t).replace(/^the /, '');
// a catalogue name with a number is typed with or without its spaces: "TRAPPIST 1 e", "trappist1e"
const closed = (t: string) => bare(t).replace(/ /g, '');

/** whether what was typed is in the name shown or in any of its other names */
export function answersTo(q: string, name: string, others: string | undefined): boolean {
  const typed = bare(q), shut = /\d/.test(typed) ? closed(q) : '';
  return [name, others ?? ''].some((t) => !!t && (bare(t).includes(typed) || (!!shut && closed(t).includes(shut))));
}

/**
 * How near what was typed is to a place: 0 its name exactly, 1 one of its other names exactly, 2 the start of its name,
 * 3 anywhere. Go to lists the nearest first, so Enter on a name goes to the place of that name.
 */
export function nearness(q: string, name: string, also?: string): number {
  const typed = bare(q), shut = /\d/.test(typed) ? closed(q) : '';
  const is = (t: string) => bare(t) === typed || (!!shut && closed(t) === shut);
  return is(name) ? 0 : also && is(also) ? 1 : bare(name).startsWith(typed) ? 2 : 3;
}

/**
 * One line for each place, the nearest match first: a nebula with several catalogue numbers and second names is still
 * offered once. `own` gives the name such a place is always listed under, whichever of its names was typed.
 */
export function oneLineEach<T extends [string, string, ...unknown[]]>(sorted: T[], own: (id: string) => string | undefined): T[] {
  const seen = new Set<string>();
  return sorted.filter(([id]) => !seen.has(id) && !!seen.add(id)).map((e) => { const name = own(e[0]); return name ? [e[0], name, ...e.slice(2)] as T : e; });
}

/** A place with a page (or none) that the 3D view does not draw: the names it goes by, and the page. */
export type NotDrawn = [names: string[], href: string];

/**
 * The place asked for, when it is one the view does not draw. Said when its name is typed in full, or when nothing the
 * view does draw begins with what was typed. A near miss ("Acrab" for "Crab") is never offered in its place.
 */
export function notDrawn(q: string, list: NotDrawn[], drawnBeginsWith: boolean): NotDrawn | null {
  const typed = bare(q);
  if (typed.length < 2) return null;
  const exact = list.find(([names]) => names.some((n) => bare(n) === typed || bare(n).replace(/ (nebula|galaxy|cluster|telescope|space telescope)$/, '') === typed));
  if (exact) return exact;
  return drawnBeginsWith || typed.length < 3 ? null : list.find(([names]) => names.some((n) => bare(n).startsWith(typed))) ?? null;
}
