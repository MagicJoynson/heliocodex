// What people call a star, keyed by the star page's slug, each with a source that uses the name. Search finds the star by
// any of them, and its page says the first. Add a name only with a source that gives it.
export interface CommonName { name: string; by: string; url: string; /** other ways of typing it, from the same source */ also?: string[]; /** the page's sentence, where "often called" would be wrong */ line?: string }

export const COMMON_NAMES: Record<string, CommonName> = {
  polaris: { name: 'the North Star', by: 'NASA', url: 'https://science.nasa.gov/solar-system/what-is-the-north-star-and-how-do-you-find-it/', also: ['pole star'] },
  sirius: { name: 'the Dog Star', by: 'NASA', url: 'https://science.nasa.gov/missions/hubble/astronomers-use-hubble-to-weigh-dog-stars-companion/' },
  algol: { name: 'the Demon Star', by: 'the Museum of Science, Boston', url: 'https://mos.org/article/demon-and-wonder-variable-stars' },
  mira: { name: 'the Wonderful', line: 'It is known as Mira the Wonderful.', by: 'the Museum of Science, Boston', url: 'https://mos.org/article/demon-and-wonder-variable-stars', also: ['wonderful star'] },
  'proxima-centauri': { name: 'the nearest star to the Sun', line: 'It is the nearest star to the Sun.', by: 'ESO', url: 'https://www.eso.org/public/news/eso1629/', also: ['nearest star', 'closest star'] },
};

/** Every way one of them is typed, lower case and without "the". */
export const calledBy = (slug: string): string[] => {
  const c = COMMON_NAMES[slug];
  return c ? [c.name, ...(c.also ?? [])].map((n) => n.toLowerCase().replace(/^the /, '')) : [];
};
