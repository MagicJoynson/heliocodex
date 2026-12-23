// The chart of named stars on /stars. The axes and the names of the brightest are drawn in the page; the dots are
// drawn on one canvas underneath, and one set of listeners works out which star is meant. A mouse gets a real link
// under the pointer; a finger gets the names of the stars within 24 px of the touch; the keyboard steps with arrows.
type Dot = [slug: string, name: string, x: number, y: number, r: number, rgb: string];
const REACH = 12; // half of the smallest target, in CSS px

export function chart(plot: HTMLElement): void {
  const canvas = plot.querySelector('canvas')!, ctx = canvas.getContext('2d');
  const hot = plot.querySelector<HTMLAnchorElement>('.hr-hot')!, pick = plot.querySelector<HTMLElement>('.hr-pick')!;
  const ring = plot.querySelector<SVGCircleElement>('.hr-ring')!, label = plot.querySelector<SVGTextElement>('.hov')!;
  const said = document.getElementById('hr-said')!;
  const W = Number(plot.dataset.w), dots = JSON.parse(plot.dataset.dots!) as Dot[];
  const across = dots.map((_, i) => i).sort((a, b) => dots[a][2] - dots[b][2] || dots[a][3] - dots[b][3]);
  const down = dots.map((_, i) => i).sort((a, b) => dots[a][3] - dots[b][3] || dots[a][2] - dots[b][2]);
  let on = -1;
  const scale = () => plot.clientWidth / W;
  const href = (d: Dot) => `/stars/${d[0]}`;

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
  // ring and name one star
  function show(i: number): void {
    on = i;
    ring.toggleAttribute('hidden', i < 0); label.textContent = '';
    if (i < 0) return;
    const [, name, x, y] = dots[i], left = x > W - 160;
    ring.setAttribute('cx', String(x)); ring.setAttribute('cy', String(y));
    label.textContent = name;
    label.setAttribute('x', String(left ? x - 10 : x + 10)); label.setAttribute('y', String(y - 8));
    label.setAttribute('text-anchor', left ? 'end' : 'start');
  }
  const close = () => { pick.hidden = true; pick.replaceChildren(); };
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
    pick.append(...found.map((i) => { const a = document.createElement('a'); a.href = href(dots[i]); a.textContent = `Meet ${dots[i][1]} →`; return a; }));
    pick.hidden = false;
    // kept inside the part of the chart that can be seen
    const s = scale(), frame = plot.closest('figure')!.getBoundingClientRect(), b = plot.getBoundingClientRect(), half = pick.offsetWidth / 2;
    const lo = Math.max(0, frame.left - b.left) + half, hi = Math.min(plot.clientWidth, frame.right - b.left) - half;
    pick.style.left = `${Math.max(lo, Math.min(hi, dots[found[0]][2] * s))}px`;
    const y = dots[found[0]][3] * s;
    pick.style.top = `${y}px`;
    pick.classList.toggle('above', y > plot.clientHeight / 2);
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
    const frame = plot.closest('figure')!, x = plot.offsetLeft + dots[i][2] * scale();
    if (x < frame.scrollLeft + 40 || x > frame.scrollLeft + frame.clientWidth - 40) frame.scrollLeft = x - frame.clientWidth / 2;
  });
  new ResizeObserver(() => { close(); hot.hidden = true; paint(); }).observe(plot);
}
