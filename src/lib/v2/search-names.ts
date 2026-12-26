// The names Go to answers to, beyond the one it shows.

/** the near galaxies: the engine's name, the name shown, and the everyday, full and catalogue names */
export const GALAXY_NAMES: [string, string, string][] = [
  ['galaxy:Andromeda', 'Andromeda', 'andromeda galaxy andromeda nebula messier 31 m31 m 31 ngc 224'],
  ['galaxy:Triangulum', 'Triangulum', 'triangulum galaxy messier 33 m33 m 33 ngc 598'],
  ['galaxy:LMC', 'Large Magellanic Cloud', 'large magellanic clouds lmc large cloud of magellan'],
  ['galaxy:SMC', 'Small Magellanic Cloud', 'small magellanic clouds smc small cloud of magellan'],
];

/** whether what was typed is in the name shown or in any of its other names; `plain` evens out case, quotes and hyphens */
export function answersTo(q: string, name: string, others: string | undefined, plain: (t: string) => string): boolean {
  return plain(name).includes(q) || (!!others && plain(others).includes(q));
}
