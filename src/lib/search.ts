/** The header and home-page search: loads /search.json once, ranks matches, and drives the result list from the keyboard. */
/** [title, kind, page, other names, hidden text, the 3D id, ids of lessons about it, what people call it (data/common-names.ts)] */
export type Entry = [string, string, string, string?, string?, string?, string?, string[]?, string?]; // the last, for a named star: constellation;magnitude;B−V;stars like it
let index: Promise<Entry[]> | null = null;
export const loadIndex = () => (index ??= fetch('/search.json').then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<Entry[]>; }).catch((e) => { index = null; throw e; }));

// a Greek letter typed for a star's Bayer name ("α Centauri") reads as its name ("alpha centauri")
const GREEK: Record<string, string> = { α: 'alpha', β: 'beta', γ: 'gamma', δ: 'delta', ε: 'epsilon', ζ: 'zeta', η: 'eta', θ: 'theta', ι: 'iota', κ: 'kappa', λ: 'lambda', μ: 'mu', ν: 'nu', ξ: 'xi', ο: 'omicron', π: 'pi', ρ: 'rho', σ: 'sigma', τ: 'tau', υ: 'upsilon', φ: 'phi', χ: 'chi', ψ: 'psi', ω: 'omega' };
const norm = (s: string) => s.toLowerCase().replace(/[α-ω]/g, (c) => GREEK[c] ?? c).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, '');
const KIND_RANK: Record<string, number> = { Planet: 0, Star: 2, Page: 1, Constellation: 2, Telescope: 2, Glossary: 3, Lesson: 3, 'Star (catalogue)': 6 };
const kindRank = (k: string) => KIND_RANK[k] ?? (k.startsWith('Moon') || k === 'Dwarf planet' ? 1 : k === 'Asteroid' || k === 'Comet' ? 2 : 4);

/** Edit distance that counts a swapped pair of letters as one slip (optimal string alignment). Gives up past `cap`. */
export function slips(a: string, b: string, cap = 3): number {
  if (Math.abs(a.length - b.length) > cap) return cap + 1;
  let prev2: number[] = [], prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      let d = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d = Math.min(d, prev2[j - 2] + 1);
      cur[j] = d;
      if (d < rowMin) rowMin = d;
    }
    if (rowMin > cap) return cap + 1;
    prev2 = prev; prev = cur;
  }
  return prev[b.length];
}

/** How many slips a typed word may have: none for very short words, one up to five letters, two beyond that. */
const allowed = (len: number) => (len < 4 ? 0 : len < 6 ? 1 : 2);

/** The closest a typed word comes to a name's words, as slips: against each whole word, and against its opening letters while still typing. */
function fuzzy(q: string, words: string[]): number {
  const max = allowed(q.length);
  if (!max) return Infinity;
  let best = Infinity;
  for (const w of words) {
    if (w.length < 3) continue;
    let d = slips(q, w, max);
    if (d > max && w.length > q.length) d = Math.min(d, slips(q, w.slice(0, q.length), max) + 1);
    if (d < best) best = d;
  }
  return best <= max ? best : Infinity;
}

/** The hidden text of an entry: the questions it answers, then the words of its summary. */
function splitText(raw?: string): { asks?: string[]; askWords?: string[]; textWords?: string[] } {
  if (!raw) return {};
  const cut = raw.indexOf('||');
  const asks = (cut < 0 ? '' : raw.slice(0, cut)).split('|').map((a) => norm(a).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim()).filter(Boolean);
  const words = (t: string) => [...new Set(norm(t).split(/[^a-z0-9]+/).filter((w) => w.length > 2))];
  return { asks, askWords: words(asks.join(' ')), textWords: words(cut < 0 ? raw : raw.slice(cut + 2)) };
}

