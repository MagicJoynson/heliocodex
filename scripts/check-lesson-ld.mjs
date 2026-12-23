// After the build: every lesson page (and deeper-level page) must carry complete structured data (HR-020):
// an author, a publication date and a modified date that are real days in the right order, a picture at a full address, and a reading time.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
const dist = resolve(import.meta.dirname, '..', 'dist', 'learn'), problems = [];
let pages = 0;
const pagesIn = (id) => [resolve(dist, `${id}.html`), ...(existsSync(resolve(dist, id)) ? readdirSync(resolve(dist, id)).filter((f) => f.endsWith('.html')).map((f) => resolve(dist, id, f)) : [])].filter((f) => existsSync(f));
const lessons = readdirSync(resolve(import.meta.dirname, '..', 'src/content/lessons'));
const day = /^\d{4}-\d{2}-\d{2}$/;
for (const id of lessons) for (const file of pagesIn(id)) {
  const html = readFileSync(file, 'utf8'), at = file.slice(dist.length + 1).replace(/\.html$/, '');
  const m = /<script type="application\/ld\+json">([^<]*)<\/script>/.exec(html);
  if (!m) { problems.push(`${at}: no structured data`); continue; }
  let d; try { d = JSON.parse(m[1]); } catch { problems.push(`${at}: structured data is not valid JSON`); continue; }
  pages++;
  const t = Array.isArray(d['@type']) ? d['@type'] : [d['@type']];
  if (!t.includes('Article') || !t.includes('LearningResource')) problems.push(`${at}: type is not Article and LearningResource`);
  if (!d.author?.name) problems.push(`${at}: no author`);
  if (!day.test(d.datePublished ?? '') || !day.test(d.dateModified ?? '')) problems.push(`${at}: dates are missing or not YYYY-MM-DD`);
  else if (d.dateModified < d.datePublished) problems.push(`${at}: modified before published`);
  if (!/^https:\/\/heliocodex\.com\/.+\.(png|jpg|webp)$/.test(d.image?.[0] ?? '')) problems.push(`${at}: picture is not a full address on the site`);
  if (!/^PT\d+M$/.test(d.timeRequired ?? '')) problems.push(`${at}: no reading time`);
  for (const k of ['educationalLevel', 'teaches', 'headline', 'description']) if (!d[k]) problems.push(`${at}: no ${k}`);
}
// every deeper level opens with a photograph beside its title, and no two levels of a lesson open with the same one
const opening = new Map();
for (const l of lessons) for (const level of ['how-it-works', 'the-physics', 'the-frontier']) {
  const file = resolve(dist, l, `${level}.html`);
  if (!existsSync(file)) continue;
  const src = /class="lead-pic[^>]*>\s*<figure[\s\S]*?<img[^>]*?src="([^"]+)"/.exec(readFileSync(file, 'utf8'))?.[1];
  if (!src) problems.push(`/learn/${l}/${level}: opens without a photograph (name one in src/data/level-openings.json)`);
  else if (opening.has(`${l} ${src}`)) problems.push(`/learn/${l}/${level}: opens with the same photograph as ${opening.get(`${l} ${src}`)}`);
  else opening.set(`${l} ${src}`, level);
}
console.log(`Lesson structured data: ${pages} pages checked.`);
if (pages < lessons.length) problems.push(`only ${pages} pages found for ${lessons.length} lessons`);
if (problems.length) { console.error(`\n${problems.length} problem${problems.length > 1 ? 's' : ''}:\n- ${problems.slice(0, 40).join('\n- ')}`); process.exit(1); }
console.log('Lesson structured data OK.');
