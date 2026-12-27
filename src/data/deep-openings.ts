// The plainer galaxy, nebula and cluster pages open on their own photograph beside the object's place in the sky (scripts/build-deep-openings.py).
import type { DeepSky } from './deep-sky';
import type { OpenPhoto } from './open-photos';
import MADE from './deep-openings.json';

type Made = { kind: 'open' | 'globular' | 'galaxy'; moons?: number; dark?: boolean; wide: unknown; tall: unknown };
const made = MADE as unknown as Record<string, Made>;

// how wide a round of sky is beside the full Moon (31 minutes of arc across on average), in words
const beside = (n: number) => {
  if (n > 1.5) return 'about twice as wide as the full Moon looks';
  if (n > .97) return 'as wide as the full Moon looks';
  if (n > .85) return 'a little less wide than the full Moon looks';
  const [, words] = [[.7, 'about three quarters'], [.63, 'about two thirds'], [.5, 'a little over half'], [.3, 'about a third'], [.25, 'a little over a quarter'], [0, 'about a fifth']].find(([at]) => n >= (at as number))!;
  return `${words} as wide as the full Moon looks`;
};

/** the opening for a page, or nothing where it has a large photograph of its own */
export function deepOpening(d: DeepSky): OpenPhoto | undefined {
  const m = made[d.id];
  if (!m) return;
  const open = m.kind === 'open', where = d.constellation.split(' and ')[0];
  // the page's own caption: what kind of picture it is, what it shows, and who made it
  const [, kind, kindSays, shows, by] = d.photo.caption.match(/^<b data-k="(\w+)">(.*?)<\/b>\s*(.*?)\s*Credit: (.*?)\.?$/s) ?? [];
  if (!by) throw new Error(`No kind or credit in the caption of ${d.id}`);
  const licence = by.match(/CC BY(-SA)? [\d.]+/)?.[0] ?? '';
  const credit = by.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/[.,]?\s*CC BY(-SA)? [\d.]+.*$/, '');
  // the maker's own page for the picture, from the page's list of sources
  const at = /NOIRLab/.test(by) ? 'noirlab.edu' : /^ESO/.test(by) ? 'eso.org' : 'esahubble.org';
  const source = d.sources.find((s) => s.url.includes(`${at}/`) && s.url.includes('/images/'));
  if (!source) throw new Error(`No page for the photograph of ${d.id}`);
  return {
    width: 2560, height: 1240, tallWidth: 1170, tallHeight: 1330, widest: 2.4, under: .16, at: '50% 0', shade: .4, middle: open ? [.715, .45] : [.76, .5],
    alt: `${open ? 'A dark sky full of stars with a small ring round one spot, and two lines from it to a large circle that holds a photograph.' : 'A photograph, with a small ring on a patch of drawn sky beside it.'} In the photograph: ${d.photo.alt.charAt(0).toLowerCase()}${d.photo.alt.slice(1)}`,
    kind: 'composite', kindSays: open ? 'The sky drawn from star records, with a photograph in the circle.' : `${kindSays.replace(/\.$/, '')}, beside a drawn sky.`,
    caption: open
      ? `The ring marks ${d.name.replace(/^The /, 'the ')} in ${where}. The circle shows a round of sky ${beside(m.moons!)}.`
      : `${shows.replace(/,? (cropped and )?(cut down|reduced) in size/, '')} The small ring marks its place in ${where}.`,
    credit: licence ? `${credit}, ${licence}` : credit, source: source.url, licenceRead: '2026-12-24',
    how: `The stars are from the HYG catalogue, at their true places, brightness and colour. The glow of the Milky Way is a panorama by ESO and S. Brunier (CC BY 4.0) with its stars taken out. ${open
      ? 'We cut the photograph to a circle and darkened its sky. NOIRLab says how much sky the whole photograph covers, and the full Moon is about 31 minutes of arc across.'
      : `We cut the photograph to fit${m.kind === 'galaxy' ? `${m.dark ? ', darkened its sky' : ''} and let its edge fade into the drawn sky` : ''}. It is far larger here than the round of sky, so the two are not to one scale.`} What it takes to see it follows from its brightness, by one rule for every page.`,
    over: m,
  };
}
