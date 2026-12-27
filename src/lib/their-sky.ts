/**
 * The sky from a world round another star: how wide its star and its neighbours look from there, in degrees, beside our Sun and Moon.
 * Each neighbour is taken at its closest and every path as a circle. Only measured sizes and orbits go in: what nobody has
 * measured is left out of the drawing and named in `missing`.
 */
const AU = 149597870.7, SUN = 695700, EARTH = 6371, RAD = 180 / Math.PI;
/** The width of a ball in the sky, in degrees. Close to a star this is wider than its width over its distance. */
const deg = (radius: number, far: number) => 2 * Math.asin(radius / far) * RAD;
/** As we see them from the Earth, at their mean distances. */
export const OUR_SUN = deg(SUN, AU), OUR_MOON = deg(1737.4, 384400);

interface Sky {
  /** the star's radius in Suns and its warmth, which gives its colour */
  sun: number; tempK: number;
  /** how far the world is from its star: in Earth to Sun distances, or in radii of the star where the paper gives that */
  au?: number; inStars?: number;
  /** the other planets whose width and orbit are both measured: letter, distance (au), radius (Earths) */
  others?: [string, number, number][];
  /** what is not drawn, and why */
  missing?: string;
  source: string; url: string;
}
const arxiv = (n: string) => `https://arxiv.org/abs/${n}`;

/** By planet page. Each figure was read in the paper named beside it. */
const SKIES: Record<string, Sky> = {
  'trappist-1-b': { sun: .1192, tempK: 2566, au: .01154, others: [['c', .0158, 1.097], ['d', .02227, .788], ['e', .02925, .92], ['f', .03849, 1.045], ['g', .04683, 1.129], ['h', .06189, .755]], source: 'Agol and others (2021)', url: arxiv('2010.01074') },
  'trappist-1-e': { sun: .1192, tempK: 2566, au: .02925, others: [['b', .01154, 1.116], ['c', .0158, 1.097], ['d', .02227, .788], ['f', .03849, 1.045], ['g', .04683, 1.129], ['h', .06189, .755]], source: 'Agol and others (2021)', url: arxiv('2010.01074') },
  'kepler-1649-c': { sun: .2317, tempK: 3240, inStars: 76.8, others: [['b', .0482, 1.017]], source: 'Vanderburg and others (2020)', url: arxiv('2004.06725') },
  'kepler-186-f': { sun: .472, tempK: 3788, au: .356, others: [['b', .0343, 1.07], ['c', .052, 1.25], ['d', .0781, 1.4], ['e', .11, 1.27]], source: 'Quintana and others (2014)', url: arxiv('1404.5667') },
  'lhs-1140-b': { sun: .2159, tempK: 3096, au: .0946, others: [['c', .027, 1.272]], source: 'Cadieux and others (2024)', url: arxiv('2310.15490') },
  'toi-700-d': { sun: .421, tempK: 3459, au: .1633, others: [['b', .0677, .914], ['c', .0929, 2.6], ['e', .134, .953]], source: 'Gilbert and others (2023)', url: arxiv('2301.03617') },
  'barnards-star-b': { sun: .185, tempK: 3195, au: .0229, missing: 'Its three neighbours are left out, because nobody has measured how wide they are.', source: 'González Hernández and others (2024)', url: arxiv('2410.00569') },
  'teegardens-b': { sun: .12, tempK: 3034, au: .0259, missing: 'Its two neighbours are left out, because nobody has measured how wide they are.', source: 'Dreizler and others (2024)', url: arxiv('2402.00923') },
  'proxima-centauri-b': { sun: .141, tempK: 2900, au: .04848, missing: 'The other planet, d, is left out, because nobody has measured how wide it is.', source: 'Suárez Mascareño and others (2025)', url: arxiv('2507.21751') },
  'kepler-452-b': { sun: 1.11, tempK: 5757, au: 1.046, missing: 'No other planet is known there.', source: 'Jenkins and others (2015)', url: arxiv('1507.06723') },
  '55-cancri-e': { sun: .943, tempK: 5196, au: .0156, missing: 'Its four neighbours are left out, because nobody has measured how wide they are.', source: 'von Braun and others (2011)', url: arxiv('1106.1152') },
  'k2-141-b': { sun: .681, tempK: 4599, inStars: 2.292, missing: 'The other planet, c, is left out, because its width is only roughly known.', source: 'Malavolta and others (2018)', url: arxiv('1801.03502') },
  'kepler-1520-b': { sun: .65, tempK: 4400, au: .013, missing: 'No other planet is known there.', source: 'Rappaport and others (2012)', url: arxiv('1201.2662') },
  'kepler-10-b': { sun: 1.056, tempK: 5627, au: .01684, missing: 'Its neighbours are left out: the largest, c, would never be more than a bright point.', source: 'Batalha and others (2011)', url: arxiv('1102.0605') },
  'corot-7-b': { sun: .87, tempK: 5275, inStars: 4.27, missing: 'Its neighbours are left out, because nobody has measured how wide they are.', source: 'Léger and others (2009)', url: arxiv('0908.0241') },
  'gj-367-b': { sun: .457, tempK: 3522, inStars: 3.41, missing: 'Its two neighbours are left out, because nobody has measured how wide they are.', source: 'Lam and others (2021)', url: arxiv('2112.01309') },
};

export function theirSky(id: string) {
  const s = SKIES[id];
  if (!s) return;
  const star = s.sun * SUN, me = s.inStars ? s.inStars * star : s.au! * AU;
  return {
    ...s, star: deg(star, me),
    // a neighbour nearer the star is at its closest when it stands between us and the star, so its night side faces us
    others: (s.others ?? []).map(([letter, au, radius]) => ({ letter, dark: au * AU < me, deg: deg(radius * EARTH, Math.abs(au * AU - me)) })).sort((a, b) => b.deg - a.deg),
  };
}
