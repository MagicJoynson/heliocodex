// The groups planets round other stars are shown in, on the index and in each planet's onward links.
export const EXO_GROUPS: { id: string; title: string; text: string; worlds: string[] }[] = [
  { id: 'seen', title: 'Seen directly', text: 'Most planets are known only by what they do to their star. These have sent us light of their own.', worlds: ['pds-70-b', 'beta-pictoris-b', 'hr-8799-b', 'pso-j318.5-22'] },
  { id: 'fire', title: 'Worlds of fire', text: 'So close to their stars that rock bakes or melts and metals turn to gas.', worlds: ['kelt-9-b', '55-cancri-e', 'wasp-76-b', 'k2-141-b', 'trappist-1-b'] },
  { id: 'mild', title: 'Where it might be mild', text: 'They get something like the Earth’s share of warmth. With the right air, water could be liquid there.', worlds: ['trappist-1-e', 'proxima-centauri-b', 'k2-18-b', 'teegardens-b', 'kepler-22-b', 'kepler-1649-c', 'kepler-186-f', 'lhs-1140-b', 'toi-700-d', 'kepler-452-b'] },
  { id: 'first', title: 'The ones that changed our minds', text: 'The first found round a star like ours, the first seen crossing its star, and a blue giant whose colour was measured.', worlds: ['51-pegasi-b', 'hd-209458-b', 'hd-189733-b', 'wasp-39-b'] },
  { id: 'two', title: 'Two suns and dead stars', text: 'Planets with two stars for company, or circling what is left of a star after it has died.', worlds: ['kepler-16-b', 'psr-b1620-26-b', 'psr-b1257-12-b', 'nu-octantis-b', 'wd-1856-b'] },
  { id: 'odd', title: 'Crowds and oddities', text: 'Packed systems, a giant darker than coal, another that goes round backwards and a small world next door.', worlds: ['kepler-90-h', 'kepler-11-b', 'tres-2-b', 'barnards-star-b', 'hd-80606-b', 'gj-1214-b', 'ogle-2005-blg-390l-b', 'au-mic-b', 'wasp-33-b'] },
  { id: 'losing', title: 'Coming apart', text: 'Planets losing their air, or even their rock, to space.', worlds: ['gj-436-b', 'wasp-121-b', 'kepler-1520-b', 'wasp-107-b', 'wasp-12-b'] },
  { id: 'short', title: 'A year in under a day', text: 'Small worlds, and a few odd ones, pressed close against their stars.', worlds: ['gj-367-b', 'kepler-10-b', 'ltt-9779-b', 'corot-7-b', 'toi-849-b'] },
];