/** Names split into words once, so each keystroke only compares. */
type Prepared = { name: string; also: string; called: string[]; nameWords: string[]; alsoWords: string[]; words: string[]; joined: string; asks?: string[]; askWords?: string[]; textWords?: string[] };
const prepared = new WeakMap<Entry[], Prepared[]>();
function prepare(all: Entry[]): Prepared[] {
  let p = prepared.get(all);
  if (!p) {
    p = all.map((e) => {
      // A fact's heading is only its opening words, so typing "Venus" must not bring up every fact that begins with it: a fact is found by its text alone.
      const name = e[1] === 'Fact' ? '' : norm(e[0]), also = e[3] ? norm(e[3]) : '';
      const nameWords = name.split(/[\s-]+/), alsoWords = also ? also.split(/\s+/) : [];
      return { name, also, called: e[7] || [], nameWords, alsoWords, words: [...nameWords, ...alsoWords], joined: name.replace(/[\s-]+/g, ''), ...splitText(e[4]) };
    });
    prepared.set(all, p);
  }
  return p;
}

/** Slips for a whole query against one name: each typed word must be a start of, or a slip away from, one of the name's words;
 *  a query typed as one word ("blackhole") may also be a slip away from the joined name. */
function nearness(tokens: string[], e: Prepared): number {
  let total = 0;
  for (const t of tokens) {
    if (e.words.some((w) => w.startsWith(t))) continue;
    const d = fuzzy(t, e.words);
    if (d === Infinity) { total = Infinity; break; }
    total += d;
  }
  if (total === Infinity && tokens.length === 1) total = fuzzy(tokens[0], [e.joined]);
  return total;
}

/** Little words that carry no meaning in a question, so "why is the sky blue" looks for sky and blue. */
const LITTLE = new Set('why how what when where which who does did can could would should will are was were the and for you your our its it is do to of in on at an a we i me my be been has have had than then that this these those there into from with about happen happens work works make made many much long old know get tell call called exist here'.split(' '));
/** A word with a plural or a verb ending trimmed, so "tides" meets "tide" and "eclipses" meets "eclipse". */
const stem = (t: string) => (t.length > 4 ? t.replace(/(ing|ed|es|s)$/, '') : t);

const NOT_THINGS = ['Lesson', 'Glossary', 'Fact', 'Page'];
/** Which of two things by one name most people mean. Otherwise the constellation leads. */
const MEANT: Record<string, string> = { andromeda: 'Galaxy', triangulum: 'Galaxy', juno: 'Spacecraft' };

/** "m13 size" or "albireo position" asks for a figure that stands on the thing's own page: the name is what is looked for. */
function asName(all: Entry[], q: string): string {
  const name = /^(.+?) (size|magnitude|brightness|position|coordinates)$/.exec(q)?.[1];
  return name && prepare(all).some((p) => p.name === name || p.alsoWords.includes(name) || p.called.includes(name)) ? name : q;
}

/** The things one typed name can mean, the likeliest first: those named exactly so, and those named so with their kind
 *  after it (the Orion Nebula for "orion"). Empty when nothing is named exactly as typed. */
export function byThisName(all: Entry[], query: string): Entry[] {
  const q = asName(all, norm(query.trim()).replace(/\s+/g, ' '));
  const things = all.filter((e) => !NOT_THINGS.includes(e[1]));
  const exact = things.filter((e) => norm(e[0]) === q || e[7]?.includes(q.replace(/^the /, '')));
  if (!exact.length) return [];
  const kinds = [' galaxy', ' nebula', ' cluster', ' star cluster', ' star cloud', ' a*'].map((k) => q + k);
  const place = (e: Entry) => (e[1] === MEANT[q] ? 0 : e[1] === 'Constellation' ? 1 : exact.includes(e) ? 2 : e[1] === 'Black hole' ? 3 : 4);
  return [...exact, ...things.filter((e) => kinds.includes(norm(e[0])))].sort((a, b) => place(a) - place(b));
}

/** The best matches for a query: whole-name first, then start of name, start of a word, then anywhere; and, when nothing
 *  matches well as typed, names with a slip or two ("jupitor", "betelguese", "proxima centuri"). Catalogue numbers are only matched as typed. */
