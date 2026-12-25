/**
 * On a very wide screen each photograph of a level stands in the right-hand margin, level with the paragraph that talks
 * about it. Only where it is drawn changes: the page keeps its order, so phones, screen readers and print are as before.
 * A picture that could not stand within a paragraph of its text, or would meet another, stays in the column.
 * `data-beside="words from the paragraph"` on the <img>, or on the <figure> of a drawing, names the paragraph where the
 * choice by shared words is wrong.
 */
const WIDE = 'screen and (min-width: 1700px)';
const TEXT = 'p, ul, ol, h3, .table-scroll';
const NARROWEST = 300, WIDEST = 560, SMALLER = 380, GAP = 28;
// a picture is never drawn wider than its file, a tall one is held to this height, and it may hang past the end of the text by this much before other ways are tried
const TALLEST = 620, HANG = 140;

const words = (s: string) => new Set(s.toLowerCase().match(/[\p{L}\d-]{5,}/gu) ?? []);

/** the paragraph a picture belongs to: the one named; else, for one inside the text, its neighbour that shares more of its words; else, for one that ends the level, the best of all */
function anchorFor(figure: HTMLElement, blocks: HTMLElement[]): HTMLElement | undefined {
  const named = figure.dataset.beside ?? figure.querySelector<HTMLElement>('img')?.dataset.beside;
  if (named) return blocks.find((b) => b.textContent!.includes(named));
  const about = words(`${figure.querySelector('img')?.alt ?? figure.querySelector('svg')?.getAttribute('aria-label') ?? ''} ${figure.querySelector('figcaption')?.textContent ?? ''}`);
  const seen = blocks.map((b) => words(b.textContent!));
  // a word found in many paragraphs says little about which one is meant
  const score = (i: number) => [...about].reduce((n, w) => n + (seen[i].has(w) ? 1 / seen.filter((s) => s.has(w)).length : 0), 0);
  if (figure.parentElement!.classList.contains('end-figures')) return blocks.map((b, i) => ({ b, s: score(i) })).sort((x, y) => y.s - x.s)[0]?.b;
  const next = blocks.findIndex((b) => figure.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
  const before = (next < 0 ? blocks.length : next) - 1;
  if (before < 0) return blocks[next];
  // the paragraph after it counts only when nothing else stands between, and it says clearly more about the picture
  return next >= 0 && figure.nextElementSibling === blocks[next] && score(next) > score(before) * 1.2 ? blocks[next] : blocks[before];
}

export function marginFigures(prose: HTMLElement): void {
  const figures = [...prose.querySelectorAll<HTMLElement>('figure.photo:not(.print)')];
  // a film stays in the column, its caption beside it (lesson.css), and the photographs keep clear of that
  const films = [...prose.querySelectorAll<HTMLElement>(':scope > figure.video')];
  if (!figures.length) return;
  const wide = matchMedia(WIDE);
  const clear = () => {
    prose.style.minHeight = '';
    for (const f of figures) { f.classList.remove('in-margin'); f.style.top = f.style.width = ''; }
  };
  const place = () => {
    clear();
    if (!wide.matches) return;
    const blocks = [...prose.querySelectorAll<HTMLElement>(`:scope > :is(${TEXT})`)];
    const column = blocks.find((b) => b.tagName === 'P');
    if (!column) return;
    const room = prose.clientWidth - column.offsetWidth - 64;
    if (room < NARROWEST) return;
    // at full width first; if that leaves one behind, all a little smaller may make room for it
    const all = figures.map((figure) => ({ figure, at: anchorFor(figure, blocks) })).filter((c) => c.at);
    const full = arrange(all, blocks, column, Math.min(room, WIDEST));
    if (full < all.length && room > SMALLER && arrange(all, blocks, column, SMALLER) <= full) arrange(all, blocks, column, Math.min(room, WIDEST));
  };
  /** places what it can at this width, and says how many */
  const arrange = (all: { figure: HTMLElement; at?: HTMLElement }[], blocks: HTMLElement[], column: HTMLElement, width: number): number => {
    prose.style.minHeight = '';
    let chosen = all;
    // a picture sent back to the column moves the paragraphs below it, so go round again until none is
    for (;;) {
      for (const f of figures) { const on = chosen.some((c) => c.figure === f); f.classList.toggle('in-margin', on); f.style.width = on ? `${width}px` : ''; f.style.top = ''; }
      const origin = prose.getBoundingClientRect().top;
      const span = (el: Element) => { const r = el.getBoundingClientRect(); return { top: r.top - origin, bottom: r.bottom - origin }; };
      // drawings that already float in the margin keep their places
      const taken = [...prose.querySelectorAll(':scope > figure:not(.in-margin)')].filter((f) => getComputedStyle(f).float === 'right').map(span);
      for (const f of films) { const c = f.querySelector('figcaption'); if (c && c.getBoundingClientRect().left > f.getBoundingClientRect().left + column.offsetWidth) taken.push(span(c)); }
      // so does a closing picture that stays in the column, with its caption beside it
      for (const f of prose.querySelectorAll(':scope > .end-figures > figure:not(.in-margin)')) taken.push(span(f));
      const textEnd = Math.max(...blocks.map((b) => span(b).bottom));
      let dropped: HTMLElement | undefined, end = 0;
      for (const { figure, at } of [...chosen].sort((x, y) => span(x.at!).top - span(y.at!).top)) {
        const own = span(at!);
        const i = blocks.indexOf(at!);
        const earliest = span(blocks[Math.max(0, i - 1)]).top, latest = span(blocks[Math.min(blocks.length - 1, i + 1)]).bottom;
        // the first gap from the paragraph down that holds the picture, at full width or else a little smaller
        let top = 0, height = 0;
        const img = figure.querySelector('img');
        const shape = img && Number(img.getAttribute('width')) / Number(img.getAttribute('height'));
        const widest = shape ? Math.max(NARROWEST, Math.min(width, Math.round(TALLEST * shape), /\.svg/.test(img!.src) ? width : Number(img!.getAttribute('width')))) : width;
        for (const size of [widest, Math.min(widest, SMALLER)]) {
          figure.style.width = `${size}px`;
          height = figure.offsetHeight;
          // one that would hang past the end of the text is lifted, but by no more than a paragraph
          top = own.top + height > textEnd ? Math.max(earliest, textEnd - height) : own.top;
          for (const t of taken.sort((a, b) => a.top - b.top)) if (top < t.bottom + GAP && top + height + GAP > t.top) top = t.bottom + GAP;
          if (top <= latest && top + height <= textEnd + HANG) break;
        }
        // one that would still hang far below the text goes back to the column, which makes the text longer for the rest
        if (top > latest || top + height > textEnd + 2 * HANG) { dropped = figure; break; }
        figure.style.top = `${top}px`;
        taken.push({ top, bottom: top + height });
        end = Math.max(end, top + height);
      }
      if (!dropped) { if (end > textEnd) prose.style.minHeight = `${Math.ceil(end)}px`; return chosen.length; }
      chosen = chosen.filter((c) => c.figure !== dropped);
    }
  };
  let pending = 0;
  const later = () => { cancelAnimationFrame(pending); pending = requestAnimationFrame(place); };
  // The text is held back until the pictures have their places (lesson.css), so nothing moves under a reader's eyes. If it
  // was shown before this ran, on a very slow line, the pictures are left where they are until the window changes.
  const late = wide.matches && getComputedStyle(prose).visibility === 'visible' && performance.now() > 3800;
  if (!late) { place(); document.fonts.ready.then(place); }
  prose.dataset.placed = '';
  if (films.length) { const sizes = new ResizeObserver(() => { if (!late) later(); }); for (const f of films) sizes.observe(f); }
  addEventListener('resize', later);
  addEventListener('beforeprint', clear);
  addEventListener('afterprint', place);
}
