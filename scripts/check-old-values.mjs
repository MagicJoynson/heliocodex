// A figure we have corrected must be gone everywhere. This reads every built page,
// script and data file and fails if an old value or old wording has come back.
// The Corrections page is left out, because it quotes what we used to say.
// When you correct a fact, add the old wording here. Keep each pattern narrow.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const OLD = [
  [/predict a dip of 1\.38|about 360 kg/, 'the Moon’s bulge and tide figures'],
  [/10\.4 \\times M\^/, 'the old formula'],
  [/7 hours 50 minutes in December/, 'the old December day length'],
  [/Payne[^.]{0,120}1920s to the 1960s/, 'Cecilia Payne-Gaposchkin’s dates'],
  [/aerials?[^.]{0,80}each in two parts/i, 'the aerials'],
  [/RS Puppis[^.]{0,160}\b6,500\b/, 'the distance of RS Puppis'],
  [/tens of thousands of years to a million\b/, 'the old age range'],
  [/63, give or take 12/, 'the old expansion figure'],
  [/(until|off) (the year )?1758\b/i, 'Halley’s return'],
  [/few dozen times as much light/, 'the old brightness comparison'],
  [/almost five times (the|as much) light/, 'the old Cepheid brightness'],
  [/Hipparchus[^.]{0,120}\bsixth magnitude/, 'the Hipparchus magnitudes'],
  [/\b4,476\b[^.]{0,60}planet|\b763 hot\b/, 'the old planet counts'],
  [/(Spitzer|55 Cancri)[^.]{0,200}\b80 hours\b/, 'the Spitzer observing time'],
  [/NGC 1132[^.]{0,120}\bprobably\b/, 'NGC 1132'],
  [/62 to 75 million/, 'the old age range'],
  [/\b269 of them\b|\b267 of Saturn/, 'the old moon counts'],
  [/1\.8 billion stars[^.]{0,80}2014 to 2025|2014 to 2025[^.]{0,80}1\.8 billion stars/, 'the Gaia count'],
  [/does not send back a radar echo/, 'the radar wording'],
  [/one part in 160\b|160 times (brighter|fainter|in brightness)(?![^.]{0,40}(Sun|core))|magnitudes? 3\.5 (and|to) 9\b/, 'Mira’s range'],
  [/\bMira\b[^.]{0,120}\b(160|200) times(?! as wide)/, 'Mira’s range'],
  [/fall apart in water/, 'silicon and water'],
  [/half a metre in the level before/, 'the tide gauge'],
  [/few hundred asteroids are more than 100 km/i, 'large asteroids'],
  [/\b43,238 (near|known|objects)/i, 'the count of near-Earth objects'],
  [/twelve days in open space/i, 'water bears in space'],
  [/679 to 800 MHz/, 'the old frequency band'],
  [/de Elía and others|Lion and others 2015|Kirsch and others, The Pulsar|Kramer and others, Strong-field/, 'authors on a source label'],
];

const files = readdirSync('dist', { recursive: true })
  .filter((f) => /\.(html|js|json|svg|xml|txt)$/.test(f) && !/(^|\/)corrections([./]|$)/.test(f));
const bad = [];
for (const f of files) {
  const text = readFileSync(join('dist', f), 'utf8').replace(/&#8288;|⁠/g, '').replace(/\s+/g, ' ');
  for (const [re, what] of OLD) {
    const m = text.match(re);
    if (m) bad.push(`${f}: ${what}: "${text.slice(Math.max(0, m.index - 60), m.index + m[0].length + 40)}"`);
  }
}
if (files.length < 500) bad.push(`only ${files.length} files read: build first`);
if (bad.length) {
  console.error(bad.join('\n'));
  process.exit(1);
}
console.log(`check:old-values: ${files.length} built files, ${OLD.length} old values, none found`);
