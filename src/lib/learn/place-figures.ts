/**
 * On a very wide screen a level's pictures sit beside its text. One that comes near the end has too little text left
 * to sit beside, and would leave a tall empty space under the last paragraph. So:
 * - pictures that end the level stand in a row of their own under the text (`end-figures`);
 * - one with a few paragraphs after it, but not enough, stays in the column of text (`in-text`).
 * Lengths are counted in words of text, as the page is built; only the wide layout uses the classes.
 */
const FIGURE = /<figure[\s>][\s\S]*?<\/figure>/g;
/** about how many words of text stand as tall as one picture and its caption, on the widest page */
const TALL = 290;

const wordsIn = (html: string) => html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
const withClass = (figure: string, name: string) => (/^<figure[^>]*\sclass="/.test(figure) ? figure.replace(/^(<figure[^>]*\sclass=")/, `$1${name} `) : figure.replace(/^<figure/, `<figure class="${name}"`));

export function placeFigures(html: string): string {
  const figures = [...html.matchAll(FIGURE)];
  if (!figures.length) return html;
  // the pictures with nothing but space after them (a drawing needs the whole width of the text to keep its lettering readable, so it never joins the row)
  let tail = html.trimEnd().length, first = figures.length;
  while (first > 0 && !figures[first - 1][0].includes('<svg') && html.slice(figures[first - 1].index + figures[first - 1][0].length, tail).trim() === '') { first--; tail = figures[first].index; }
  const last = figures.slice(first);
  const body = html.slice(0, last.length ? last[0].index : undefined);
  const total = wordsIn(body.replace(FIGURE, ' '));
  let filled = 0, out = '', at = 0; // filled: how far down the side column is taken
  for (const f of figures.slice(0, first)) {
    const start = Math.max(filled, wordsIn(body.slice(0, f.index).replace(FIGURE, ' ')));
    const beside = start + TALL <= total;
    if (beside) filled = start + TALL;
    out += body.slice(at, f.index) + (beside ? f[0] : withClass(f[0], 'in-text'));
    at = f.index + f[0].length;
  }
  out += body.slice(at);
  return last.length ? `${out}<div class="end-figures">${last.map((f) => f[0]).join('\n')}</div>` : out;
}
