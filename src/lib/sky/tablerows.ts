// One row of the star table, as the page carries it and as it is written out. The page holds the whole list as
// data and writes only the rows in view; the build writes the first of them, for readers without script.
export type Row = [slug: string, name: string, con: number, kind: string, ly: number, mag: number, lum: number, index: number, named: 0 | 1, compare: 0 | 1];

export const PER_PAGE = 50;
export const CLASS_NAME: Record<string, string> = { O: 'O, blue', B: 'B, blue-white', A: 'A, white', F: 'F, yellow-white', G: 'G, yellow', K: 'K, orange', M: 'M, red', D: 'White dwarf' };

const ly = (n: number) => (n < 10 ? n.toFixed(2) : n < 1000 ? String(Math.round(n)) : Math.round(n).toLocaleString('en-GB'));
const mag = (m: number) => { const t = Math.abs(m).toFixed(1); return m < 0 && t !== '0.0' ? '−' + t : t; };
const lum = (l: number) => (l >= 100 ? Math.round(l).toLocaleString('en-GB') : l >= 1 ? l.toFixed(1).replace(/\.0$/, '') : l >= 0.01 ? l.toFixed(2) : l.toExponential(0).replace(/e-(\d+)/, (_, p: string) => ` × 10⁻${[...p].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]).join('')}`));
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

export function rowHtml([slug, name, con, kind, d, m, g, index, , compare]: Row, cons: string[]): string {
  const n = esc(name);
  return `<tr><th scope="row"><a href="/stars/${slug}">${n}</a></th><td>${esc(cons[con] ?? '')}</td><td>${CLASS_NAME[kind] ?? 'Not known'}</td><td class="n">${ly(d)} ly</td><td class="n">mag ${mag(m)}</td><td class="n">${lum(g)} Suns</td>`
    + `<td class="go"><a href="/explore?go=star:${index}">In 3D<span class="vh"> (fly to ${n})</span></a>${compare ? ` <a class="cmp" href="/stars/compare?a=sun&amp;b=${slug}">Compare<span class="vh"> ${n} with the Sun</span></a>` : ''}</td></tr>`;
}
