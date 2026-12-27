// Everything the header search can find, built once at build time: planets, moons and small worlds,
// stars, constellations, glossary words, lessons and the main pages. Each entry is [title, kind, url, also, text, go, lessons]:
// `go` is the id /explore?go= takes, `lessons` the ids of lessons about it, both only where there are some.
import type { APIRoute } from 'astro';
import { allBodies } from '../data/bodies/index';
import { outlineWorlds, PLANET_PAGES, KIND_NAMES, kindName, nameOf } from '../lib/worlds';
import { allStars, pageStars } from '../lib/sky/starlist';
import { slugOf } from '../lib/sky/star';
import { COMMON_NAMES, calledBy } from '../data/common-names';
import { compareEntries } from '../lib/sky/compare';
import { allTerms, allLessons, allFacts } from '../lib/v2/margin/content';
import { sections } from '../lib/nav';
import { landmarks } from '../lib/v2/atlas/landmarks';
import { goFor, goStar, lessonsAbout } from '../lib/objects';
import { DEEP_SKY } from '../data/deep-sky';
import { EXOPLANETS } from '../data/exoplanets';
import { CRAFT } from '../data/spacecraft';
import { SCOPES } from '../data/telescopes';
import { EPISODES } from '../data/history';
import { MISSIONS, PEOPLE, idOf } from '../data/plan';

// What people call a world instead of its name. Each is plain description that is true of that world.
const NICKNAME: Record<string, string> = {
  mars: 'red planet valles marineris', venus: 'morning star evening star', mercury: 'smallest planet', jupiter: 'largest planet gas giant', saturn: 'ringed planet gas giant',
  uranus: 'ice giant tilted sideways', neptune: 'ice giant', earth: 'home planet blue planet our world', sun: 'our star',
  ganymede: 'biggest moon largest moon', titan: 'hazy moon thick atmosphere', io: 'volcanic moon', europa: 'ocean moon icy moon', enceladus: 'geysers icy moon', pluto: 'former planet',
};

