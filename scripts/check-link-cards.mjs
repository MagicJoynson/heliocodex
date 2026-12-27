// What a page shows when somebody sends its link, for every world, galaxy, nebula, cluster, spacecraft and telescope, and every star that
// opens on a picture. Run after the build. It fails if
// - the picture is the plain site card, is missing, is over 350 kB, or its record gives no kind or no maker;
// - the picture was made from a file whose kind or credit has since changed on the site;
// - the words are missing, too long to be shown whole, only a measurement, or tied to the day they were written;
// - any page loads a link picture itself, instead of only naming it for the link.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';

const run = (cmd, args) => execFileSync(cmd, args, { encoding: 'utf8', maxBuffer: 1 << 26 });
run('npx', ['rolldown', 'scripts/link-list.ts', '--file', 'node_modules/.cache/link-list.mjs', '--platform', 'node', '--log-level', 'silent']);
const cards = JSON.parse(run('node', ['node_modules/.cache/link-list.mjs'])), made = JSON.parse(readFileSync('src/data/share-images.json', 'utf8'));
const plain = (s) => s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const faults = [], said = new Map();
for (const c of cards) {
  const bad = (why) => faults.push(`${c.path}: ${why}`), m = made[c.path], page = readFileSync(`dist${c.path}.html`, 'utf8');
  const meta = (k) => plain(new RegExp(`<meta (?:property|name)="${k}" content="([^"]*)"`).exec(page)?.[1] ?? '');
  if (!m) { bad('no link picture; run scripts/build-link-pictures.mjs'); continue; }
  if (!meta('og:image').endsWith(m.src)) bad(`the link shows ${meta('og:image')}`);
  if (!existsSync(`dist${m.src}`)) bad(`${m.src} is missing`);
  else if (statSync(`dist${m.src}`).size > 350e3) bad(`${m.src} is over 350 kB`);
  if (!m.kind || !m.credit) bad('no kind or no maker lettered in');
  // the drawn-sky pages may show their photograph alone, with that photograph's own credit
  else if (!c.drawn && m.credit !== c.credit && !c.photo?.caption.includes(m.credit)) bad(`made with the credit "${m.credit}", and the page now says "${c.credit}"; make it again`);
  else if (!c.drawn && m.kind !== c.kindSays && !c.photo?.caption.includes(m.kind)) bad(`made as "${m.kind}", and the page now says "${c.kindSays}"; make it again`);
  if (c.drawn && !/drawing|diagram/i.test(m.kind)) bad('a drawing that does not say so');
  if (!m.alt) bad('no description of the picture');
  const words = meta('description');
  if (words !== meta('og:description')) bad('the link and the search result say different things');
  if (words.length < 40 || words.length > 165) bad(`${words.length} characters of words`);
  if (/\b(now|tonight|today|currently|this (year|month|week)|at the moment|recently)\b/i.test(words)) bad(`words that will date: ${words}`);
  // nothing but a kind and figures: "Vega is a white star in Lyra. It is 25 light years away."
  const left = words.split(/(?<=[.!?])\s+/).filter((s) => !/^(It is|It lies|.{2,30} is an? [^.]{3,60}\bin\b)[^.]*(light years|km|constellation|away)[^,;:]*\.$/.test(s) && !/^About [\d,.]+ [^,;:]*(across|away)\.$/.test(s));
  if (!left.length) bad(`only a measurement: ${words}`);
  if (said.has(words)) bad(`the same words as ${said.get(words)}`); said.set(words, c.path);
}
const pages = readdirSync('dist', { recursive: true }).filter((f) => f.endsWith('.html'));
for (const f of pages) {
  const body = readFileSync(`dist/${f}`, 'utf8').replace(/<meta [^>]*>/g, '').replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '');
  if (body.includes('/img/share/')) faults.push(`${f}: the page itself loads a link picture`);
}
if (cards.length < 230) faults.push(`only ${cards.length} pages looked at`);
if (faults.length) { console.error(`${faults.length} link faults:\n${faults.join('\n')}`); process.exit(1); }
console.log(`Links: ${cards.length} pages have a picture with its maker lettered in, and words worth reading; none of ${pages.length} pages loads one itself.`);
