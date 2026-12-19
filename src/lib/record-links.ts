/**
 * Lessons and records point at each other. A record lists the lessons that explain it (deep-sky.ts `lessons`, and
 * lessonsAbout for worlds); this finds the other direction: the records a lesson names, so a lesson about black holes
 * leads to Messier 87 and a lesson about galaxies to Andromeda. Only pages that exist are offered, and only by a name the
 * lesson's own words use, so a link is never a guess.
 */
import { DEEP_SKY } from '../data/deep-sky';
import { PLANET_PAGES, outlineWorlds, nameOf } from './worlds';

export interface RecordLink { href: string; label: string; kind: string }
const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const count = (re: RegExp, t: string) => (t.match(re) ?? []).length;

/** The ways a lesson's text may name a deep-sky record: its name without "The", and its Messier number as "Messier 87" or "M87". */
export function namesOf(d: { name: string; m?: number }): RegExp {
  const parts = [esc(d.name.replace(/^The /, ''))];
  if (d.m) parts.push(`Messier ${d.m}`, `M ?${d.m}`);
  return new RegExp(`\\b(?:${parts.join('|')})(?![\\w-])`, 'g');
}

/** Records for one lesson: deep-sky records it names or that list it, then worlds named in its title or summary. */
export function recordsForLesson(l: { id: string; title: string; summary: string; text: string }, max = 6): RecordLink[] {
  const named = DEEP_SKY.map((d) => ({ d, n: count(namesOf(d), l.text + ' ' + l.title + ' ' + l.summary) }))
    .filter((x) => x.n > 0 || x.d.lessons.includes(l.id));
  // named in the text first (most often first), then the ones that list the lesson
  named.sort((a, b) => (b.n > 0 ? 1 : 0) - (a.n > 0 ? 1 : 0) || b.n - a.n);
  const out: RecordLink[] = named.map(({ d }) => ({ href: `/deep-sky/${d.id}`, label: d.name, kind: d.kind }));
  const head = `${l.title} ${l.summary}`;
  const worlds = [
    ...PLANET_PAGES.map((id) => ({ id, href: `/${id}`, kind: id === 'sun' ? 'Star' : 'Planet' })),
    ...outlineWorlds.map((b) => ({ id: b.id, href: `/worlds/${b.id}`, kind: 'World' })),
  ].flatMap((w) => {
    const plain = nameOf(w.id).replace(/^the /i, '');
    return count(new RegExp(`\\b${esc(plain)}\\b`, 'g'), head) > 0 ? [{ href: w.href, label: plain, kind: w.kind }] : [];
  });
  return [...out, ...worlds].slice(0, max);
}
