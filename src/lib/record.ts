/**
 * The record: one layout for every object on the site (moons and small worlds, stars, and later the
 * planets' own data sheets). The data sheet always lists the same quantities in the same places, so any
 * two records can be compared at a glance: distance, size, temperature, then mass or light, then the rest.
 * A quantity that is not known is left out, never drawn as an empty cell.
 * Builds HTML strings so both Astro pages and the star pages (which are built as strings) can use it.
 */
import { bylineHtml, type BylineDate } from './byline';
export type CellKey = 'distance' | 'size' | 'temperature' | 'mass' | 'light' | 'orbit' | 'day' | 'seen' | 'density' | 'moons' | 'type' | 'found';
/** Where one figure comes from, shown under it on request. Only what the source states: nothing is filled in to look complete. */
export interface Prov { measure: string; kind: string; frame?: string; also?: string; unc: string; source: string; url: string; updated: string; checked: string }
export interface Cell { key: CellKey; label: string; value: string; unit?: string; note?: string; prov?: Prov }
const ORDER: CellKey[] = ['distance', 'size', 'temperature', 'mass', 'light', 'orbit', 'day', 'seen', 'density', 'moons', 'type', 'found'];
const LABEL: Record<CellKey, string> = { distance: 'Distance', size: 'Size', temperature: 'Temperature', mass: 'Mass', light: 'Light given out', orbit: 'Once round', day: 'A day', moons: 'Moons', seen: 'Seen from the Earth', density: 'Density', type: 'Type', found: 'Found' };

export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

function provBlock(p: Prov): string {
  const row = (k: string, v: string) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
  return `<details class="rc-prov"><summary>Source details</summary><dl>${row('Measurement', esc(p.measure))}${p.frame ? row('Reference', esc(p.frame)) : ''}${row('Kind of figure', esc(p.kind))}${p.also ? row('Also given', esc(p.also)) : ''}${row('Uncertainty', esc(p.unc))}${row('Source', `<a href="${p.url}" rel="noopener">${esc(p.source)}</a>`)}${row('Source date', esc(p.updated))}${row('Checked here', esc(p.checked))}</dl></details>`;
}

/** One list of where every figure on a sheet comes from, for a sheet whose cells do not carry their own. */
function provTable(list: Cell[]): string {
  const cell = (k: string, v: string) => `<td role="cell" data-l="${k}">${v}</td>`;
  const row = (c: Cell, p: Prov) => `<tr role="row"><th scope="row" role="rowheader">${c.label || LABEL[c.key]}</th>${cell('What it is', [p.frame?.startsWith(p.measure) ? '' : p.measure, p.frame, p.also].filter(Boolean).map((t) => `${esc(t!).replace(/\.$/, '')}.`).join(' '))}${cell('How it is known', esc(p.kind))}${cell('Uncertainty', esc(p.unc))}${cell('Source', `<a href="${p.url}" rel="noopener">${esc(p.source)}</a>. ${esc(p.updated).replace(/\.$/, '')}. Checked here on ${esc(p.checked)}.`)}</tr>`;
  return `<details class="rc-all"><summary>Where these figures come from</summary><table role="table"><thead><tr><th scope="col">Figure</th><th scope="col">What it is</th><th scope="col">How it is known</th><th scope="col">Uncertainty</th><th scope="col">Source</th></tr></thead><tbody role="rowgroup">${list.filter((c) => c.prov).map((c) => row(c, c.prov!)).join('')}</tbody></table></details>`;
}

/** A note too long for half a phone screen: it would run down the page three words to a line. */
const isLong = (note = '') => note.replace(/<[^>]+>/g, '').length > 84;
/** The cells that take a whole row on a phone: every long one, and a short one left with nobody beside it. */
function wholeRows(list: Cell[]): boolean[] {
  const whole = list.map((c) => isLong(c.note));
  for (let i = 0; i < list.length; i++) if (!whole[i]) { if (i + 1 < list.length && !whole[i + 1]) i++; else whole[i] = true; }
  return whole;
}

/** The sheet's first four figures and the rest, in the sheet's own order: a phone shows the first four before the story and the rest after it. */
export function halves(cells: Cell[]): [Cell[], Cell[]] {
  const list = [...cells].sort((a, b) => ORDER.indexOf(a.key) - ORDER.indexOf(b.key));
  return [list.slice(0, 4), list.slice(4)];
}