export const GET: APIRoute = async () => {
  type E = [string, string, string, string?, string?, string?, string?, string[]?, string?];
  const out: E[] = [];
  const lessonList = await allLessons();
  const factList = await allFacts();
  const about = (id: string, name: string) => lessonsAbout(lessonList, id, name, 3, factList).map((l) => l.id).join(' ') || undefined;
  for (const id of PLANET_PAGES) {
    const b = allBodies.find((x) => x.id === id)!;
    out.push([b.name.replace(/^The /, ''), id === 'sun' ? 'Star' : 'Planet', `/${id}`, NICKNAME[id], undefined, goFor(b) ?? undefined, about(id, b.name.replace(/^The /, ''))]);
  }
  for (const b of outlineWorlds) {
    const kind = b.kind === 'moon' ? `Moon of ${nameOf(b.parent).replace(/^the /, '')}` : kindName(b);
    out.push([b.name.replace(/^The /, ''), kind, `/worlds/${b.id}`, b.id === 'moon' ? 'Luna' : NICKNAME[b.id], undefined, goFor(b) ?? undefined, about(b.id, b.name.replace(/^The /, ''))]);
  }
  const cons = new Set<string>();
  for (const s of allStars()) if (s.constellation) cons.add(s.constellation);
  for (const c of [...cons].sort()) out.push([c, 'Constellation', `/stars/in/${slugOf(c)}`]);
  // The last field is words a question can find, never shown: first the questions a lesson answers, divided by |, then after || a glossary meaning, or a lesson's summary and its facts.
  for (const t of await allTerms()) out.push([t.term, 'Glossary', `/glossary/${t.id}`, t.also.join(' ') || undefined, `||${t.short} ${t.more ?? ''}`.trim()]);
  const facts = factList;
  // A lesson that tells a mission's story is found by the mission's name too, rather than the mission getting a second, thinner result.
  const COVERS: Record<string, string> = { 'Sputnik 1': 'the-first-journeys', 'Luna 3': 'the-first-journeys', 'Vostok 1': 'the-first-journeys', 'Apollo 8': 'the-first-journeys', 'Apollo 11': 'the-first-journeys', Curiosity: 'robot-explorers', Perseverance: 'robot-explorers' };
  // People a lesson tells about, who have no page of their own: found by name, where the lesson's text names them.
  const TOLD: Record<string, string> = { 'Neil Armstrong': 'the-first-journeys', 'Yuri Gagarin': 'the-first-journeys', Ptolemy: 'from-a-still-earth-to-a-moving-one', Eratosthenes: 'from-a-still-earth-to-a-moving-one', Hipparchus: 'finding-the-size-of-everything', Aristotle: 'phases-and-eclipses', binoculars: 'looking-up-for-yourself' };
  const coverOf = (id: string) => [...Object.entries(COVERS), ...Object.entries(TOLD)].filter(([, l]) => l === id).map(([m]) => m).join(' ') || undefined;
  for (const l of lessonList) out.push([l.data.title, 'Lesson', `/learn/${l.id}`, coverOf(l.id), `${l.data.asks.join('|')}||${[l.data.summary, ...facts.filter((f) => f.about.includes(l.id)).map((f) => f.text)].join(' ')}`]);
  // A small fact that no lesson holds is found by its own words, shows its whole first sentence, and opens at its place on the facts page.
  const lessonIds = new Set(lessonList.map((l) => l.id));
  const opening = (t: string) => t.match(/^.*?[^.\s]{2}[.?!](?=\s+[A-Z‘“]|$)/)?.[0].replace(/\.$/, '') ?? t;
  for (const f of facts) if (!f.about.some((id) => lessonIds.has(id))) out.push([opening(f.text), 'Fact', `/learn/facts#${f.id}`, undefined, `||${f.text}`]);
  // Words people use for what a page holds, where the page's own name does not say it.
  const PAGE_ALSO: Record<string, string> = { '/sky/events': 'eclipse eclipses opposition greatest elongation close pairing conjunction', '/sky/week': 'meteor showers Perseids Geminids Quadrantids Leonids', '/discovery': 'people missions astronomers' };
  for (const s of sections) out.push([s.label, 'Page', s.href, PAGE_ALSO[s.href]]);
  out.push(['A fact at a time', 'Page', '/learn/facts/random', 'random fact surprising']);
  out.push(['Saved and read', 'Page', '/saved', 'bookmarks saved pages progress lessons read forget']);
  // a star's spectral class and how big it is for its class, as in "M1Ia" or "A0V"
  const kindOf = (sp: string | null) => { const t = (sp ?? '').trim(); return /^D/.test(t) ? 'D' : (t[0] ?? '') + (/(III|II|IV|Ia|Ib|I|V)(?![IV])/.exec(t.slice(1))?.[1].replace(/^I[ab]$/, 'I') ?? ''); };
  const proper = pageStars().filter((s) => s.proper);
  for (const s of pageStars()) {
    // "Alpha-1 Centauri" is also found as "Alpha Centauri", the way people type a double star's name
    const plain = s.catalogue?.replace(/^(\w+)-\d+ /, '$1 ');
    const also = [...new Set([s.catalogue, plain])].filter((x) => x && x !== s.name).concat([s.hip ? `HIP ${s.hip}` : '', s.hd ? `HD ${s.hd}` : '']).filter(Boolean).join(' ');
    out.push([s.name, s.proper ? 'Star' : 'Star (catalogue)', `/stars/${s.slug}`, also || undefined, undefined, goStar(s.index)]);
    if (COMMON_NAMES[s.slug]) out.at(-1)![7] = calledBy(s.slug);
    // under a named star's answer: the lesson that explains its kind, its constellation and the named stars most like it
    if (s.proper) {
      const kind = kindOf(s.spect);
      out.at(-1)![6] = /D/.test(kind) ? 'white-dwarfs' : /I/.test(kind.slice(1)) && !/IV|V/.test(kind) ? 'giants-and-supergiants' : /^M.*V$/.test(kind) ? 'red-dwarfs' : 'what-a-star-is';
      // the same colour and size first, then others of the same size, the nearest in brightness leading
      const size = (k: string) => k.slice(1), off = (o: (typeof proper)[number]) => (kindOf(o.spect) === kind ? 0 : 100) + Math.abs(o.appMag - s.appMag);
      const like = proper.filter((o) => o !== s && (kindOf(o.spect) === kind || (!!size(kind) && size(kindOf(o.spect)) === size(kind)))).sort((a, b) => off(a) - off(b)).slice(0, 3);
      out.at(-1)![8] = [s.constellation, s.appMag.toFixed(1), s.bv, like.map((o) => o.slug).join(','), compareEntries.some((e) => e.id === s.slug) ? '1' : '',
        // where some match in size alone, the row is named for the size, not called "like it"
        like.every((o) => kindOf(o.spect) === kind) ? '' : ({ I: 'supergiants', II: 'bright giants', III: 'giants', IV: 'subgiants', V: 'main sequence stars' } as Record<string, string>)[size(kind)]].join(';');
    }
  }
  // The galaxies and nebulae with a page of their own. Each opens that page; the ones the 3D view can place also fly there.
  for (const d of DEEP_SKY) out.push([d.name.replace(/^The /, ''), /galaxy/i.test(d.kind) ? 'Galaxy' : /^(globular|open) cluster/i.test(d.kind) ? 'Star cluster' : /black hole/i.test(d.kind) ? 'Black hole' : /star cloud/i.test(d.kind) ? 'Star cloud' : 'Nebula', `/deep-sky/${d.id}`, `${d.also}${d.m ? ' M' + d.m + ' Messier ' + d.m : ''}`, undefined, d.go, d.lessons.join(' ')]);
  // The planets round other stars with a page of their own, found by their catalogue names too.
  out.push(['Other worlds', 'Page', '/exoplanets', 'exoplanets planets round other stars']);
  for (const p of EXOPLANETS) out.push([p.name, 'Planet round another star', `/exoplanets/${p.id}`, `exoplanet ${p.star} ${(p.aliases ?? []).join(' ')}`, `||${p.lead}`, undefined, p.lessons.join(' ')]);
  // The spacecraft, telescope and history pages: each opens that page, and is found by what it was, where it went and its first line.
  for (const c of CRAFT) out.push([c.name, 'Spacecraft', `/spacecraft/${c.id}`, `${c.kind} mission probe`, `||${c.lead}`]);
  for (const t of SCOPES) out.push([t.name, 'Telescope', `/telescopes/${t.id}`, `${t.kind} observatory`, `||${t.lead}`]);
  for (const e of EPISODES) out.push([e.name, 'History', `/history/${e.id}`, `${e.kind} history of astronomy`, `||${e.lead}`]);
  // The people and the missions on the Discovery page. A mission with a page of its own is already listed above as a spacecraft; the rest open their place on the timeline.
  const named = new Set(out.map((e) => e[0].toLowerCase()));
  for (const p of PEOPLE) out.push([p.name, 'Person', `/discovery#p-${idOf(p.name)}`, 'astronomer scientist', `||${p.name}, ${p.born} to ${p.died ?? 'now'}.`]);
  for (const m of MISSIONS) if (!COVERS[m.name] && !named.has(m.name.toLowerCase()) && !CRAFT.some((c) => c.name === m.name)) out.push([m.name, 'Mission', `/discovery#m-${idOf(m.name)}`, 'space mission probe', `||${m.name}, launched ${m.year}, to ${m.to}.`]);
  // The Atlas's landmarks: the Pleiades, the Magellanic Cloud, Andromeda, the Milky Way's black hole. Each opens its entry in the Atlas.
  const ALSO: Record<string, string> = {
    pleiades: 'Seven Sisters M45', andromeda: 'M31 Messier 31', m87: 'Messier 87 Virgo A', 'large-magellanic-cloud': 'LMC',
    'galactic-centre': 'Sagittarius A Sgr galactic center', 'milky-way-black-hole': 'Sagittarius A Sgr', 'observable-universe': 'universe', edge: 'cmb cosmic microwave background', 'space-station': 'ISS International',
  };
  const have = new Set(out.map((e) => e[0].toLowerCase()));
  for (const l of landmarks) {
    if (l.id === 'person') continue;
    const title = l.name.replace(/^(The|An|A) /, '').split(',')[0].replace(/^./, (c) => c.toUpperCase());
    if (have.has(title.toLowerCase())) continue;
    out.push([title, 'Atlas landmark', `/atlas#mark-${l.id}`, ALSO[l.id]]);
  }
  // The galaxies the 3D view shows in the Local Group. Their entries are the glossary's or the Atlas's; each also flies there.
  const LOCAL_GROUP: Record<string, string> = { 'andromeda galaxy': 'galaxy:Andromeda', 'triangulum galaxy': 'galaxy:Triangulum', 'large magellanic cloud': 'galaxy:LMC', 'small magellanic cloud': 'galaxy:SMC', 'magellanic clouds': 'local-group' };
  for (const e of out) if (!e[5]) e[5] = LOCAL_GROUP[e[0].toLowerCase()];
  // Trailing empty fields are left off, so most entries stay three or four items long.
  const trim = (e: E) => { const a: (string | string[] | undefined)[] = [e[0], e[1], e[2], e[3] ?? '', e[4] ?? '', e[5] ?? '', e[6] ?? '', e[7] ?? '', e[8] ?? '']; while (a.length > 3 && !a[a.length - 1]) a.pop(); return a; };
  return new Response(JSON.stringify(out.map(trim)), { headers: { 'content-type': 'application/json' } });
};
