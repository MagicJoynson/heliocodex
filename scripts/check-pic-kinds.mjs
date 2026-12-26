// A picture whose caption or credit speaks of filters, light the eye cannot see, or colours that were chosen must not
// be labelled simply "A photograph." Run after the build, over every page, so it holds wherever the label is kept.
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const BUILT = /infra-?red|ultraviolet|\bfilters?\b|X-rays?\b|colou?rs? (?:(?:were|are|was|is) )?(?:chosen|added|enhanced)|(?:chosen|enhanced|false) colou?r|colou?rs standing|(?:light (?:from|of)|glowing|glow of) (?:hydrogen|oxygen|nitrogen|sulphur)|(?:hydrogen|oxygen)[^.]{0,20}\((?:red|blue|green)\)/i;
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : e.name.endsWith('.html') ? [join(d, e.name)] : []));
const plain = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;|&#34;/g, '"').replace(/&amp;/g, '&');
const faults = [];
let seen = 0;
for (const file of walk(root)) {
  // captions kept in an attribute, for the picture viewer and the picture walls, are read as well
  const page = plain(readFileSync(file, 'utf8'));
  for (const m of page.matchAll(/<b data-k="photograph"[^>]*>A photograph\.?<\/b>([\s\S]*?)(?:<\/figcaption>|<\/p>|<\/div>|"[ >])/g)) {
    seen++;
    const words = m[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    // one filter and no colour is still an ordinary photograph
    if (BUILT.test(words) && !/in black and white/.test(words)) faults.push(`${file.slice(root.length)}: ${words.slice(0, 160)}`);
  }
}
if (seen < 100) faults.push(`only ${seen} labelled photographs found: the pages have changed and this check has not`);
if (faults.length) { console.error('Labelled simply "A photograph.", though the words beside it say how the colours were made:\n' + faults.join('\n')); process.exit(1); }
console.log(`Picture kinds: ${seen} plain photograph labels read, none beside words about filters or chosen colours.`);
