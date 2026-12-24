// Writes src/data/star-radii.json: for each star of stars.bin whose size we hold, [Suns across, 'm' measured or 'e' estimated].
// Also src/data/star-kelvin.json: for the stars whose colour is missing, or misleads, a temperature from their spectral type instead.
// The 3D view looks stars up by their place in stars.bin, and star-sizes.json is by HD number. Run after either changes.
import { readFileSync, writeFileSync } from 'node:fs';
const meta = JSON.parse(readFileSync('public/data/deep/stars-meta.json', 'utf8'));
const sizes = JSON.parse(readFileSync('src/data/star-sizes.json', 'utf8'));
const at = Object.fromEntries(meta.fields.map((f, i) => [f, i]));
// measured for stars with no HD number: in Suns across, by Hipparcos number
const BY_HIP = {
  70890: [0.141, 'm', '2009A&A...505..205D'], // Proxima Centauri: 0.141 +/- 0.007 of the Sun's radius (Demory and others, 2009)
  87937: [0.187, 'm', '2012ApJ...757..112B'], // Barnard's Star: 0.1867 +/- 0.0012 (Boyajian and others, 2012)
};
const out = {};
for (const s of meta.stars) {
  const size = s[at.hd] ? sizes[String(s[at.hd])] : undefined;
  if (BY_HIP[s[at.hip]]) out[s[at.index]] = BY_HIP[s[at.hip]].slice(0, 2);
  else if (size) out[s[at.index]] = [Number(((size[0] / 1000 / 206264.806) * s[at.distPc] * 3.0857e13 / 1391400).toPrecision(4)), size[1]];
}
writeFileSync('src/data/star-radii.json', JSON.stringify(out) + '\n');
console.log(Object.keys(out).length, 'stars');

// Temperature by spectral type (rounded from Pecaut and Mamajek, 2013), and the colour such a star has with no dust in the way.
const TYPE_K = { O: [42000, 42000, 42000, 42000, 42000, 40000, 38000, 36000, 34000, 32000], B: [30000, 25000, 20600, 17000, 16400, 15700, 14500, 14000, 12500, 10700], A: [9700, 9300, 8800, 8600, 8250, 8100, 7900, 7750, 7550, 7400], F: [7200, 7030, 6810, 6720, 6640, 6550, 6350, 6280, 6180, 6050], G: [5930, 5860, 5770, 5720, 5680, 5660, 5600, 5550, 5480, 5380], K: [5270, 5170, 5100, 4830, 4600, 4440, 4300, 4100, 3990, 3930], M: [3850, 3760, 3650, 3550, 3500, 3400, 3250, 3100, 2900, 2700] };
const TYPE_BV = { O: [-0.32, -0.3], B: [-0.3, -0.05] };
const fromColour = (bv) => 4600 * (1 / (0.92 * bv + 1.7) + 1 / (0.92 * bv + 0.62));
const kelvin = {};
for (const s of meta.stars) {
  const type = String(s[at.spect] ?? '').replace(/^d/, ''), bv = s[at.bv], abs = s[at.absMag];
  // carbon stars look far redder than their heat alone would make them
  if (/^[CNR]/.test(type) && bv > 1.8) { kelvin[s[at.index]] = [2800, 0]; continue; }
  const m = /^([OBAFGKM])\s*(\d)?/i.exec(type);
  if (!m || (bv !== null && /comp|SB|\+/.test(type) && !/^[OB]/.test(type))) continue;
  const c = m[1].toUpperCase(), n = Number(m[2] ?? 5), k = TYPE_K[c][n];
  // no colour on record
  if (bv === null) kelvin[s[at.index]] = [k, 0];
  // the coolest giants: bands in their light make them look less red than they are
  else if (c === 'M' && n >= 5 && abs < 5 && fromColour(bv) > k * 1.08) kelvin[s[at.index]] = [k, 0];
  // hot stars reddened by dust: the light the dust takes is put back too, 3.1 times the reddening. (Past 0.9 the colour is a cool companion's.)
  else if ((c === 'O' || c === 'B') && bv > 0 && bv < 0.9 && fromColour(bv) < k * 0.7) kelvin[s[at.index]] = [k, Number((3.1 * (bv - (TYPE_BV[c][0] + ((TYPE_BV[c][1] - TYPE_BV[c][0]) * n) / 9))).toFixed(2))];
}
writeFileSync('src/data/star-kelvin.json', JSON.stringify(kelvin) + '\n');
console.log(Object.keys(kelvin).length, 'temperatures from spectral type');
