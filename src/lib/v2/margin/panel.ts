// The Codex in the 3D view. It listens to the engine for where the camera is and shows what is
// worth knowing there, with the lessons, the glossary and the atlas one tab away.
//
// It talks to the engine only through engine/index.ts. Everything it shows is built with
// textContent, never from HTML strings, so nothing in the content files can inject markup.
import type { Context, Engine } from '../engine/index';
import type { SystemFile } from '../engine/planet-systems';
import type { Body } from '../atlas/types';
import { allBodies } from '../../../data/bodies/index';
import { moonCount } from '../../../data/moon-counts';
import { fmtKm } from '../atlas/chart';
import { fmtAu } from '../atlas/sun';
import { LIGHT_YEAR_M, RULES, TOP } from '../atlas/ruler';
import { places, placeById } from '../atlas/places';
import { nextFor } from './next';
import { pick, INSIDE, PLACE_NAMES, type MarginData, type MFact, type MLesson, type MTerm } from './pick';

type Kids = (Node | string | null | undefined | false)[];
function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string> | null, ...kids: Kids): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  for (const k of kids) if (k) e.append(k);
  return e;
}

const byId = new Map(allBodies.map((b) => [b.id, b]));
import { CRAFT } from '../../../data/spacecraft';
const systems = Object.values(import.meta.glob<SystemFile>('../../../data/systems/*.json', { eager: true, import: 'default' }));
const who = (id: string) => byId.get(id);
const nameOf = (id: string) => byId.get(id)?.name ?? PLACE_NAMES[id] ?? INSIDE[id]?.name ?? id;
const theName = (id: string) => (id === 'earth' ? 'the Earth' : nameOf(id).replace(/^The /, 'the '));
const moonsOf = (id: string) => allBodies.filter((b) => b.parent === id && b.kind === 'moon');
const chartFor = (b: Body) => (b.kind === 'asteroid' || b.kind === 'comet' ? `/atlas/small-bodies#${b.id}` : b.id === 'sun' || b.parent === 'sun' ? `/atlas/solar-system${b.id === 'sun' ? '' : `#${b.id}`}` : `/atlas/${b.parent}#${b.id}`);

const BAND: Record<Context['band'], string> = {
  surface: 'Just above', orbit: 'Close to', system: 'Between the worlds', interstellar: 'Beyond the planets', galactic: 'Out in the galaxy', cosmic: 'Between the galaxies',
};
// the band's words are wrong for these two: the Local Group is not in the galaxy, and the oldest light is past every galaxy
const KICKER: Record<string, string> = { 'local-group': 'Among the nearest galaxies', cmb: 'As far as light has come' };
const BASIS = { measured: '', 'worked-out': 'Worked out', theory: 'From a model' } as const;

/** One plain sentence on what a body is, from the data. */
function whatIs(b: Body): string {
  const wide = b.meanRadiusKm ? `${fmtKm(b.meanRadiusKm * 2)} wide` : '';
  const n = Math.max(moonCount(b.id), moonsOf(b.id).length); // the site's one count, which includes a moon with no orbit published yet
  const moons = n === 0 ? '' : n === 1 ? ' It has one moon.' : ` It has ${n} known moons.`;
  if (b.kind === 'star') return `The star at the centre of the Solar System, ${wide}.`;
  if (b.kind === 'planet') return `A planet, ${wide}.${moons || ' It has no moons.'}`;
  if (b.kind === 'dwarf') return `A dwarf planet${wide ? `, ${wide}` : ''}.${moons}`;
  if (b.kind === 'moon') return wide ? `A moon of ${theName(b.parent!)}, ${wide}.` : `A small moon of ${theName(b.parent!)}. Nobody has measured how wide it is.`;
  // Arrokoth is filed with the asteroids, but it orbits out past Neptune and is not one
  if (b.id === 'arrokoth') return wide ? `A Kuiper belt object, ${wide}.` : 'A Kuiper belt object.';
  if (b.kind === 'asteroid') return wide ? `An asteroid, ${wide}.` : 'An asteroid.';
  if (b.kind === 'comet') return wide ? `A comet. Its solid core is ${wide}.` : 'A comet.';
  return '';
}

function howFar(c: Context, starLy?: number, ofCluster = false): string {
  if (starLy !== undefined) return `${ofCluster ? 'about ' : ''}${starLy.toLocaleString('en-GB')} light years from the Sun`;
  if (c.band === 'surface' || c.band === 'orbit') return `${fmtKm(c.km)} above ${c.near === 'sun' ? 'the surface' : ['jupiter', 'saturn', 'uranus', 'neptune'].includes(c.near) ? 'the cloud tops' : 'the ground'}`;
  if (INSIDE[c.near]) return `about ${INSIDE[c.near].ly.toLocaleString('en-GB')} light years from the Sun`;
  const ly = (c.km * 1000) / LIGHT_YEAR_M;
  if (ly <= 0.1) return `${fmtAu(c.km)} from the Sun`;
  const big = ly >= 1e9 ? [1e9, ' billion'] as const : ly >= 1e6 ? [1e6, ' million'] as const : [1, ''] as const;
  return `${ly > 100 ? 'about ' : ''}${(ly / big[0]).toLocaleString('en-GB', { maximumSignificantDigits: 3 })}${big[1]} light years from the Sun`;
}

export function mountMargin(engine: Engine): void {
  const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
  const tab = $<HTMLButtonElement>('margin-tab'), panel = $('margin'), said = $('margin-said'), scroller = $('margin-body');
  if (!tab || !panel) return;
  const tabs = [...panel.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const pane = (name: string) => $(`mp-${name}`);
  const phone = matchMedia('(max-width: 47.5em)');

  let open = false, current = 'here', ctx: Context | null = null, data: MarginData | null = null, loading: Promise<void> | null = null;
  let shownFor = '';
  // the star with planets last asked about in the view, and how many it has
  let asked: { name: string; planets: number; ly: number } | null = null;
  const built = new Set<string>();

  const load = () => (loading ??= fetch('/v2/margin.json').then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).then((d: MarginData) => { data = d; }).catch(() => { loading = null; throw new Error('load'); }));

  // ---- going places
  function fly(target: string, distanceKm?: number): void {
    if (phone.matches) setOpen(false);
    engine.flyTo({ target, distanceKm }).catch((e: Error) => { if (e?.name !== 'AbortError') said.textContent = `The 3D view cannot go to ${theName(target)} yet.`; });
  }
  function flyButton(target: string, label: string, distanceKm?: number, cls = 'm-act'): HTMLButtonElement | null {
    if (!engine.canFlyTo(target)) return null;
    const b = el('button', { type: 'button', class: cls }, label);
    b.addEventListener('click', () => fly(target, distanceKm));
    return b;
  }

  // ---- pieces shared by the panes
  const factItem = (f: MFact) => el('li', null,
    el('p', null, f.text),
    el('span', { class: 'm-src' }, BASIS[f.basis] ? el('b', null, BASIS[f.basis]) : null, el('a', { href: f.source.url, target: '_blank', rel: 'noopener' }, f.source.label)),
    f.target && f.target !== ctx?.near ? el('div', { class: 'm-acts' }, flyButton(f.target, 'Show me', f.distanceKm)) : null);
  const lessonItem = (l: MLesson) => el('li', null,
    el('p', { class: 'm-title' }, l.title),
    el('p', null, l.summary),
    el('div', { class: 'm-acts' }, l.target ? flyButton(l.target, 'Show me', l.distanceKm) : null, readButton(l)));
  function readButton(l: MLesson): HTMLAnchorElement {
    // a real link, so it still works if the script that follows fails, and opens in a new tab on a modified click
    const a = el('a', { class: 'm-act', href: `/learn/${l.id}` }, 'Read the lesson');
    a.addEventListener('click', (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return; e.preventDefault(); read(l.id); });
    return a;
  }
  const termItem = (t: MTerm) => el('div', null, el('dt', null, t.term), el('dd', null, t.short, t.more ? el('span', { class: 'm-more' }, t.more) : null));

  // ---- another planet system: its worlds side by side, each a way to go there
  function renderSystem(p: HTMLElement, s: SystemFile, near: string): void {
    const key = `sys:${s.id}|${near}`;
    if (key === shownFor) return;
    shownFor = key;
    const here = s.planets.find((x) => near === `sys:${s.id}.${x.letter}`);
    const widest = Math.max(1, ...s.planets.map((x) => x.radiusEarth));
    const disc = (r: number, cls: string) => { const i = el('i', { class: cls, 'aria-hidden': 'true' }); i.style.width = i.style.height = `${Math.round((30 * r) / widest)}px`; return i; };
    const row = s.planets.map((x) => {
      const b = flyButton(`sys:${s.id}.${x.letter}`, '', undefined, 'm-world')!;
      b.setAttribute('aria-label', `Go to ${s.name} ${x.letter}`);
      if (x === here) b.setAttribute('aria-current', 'true');
      b.append(disc(x.radiusEarth, `m-${x.kind}`), el('span', null, x.letter));
      return b;
    });
    const earth = el('span', { class: 'm-world m-earth' }, disc(1, ''), el('span', null, 'Earth'));
    // the same number of decimals all the way down a column
    const to = (n: number, d: number) => n.toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
    p.replaceChildren(
      el('p', { class: 'm-kicker' }, 'Another planet system'),
      el('h2', null, here ? `${s.name} ${here.letter}` : s.name),
      el('p', { class: 'm-what' }, here ? `${here.look}. This is a guess: nobody has seen its surface.` : `${s.about}.`),
      el('h3', null, s.planets.length === 1 ? 'Beside the Earth, to the same scale' : 'Its worlds, to the same scale'),
      el('div', { class: 'm-worlds' }, ...row, earth),
      // one or two worlds read better as a sentence each than as a table
      s.planets.length <= 2 ? el('ul', null, ...s.planets.map((x) => el('li', null, el('p', null, el('b', null, `${x.letter}: `), x.line ?? '')))) : el('table', { class: 'm-table' },
        el('thead', null, el('tr', null, ...['World', 'Width, Earth 1', 'Year, days', 'Starlight, Earth 1'].map((t) => el('th', { scope: 'col' }, t)))),
        el('tbody', null, ...s.planets.map((x) => el('tr', x === here ? { 'aria-current': 'true' } : null, el('th', { scope: 'row' }, x.letter), el('td', null, x.radiusEstimated ? `about ${to(x.radiusEarth, 1)}, a guess` : to(x.radiusEarth, 2)), el('td', null, to(x.periodDays, 1)), el('td', null, s.star.pulsarPeriodMs ? 'almost none' : x.lightEarth < 0.1 ? String(Number(x.lightEarth.toPrecision(2))) : to(x.lightEarth, 2)))))),
      el('p', { class: 'm-src' }, s.note ? `${s.note}. ${s.aside ?? ''} Source: ` : 'Sizes and orbits: ', el('a', { href: s.sourceUrl, target: '_blank', rel: 'noopener' }, s.source)),
      // the way to the page about a world here: the one you are at, or the one the system is known for
      el('div', { class: 'm-acts' }, ...(here ? [here] : s.planets.filter((x) => x.page)).filter((x) => x.page).map((x) => el('a', { class: 'm-act', href: `/exoplanets/${x.page}` }, `Read about ${s.name} ${x.letter}`)),
        here ? flyButton(`sys:${s.id}`, 'See the whole system') : flyButton('earth', 'Go home to the Earth')));
    if (open && current === 'here' && !reading) { scroller.scrollTop = 0; said.textContent = `The Codex now shows ${s.name}.`; }
  }

  function renderCraft(p: HTMLElement, id: string): void {
    if (id === shownFor) return;
    const c = CRAFT.find((x) => `craft:${x.id === 'cassini-huygens' ? 'cassini' : x.id}` === id);
    const webb = id === 'craft:webb';
    if (!c && !webb) return;
    shownFor = id;
    const name = c?.name ?? 'The James Webb Space Telescope';
    const link = (href: string, text: string) => el('a', { href, target: '_blank', rel: 'noopener' }, text);
    p.replaceChildren(
      el('p', { class: 'm-kicker' }, 'A spacecraft'),
      el('h2', null, name),
      el('p', { class: 'm-what' }, c?.lead ?? 'Launched on 25 December 2021, it looks at the sky in infrared light. It circles a point about 1.5 million km beyond the Earth, which is why its distance changes.'),
      el('p', { class: 'm-drawn' }, webb ? 'This is our own drawing, made from published sizes and NASA’s pictures. The sunshield is 21.2 m by 14.2 m and the main mirror 6.5 m across.' : id === 'craft:juno' ? 'This is our own drawing, made from published sizes and NASA’s pictures. Each of the three solar wings is 8.9 m long and 2.65 m wide, and the dish is 2.5 m across.' : id === 'craft:cassini' ? 'This is our own drawing, made from published sizes and NASA’s pictures. It stood 6.8 m tall, its dish 4 m across and its long boom 10.5 m. Its path here is the real one.' : 'This is our own drawing, made from published sizes and NASA photographs. The dish is 3.66 m across and the long boom 13 m.'),
      el('p', { class: 'm-src' }, 'Where it is: ', link('https://ssd.jpl.nasa.gov/horizons/', 'JPL Horizons'), '. Sizes: ', webb ? link('https://science.nasa.gov/mission/webb/fact-sheet/', 'NASA') : id === 'craft:juno' ? link('https://www.jpl.nasa.gov/news/press_kits/juno/spacecraft/', 'NASA') : id === 'craft:cassini' ? link('https://pds-ppi.igpp.ucla.edu/volume/COMIMI_0SW/EXTRAS/CATALOG/INSTHOST.TXT', 'NASA’s Planetary Data System') : link('https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=1977-084A', 'NASA’s space science data archive'), '.'),
      el('div', { class: 'm-acts' }, ...(c ? [el('a', { class: 'm-act', href: `/spacecraft/${c.id}` }, `Read about ${c.name}`)] : []), flyButton('earth', 'Go home to the Earth')));
    if (open && current === 'here' && !reading) { scroller.scrollTop = 0; said.textContent = `The Codex now shows ${name}.`; }
  }

  // ---- Here
  function renderHere(): void {
    const p = pane('here');
    if (ctx?.view) { // a saved view: what it shows, and everything we own up to in it
      const v = ctx.view, key = `view:${v.name}`;
      if (key === shownFor) return;
      shownFor = key;
      p.replaceChildren(el('p', { class: 'm-kicker' }, 'This view'), el('h2', null, v.name), el('p', { class: 'm-what' }, `${v.why}.`), v.more ? el('p', { class: 'm-what' }, `${v.more}.`) : '');
      return;
    }
    if (ctx?.near.startsWith('craft:')) { renderCraft(p, ctx.near); return; }
    const at = ctx?.system, system = at ? systems.find((s) => at === `sys:${s.id}` || at.startsWith(`sys:${s.id}.`)) : undefined;
    if (at && system) { renderSystem(p, system, at); return; }
    if (!ctx || !data) { p.replaceChildren(el('p', { class: 'm-wait' }, ctx ? 'Fetching the Codex…' : 'Finding out where you are…')); return; }
    const got = pick(ctx, data, who);
    // While real heights are missing the engine stands a generated world in for the real one and says so in the readout.
    const standIn = /^This ground is generated/.test(document.getElementById('gen')?.textContent ?? '');
    // the catalogue star the view has flown to, and its page if it has one
    const meet = ctx.star === undefined ? undefined : data.stars?.[ctx.star];
    const key = `${got.subject}|${ctx.band}|${ctx.near}|${standIn}|${meet?.[1] ?? ''}|${asked?.name ?? ''}`;
    if (key === shownFor) { const d = p.querySelector('.m-dist'); if (d) d.textContent = howFar(ctx, meet?.[2], meet?.[3] !== undefined); return; }
    shownFor = key;
    const b = who(got.subject), near = who(ctx.near);
    const kids: Kids = [
      el('p', { class: 'm-kicker' }, KICKER[got.subject] ?? BAND[ctx.band]),
      el('h2', null, nameOf(got.subject)),
      el('p', { class: 'm-dist' }, howFar(ctx, meet?.[2], meet?.[3] !== undefined)),
    ];
    if (asked) kids.splice(0, 0, el('p', { class: 'm-drawn' }, el('b', null, `${asked.name}. `), `${asked.planets === 1 ? 'One known planet' : `${asked.planets} known planets`}, ${Math.round(asked.ly).toLocaleString('en-GB')} light years from the Sun. From `, el('a', { href: 'https://exoplanet.eu', target: '_blank', rel: 'noopener' }, 'exoplanet.eu'), '.'));
    if (meet?.[3] !== undefined) kids.push(el('p', { class: 'm-drawn' }, `${meet[0]} is one of the Pleiades and is drawn at the cluster’s distance, measured by radio telescopes (Melis and others, 2014). Its direction is measured; its depth within the cluster is drawn. The catalogue gives this star alone ${Math.round(meet[3])} light years, measured by the Hipparcos satellite.`));
    if (got.subject === 'local-group') kids.push(el('p', { class: 'm-drawn' }, 'Andromeda, Triangulum and the Magellanic Clouds are photographs, changed by us: Andromeda from KPNO/NOIRLab/NSF/AURA/Adam Block, the other three from ESO, all CC BY 4.0. Their thickness, their far sides, how they look from other angles and the faint galaxies behind them are our drawing. Rings mark galaxies too faint to see.'));
    if (standIn) kids.push(el('p', { class: 'm-drawn' }, `The colours are ${theName(got.subject)}'s own, from orbiting cameras. The hills and valleys under you are generated for now, not measured, so they will not match the real map.`));
    if (b) {
      kids.push(el('p', { class: 'm-what' }, whatIs(b)));
      if (b.look.type === 'impression') kids.push(el('p', { class: 'm-drawn' }, b.look.note));
      kids.push(el('div', { class: 'm-acts' }, el('a', { class: 'm-act', href: chartFor(b), target: '_blank', rel: 'noopener' }, 'See it on the chart')));
    } else if (INSIDE[got.subject]) {
      const pl = INSIDE[got.subject];
      kids.push(el('p', { class: 'm-what' }, pl.what), el('p', { class: 'm-drawn' }, pl.drawn), el('div', { class: 'm-acts' }, el('a', { class: 'm-act', href: pl.page, target: '_blank', rel: 'noopener' }, `Read about ${theName(got.subject)}`)));
    } else if (placeById.has(got.subject)) {
      const pl = placeById.get(got.subject)!;
      kids.push(el('p', { class: 'm-what' }, pl.what));
      kids.push(el('p', { class: 'm-drawn' }, pl.model ? el('b', null, 'Partly a model. ') : null, pl.drawn, ' ',
        ...pl.credits.flatMap((c) => [el('a', { href: c.url, target: '_blank', rel: 'noopener' }, c.label), c.licence ? ` (${c.licence})` : '', '. ']),
        el('a', { href: '/sources#beyond', target: '_blank', rel: 'noopener' }, 'All the sources')));
      const i = places.indexOf(pl);
      kids.push(el('div', { class: 'm-acts' }, pl.chart ? el('a', { class: 'm-act', href: pl.chart, target: '_blank', rel: 'noopener' }, 'See it on the chart') : null, i > 0 ? flyButton(places[i - 1].id, `In to ${theName(places[i - 1].id)}`) : flyButton('sun', 'In to the Sun'), i < places.length - 1 ? flyButton(places[i + 1].id, `Out to ${theName(places[i + 1].id)}`) : null));
    } else if (near) {
      kids.push(el('p', { class: 'm-what' }, `The nearest world is ${theName(near.id)}.`), el('div', { class: 'm-acts' }, flyButton(near.id, `Go to ${theName(near.id)}`)));
    }
    if (meet) kids.push(el('p', { class: 'm-what' }, `You are at ${meet[0]}.`), el('div', { class: 'm-acts' }, el('a', { class: 'm-act', href: `/stars/${meet[1]}`, target: '_blank', rel: 'noopener' }, `Meet ${meet[0]}`)));
    const ahead = nextFor(got.chain, ctx.near, (id) => engine.canFlyTo(id));
    if (ahead.length) kids.push(el('h3', null, 'Where to next'), el('ul', { class: 'm-next' }, ...ahead.map((n) => el('li', null,
      el('p', { class: 'm-title' }, theName(n.target).replace(/^the /, 'The ')), el('p', null, n.why), el('div', { class: 'm-acts' }, flyButton(n.target, 'Fly there'))))));
    kids.push(el('h3', null, 'Worth knowing'));
    kids.push(got.facts.length ? el('ul', null, ...got.facts.map(factItem)) : el('p', { class: 'm-none' }, 'Nothing has been written about this place yet.'));
    if (got.wider.length) kids.push(el('h3', null, b ? 'And round about' : 'Nearby'), el('ul', null, ...got.wider.map(factItem)));
    if (got.lessons.length) kids.push(el('h3', null, 'Lessons for here'), el('ul', null, ...got.lessons.map(lessonItem)));
    if (got.terms.length) kids.push(el('h3', null, 'Words you will meet'), el('dl', null, ...got.terms.map(termItem)));
    p.replaceChildren(...(kids.filter(Boolean) as Node[]));
    if (open && current === 'here' && !reading) { scroller.scrollTop = 0; said.textContent = `The Codex now shows ${nameOf(got.subject)}.`; }
  }

  // ---- Lessons
  function renderLessons(): void {
    if (!data) return;
    const d = data;
    const groups = Object.keys(d.strands).map((s) => ({ s, list: d.lessons.filter((l) => l.strand === s) })).filter((g) => g.list.length);
    pane('lessons').replaceChildren(
      el('p', { class: 'm-kicker' }, `${d.lessons.length} lessons`),
      el('p', null, 'Each one starts in plain words and goes as deep as you like.'),
      ...groups.map((g) => el('details', null, el('summary', null, d.strands[g.s], el('span', null, `${g.list.length}`)), el('ul', null, ...g.list.map(lessonItem)))));
  }

  // ---- Words
  function renderWords(): void {
    if (!data) return;
    const d = data;
    const box = el('input', { type: 'search', placeholder: 'Find a word', 'aria-label': 'Find a word in the glossary', autocomplete: 'off', spellcheck: 'false' });
    const list = el('dl', null), none = el('p', { class: 'm-none' });
    const show = () => {
      const q = box.value.trim().toLowerCase();
      const hits = q ? d.terms.filter((t) => t.term.toLowerCase().includes(q)).concat(d.terms.filter((t) => !t.term.toLowerCase().includes(q) && t.short.toLowerCase().includes(q))) : d.terms;
      list.replaceChildren(...hits.map(termItem));
      none.textContent = hits.length ? '' : `No word here matches “${box.value.trim()}”.`;
    };
    box.addEventListener('input', show);
    pane('words').replaceChildren(el('p', { class: 'm-kicker' }, `${d.terms.length} words`), box, none, list);
    show();
  }

  // ---- Atlas
  let you: HTMLElement | null = null, youLabel: HTMLElement | null = null;
  function placeYou(): void {
    if (!you || !youLabel || !ctx) return;
    const y = Math.min(TOP, Math.max(0, Math.log10(Math.max(1, ctx.km * 1000))));
    you.style.setProperty('--y', y.toFixed(3));
    youLabel.textContent = `You are ${howFar(ctx, ctx.star === undefined ? undefined : data?.stars?.[ctx.star]?.[2], ctx.star !== undefined && data?.stars?.[ctx.star]?.[3] !== undefined).replace('the ground', theName(ctx.near)).replace('the cloud tops', `the cloud tops of ${theName(ctx.near)}`).replace('the surface', 'the Sun')}`;
  }
  function renderAtlas(): void {
    const ruler = el('div', { class: 'm-ruler', role: 'img', 'aria-label': 'A scale in powers of ten from one metre to ten billion light years, with a line showing how far out you are' });
    for (const r of RULES) { const i = el('i', null); i.style.setProperty('--y', String(r.at)); const s = el('span', null, r.unit); s.style.setProperty('--y', String(r.at)); ruler.append(i, s); }
    youLabel = el('b', null);
    you = el('div', { class: 'm-you' }, youLabel);
    ruler.append(you);
    const group = (b: Body) => {
      const measured = moonsOf(b.id).filter((m) => m.meanRadiusKm).sort((p, q) => q.meanRadiusKm! - p.meanRadiusKm!);
      const all = moonsOf(b.id).length;
      return el('details', null,
        el('summary', null, b.name, el('span', null, all === 0 ? 'no moons' : all === 1 ? '1 moon' : `${all} moons`)),
        el('div', { class: 'm-fly' }, flyButton(b.id, b.name, undefined, ''), ...measured.slice(0, 24).map((m) => flyButton(m.id, m.name, undefined, '')),
          all > 0 ? el('a', { href: `/atlas/${b.id}`, target: '_blank', rel: 'noopener' }, all > measured.length ? `All ${all} on the chart` : 'The chart') : null));
    };
    const sunRound = allBodies.filter((b) => b.parent === 'sun');
    pane('atlas').replaceChildren(
      el('p', { class: 'm-kicker' }, 'How far out you are'),
      ruler,
      el('p', { class: 'm-links' }, el('a', { href: '/atlas#ruler', target: '_blank', rel: 'noopener' }, 'The full ruler, with everything marked on it')),
      el('h3', null, 'Fly to'),
      el('div', { class: 'm-fly' }, flyButton('sun', 'The Sun', undefined, '')),
      ...sunRound.filter((b) => b.kind === 'planet').map(group),
      el('h3', null, 'Dwarf planets'),
      ...sunRound.filter((b) => b.kind === 'dwarf').map(group),
      el('h3', null, 'Further out'),
      el('div', { class: 'm-fly' }, ...places.map((pl) => flyButton(pl.id, pl.name, undefined, ''))),
      el('h3', null, 'Charts'),
      el('p', { class: 'm-links' }, ...([['/atlas/solar-system', 'The Solar System from above'], ['/atlas/stars', 'The stars round the Sun'], ['/atlas/galaxies', 'Our galaxy and the others'], ['/atlas', 'All the charts']] as const).map(([href, text]) => el('a', { href, target: '_blank', rel: 'noopener' }, text))));
    placeYou();
  }

  // ---- reading a lesson
  // The lesson's words are taken from its own page, so the panel and the page can never differ.
  const reader = $('mp-read'), pages = new Map<string, Promise<Document>>();
  let reading: string | null = null, cameFrom = 0;
  const page = (id: string) => {
    let got = pages.get(id);
    if (!got) {
      got = fetch(`/learn/${id}`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.text(); }).then((t) => new DOMParser().parseFromString(t, 'text/html'));
      got.catch(() => pages.delete(id));
      pages.set(id, got);
    }
    return got;
  };
  function back(): void {
    if (!reading) return;
    reading = null;
    reader.hidden = true; reader.replaceChildren();
    pane(current).hidden = false;
    scroller.scrollTop = cameFrom;
    tabs.find((t) => t.id === `mt-${current}`)?.focus({ preventScroll: true });
  }
  function read(id: string): void {
    const l = data?.lessons.find((x) => x.id === id);
    if (!l) return;
    if (!reading) cameFrom = scroller.scrollTop;
    reading = id;
    const tabName = tabs.find((t) => t.id === `mt-${current}`)?.textContent ?? '';
    const backBtn = el('button', { type: 'button', class: 'm-back' }, `Back to ${tabName}`);
    backBtn.addEventListener('click', back);
    const body = el('div', null, el('p', { class: 'm-wait' }, 'Fetching the lesson…'));
    reader.replaceChildren(backBtn,
      el('p', { class: 'm-kicker' }, data!.strands[l.strand] ?? ''),
      el('h2', null, l.title),
      el('p', { class: 'm-lead' }, l.summary),
      el('div', { class: 'm-acts' }, l.target ? flyButton(l.target, 'Show me', l.distanceKm) : null, el('a', { class: 'm-act', href: `/learn/${id}`, target: '_blank', rel: 'noopener' }, 'Open the full page')),
      body);
    for (const t of tabs) pane(t.id.slice(3)).hidden = true;
    reader.hidden = false;
    scroller.scrollTop = 0;
    reader.focus({ preventScroll: true });
    page(id).then((doc) => {
      if (reading !== id) return;
      // a lesson with equations names their stylesheet, which this page does not carry until one is read
      const sheet = doc.querySelector('link[data-equations]')?.getAttribute('href');
      if (sheet && !document.querySelector('link[data-equations]')) document.head.append(el('link', { rel: 'stylesheet', href: sheet, 'data-equations': '' }));
      const parts: Node[] = [];
      // A lesson in the visual style keeps its first look as a story of several short blocks, and
      // its deeper levels on pages of their own, which are linked rather than copied in.
      for (const sec of doc.querySelectorAll('section.row[id], section.story[id]')) {
        const blocks = [...sec.querySelectorAll('.prose')];
        if (!blocks.length) continue;
        const copy = document.importNode(blocks[0], true) as HTMLElement;
        for (const more of blocks.slice(1)) copy.append(...document.importNode(more, true).childNodes);
        copy.className = 'm-prose';
        copy.querySelectorAll('script, style, iframe, object, embed').forEach((n) => n.remove());
        copy.querySelectorAll('table').forEach((t) => { const w = el('div', { class: 'm-scroll', tabindex: '0' }); t.replaceWith(w); w.append(t); });
        copy.querySelectorAll('a[href]').forEach((a) => {
          const m = /^\/learn\/([a-z0-9-]+)$/.exec(a.getAttribute('href') ?? '');
          if (m && data!.lessons.some((x) => x.id === m[1])) a.addEventListener('click', (e) => { const me = e as MouseEvent; if (me.ctrlKey || me.metaKey || me.shiftKey) return; e.preventDefault(); read(m[1]); });
          else { a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener'); }
        });
        const note = sec.querySelector('.hang .note')?.textContent ?? '';
        parts.push(el('h3', null, sec.querySelector('.hang h2')?.textContent ?? '', note ? el('small', null, note) : null), copy);
      }
      const deeper = [...doc.querySelectorAll('a[data-level-link]')].map((a) => el('li', null, el('a', { href: a.getAttribute('href')!, target: '_blank', rel: 'noopener' }, a.querySelector('.deeper-name')?.textContent ?? ''), el('small', null, ` ${a.querySelector('.deeper-for')?.textContent ?? ''}`)));
      if (deeper.length) parts.push(el('h3', null, 'Go deeper'), el('ul', null, ...deeper));
      const words = l.terms.map((t) => data!.terms.find((x) => x.id === t)).filter((t): t is MTerm => !!t);
      if (words.length) parts.push(el('h3', null, 'Words used here'), el('dl', null, ...words.map(termItem)));
      const sources = [...doc.querySelectorAll('.sources a[href]')].map((a) => el('li', null, el('a', { href: a.getAttribute('href')!, target: '_blank', rel: 'noopener', class: 'm-src' }, a.textContent ?? '')));
      if (sources.length) parts.push(el('h3', null, 'Where this comes from'), el('ul', null, ...sources));
      body.replaceChildren(...parts);
    }).catch(() => { if (reading === id) body.replaceChildren(el('p', { class: 'm-none' }, 'The lesson could not be fetched. Check your connection, or open the full page.')); });
  }

  // ---- showing and hiding
  function render(name: string): void {
    if (name === 'here') { renderHere(); return; }
    if (built.has(name)) return;
    if (name === 'atlas') { renderAtlas(); built.add(name); return; }
    if (!data) { pane(name).replaceChildren(el('p', { class: 'm-wait' }, 'Fetching the Codex…')); return; }
    if (name === 'lessons') renderLessons(); else renderWords();
    built.add(name);
  }
  function select(name: string, focus = false): void {
    if (reading) { reading = null; reader.hidden = true; reader.replaceChildren(); }
    current = name;
    for (const t of tabs) {
      const on = t.id === `mt-${name}`;
      t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
      pane(t.id.slice(3)).hidden = !on;
      if (on && focus) t.focus();
    }
    scroller.scrollTop = 0;
    render(name);
  }
  function setOpen(to: boolean): void {
    if (open === to) return;
    open = to;
    document.body.classList.toggle('margin-open', open);
    panel.inert = !open;
    tab.setAttribute('aria-expanded', String(open));
    if (open) {
      render(current);
      load().then(() => { if (open) render(current); }, () => { pane(current).replaceChildren(el('p', { class: 'm-none' }, 'The Codex could not be fetched. Check your connection and open it again.')); });
      tabs.find((t) => t.getAttribute('aria-selected') === 'true')?.focus({ preventScroll: true });
    } else if (panel.contains(document.activeElement)) tab.focus({ preventScroll: true });
  }

  tab.addEventListener('click', () => setOpen(!open));
  $('margin-close').addEventListener('click', () => setOpen(false));
  for (const t of tabs) t.addEventListener('click', () => select(t.id.slice(3)));
  panel.querySelector('[role="tablist"]')!.addEventListener('keydown', (e) => {
    const k = (e as KeyboardEvent).key, i = tabs.findIndex((t) => t.id === `mt-${current}`);
    if (k === 'ArrowRight' || k === 'ArrowLeft') { e.preventDefault(); select(tabs[(i + (k === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length].id.slice(3), true); }
  });
  // typing in the search box must not fly the camera: keep those keys from reaching the engine
  const typing = (t: EventTarget | null) => t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement;
  for (const type of ['keydown', 'keyup'] as const) panel.addEventListener(type, (e) => { if (typing(e.target) && (e as KeyboardEvent).key !== 'Escape') e.stopPropagation(); });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && open) { setOpen(false); return; }
    if ((e.key === 'm' || e.key === 'M') && !e.ctrlKey && !e.metaKey && !e.altKey && !typing(e.target) && !tab.hidden) setOpen(!open);
  });

  addEventListener('hc-planet-system', (e) => { asked = (e as CustomEvent<typeof asked>).detail; if (open && current === 'here') renderHere(); });
  engine.onContext((c) => {
    ctx = c;
    if (!open) return;
    if (current === 'here') renderHere();
    placeYou();
  });

  // the tab appears once the way in is over, so it never sits on the Skip button
  const reveal = () => { if (document.body.classList.contains('arrived')) { tab.hidden = false; return true; } return false; };
  if (!reveal()) { const watch = new MutationObserver(() => { if (reveal()) watch.disconnect(); }); watch.observe(document.body, { attributes: true, attributeFilter: ['class'] }); }
}
