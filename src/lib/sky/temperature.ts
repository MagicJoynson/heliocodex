/**
 * Surface temperature from colour, in kelvin: the formula of Ballesteros (2012, EPL 97, 34008),
 * which treats the star as a perfect glowing body. Good to a few hundred degrees for ordinary
 * stars, worse for the very hottest and coolest.
 */
export const temperature = (bv: number) => 4600 * (1 / (0.92 * bv + 1.7) + 1 / (0.92 * bv + 0.62));
