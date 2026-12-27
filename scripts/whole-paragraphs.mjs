// On a wide window the words under a heading stand in two columns. A paragraph kept whole reads better than one cut between them,
// but where one paragraph is most of the text, keeping it whole leaves the other column nearly empty. No style rule can tell the two apart,
// so this sorts the blocks of words, and reading.css and own-way.css do the rest:
//   "whole"  its paragraphs fit both columns evenly, so none is cut
//   "one"    they do not, and none is long enough to cut well: one wider column
//   neither  one long paragraph runs on into the second column
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const LEAD = 45; // the space after a paragraph and its short last line, counted as letters
const MOST = .6; // the longer column may hold this share of the text
const LONG = 520; // letters: seven lines of a column, so that three or more stand on each side of the cut
const files = readdirSync('dist', { recursive: true }).filter((f) => f.endsWith('.html'));
const words = (h) => h.replace(/<(script|style|annotation)\b[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, '').replace(/&[#\w]+;/g, '.').replace(/\s+/g, ' ').trim().length;
let whole = 0, one = 0, cut = 0;
for (const f of files) {
  const path = `dist/${f}`, html = readFileSync(path, 'utf8');
  let out = '', from = 0;
  for (const m of html.matchAll(/<div class="(prose|own-words)"/g)) {
    const start = html.indexOf('>', m.index) + 1;
    let depth = 1, end = start;
    for (const t of html.slice(start).matchAll(/<(\/?)div\b/g)) { depth += t[1] ? -1 : 1; if (!depth) { end = start + t.index; break; } }
    const all = html.slice(start, end), inside = all.replace(/<div class="by-foot">.*?<\/div>/s, ''); // who wrote it, shown on some pages only
    // the height of a picture, a table or a formula is not known here
    if (/<(figure|table|svg|img|details|math|button|div)\b/.test(inside)) continue;
    const sizes = [...inside.matchAll(/<(p|li)\b[^>]*>([\s\S]*?)<\/\1>/g)].map((p) => words(p[2])).filter(Boolean).map((n) => n + LEAD);
    if (!sizes.length || (all.match(/<\/(p|li|h3|h4|dl)>/g) ?? []).length < 2) continue; // a lone paragraph has one column already
    const total = sizes.reduce((a, b) => a + b);
    let sum = 0, best = 1;
    for (const n of sizes) { sum += n; best = Math.min(best, Math.max(sum, total - sum) / total); }
    const says = best <= MOST ? 'whole' : Math.max(...sizes) - LEAD < LONG ? 'one' : '';
    if (!says) { cut++; continue; }
    if (says === 'one') one++; else whole++;
    const at = m.index + m[0].length - 1;
    out += html.slice(from, at) + ` ${says}`; from = at;
  }
  if (from) writeFileSync(path, out + html.slice(from));
}
console.log(`whole-paragraphs: ${whole} blocks of words with whole paragraphs in two columns, ${one} in one, ${cut} with a long paragraph that runs on`);
