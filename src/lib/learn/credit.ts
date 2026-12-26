import { creditOf, type Kind } from '../figcap';

/** The credit part of a picture caption, as plain text: what follows "Credit:", without the full stop. */
export const plainCredit = (c: string): string => c.replace(/<[^>]+>/g, '').replace(/^[\s\S]*?Credit:\s*/, '').replace(/\.$/, '').trim();

/** A sentence ends at a full stop and a capital, but not inside initials such as "H. Ford" or "C. R. O'Dell". */
const SENTENCE = /(?<!\b[A-Z])\.\s+(?=[A-Z])/;

/**
 * A credit that fits on one line, for a small picture on the home page.
 * A caption with a "Credit:" marker keeps its whole credit unless it is very long, and then only its first sentence,
 * with the licence put back if it stood in a later one.
 * A caption with no marker has no credit part, so its last sentence stands in for it.
 */
export function oneLineCredit(caption: string, max = 120): string {
  const plain = plainCredit(caption);
  if (/Credit:/.test(caption)) {
    if (plain.length <= max) return plain;
    const first = plain.split(SENTENCE)[0], licence = /\b(?:CC BY(?:-SA)? \d\.\d|CC0)\b/.exec(plain)?.[0];
    return licence && !first.includes(licence) ? `${first}, ${licence}` : first;
  }
  const parts = plain.split(SENTENCE).filter(Boolean);
  return (parts[parts.length - 1] ?? plain).replace(/\.$/, '');
}

/** What a caption says of its picture: its kind, the words for the kind, and the whole credit, licence included, as plain text. */
export function recordOf(caption: string): { kind: Kind; words: string; credit: string } | null {
  const own = /<b data-k="(\w+)"[^>]*>([\s\S]*?)<\/b>/.exec(caption);
  const credit = creditOf(caption)?.replace(/<[^>]+>/g, '').replace(/^\s*Credit:\s*/, '').replace(/\.\s*$/, '').trim();
  return own && credit ? { kind: own[1] as Kind, words: own[2], credit } : null;
}
