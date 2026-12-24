import { surfaceGravity, horizon, show, GM, orbit, lightSeconds, timeText, AU_KM, LY_KM } from './calc';
import { dip, covered, zone, doppler, moon as moonAt, kepler, nearFar, farHalf, daylight, hoursText, fire, CIRCLE, ESCAPE, sameSize, colourIndex, lensed, lensLight, tidePull, LENS_SOURCE, IN_SUNS, NEPTUNES_TO_STAR, likeOnEarth, edgeKm, stretchAt, breaksAt, dwarfKm, dwarfG, teaspoonTonnes, saturnLap, SATURN_KM, shipTrip, rocket, coreKm, coreSpin, lifeYears, coinKm, chirpHz, chirpApartKm, galaxyKmS, finestArcsec, oldestMass, starStands, linePoint, MOON_STARTS, impactMt, craterKm, impactEveryYears } from './tryit';
let bad = 0;
const near = (name: string, got: number, want: number, tol: number) => { if (Math.abs(got - want) > tol * Math.abs(want)) { bad++; console.log(`FAIL ${name}: got ${got}, want ${want}`); } };
// the table in "What gravity is", the physics level: Earth 9.82, Moon 1.62, Mars 3.73, Sun 274 (m/s²)
const E = surfaceGravity(1, 6371.0)!; near('Earth g', E.g, 9.82, 0.003); near('Earth x', E.times, 1, 1e-9); near('Earth escape', E.escape, 11.19, 0.003);
const moon = surfaceGravity(GM.moon / GM.earth, 1737.4)!; near('Moon g', moon.g, 1.62, 0.005); near('Moon x', moon.times, 0.165, 0.01);
const mars = surfaceGravity(GM.mars / GM.earth, 3389.5)!; near('Mars g', mars.g, 3.73, 0.005); near('Mars x', mars.times, 0.380, 0.01);
const sun = surfaceGravity(GM.sun / GM.earth, 695_700)!; near('Sun g', sun.g, 274, 0.003); near('Sun x', sun.times, 27.9, 0.005); near('Sun escape', sun.escape, 617.5, 0.003);
// "The size of the horizon": the Sun 2.953 km, the Earth 8.87 mm
near('Sun r_s', horizon(1)!.radiusKm, 2.953, 0.001); near('Earth r_s', horizon(GM.earth / GM.sun)!.radiusKm * 1e6, 8.87, 0.002);
near('Sun width', horizon(1)!.widthKm, 5.906, 0.001);
// a body of one Earth mass squeezed to its horizon is a black hole: light does not escape
if (!surfaceGravity(1, horizon(GM.earth / GM.sun)!.radiusKm * 0.99)!.light) { bad++; console.log('FAIL light inside horizon'); }
if (surfaceGravity(1, 6371)!.light) { bad++; console.log('FAIL light escapes Earth'); }
if (surfaceGravity(0, 5) || surfaceGravity(1, -1) || horizon(0) || horizon(NaN)) { bad++; console.log('FAIL bad input'); }
if (show(9.8) !== '9.8' || show(274.3) !== '274' || show(2.953) !== '2.95' || !show(8.87e-9).includes('10⁻') || show(12698975) !== '1.27 × 10⁷' || show(175972) !== '176,000') { bad++; console.log('FAIL show', show(9.8), show(274.3), show(2.953), show(8.87e-9)); }
// "Real orbits" in What an orbit is: the Space Station 400 km up at 7.7 km/s in 93 minutes; 35,786 km up at 3.1 km/s in one turn of the Earth; the Moon at 384,400 km from the centre, about 1 km/s
const iss = orbit(GM.earth, 6371, 400)!; near('ISS v', iss.circular, 7.67, 0.005); near('ISS T', iss.periodS / 60, 92.4, 0.005); near('ISS esc/v', iss.escape / iss.circular, Math.SQRT2, 1e-9);
const geo = orbit(GM.earth, 6371, 35786)!; near('geo v', geo.circular, 3.07, 0.005); near('geo T', geo.periodS / 3600, 23.93, 0.002);
near('Moon v', orbit(GM.earth, 0.001, 384400)!.circular, 1.018, 0.005);
near('surface escape', orbit(GM.earth, 6371, 0)!.escape, 11.19, 0.003);
if (orbit(GM.earth, 6371, -5) || orbit(0, 5, 5)) { bad++; console.log('FAIL orbit bad input'); }
// light: the Sun 499 s (8 min 19 s), the Moon 1.28 s, Proxima 4.25 years, 1 light-year is a year
near('Sun light', lightSeconds(AU_KM)!, 499.0, 0.001); near('Moon light', lightSeconds(384400)!, 1.282, 0.002); near('ly', lightSeconds(LY_KM)! / 86400 / 365.25, 1, 1e-9);
if (lightSeconds(-1) !== null || lightSeconds(NaN) !== null) { bad++; console.log('FAIL light bad input'); }
if (timeText(499) !== '8.32 minutes' || timeText(1.282) !== '1.28 seconds' || !timeText(4.25 * 365.25 * 86400).includes('years')) { bad++; console.log('FAIL timeText', timeText(499), timeText(1.282)); }
if (show(1e23, 4) !== '1 × 10²³' || show(1.5e12, 4) !== '1.5 × 10¹²' || timeText(3.3e-9) !== '3.3 × 10⁻⁹ seconds') { bad++; console.log('FAIL show', show(1e23, 4), show(1.5e12, 4), timeText(3.3e-9)); }
if (timeText(1) !== '1 second' || timeText(3599) !== '1 hour' || timeText(0.9999) !== '1 second' || show(999999) !== '1 × 10⁶') { bad++; console.log('FAIL edges', timeText(1), timeText(3599), timeText(0.9999), show(999999)); }
// the lesson "Try it" pictures: daylight, the cannon and the same-size star
near('London June', daylight(23.44, 51.5, 90), 16.64, 0.005); near('London December', daylight(23.44, 51.5, 270), 7.83, 0.01); near('no tilt', daylight(0, 51.5, 90), daylight(0, 51.5, 270), 1e-9);
if (daylight(23.44, 70, 90) !== 24 || daylight(23.44, 70, 270) !== 0 || hoursText(16.64) !== '16\u00a0h\u00a038\u00a0min') { bad++; console.log('FAIL daylight ends'); }
near('circle', CIRCLE, 7.73, 0.001); near('escape', ESCAPE, 10.93, 0.001); near('low orbit', fire(CIRCLE).period / 60, 90.4, 0.005);
if (fire(4).kind !== 'lands' || fire(7.73).kind !== 'circle' || fire(9).kind !== 'long' || fire(11).kind !== 'away' || fire(7.68).kind !== 'low') { bad++; console.log('FAIL fire kinds'); }
near('Sun-size', sameSize(11544), 16, 1e-9); near('Sun colour', colourIndex(5772), 0.65, 0.05);
if (moonAt(0, 'most').eclipse !== null || moonAt(180, 'most').eclipse !== null || moonAt(0, 'season').eclipse !== 'sun' || moonAt(180, 'flat').eclipse !== 'moon' || moonAt(90, 'flat').name !== 'first quarter') { bad++; console.log('FAIL moon'); }
near('Moon height at new', moonAt(0, 'most').height, -5.1, 1e-9);
near('Mercury near/far', nearFar(0.2056), 1.518, 0.001); near('Halley near/far', nearFar(0.967), 59.6, 0.001);
near('Halley perihelion', Math.hypot(kepler(0.967, 0).x, kepler(0.967, 0).y), 0.033, 1e-6);
near('Halley aphelion', Math.hypot(kepler(0.967, 0.5).x, kepler(0.967, 0.5).y), 1.967, 1e-6);
near('Halley far half', farHalf(0.967), 0.8078, 0.001);
near('Jupiter dip', dip(10.97), 0.0101, 0.01); near('Earth dip', dip(1), 0.0000839, 0.01);
near('transit full', covered(0, 0.3, 0.1), 1, 1e-9); near('transit half', covered(1, 0, 0.01), 0.5, 0.01);
near('Sun inner edge', zone(5772, 1).inner, 0.99, 0.006); near('Sun outer edge', zone(5772, 1).outer, 1.70, 0.006);
if (![0.02925, 0.03849, 0.04683].every((a) => a > zone(2566, 0.000553).inner && a < zone(2566, 0.000553).outer) || 0.02227 > zone(2566, 0.000553).inner || 0.06189 < zone(2566, 0.000553).outer) { bad++; console.log('FAIL TRAPPIST-1 zone'); }
near('H-alpha towards', doppler(656.28, -300), 655.624, 1e-5);
// the lens: the light worked from the point formula against the same light counted off the picture, square by square
for (const beta of [0, 0.4, 1.6]) {
  let sum = 0; const step = 0.008, { a, b, knot } = LENS_SOURCE;
  for (let y = -3; y < 3; y += step) for (let x = -3; x < 3; x += step) sum += lensed(x + step / 2, y + step / 2, beta) * step * step;
  near(`lens light at ${beta}`, lensLight(beta), sum / (Math.PI * (a * b + knot.light * knot.r ** 2)), 0.04);
}
near('lens far off', lensLight(20), 1, 0.001);
// the model Sun: the figures "How big is space" gives for a football
near('football Earth', 0.22 * IN_SUNS.earth, 23.6, 0.003); near('football Neptune', 0.22 * IN_SUNS.neptune, 710, 0.003); near('football star', 0.22 * IN_SUNS.star, 6_350_000, 0.003);
for (let v = -2; v <= 0.3; v += 0.01) if (!/London to|further than any/.test(likeOnEarth((10 ** v * IN_SUNS.star) / 1000))) { bad++; console.log(`FAIL no comparison at ${v}`); }
if (likeOnEarth(0.22 * IN_SUNS.star / 1000) !== 'about as far as London to Chicago') { bad++; console.log('FAIL football comparison'); }
near('lines to the star', NEPTUNES_TO_STAR, 8900, 0.01);
near('stretch at the galaxy centre', stretchAt(4.3e6), 1.1e-4, 0.05); near('10 Suns edge', 2 * edgeKm(10), 59.1, 0.01); near('10 Suns breaks', breaksAt(10) * edgeKm(10), 1760, 0.02);
near('Sirius B width', dwarfKm(1.018), 11260, 0.07); near('lap at the A ring edge', saturnLap(136775 / SATURN_KM), 14.4, 0.02); near('teaspoon', teaspoonTonnes(0.6), 2.2, 0.05); near('typical dwarf gravity', dwarfG(0.6), 108000, 0.05);
near('tide at half', tidePull(0.5), 8, 1e-9); near('tide at twice', tidePull(2), 0.125, 1e-9);
near('ship at 99%', shipTrip(2, 4.25).slow, 7.09, 0.001); near('Andromeda aboard at six nines', shipTrip(6, 2_500_000).aboard, 3536, 0.001);
near('single stage hydrogen is nine tenths fuel', rocket(9.4, 'h', 1).fuel, 0.9, 0.02); near('as Falcon 9', 1 / rocket(9.4, 'k', 2).cargo, 30, 0.05); near('as Saturn V', 1 / rocket(12.5, 'm', 3).cargo, 58, 0.05); if (rocket(9.4, 'k', 1).cargo !== 0) { bad++; console.log('FAIL kerosene in one piece'); }
near('core at 20 km', coreSpin(coreKm(1)), 25, 1e-9); near('core at the start', 1 / coreSpin(coreKm(0)), 900, 1e-9);
near('Sun life', lifeYears(1), 1e10, 1e-9); near('ten Suns', lifeYears(10), 3e7, 1e-9); near('a tenth', lifeYears(0.1), 3e12, 1e-9); near('25 Suns', lifeYears(25), 3e6, 1e-9);
near('coin for Proxima', coinKm(1.536), 3.15, 0.01); near('chirp starts', chirpHz(0.2), 35, 1e-9); near('chirp ends', chirpHz(0.0005), 250, 1e-9); near('apart at 35', chirpApartKm(35), 893, 0.01);
near('galaxy at the Sun', galaxyKmS(8.19, 1), 228.9, 0.005); near('galaxy at 15', galaxyKmS(15.22, 1), 217.1, 0.01); near('Hubble finest', finestArcsec(2.4), 0.0577, 0.01); near('oldest star at 10 billion', oldestMass(1e10), 1, 0.001);
near('Polaris from London', starStands(89.26, 0, 51.5).alt, 52.2, 0.02); near('L2 from Earth, million km', (linePoint(2) - 1) * AU_KM / 1e6, 1.5, 0.02); near('Laplace angle', MOON_STARTS[0] - 3 * MOON_STARTS[1] + 2 * MOON_STARTS[2], 180, 0.001); near('Chelyabinsk, Mt', impactMt(20), 0.6, 0.1); near('140 m crater', craterKm(140), 1.5, 0.001); near('1 km crater', craterKm(1000), 10, 0.001); near('10 km crater', craterKm(10000), 100, 0.001); near('a stony 50 m bursts', craterKm(50), 0, 0); near('140 m arrives', impactEveryYears(140), 20_000, 0.001); near('1 km arrives', impactEveryYears(1000), 700_000, 0.001); near('10 m arrives', impactEveryYears(10), 10, 0.001);
console.log(bad ? `${bad} failed` : 'calc: all pass'); process.exit(bad ? 1 : 0);
