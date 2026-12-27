// The things that have one plain answer to their own name, as [address, name, kind]. The search page reads this small list first,
// so that someone who types a name sees its card without waiting for the whole index (public/search-early.js).
import type { APIRoute } from 'astro';
import { searchEntries } from '../lib/search-entries';
import { rank, byThisName } from '../lib/search';

// pages that are not one thing, and those whose card is made from other pages' figures
const NOT = ['Page', 'Lesson', 'Glossary', 'Fact', 'Constellation', 'Star (catalogue)', 'Atlas landmark', 'Person', 'Mission'];

export const GET: APIRoute = async () => {
  const all = await searchEntries();
  const out: Record<string, [string, string, string]> = {};
  for (const e of all) {
    if (NOT.includes(e[1]) || e[2].includes('#')) continue;
    for (const name of [e[0], ...(e[7] || [])]) {
      const key = name.toLowerCase();
      // only where the search itself would give this thing one card, first
      if (!Object.hasOwn(out, key) && rank(all, key, 1)[0] === e && byThisName(all, key).filter((h) => !h[2].includes('#')).length <= 1) out[key] = [e[2], e[0], e[1]];
    }
  }
  return new Response(JSON.stringify(out), { headers: { 'content-type': 'application/json' } });
};
