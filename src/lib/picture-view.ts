/**
 * A picture opened to the full window. Any link marked `data-picture` inside a figure opens the file it points to, with the figure's
 * own caption and credit under it. The link works as a plain link without this script. The browser's own <dialog> keeps the keyboard
 * inside, closes on Escape and puts the focus back on the link.
 * Links marked `data-set` belong together: Previous and Next, the arrow keys and a swipe go from one to another.
 */
let box: HTMLDialogElement | null = null, now: HTMLAnchorElement | null = null;
/** the pictures that belong together on this page, with the one it opens on */
const set = document.querySelector('a[data-set]') ? [...document.querySelectorAll<HTMLAnchorElement>('.op-open[data-picture], a[data-set]')] : [];
const step = (by: number) => { const i = now ? set.indexOf(now) : -1; if (i >= 0) show(set[(i + by + set.length) % set.length]); };

function build(): HTMLDialogElement {
  const d = document.createElement('dialog');
  d.className = 'pv';
  d.innerHTML = '<div class="pv-pic" tabindex="0" role="region" aria-label="The picture. When it is enlarged, the arrow keys move it."><img alt="" /><p class="pv-wait" role="status">Loading the picture</p></div><div class="pv-foot"><p class="pv-cap" aria-live="polite"></p><p class="pv-go" hidden><button type="button" class="pv-prev">Previous</button><span class="pv-count"></span><button type="button" class="pv-next">Next</button></p><button type="button" class="pv-zoom" aria-pressed="false">Zoom in</button><button type="button" class="pv-close">Close</button></div>';
  d.querySelector('.pv-close')!.addEventListener('click', () => d.close());
  // enlarged, the picture is drawn at its full size (at least twice the window, less for a small file) and the window scrolls over it
  const pic = d.querySelector<HTMLElement>('.pv-pic')!, zoom = d.querySelector<HTMLButtonElement>('.pv-zoom')!;
  const big = (on: boolean, x = .5, y = .5) => {
    d.classList.toggle('pv-big', on);
    zoom.setAttribute('aria-pressed', String(on));
    zoom.textContent = on ? 'Show it all' : 'Zoom in';
    if (on) pic.scrollTo(pic.scrollWidth * x - pic.clientWidth / 2, pic.scrollHeight * y - pic.clientHeight / 2);
  };
  zoom.addEventListener('click', () => { const [x, y] = (d.dataset.middle || '.5 .5').split(' ').map(Number); big(!d.classList.contains('pv-big'), x, y); });
  // a press on the picture enlarges the part that was pressed
  pic.addEventListener('click', (e) => {
    if (d.classList.contains('pv-big')) return big(false);
    const i = d.querySelector('img')!, r = pic.getBoundingClientRect(), k = Math.min(r.width / i.width, r.height / i.height);
    big(true, .5 + (e.clientX - r.left - r.width / 2) / (i.width * k), .5 + (e.clientY - r.top - r.height / 2) / (i.height * k));
  });
  d.addEventListener('close', () => big(false));
  d.querySelector('.pv-prev')!.addEventListener('click', () => step(-1));
  d.querySelector('.pv-next')!.addEventListener('click', () => step(1));
  // enlarged, the arrow keys and a finger move the picture itself
  d.addEventListener('keydown', (e) => { if (d.classList.contains('pv-big')) return; if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
  let from: Touch | null = null;
  pic.addEventListener('touchstart', (e) => { from = e.touches.length === 1 && !d.classList.contains('pv-big') ? e.touches[0] : null; }, { passive: true });
  pic.addEventListener('touchend', (e) => {
    const t = e.changedTouches[0], x = from ? t.clientX - from.clientX : 0, y = from ? t.clientY - from.clientY : 0;
    from = null;
    if (Math.abs(x) > 50 && Math.abs(x) > 2 * Math.abs(y)) { if (e.cancelable) e.preventDefault(); step(x < 0 ? 1 : -1); }
  });
  d.addEventListener('close', () => { if (now && set.includes(now)) now.focus(); document.documentElement.classList.remove('pv-on'); d.querySelector('img')!.removeAttribute('src'); });
  // the last line of a long caption fades while there is more below it
  const cap = d.querySelector('.pv-cap')!, more = () => { cap.classList.toggle('pv-more', cap.scrollHeight - cap.scrollTop - cap.clientHeight > 4); };
  cap.addEventListener('scroll', more, { passive: true });
  new ResizeObserver(more).observe(cap);
  new MutationObserver(more).observe(cap, { childList: true, subtree: true, attributes: true, attributeFilter: ['open'] });
  document.body.append(d);
  return d;
}

/** The names and lines laid over a sky we drew: copied into the full window, over the same picture. A phone gets the tall picture its page shows. */
function names(fig: Element, img: HTMLImageElement, a: HTMLAnchorElement) {
  img.parentElement!.querySelector('svg')?.remove();
  const svg = [...fig.querySelectorAll<SVGElement>('.op-sky')].find((s) => getComputedStyle(s).display !== 'none');
  if (!svg) return a.href;
  const copy = svg.cloneNode(true) as SVGElement, [, , w, h] = svg.getAttribute('viewBox')!.split(' ');
  copy.setAttribute('class', 'op-sky pv-sky'); copy.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  // a line that runs off the edge of the picture must not run on over the black beside it
  copy.insertAdjacentHTML('afterbegin', `<clipPath id="pv-edge"><rect width="${w}" height="${h}"/></clipPath>`);
  copy.querySelectorAll('path, text').forEach((e) => e.setAttribute('clip-path', 'url(#pv-edge)'));
  img.width = Number(w); img.height = Number(h);
  img.style.setProperty('--w', w); copy.style.setProperty('--w', w);
  img.after(copy);
  return svg.classList.contains('op-sky-tall') ? a.dataset.tall! : a.href;
}

function show(a: HTMLAnchorElement) {
  const fig = a.closest('figure')!;
  box ??= build();
  now = a;
  if (box.classList.contains('pv-big')) box.querySelector<HTMLButtonElement>('.pv-zoom')!.click();
  const img = box.querySelector('img')!, wait = box.querySelector<HTMLElement>('.pv-wait')!;
  const alt = (a.querySelector('img') ?? fig.querySelector('img'))?.alt ?? '';
  img.alt = alt;
  img.width = Number(a.dataset.w); img.height = Number(a.dataset.h);
  box.dataset.middle = a.dataset.middle ?? '';
  img.style.setProperty('--w', a.dataset.w!);
  wait.hidden = false; wait.textContent = 'Loading the picture';
  img.onload = () => { wait.hidden = true; };
  img.onerror = () => { wait.textContent = 'The picture could not be loaded.'; };
  img.src = names(fig, img, a);
  box.querySelector('.pv-cap')!.innerHTML = a.dataset.say ?? (fig.querySelector('[data-cap]') ?? fig.querySelector('figcaption'))?.innerHTML ?? '';
  box.querySelector('.pv-cap .op-say')?.remove(); // here the caption is always open
  box.querySelector('.pv-cap')!.scrollTop = 0;
  const i = set.indexOf(a);
  box.querySelector<HTMLElement>('.pv-go')!.hidden = i < 0;
  box.querySelector('.pv-count')!.textContent = `${i + 1} of ${set.length}`;
  // the next picture is fetched while this one is looked at
  if (i >= 0) img.addEventListener('load', () => { new Image().src = set[(i + 1) % set.length].href; }, { once: true });
  box.setAttribute('aria-label', `Picture: ${document.querySelector('h1')?.textContent ?? ''}`);
}

function open(a: HTMLAnchorElement) {
  if (!a.closest('figure') || typeof HTMLDialogElement === 'undefined') { location.href = a.href; return; }
  show(a);
  const box = document.querySelector<HTMLDialogElement>('dialog.pv')!;
  document.documentElement.classList.add('pv-on');
  box.showModal();
  box.querySelector<HTMLButtonElement>('.pv-close')!.focus();
}

document.querySelectorAll<HTMLAnchorElement>('a[data-picture]').forEach((a) => {
  a.setAttribute('role', 'button');
  a.setAttribute('aria-haspopup', 'dialog');
  a.addEventListener('click', (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); open(a); });
  a.addEventListener('keydown', (e) => { if (e.key === ' ') { e.preventDefault(); open(a); } });
});
export {};
