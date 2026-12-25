// The page's own picture. A lesson says which is its own (much of its art is drawn by script); on other pages it is
// the first photograph, leaving out the pictures that lead on to other pages.
export function ownImage(page: Element): string | undefined {
  const said = page.querySelector('[data-own-cover]')?.getAttribute('data-own-cover');
  if (said !== null && said !== undefined) return said || undefined;
  return [...page.querySelectorAll('img')].filter((i) => !i.closest('.next, .lesson-end, nav, aside'))
    .map((i) => i.getAttribute('src') ?? '').find((s) => /^\/img\/(?!video)[^$]+$/.test(s));
}

// The picture a page of ours opens with, read from the page itself, so a list can show it without a second record of
// which picture belongs where. A page with no photograph of its own (a star) gives the colour of its light instead.
export async function pagePicture(url: string): Promise<{ src?: string; light?: string } | null> {
  const r = await fetch(url).catch(() => null);
  if (!r?.ok) return null;
  const page = new DOMParser().parseFromString(await r.text(), 'text/html').querySelector('main');
  if (!page) return null;
  const src = ownImage(page);
  return src ? { src } : { light: page.querySelector('.swatches i')?.getAttribute('style')?.match(/rgb\([\d,]+\)/)?.[0] ?? '#fff4dd' };
}
