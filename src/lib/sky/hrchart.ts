// The chart of named stars on /stars. The axes and the names of the brightest are drawn in the page; the dots are
// drawn on one canvas underneath, and one set of listeners works out which star is meant. A mouse gets a real link
// under the pointer; a finger gets a list under the chart of the stars within 24 px of the touch, which stays marked;
// the keyboard steps with arrows. The names are placed here, measured in the reader's own type, so none overlap.
type Dot = [slug: string, name: string, x: number, y: number, r: number, rgb: string];
const REACH = 12; // half of the smallest target, in CSS px

export function chart(plot: HTMLElement): void {
  const canvas = plot.querySelector('canvas')!, ctx = canvas.getContext('2d');
  const figure = plot.closest('figure')!, frame = plot.parentElement!;
  const hot = plot.querySelector<HTMLAnchorElement>('.hr-hot')!, panel = figure.querySelector<HTMLElement>('.hr-panel')!;
  const touch = plot.querySelector<SVGCircleElement>('.hr-touch')!;
  const ring = plot.querySelector<SVGCircleElement>('.hr-ring')!, label = plot.querySelector<SVGTextElement>('.hov')!;
  const said = document.getElementById('hr-said')!;
  const W = Number(plot.dataset.w), dots = JSON.parse(plot.dataset.dots!) as Dot[];
  const across = dots.map((_, i) => i).sort((a, b) => dots[a][2] - dots[b][2] || dots[a][3] - dots[b][3]);
  const down = dots.map((_, i) => i).sort((a, b) => dots[a][3] - dots[b][3] || dots[a][2] - dots[b][2]);
  let on = -1;
  const scale = () => plot.clientWidth / W;
  const href = (d: Dot) => `/stars/${d[0]}`;
  const names = [...plot.querySelectorAll<SVGTextElement>('text[data-star]')]; // brightest first
  const fixed = [...plot.querySelectorAll<SVGTextElement>('.zone, .sun-name')];
  const clash = (a: DOMRect, b: DOMRect) => a.x < b.x + b.width + 8 && b.x < a.x + a.width + 8 && a.y < b.y + b.height + 2 && b.y < a.y + a.height + 2;

  function paint(): void {
    const s = scale(), ratio = Math.min(devicePixelRatio || 1, 2), w = plot.clientWidth, h = plot.clientHeight;
    if (!ctx || !w) return;
    canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio);
    ctx.setTransform(ratio * s, 0, 0, ratio * s, 0, 0);
    for (const [, , x, y, r, rgb] of dots) { ctx.fillStyle = `rgb(${rgb})`; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  }
  // the stars within reach of a point (CSS px from the plot's corner): the large dots first, then nearest first
  function near(px: number, py: number): number[] {
    const s = scale(), found: [number, number][] = [];
    dots.forEach((d, i) => { const g = Math.hypot(d[2] * s - px, d[3] * s - py); if (g <= REACH) found.push([g, i]); });
    return found.sort((a, b) => dots[b[1]][4] - dots[a[1]][4] || a[0] - b[0]).map((f) => f[1]);
  }
  // a name goes right, left, above or below its dot: never over another name or a large dot, and on as few small
  // dots as it can. Returns false if all four would touch something.
  function fit(t: SVGTextElement, d: Dot, taken: DOMRect[]): boolean {
    const [, , x, y] = d, tall = parseFloat(getComputedStyle(t).fontSize), gap = Math.max(9, 12 / scale());
    // on a phone, the right edge of the chart as it first shows and the left edge when scrolled to the end: a name
    // that straddled either would be read half cut off
    const scroller = plot.parentElement!, edges = scroller.scrollWidth > scroller.clientWidth
      ? [scroller.clientWidth, scroller.scrollWidth - scroller.clientWidth].map((px) => (px - plot.offsetLeft) / scale()) : [];
    const tries: [number, number, string][] = [[x + gap, y + tall * 0.3, 'start'], [x - gap, y + tall * 0.3, 'end'], [x, y - gap - 1, 'middle'], [x, y + tall + gap - 3, 'middle']];
    const set = ([tx, ty, anchor]: [number, number, string]) => { t.setAttribute('x', String(tx)); t.setAttribute('y', String(ty)); t.setAttribute('text-anchor', anchor); };
    const under = (o: Dot, box: DOMRect) => o !== d && o[2] + o[4] + 3 > box.x && o[2] - o[4] - 3 < box.x + box.width && o[3] + o[4] > box.y && o[3] - o[4] < box.y + box.height;
    let best: [number, number, string] | undefined, fewest = Infinity;
    for (const [rank, spot] of tries.entries()) {
      set(spot);
      const box = t.getBBox();
      if (box.x < 100 || box.x + box.width > W || edges.some((e) => box.x < e && box.x + box.width > e) || taken.some((o) => clash(box, o)) || dots.some((o) => o[4] > 4 && under(o, box))) continue;
      const n = dots.filter((o) => under(o, box)).length + rank * 1.5; // beside the dot reads best
      if (n < fewest) { fewest = n; best = spot; }
    }
    if (best) set(best);
    return !!best;
  }
  const shown = () => names.filter((t) => t.style.display !== 'none');
  const dotOf = (t: SVGTextElement) => dots.find((o) => o[0] === t.dataset.star)!;

  // brightest first; a name with no room is left off, and fewer are shown on a phone
  function place(): void {
    plot.dataset.placed = '';
    const taken = fixed.map((t) => t.getBBox()), most = matchMedia('(max-width: 1000px)').matches ? 12 : names.length;
    let used = 0;
    for (const t of names) {
      t.style.display = '';
      if (used < most && fit(t, dotOf(t), taken)) { used++; taken.push(t.getBBox()); } else t.style.display = 'none';
    }
  }

  // ring and name one star; a star whose name is already on the chart is only ringed
  let covered: SVGTextElement[] = [];
  function show(i: number): void {
    on = i;
    ring.setAttribute('display', i < 0 ? 'none' : 'inline'); label.textContent = '';
    for (const t of covered) t.style.display = '';
    covered = [];
    if (i < 0) return;
    const d = dots[i], [slug, name, x, y] = d;
    ring.setAttribute('cx', String(x)); ring.setAttribute('cy', String(y)); ring.setAttribute('r', String(Math.max(7, 9 / scale())));
    if (shown().some((t) => t.dataset.star === slug)) return;
    label.textContent = name;
    if (fit(label, d, [...fixed, ...shown()].map((t) => t.getBBox()))) return;
    // no clear place: it takes one, and the names it lands on step aside
    const left = x > W - 160;
    label.setAttribute('x', String(left ? x - 10 : x + 10)); label.setAttribute('y', String(y - 8));
    label.setAttribute('text-anchor', left ? 'end' : 'start');
    const box = label.getBBox();
    covered = shown().filter((t) => clash(box, t.getBBox()));
    for (const t of covered) t.style.display = 'none';
  }
  const close = () => { panel.hidden = true; panel.replaceChildren(); touch.setAttribute('display', 'none'); };
  const at = (e: MouseEvent) => { const b = plot.getBoundingClientRect(); return near(e.clientX - b.left, e.clientY - b.top); };

  plot.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const i = at(e)[0] ?? -1;
    if (i !== on) show(i);
    hot.hidden = i < 0;
    if (i < 0) return;
    hot.href = href(dots[i]); hot.style.left = `${dots[i][2] * scale()}px`; hot.style.top = `${dots[i][3] * scale()}px`;
  });
  plot.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { hot.hidden = true; show(-1); } });
  plot.addEventListener('click', (e) => {
    if ((e.target as Element).closest('a')) return;
    const found = at(e).slice(0, 4);
    close(); show(found[0] ?? -1);
    if (!found.length) return;
    // the place touched stays marked on the chart, and the stars there are listed under it
    const b = plot.getBoundingClientRect(), k = scale();
    touch.setAttribute('cx', String((e.clientX - b.left) / k)); touch.setAttribute('cy', String((e.clientY - b.top) / k)); touch.setAttribute('r', String(REACH / k));
    touch.setAttribute('display', 'inline');
    const title = document.createElement('p'); title.textContent = found.length === 1 ? 'The star you touched' : 'The stars where you touched';
    panel.append(title, ...found.map((i) => { const a = document.createElement('a'); a.href = href(dots[i]); a.textContent = `Meet ${dots[i][1]} →`; return a; }));
    panel.hidden = false;
    said.textContent = `${found.map((i) => dots[i][1]).join(', ')}. Listed under the chart.`;
  });
  plot.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { close(); show(-1); return; }
    if (e.key === 'Enter' && on >= 0 && e.target === plot) { location.href = href(dots[on]); return; }
    const order = e.key === 'ArrowLeft' || e.key === 'ArrowRight' ? across : e.key === 'ArrowUp' || e.key === 'ArrowDown' ? down : null;
    if (!order) return;
    e.preventDefault(); close();
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
    const i = on < 0 ? order[0] : order[(order.indexOf(on) + step + order.length) % order.length];
    show(i);
    said.textContent = `${dots[i][1]}. Press Enter to open its page.`;
    // bring it into view where the chart scrolls sideways
    const x = plot.offsetLeft + dots[i][2] * scale();
    if (x < frame.scrollLeft + 40 || x > frame.scrollLeft + frame.clientWidth - 40) frame.scrollLeft = x - frame.clientWidth / 2;
  });
  new ResizeObserver(() => { close(); show(-1); hot.hidden = true; paint(); place(); }).observe(plot);
  document.fonts?.ready.then(place);
}