/** `together`: the sources stand in one list under the sheet, not under each figure. */
export function sheet(cells: Cell[], together = false): string {
  const have = new Map(cells.map((c) => [c.key, c]));
  const list = ORDER.filter((k) => have.has(k)).map((k) => have.get(k)!);
  const whole = wholeRows(list);
  return `<dl class="rec-sheet">${list.map((c, i) => `<div class="rc${whole[i] ? ' long' : ''}" data-k="${c.key}"><dt>${c.label || LABEL[c.key]}</dt><dd><b>${c.value}</b>${c.unit ? ` <span>${c.unit}</span>` : ''}${c.note ? `<p>${c.note}</p>` : ''}${c.prov && !together ? provBlock(c.prov) : ''}</dd></div>`).join('')}</dl>${together ? provTable(list) : ''}`;
}

/** A sheet that a phone shows in two parts: four figures at the top with their notes behind a press, the others after the story (src/styles/story-sooner.css). */
export function shortSheet(cells: Cell[]): string {
  const [first, rest] = halves(cells);
  return `<details class="rec-say"><summary>About these figures</summary></details>${sheet(first)}${rest.length ? `<h2 class="rec-rest">More figures</h2>${sheet(rest)}` : ''}`;
}

/** The top of a record: where it sits, its name and kind on one line, and one sentence. */
export function head(o: { crumbs: [string, string][]; name: string; kind: string; lead?: string; badge?: string; date?: BylineDate }): string {
  return `<header class="rec-head"><nav class="crumbs" aria-label="Breadcrumb"><ol>${[...o.crumbs.map(([t, h]) => `<li><a href="${h}">${esc(t)}</a><span class="sep" aria-hidden="true">/</span></li>`), `<li><span aria-current="page">${esc(o.name)}</span></li>`].join('')}</ol></nav>
  <div class="rec-title"><h1>${esc(o.name)}</h1><p class="rec-kind">${esc(o.kind)}</p>${o.badge ? `<p class="rec-badge">${o.badge}</p>` : ''}</div>
  ${o.lead ? `<p class="rec-lead">${o.lead}</p>` : ''}${bylineHtml(o.date)}</header>`;
}

/** A number with a few significant figures, written the British way. */
export const sig = (n: number, s = 3) => Number(n.toPrecision(s)).toLocaleString('en-GB', { maximumFractionDigits: 6 });
/** A ratio said plainly: "2.3 per cent of the Earth's", "0.40 times the Earth's", "11 times the Earth's". */
export function ratio(x: number, what: string): string {
  if (x < 1e-4) return `About 1 in ${Number((1 / x).toPrecision(2)).toLocaleString('en-GB')} of ${what}`;
  if (x < 0.1) return `${sig(x * 100, 2)} per cent of ${what}`;
  if (x < 10) return `${x.toFixed(2)} times ${what}`;
  return `${sig(x, 2)} times ${what}`;
}

/** A mass as a headline figure: beside the Earth, which a reader can picture. The kilograms go in the note under it. */
export function massBeside(x: number): { value: string; unit: string } {
  if (x < 1e-2) {
    const n = 1 / x;
    const [d, w] = n >= 1e12 ? [1e12, ' million million'] : n >= 1e9 ? [1e9, ' billion'] : n >= 1e6 ? [1e6, ' million'] : [1, ''];
    return { value: `${sig(n / d, 2)}${w}`, unit: 'times lighter than the Earth' };
  }
  if (x < 0.1) return { value: `${sig(x * 100, 2)} per cent`, unit: 'of the Earth’s' };
  return { value: x < 10 ? x.toFixed(2) : sig(x), unit: 'times the Earth’s' };
}

/** Plain text made safe for HTML, with powers such as 10²⁶ or s⁻² set as real superscripts (the text face has no glyphs for most of them). */
export function supText(t: string): string {
  const map: Record<string, string> = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '−', 'ˣ': 'x' };
  // A lone ¹ ² ³ stays as typed (km², m³) unless it is a power of ten.
  return esc(t).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻ˣ]+/g, (m, i: number, all: string) => /[⁰⁴-⁹⁻ˣ]/.test(m) || m.length > 1 || all.slice(i - 2, i) === '10' ? `<sup>${[...m].map((c) => map[c]).join('')}</sup>` : m);
}
