import manifest from '../data/share-images.json';

interface Share { src: string; alt: string }

/** The link-preview picture for a page, where it opens with a photograph that may be reused; otherwise the site card.
 *  Made by scripts/build-link-pictures.mjs, with the credit lettered in, or for lessons and planets by
 *  scripts/build-share-images.py from the page's own opening picture, whose credit is on the page. No page loads one itself. */
export function shareFor(path: string, site: URL | string | undefined): { src: string; alt: string; own: boolean } {
  const hit = (manifest as Record<string, Share>)[path.replace(/\/$/, '') || '/'];
  const base = site ?? 'https://heliocodex.com';
  return hit
    ? { src: new URL(hit.src, base).toString(), alt: hit.alt, own: true }
    : { src: new URL('/brand/heliocodex-social-card-1200x630.png', base).toString(), alt: 'Heliocodex: an amber Sun with a small dark world crossing it', own: false };
}
