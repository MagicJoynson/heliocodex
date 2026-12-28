// Sky events' two years on one line: every night's moonlight below it, every event above, and the best nights that can be seen
// from a place by name. Drawn for London when the site is built, and again in the browser for a reader somewhere else.
import { moonLit } from './week';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export interface Night { at: number; name: string; key: string; worth: number; seen: boolean }
export function band(nights: Night[], from: number, to: number, W: number, H: number, size: number, least: number): string {
  const X = (t: number) => ((t - from) / (to - from)) * W, base = H - 58, days = Math.round((to - from) / 86400000), deep = 26;
  const lit = Array.from({ length: days + 1 }, (_, k) => `${X(from + k * 86400000).toFixed(1)} ${(base + 2 + deep * moonLit(new Date(from + k * 86400000)).lit).toFixed(1)}`);
  let s = `<path class="bm" d="M0 ${base + 2}L${lit.join('L')}L${W} ${base + 2}z"/><path class="bl" d="M0 ${base}H${W}"/>`;
  for (let t = new Date(from); t.getTime() < to; t = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 1))) { const x = X(t.getTime()), jan = t.getUTCMonth() === 0; s += `<path class="bt" d="M${x.toFixed(1)} ${base}v${jan ? deep + 26 : deep + 6}"/><text class="bmo" x="${(x + 6).toFixed(1)}" y="${H - 8}">${W < 600 ? MONTHS[t.getUTCMonth()][0] : jan ? t.getUTCFullYear() : MONTHS[t.getUTCMonth()].slice(0, 3)}</text>`; }
  if (W < 600) s += `<text class="bn" x="0" y="14" style="font-size:17px">${new Date(from).getUTCFullYear()}</text>`;
  const here = nights.filter((e) => e.at >= from && e.at < to), named = here.filter((e) => e.seen && e.worth >= least), rows: number[] = [];
  for (const e of here.filter((q) => !named.includes(q))) s += `<circle class="bs" cx="${X(e.at).toFixed(1)}" cy="${base - 7}" r="${e.worth >= 45 ? 3 : 1.6}" data-at="${e.at}"/>`;
  // from the last to the first, each name stands above every later one whose line would run through it
  const most = Math.floor((base - size * 2.2) / (size * 1.45)), placed: { x: number; l: number; r: number; row: number }[] = [];
  for (const e of [...named].reverse()) {
    const x = X(e.at), label = e.name, w = label.length * size * 0.5 + 12, end = x + w > W, l = end ? x - w : x - 3, r = end ? x + 3 : x + w;
    let row = 0;
    while (placed.some((o) => (o.row === row && o.l < r && o.r > l) || (o.row >= row && o.x > l && o.x < r) || (o.row <= row && x > o.l && x < o.r))) if (++row > most) break;
    if (row > most) { s += `<circle class="bs" cx="${x.toFixed(1)}" cy="${base - 7}" r="3"/>`; continue; }
    placed.push({ x, l, r, row });
    const y = base - 22 - row * size * 1.45;
    s += `<a href="#${e.key}" data-at="${e.at}"><path class="bst" d="M${x.toFixed(1)} ${base}V${(y - size * 0.7).toFixed(1)}"/><circle class="bd" cx="${x.toFixed(1)}" cy="${base}" r="4"/><text class="bn" x="${(end ? x - 7 : x + 7).toFixed(1)}" y="${y.toFixed(1)}"${end ? ' text-anchor="end"' : ''} style="font-size:${size}px">${label}</text></a>`;
  }
  return s;
}
