// What people call a star, keyed by the star page's slug, each with a source that uses the name. Search finds the star by
// any of them, and its page says the first. Add a name only with a source that gives it.
export interface CommonName { name: string; by: string; url: string; /** other ways of typing it, from the same source */ also?: string[]; /** the page's first sentence about the name, with the reason for it */ line: string; /** how the source line under the page reads, where nothing is a "name" */ note?: string }

export const COMMON_NAMES: Record<string, CommonName> = {
  polaris: { name: 'the North Star', line: 'Polaris is the North Star: it sits almost above the Earth’s north pole, so it hardly moves all night.', by: 'NASA', url: 'https://science.nasa.gov/solar-system/what-is-the-north-star-and-how-do-you-find-it/', also: ['pole star'] },
  sirius: { name: 'the Dog Star', line: 'Sirius is the Dog Star: it belongs to Canis Major, the Greater Dog.', by: 'NASA', url: 'https://science.nasa.gov/missions/hubble/astronomers-use-hubble-to-weigh-dog-stars-companion/' },
  algol: { name: 'the Demon Star', line: 'Algol is the Demon Star: it dims about every three days, as if it winked.', by: 'the Museum of Science, Boston', url: 'https://mos.org/article/demon-and-wonder-variable-stars' },
  mira: { name: 'the Wonderful', line: 'Mira the Wonderful fades until the eye cannot see it, then comes back, over about 332 days.', by: 'the Museum of Science, Boston', url: 'https://mos.org/article/demon-and-wonder-variable-stars', also: ['wonderful star'] },
  'rigil-kentaurus': { name: 'Alpha Centauri', line: 'Rigil Kentaurus is one of the two stars of Alpha Centauri, which the eye sees as one.', by: 'NASA', url: 'https://science.nasa.gov/exoplanets/other-stars-other-worlds/our-nearest-celestial-neighbor-an-exotic-3-star-system/' },
  'proxima-centauri': { name: 'the nearest star to the Sun', line: 'The Sun is the nearest star, and Proxima Centauri is the nearest after it.', note: 'That Proxima is the nearest star after the Sun is from', by: 'ESO', url: 'https://www.eso.org/public/news/eso1629/', also: ['nearest star', 'closest star'] },
};

/** Every way one of them is typed, lower case and without "the". */
export const calledBy = (slug: string): string[] => {
  const c = COMMON_NAMES[slug];
  return c ? [c.name, ...(c.also ?? [])].map((n) => n.toLowerCase().replace(/^the /, '')) : [];
};
