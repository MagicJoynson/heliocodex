// Every count of the stars the eye can see comes from public/data/stars.bin. This fails when a sentence that quotes
// one no longer matches the file.
import { readFileSync } from 'node:fs';

const bin = readFileSync('public/data/stars.bin');
const all = bin.length / 20;
let toSix = 0;
for (let i = 0; i < all; i++) if (bin.readFloatLE(i * 20 + 12) <= 6) toSix++;
const about = (Math.round(all / 100) * 100).toLocaleString('en-GB');
const sentences = {
  'src/content/facts/beyond.yaml': [`about ${about} stars are bright enough to see without a telescope`],
  'src/content/lessons/what-a-star-is/first-look.md': [`there are about ${about} over the whole sky`],
  'src/content/lessons/the-stars-you-can-see/how-it-works.md': [`holds ${toSix.toLocaleString('en-GB')} stars of magnitude 6 or brighter`, `to 6.5, and the count is about ${about}`],
  'src/content/legal/licences.md': [`The ${about} or so bright stars behind each planet scene`],
};
const wrong = [];
for (const [file, wanted] of Object.entries(sentences)) {
  const text = readFileSync(file, 'utf8');
  for (const s of wanted) if (!text.includes(s)) wrong.push(`${file}: should say "${s}"`);
}
if (wrong.length) { console.error(wrong.join('\n')); process.exit(1); }
console.log(`Star counts match the star file: ${all} to magnitude 6.5, ${toSix} to magnitude 6.`);