export function rank(all: Entry[], query: string, max = 8): Entry[] {
  const q = asName(all, norm(query.trim()).replace(/\s+/g, ' '));
  if (!q) return [];
  const list = prepare(all);
  const tokens = q.split(' ');
  const tryFuzzy = q.length >= 4 && !/\d/.test(q) && tokens.some((t) => t.length >= 4);
  const meaning = tokens.filter((t) => t.length > 2 && !LITTLE.has(t)).map(stem);
  const scored: [number, Entry][] = [];
  const near: [number, Entry][] = [];
  let bestAsTyped = Infinity;
  for (let i = 0; i < all.length; i++) {
    const e = all[i], { name, also, called, nameWords, alsoWords } = list[i];
    let s = -1;
    if (name === q || called.includes(q.replace(/^the /, ''))) s = 0;
    else if (q.length > 3 && called.some((c) => c.startsWith(q))) s = 12; // "north st" while still typing
    else if (name.startsWith(q)) s = 10;
    else if (nameWords.some((w) => w.startsWith(q))) s = 20;
    else if (alsoWords[0] === q) s = 15; // a code or abbreviation comes first in the other names ("ISS International"), and an exact one beats a match inside another name
    else if (alsoWords.some((w) => w.startsWith(q))) s = 25;
    else if (q.length > 2 && (name.includes(q) || also.includes(q))) s = 30;
    // A question. The exact question a lesson answers comes first; then lessons whose questions or title hold every meaningful word; then any text that does.
    if (s < 0 && meaning.length && e[4]) {
      const L = list[i], inWords = (t: string) => L.words.some((w) => (tokens.length > 1 ? w === t || stem(w) === t : w.startsWith(t))), inAsk = (t: string) => !!L.askWords?.some((w) => w.startsWith(t));
      if (L.asks?.includes(q.replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim())) s = tokens.length > 1 ? 5 : 12; // one word an author listed as a question still comes after a record named by it ("voyager" shows the Voyager pages first)
      else if (meaning.every((t) => inWords(t))) s = 32;
      else if (meaning.every((t) => inWords(t) || inAsk(t))) s = tokens.length > 1 ? 34 : 36;
      else if (tokens.length > 1 && meaning.every((t) => inWords(t) || inAsk(t) || L.textWords!.some((w) => w.startsWith(t)))) s = 46;
      // One word that no name or question holds but a summary does (a person's name, say): the lessons and terms that say it, after everything named by it.
      else if (tokens.length === 1 && meaning.length === 1 && tokens[0].length >= 5 && L.textWords!.some((w) => w === tokens[0] || w === tokens[0] + 's')) s = 48; // the apostrophe is dropped, so "Einstein's" is "einsteins"
    }
    // A longer question that names a place or a star ("how far is the moon"): offer it first. The whole word must match.
    if (s < 0 && tokens.length > 1 && nameWords.length === 1 && e[1] !== 'Page' && e[1] !== 'Star (catalogue)' && kindRank(e[1]) <= 2 && meaning.some((t) => t.length >= 3 && stem(nameWords[0]) === t)) s = 33;
    if (s >= 0) { scored.push([s + kindRank(e[1]) * 2 + name.length / 100, e]); if (s < bestAsTyped) bestAsTyped = s; }
    else if (tryFuzzy && e[1] !== 'Star (catalogue)') {
      const d = nearness(tokens, list[i]);
      if (d < Infinity) near.push([d * 8 + kindRank(e[1]) + name.length / 100, e]);
    }
  }
  // Nothing has every word of a question: offer what has most of them.
  if (scored.length < 3 && meaning.length > 1) {
    const some: [number, Entry][] = [], have = new Set(scored.map((x) => x[1]));
    for (let i = 0; i < all.length; i++) {
      const e = all[i];
      if (!e[4] || have.has(e)) continue;
      const w = [...list[i].words, ...(list[i].textWords ?? [])];
      const hit = meaning.filter((t) => w.some((x) => x.startsWith(t))).length;
      if (hit >= 2) some.push([60 - hit * 6 + kindRank(e[1]), e]);
    }
    scored.push(...some);
  }
  scored.sort((a, b) => a[0] - b[0]);
  // When a name is shared by a deep-sky record, its constellation, lessons and a glossary term ("andromeda"), the record that the
  // name is for comes first, then the constellation, then lessons, then the glossary. Other queries keep the order above.
  const OBJECT = new Set(['Galaxy', 'Nebula', 'Black hole', 'Star cloud', 'Cluster', 'Star cluster', 'Open cluster', 'Globular cluster']);
  const TIER: Record<string, number> = { Constellation: 1, Lesson: 2, Glossary: 3 };
  const head = scored.filter((x) => x[0] < 40);
  // A record named exactly as typed ('sun') is the thing asked for, so this only applies when no such record exists.
  const named = head.some((x) => !(x[1][1] in TIER) && !OBJECT.has(x[1][1]) && norm(x[1][0]) === q);
  if (!named && head.some((x) => OBJECT.has(x[1][1]) && norm(x[1][0]).startsWith(q)) && head.some((x) => x[1][1] in TIER)) {
    const tier = (e: Entry) => (OBJECT.has(e[1]) ? (norm(e[0]).startsWith(q) ? 0 : 1.5) : TIER[e[1]] ?? 3.5);
    const rest = scored.slice(head.length);
    scored.length = 0;
    scored.push(...head.sort((a, b) => tier(a[1]) - tier(b[1]) || a[0] - b[0]), ...rest);
  }
  let out = scored.map((x) => x[1]);
  // A thing named exactly as typed always comes first, whatever kind of thing it is. Where one name means two things
  // ("andromeda", "orion"), both are at the top.
  const things = byThisName(all, query);
  const lead = things.length ? things : out.filter((e) => norm(e[0]) === q);
  if (lead.length) out = [...lead, ...out.filter((e) => !lead.includes(e))];
  // As-typed matches always come first. Near misses are offered only when the query found no name or word it begins.
  if (bestAsTyped > 25 && out.length < max) out.push(...near.sort((a, b) => a[0] - b[0]).map((x) => x[1]).slice(0, max - out.length));
  return out.slice(0, max);
}

