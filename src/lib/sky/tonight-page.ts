// Writes "tonight" into a page, for the reader's place (the one chosen on the sky map, or a guess from the clock).
import { herePlace } from './remember';
import { clockIn } from './cities';
import { seen, tonightAt, tonightWords, needWords, toTen, LARGE_FAINT, type Need, type Pos } from './tonight';

export interface Asked { id: string; pos: Pos; need: Need; /** the page's own words already say what it takes */ said?: boolean; thin?: boolean }

/** The link that opens the sky map turned to a place among the stars. */
export const mapHref = (pos: Pos, more = '') => `/sky#at=${pos[0]},${pos[1]}${more}`;

export function writeTonight(box: HTMLElement): void {
  const a = JSON.parse(box.dataset.tonight!) as Asked, here = herePlace(), clock = (d: Date) => clockIn(d, here.zone);
  if (a.need === 'radio') return;
  const night = tonightAt(new Date(), here.lat, here.lon), s = seen(night, a.pos);
  const words = document.createElement('p');
  const need = s.kind === 'never' || s.kind === 'horizon' || (a.said && !(LARGE_FAINT.has(a.id) && !a.thin)) ? '' : needWords(a.need, a.id);
  words.textContent = `${tonightWords(night, s, here.from, clock, here.zone)} ${need}`.trim();
  // under the first words of the page: that it is up or not, and where or when to look
  const top = document.querySelector<HTMLElement>('[data-tonight-top]');
  if (top) top.textContent = tonightWords(night, s, here.from, clock, here.zone).split(/(?<=\.) /).slice(0, 2).join(' ');
  const how = document.createElement('p');
  how.className = 'tonight-how';
  function link(href: string, text: string) { const e = document.createElement('a'); e.href = href; e.textContent = text; return e; }
  if (s.kind === 'up') how.append(link(mapHref(a.pos, `&pick=dso:${a.id}`), 'Show me on the sky map'), '. ');
  how.append(here.guessed ? `${here.name} is a guess from your device's clock. ` : '', link('/sky#where', 'Change place'), '.');
  box.replaceChildren(words, how);
  // and a short way down to it from the row under the name, since the words are far down the page
  const row = document.querySelector('.obj-bar ul');
  if (row) {
    const item = document.createElement('li');
    const soon = s.kind === 'up' && s.first!.at.getTime() - night.evening.getTime() < 20 * 60000;
    item.append(link('#tonight', s.kind !== 'up' ? 'How to see it' : soon && night.begun ? 'Tonight: up now' : `Tonight: from ${clock(toTen(soon ? night.evening : s.first!.at))}`));
    row.prepend(item);
  }
}
