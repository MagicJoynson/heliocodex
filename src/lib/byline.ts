/**
 * The line under a lesson's or a record's title that says who is behind the words and, where the data has one, a date.
 * One place, so the wording changes once. The wording is waiting for the company's approval (Alex has not signed it off).
 * A date is shown only when one is known: "Last checked" only for a check that really happened, else "Added" with the day the page first went in.
 */
export const BYLINE = {
  who: 'Written by the Heliocodex team',
  publisher: 'FALLINGHIPPO LIMITED',
  /** Where "how facts are checked" is explained. */
  policy: '/editorial',
  policyText: 'How we check facts',
} as const;

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** `2026-11-10` as "10 November 2026". */
export function longDay(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

export interface BylineDate { label: 'Added' | 'Last checked'; iso: string }

/** The date to show for a level: its own real check if there is one, else the day it was added. Never another level's date. */
export function levelDate(checked: Date | undefined, added: string | undefined): BylineDate | undefined {
  if (checked) return { label: 'Last checked', iso: checked.toISOString().slice(0, 10) };
  return added ? { label: 'Added', iso: added } : undefined;
}

/** The byline as HTML, for pages built from strings as well as Astro pages. `dateOnly` gives just the date, for a level inside a page that already has the full byline. */
export function bylineHtml(date?: BylineDate, dateOnly = false): string {
  const when = date ? `<span class="by-date"><time datetime="${date.iso}">${date.label} ${longDay(date.iso)}</time></span>` : '';
  if (dateOnly) return when ? `<p class="byline byline-date">${when}</p>` : '';
  return `<p class="byline"><span class="by-who">${BYLINE.who}, published by ${BYLINE.publisher}.</span> <a href="${BYLINE.policy}">${BYLINE.policyText}</a>${when ? ` ${when}` : ''}</p>`;
}