/** What else can be done with a result: fly to it in 3D, and read the lessons about it. Lesson titles come from the lesson entries in the same index. */
export function extras(all: Entry[], e: Entry): { go: string | null; goName: string | null; lessons: { title: string; href: string }[] } {
  const ids = e[6] ? e[6].split(' ') : [];
  const byUrl = new Map<string, Entry>();
  if (ids.length) for (const x of all) if (x[1] === 'Lesson') byUrl.set(x[2], x);
  const lessons = ids.flatMap((id) => { const l = byUrl.get(`/learn/${id}`); return l ? [{ title: l[0], href: l[2] }] : []; });
  // the 3D link is named for the place it really flies to, which for a glossary term is the record of the same thing
  const VIEWS: Record<string, string> = { 'local-group': 'the Local Group' }; // some places have no 3D spot of their own, so the nearest view is named
  const target = e[5] && VIEWS[e[5]] ? VIEWS[e[5]] : e[5] ? (all.find((x) => x[5] === e[5] && x[1] !== 'Glossary' && x[1] !== 'Star (catalogue)') ?? e)[0] : null;
  return { go: e[5] ? `/explore?go=${encodeURIComponent(e[5])}` : null, goName: target, lessons };
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** Wires a search box to a result list. `btn` is the header's small-screen toggle; the home page's box has none. */
/**
 * A question the site can answer itself: the next eclipse, a planet tonight, the next meteor shower, the full or new
 * Moon. The search page puts the date or time first (lib/sky/answers.ts). "What", "why" and "how" ask for words, not dates.
 */
export type Asked =
  | { what: 'eclipse'; of?: 'solar' | 'lunar' }
  | { what: 'planet'; id: 'mercury' | 'venus' | 'mars' | 'jupiter' | 'saturn' | 'uranus' | 'neptune' }
  | { what: 'shower'; name?: string }
  | { what: 'moon'; phase: 'Full Moon' | 'New Moon' }
  | { what: 'bright' }
  | { what: 'opposition'; id: 'mars' | 'jupiter' | 'saturn' | 'uranus' | 'neptune'; year?: number }
  | { what: 'station' }
  // "sky" when the words ask for the size in the sky: otherwise a planet's or a star's "size" means how big it is
  | { what: 'figure'; name: string; figure: 'size' | 'brightness' | 'position'; sky: boolean };
const SHOWER = /\b(quadrantid|lyrid|eta aquar\w*id|perseid|orionid|leonid|geminid|ursid)s?\b/;
export function asked(query: string): Asked | null {
  const q = query.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  // Someone who has just seen something bright, and someone looking for the space station
  // "m13 size", "vega position": a name and one of the figures under "At the telescope". A name we have no figures for gets no answer.
  const fig = /^(.+?) (size in the sky|angular size|size|magnitude|brightness|position|coordinates)$/.exec(q);
  if (fig) return { what: 'figure', name: fig[1].replace(/^the /, ''), figure: /size/.test(fig[2]) ? 'size' : /position|coordinates/.test(fig[2]) ? 'position' : 'brightness', sky: /sky|angular/.test(fig[2]) };
  if (/^((where|when) is |(when )?can i see |when to see |see |next )?(the )?((international )?space station|iss)( (tonight|now|today|overhead|pass|passes|times))?$/.test(q)) return { what: 'station' };
  const bright = [
    /\bbright(est)? (stars?|planets?|things?|objects?|lights?)( up| i can see)? (tonight|now|in the sky|in the sky tonight|in the sky now)$/,
    /^(what|which) (planet|star) (is (that|this)|am i (seeing|looking at))( one)?( tonight| now)?$/,
    /^what( is| s) that bright (star|planet|light|thing|object)( in the sky)?( tonight| now)?$/,
    /^what planets? (can|will) (i|we) see( tonight| now)?$/,
  ];
  if (bright.some((r) => r.test(q))) return { what: 'bright' };
  // "mars opposition 2027": the date the site already works out
  const opp = /^(?:next )?(mars|jupiter|saturn|uranus|neptune)(?: s)?(?: next)? opposition(?: (20\d\d))?$|^(?:when is )?(?:the )?(?:next )?opposition of (mars|jupiter|saturn|uranus|neptune)(?: (?:in )?(20\d\d))?$/.exec(q);
  if (opp) return { what: 'opposition', id: (opp[1] ?? opp[3]) as 'mars', year: Number(opp[2] ?? opp[4]) || undefined };
  if (/^(what|why|how)\b/.test(q) || /\b(19|20)\d\d\b/.test(q)) return null;
  const when = /\b(next|when|tonight)\b/.test(q);
  if (/\beclipses?\b/.test(q)) return when || /^((solar|lunar|sun|moon|total) )?eclipses?$/.test(q) ? { what: 'eclipse', of: /\b(solar|sun)\b/.test(q) ? 'solar' : /\b(lunar|moon)\b/.test(q) ? 'lunar' : undefined } : null;
  const planet = /\b(mercury|venus|mars|jupiter|saturn|uranus|neptune)\b/.exec(q)?.[1] as Extract<Asked, { what: 'planet' }>['id'] | undefined;
  if (planet) return /\btonight\b|\bvisible( now)?$|\b(can (i|you|we) see|to see) \w+( now)?$|^where is \w+( now)?$|^is \w+ (up|visible)\b|\bwhen is \w+ (up|visible)\b/.test(q) ? { what: 'planet', id: planet } : null;
  const named = SHOWER.exec(q)?.[1];
  if (named || /\b(meteors?|shooting stars?)\b/.test(q)) return when || /\b(peak|shower|showers)$|shooting stars?$/.test(q) || (named && q === `${named}s`) ? { what: 'shower', name: named } : null;
  const moon = /\b(full|new) moon\b/.exec(q)?.[1];
  return moon ? { what: 'moon', phase: moon === 'full' ? 'Full Moon' : 'New Moon' } : null;
}

export function wireSearch(form: HTMLFormElement, btn?: HTMLButtonElement) {
  const input = form.querySelector<HTMLInputElement>('input')!, list = form.querySelector<HTMLUListElement>('ul')!;
  // Tells a screen reader how many suggestions there are, since the list itself is not announced as it changes.
  const status = document.createElement('div');
  status.setAttribute('role', 'status');
  status.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap';
  form.append(status);
  let hits: Entry[] = [], at = -1, typedLast = '';
  const show = (open: boolean) => { list.hidden = !open; input.setAttribute('aria-expanded', String(open)); };
  const paint = () => {
    const typed = input.value.trim();
    list.innerHTML = hits.length
      ? hits.map((h, i) => `<li role="option" id="${list.id}-${i}" aria-selected="${i === at}" data-href="${esc(h[2])}"><b>${esc(h[0])}</b><span>${esc(h[1])}${h[5] ? ' · in 3D' : ''}${h[6] ? ' · lessons' : ''}</span></li>`).join('') + `<li class="more" role="option" id="${list.id}-${hits.length}" aria-selected="${at === hits.length}" data-href="/search?q=${encodeURIComponent(typed)}"><b>All results for “${esc(typed)}”</b><span>with 3D and lessons</span></li>`
      : `<li class="none" role="presentation">Nothing found for “${esc(typed)}”. Try one word, such as a name or a topic.</li>`;
    if (at >= 0) input.setAttribute('aria-activedescendant', `${list.id}-${at}`); else input.removeAttribute('aria-activedescendant');
    status.textContent = typed ? (hits.length ? `${hits.length} suggestion${hits.length > 1 ? 's' : ''}. Use the up and down arrow keys, then Enter.` : `Nothing found for ${typed}.`) : '';
    show(typed.length > 0);
  };
  form.addEventListener('focusout', (e) => { if (e.relatedTarget && e.relatedTarget !== input) show(false); });
  // On the 3D view a result that can be flown to flies there in place, and the box empties; every other result opens its page.
  const open = (h: Entry | undefined, href: string) => {
    if (h?.[5] && location.pathname.startsWith('/explore')) {
      const flown = !window.dispatchEvent(new CustomEvent('hc-go', { detail: { go: h[5] }, cancelable: true }));
      if (flown) {
        input.value = ''; hits = []; at = -1; typedLast = ''; show(false); input.blur();
        if (btn) { document.body.classList.remove('finding'); btn.setAttribute('aria-expanded', 'false'); }
        return;
      }
    }
    location.href = href;
  };
  list.addEventListener('click', (e) => { const li = (e.target as Element).closest<HTMLElement>('li[data-href]'); if (li) open(hits[Number(li.id.split('-').pop())], li.dataset.href!); });
  input.addEventListener('focus', () => { loadIndex(); });
  input.addEventListener('input', async () => {
    typedLast = input.value;
    let all: Entry[] = [];
    try { all = await loadIndex(); } catch { /* offline: Enter still goes to the search page */ }
    if (typedLast !== input.value) return; // a newer keystroke is already on its way
    hits = rank(all, input.value);
    // in the 3D view a place you can fly to comes before a page that would take you out of it (the order within each stays as ranked)
    if (location.pathname.startsWith('/explore')) hits = [...hits.filter((h) => h[5]), ...hits.filter((h) => !h[5])];
    // a question with a date for an answer goes to the search page on Enter, unless a suggestion is chosen
    at = hits.length && !asked(input.value) ? 0 : -1; paint();
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' && hits.length) { e.preventDefault(); if (list.hidden) show(true); else at = (at + 1) % (hits.length + 1); paint(); }
    else if (e.key === 'ArrowUp' && hits.length) { e.preventDefault(); at = (at - 1 + hits.length + 1) % (hits.length + 1); paint(); }
    else if (e.key === 'Escape') {
      e.preventDefault(); // the browser would otherwise empty a search box
      if (!list.hidden) { show(false); e.stopPropagation(); }
      else if (btn && document.body.classList.contains('finding')) { document.body.classList.remove('finding'); btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
    }
  });
  form.addEventListener('submit', (e) => { if (!list.hidden && at >= 0 && hits[at]) { e.preventDefault(); open(hits[at], hits[at][2]); } else if (!list.hidden && at === hits.length && hits.length) { e.preventDefault(); location.href = `/search?q=${encodeURIComponent(input.value.trim())}`; } });
  document.addEventListener('click', (e) => { if (!form.contains(e.target as Node) && e.target !== btn) show(false); });
  if (!btn) return;
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) { e.preventDefault(); openSmall(true); input.focus(); }
  });
  const openSmall = (open: boolean) => { document.body.classList.toggle('finding', open); btn.setAttribute('aria-expanded', String(open)); };
  btn.addEventListener('click', () => { const open = !document.body.classList.contains('finding'); openSmall(open); if (open) input.focus(); });
}
