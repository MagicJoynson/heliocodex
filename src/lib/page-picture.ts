// For search's card, which has the best match's page open: that page's own picture. A lesson says which is its own (much of its art is drawn by script); on other pages it is
// the first photograph, leaving out the pictures that lead on to other pages.
export function ownImage(page: Element): string | undefined {
  const said = page.querySelector('[data-own-cover]')?.getAttribute('data-own-cover');
  if (said !== null && said !== undefined) return said || undefined;
  return [...page.querySelectorAll('img')].filter((i) => !i.closest('.next, .lesson-end, nav, aside'))
    .map((i) => i.getAttribute('src') ?? '').find((s) => /^\/img\/(?!video)[^$]+$/.test(s));
}

// The pictures of the pages that can be saved, from one list made when the site is built (scripts/page-pictures.mjs).
// It is the same for every reader, so showing a list of saved pages asks for none of those pages.
let list: Promise<Record<string, string>> | null = null;
export const pagePictures = (): Promise<Record<string, string>> => (list ??= fetch('/pictures.json').then((r) => (r.ok ? (r.json() as Promise<Record<string, string>>) : {})).catch((): Record<string, string> => ({})));
