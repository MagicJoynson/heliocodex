// What an Atlas drawing does once its page is open: puts each world where it is now, keeps the names clear of them, and
// ties each line in the lists to its path. Without this the page still has every path, every name and the whole list.
import type { KeplerOrbit } from './types';
import { dotAt, pointAt, topView, type Plate } from './chart';
import { julianDate, keplerPosition } from './kepler';
import { leader, nameOff, namePath, settle, type Disc } from './settle';
import type { SheetData } from './sheet';
import { centuriesSinceJ2000, elements, positionAU } from '../../orbit';

interface Data { parent: string; dots: string; letter: Record<'wide' | 'small', number>; grow: Record<'wide' | 'small', number>; parentOrbit?: KeplerOrbit; figures: SheetData[]; orbits: Record<string, KeplerOrbit> }

const holder = document.getElementById('plate-data');
if (holder) {
  const data = JSON.parse(holder.textContent || '{}') as Data;
  const sheets = data.figures.map((f) => ({ f, svg: document.querySelector<SVGSVGElement>(`svg.sheet[data-figure="${f.id}"]`)!, p: topView(data.parent, f.spanKm, 440, f.view, f.centreKm) }));
  const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' });
  const narrow = matchMedia('(max-width: 63.99em)');
  /** the drawings of stars and galaxies, which stay as they were drawn */
  const deep = document.querySelectorAll<SVGSVGElement>('svg.sheet.deep');
  let jd = 0;

  const place = () => {
    const now = new Date();
    jd = julianDate(now);
    // the parent from the Sun, so the Sun lies the other way. Dwarf planets carry their own orbit.
    const s = elements[data.parent] ? positionAU(data.parent, centuriesSinceJ2000(now)) : data.parentOrbit ? keplerPosition(data.parentOrbit, 'sun', jd) : null;
    for (const { f, svg, p } of sheets) {
      const discs: Disc[] = [];
      for (const g of svg.querySelectorAll<SVGGElement>('[data-dot]')) {
        const id = g.dataset.dot!, [x, y] = dotAt(p, data.orbits[id], jd);
        g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
        discs.push({ x, y, r: f.r[id] ?? f.dot, id });
      }
      for (const kind of ['wide', 'small'] as const) {
        const spots = f.names[kind], { at, turn, under, off } = settle(p, data.orbits, jd, spots, discs, data.letter[kind], f.crowd ? 1 : data.grow[kind]);
        for (const spot of spots) {
          const path = document.getElementById(`n-${kind}-${f.id}-${spot.id}`)!;
          if (spot.to) {
            const l = leader(p, data.orbits[spot.id], jd, spot, turn[spot.id]), t = path.nextElementSibling!;
            path.setAttribute('d', `M${l.x.toFixed(1)} ${l.y.toFixed(1)}L${l.tx.toFixed(1)} ${l.ty.toFixed(1)}`);
            t.setAttribute('x', (l.tx + (l.right ? 6 : -6)).toFixed(1)); t.setAttribute('y', (l.ty + 8).toFixed(1)); t.setAttribute('text-anchor', l.right ? 'start' : 'end');
            continue;
          }
          if (at[spot.id] !== spot.at) path.setAttribute('d', namePath(p, data.orbits[spot.id], jd, spot, at[spot.id], kind === 'small'));
          const name = path.nextElementSibling!;
          name.setAttribute('dy', String(nameOff(under.has(spot.id), kind === 'small')));
          name.setAttribute('display', off.has(spot.id) ? 'none' : 'inline');
          spot.at = at[spot.id]; // a name stays where it is until a world comes by
        }
      }
      const arrow = svg.querySelector<SVGGElement>('[data-sunward]');
      if (arrow && s && !f.adrift) {
        const [sx, sy] = p.project(-s[0], -s[1], -s[2]);
        arrow.querySelector('path')!.setAttribute('transform', `rotate(${((Math.atan2(sy, sx) * 180) / Math.PI).toFixed(1)})`);
        arrow.style.display = '';
      }
      const when = svg.parentElement!.querySelector('[data-when]');
      if (when) when.textContent = f.adrift ? 'The path only: which way it points is not known.' : `${data.dots} placed for ${day.format(now)} at ${time.format(now)} UTC.`;
      svg.classList.add('live');
    }
  };
  place();
  setInterval(place, 60_000);
  document.documentElement.classList.add('plates-live');

  /* Lighting. What the pointer or the keyboard is on comes first, then the line last opened. */
  const now = { over: '', focus: '', open: '' }, group = { over: '', focus: '', open: '' };
  let lit = '', litGroup = '';
  const each = (id: string, fn: (el: Element) => void) => { for (const el of document.querySelectorAll(`[data-body="${CSS.escape(id)}"], [data-dot="${CSS.escape(id)}"]`)) fn(el); };
  // a path or a star with no name on it says its name beside itself while it is lit
  const say = (svg: SVGSVGElement, id: string, p?: Plate) => {
    const text = svg.querySelector<SVGTextElement>('[data-lit-name]');
    if (!text) return;
    text.textContent = '';
    const dot = id ? svg.querySelector<SVGElement>(`[data-dot="${CSS.escape(id)}"]`) : null;
    if (!id || !(p ? svg.querySelector(`.orbit[data-body="${CSS.escape(id)}"]`) : dot)) return;
    if ([...svg.querySelectorAll(`.names [data-body="${CSS.escape(id)}"]`)].some((t) => t.getClientRects().length)) return;
    const name = document.querySelector(`details[data-body="${CSS.escape(id)}"] summary b`)?.textContent;
    if (!name) return;
    const [x, y] = !p ? ['cx', 'cy'].map((a) => Number(dot!.getAttribute(a))) : dot ? dotAt(p, data.orbits[id], jd) : pointAt(p, data.orbits[id], jd, 45), left = x > 200;
    text.setAttribute('x', (x + (left ? -20 : 20)).toFixed(1)); text.setAttribute('y', (y + 9).toFixed(1));
    text.setAttribute('text-anchor', left ? 'end' : 'start');
    text.textContent = name;
  };
  const show = () => {
    const id = now.over || now.focus || now.open, g = group.over || group.focus || group.open;
    if (id !== lit) {
      if (lit) each(lit, (el) => el.classList.remove('on'));
      if (id) each(id, (el) => el.classList.add('on'));
      for (const { svg, p } of sheets) say(svg, id, p);
      for (const svg of deep) say(svg, id);
      lit = id;
    }
    if (g !== litGroup) {
      litGroup = g;
      for (const { svg } of sheets) {
        const has = !!g && !!svg.querySelector(`[data-group="${g}"]`);
        svg.classList.toggle('pick', has);
        svg.classList.toggle('many', has && svg.querySelectorAll(`[data-group="${g}"]`).length > 60);
        if (has) for (const o of svg.querySelectorAll<SVGElement>('.orbit')) { const yes = o.dataset.group === g; o.classList.toggle('in', yes); svg.querySelector(`[data-dot="${CSS.escape(o.dataset.body!)}"]`)?.classList.toggle('in', yes); for (const n of svg.querySelectorAll(`.name[data-body="${CSS.escape(o.dataset.body!)}"]`)) n.classList.toggle('in', yes); }
      }
    }
  };
  const at = (t: EventTarget | null) => {
    const el = t instanceof Element ? t : null;
    return { id: el?.closest<HTMLElement>('[data-body]')?.dataset.body ?? el?.closest<SVGElement>('[data-dot]')?.dataset.dot ?? '', group: el?.closest<HTMLElement>('.ag > summary') ? el.closest<HTMLElement>('[data-family]')?.dataset.family ?? '' : '' };
  };
  document.addEventListener('pointerover', (e) => { if (e.pointerType !== 'mouse') return; const h = at(e.target); now.over = h.id; group.over = h.group; show(); });
  document.addEventListener('focusin', (e) => { const h = at(e.target); now.focus = h.id; group.focus = h.group; show(); });
  document.addEventListener('focusout', () => { now.focus = ''; group.focus = ''; show(); });

  // on a phone the drawing is soon out of sight above the list, so an open line carries a small copy with its own path lit
  const small = (row: HTMLDetailsElement) => {
    row.querySelector('.ar-map')?.remove();
    const id = row.dataset.body!, sheet = sheets.find(({ svg }) => row.closest('.at')?.contains(svg));
    if (!row.open || !narrow.matches) return;
    const map = document.createElement('span');
    map.className = 'ar-map';
    if (!sheet) {
      const svg = row.closest('.at')?.querySelector('svg.sheet.deep'), dot = svg?.querySelector(`[data-dot="${CSS.escape(id)}"]`);
      if (!svg || !dot) return;
      map.innerHTML = `<svg viewBox="-460 -460 920 920" aria-hidden="true">${[...svg.querySelectorAll('.rings circle')].map((r) => `<circle class="far" r="${r.getAttribute('r')}"/>`).join('')}<circle class="here" r="14"/><circle class="on" cx="${dot.getAttribute('cx')}" cy="${dot.getAttribute('cy')}" r="24"/></svg>`;
      row.querySelector('p')!.prepend(map);
      return;
    }
    const { f, svg, p } = sheet, [ox, oy] = p.origin, dot = svg.querySelector(`[data-dot="${CSS.escape(id)}"]`);
    map.innerHTML = `<svg viewBox="-460 -460 920 920" aria-hidden="true">${f.ids.map((o) => (o === id ? '' : `<use href="#o-${f.id}-${o}"/>`)).join('')}<circle class="here" cx="${ox}" cy="${oy}" r="14"/><use class="on" href="#o-${f.id}-${id}"/>${dot ? `<circle class="on" transform="${dot.getAttribute('transform')}" r="24"/>` : ''}</svg>`;
    if (f.crowd) map.classList.add('crowd');
    row.querySelector('p')!.prepend(map);
  };
  for (const row of document.querySelectorAll<HTMLDetailsElement>('.ar details')) row.addEventListener('toggle', () => {
    if (row.dataset.still !== undefined) { delete row.dataset.still; return; } // it was open when the page came
    if (row.open) now.open = row.dataset.body!; else if (now.open === row.dataset.body) now.open = '';
    small(row); show();
  });
  for (const g of document.querySelectorAll<HTMLDetailsElement>('.ag[data-family]')) g.addEventListener('toggle', (e) => {
    if (e.target !== g) return;
    if (g.open) group.open = g.dataset.family!; else if (group.open === g.dataset.family) group.open = '';
    show();
  });

  // a path is part of a picture, not a link (the lines in the list are): pressing one still finds its line
  document.addEventListener('click', (e) => {
    if (!(e.target instanceof Element) || !e.target.closest('svg.sheet')) return;
    let { id } = at(e.target);
    if (narrow.matches) {
      // a finger is wide and the worlds are small: take the nearest one within reach before the path under it
      let near = 26;
      for (const d of e.target.closest('svg')!.querySelectorAll<SVGElement>('[data-dot]')) { const r = d.getBoundingClientRect(), far = Math.hypot(r.x + r.width / 2 - e.clientX, r.y + r.height / 2 - e.clientY); if (far < near) { near = far; id = d.dataset.dot!; } }
       now.open = id; now.focus = ''; show(); } else if (id) { if (location.hash === `#${id}`) land(); else location.hash = id; }
  });
  const land = () => {
    const to = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!to?.closest('.ar')) return;
    for (let d = to.closest('details'); d; d = d.parentElement?.closest('details') ?? null) d.open = true;
    now.open = to.id; show();
    to.closest('details')!.scrollIntoView();
  };
  addEventListener('hashchange', land);
  if (location.hash) land();
}
