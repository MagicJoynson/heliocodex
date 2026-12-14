/** The credit part of a picture caption, as plain text: what follows "Credit:", without the full stop. */
export const plainCredit = (c: string): string => c.replace(/<[^>]+>/g, '').replace(/^[\s\S]*?Credit:\s*/, '').replace(/\.$/, '').trim();

/** A sentence ends at a full stop and a capital, but not inside initials such as "H. Ford" or "C. R. O'Dell". */
const SENTENCE = /(?<!\b[A-Z])\.\s+(?=[A-Z])/;

/**
 * A credit that fits on one line, for a small picture on the home page.
 * A caption with a "Credit:" marker keeps its whole credit unless it is very long, and then only its first sentence.
 * A caption with no marker has no credit part, so its last sentence stands in for it.
 */
export function oneLineCredit(caption: string, max = 120): string {
  const plain = plainCredit(caption);
  if (/Credit:/.test(caption)) return plain.length > max ? plain.split(SENTENCE)[0] : plain;
  const parts = plain.split(SENTENCE).filter(Boolean);
  return (parts[parts.length - 1] ?? plain).replace(/\.$/, '');
}
