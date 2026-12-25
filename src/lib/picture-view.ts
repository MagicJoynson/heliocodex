/**
 * A picture opened to the full window. Any link marked `data-picture` inside a figure opens the file it points to, with the figure's
 * own caption and credit under it. The link works as a plain link without this script. The browser's own <dialog> keeps the keyboard
 * inside, closes on Escape and puts the focus back on the link.
 */
let box: HTMLDialogElement | null = null;

function build(): HTMLDialogElement {
  const d = document.createElement('dialog');
  d.className = 'pv';
  d.innerHTML = '<div class="pv-pic" tabindex="0" role="region" aria-label="The picture. When it is enlarged, the arrow keys move it."><img alt="" /><p class="pv-wait" role="status">Loading the picture</p></div><div class="pv-foot"><p class="pv-cap"></p><button type="button" class="pv-zoom" aria-pressed="false">Zoom in</button><button type="button" class="pv-close">Close</button></div>';
  d.querySelector('.pv-close')!.addEventListener('click', () => d.close());
  // enlarged, the picture is drawn at its full size (at least twice the window, less for a small file) and the window scrolls over it
  const pic = d.querySelector<HTMLElement>('.pv-pic')!, zoom = d.querySelector<HTMLButtonElement>('.pv-zoom')!;
  const set = (on: boolean, x = .5, y = .5) => {
    d.classList.toggle('pv-big', on);
    zoom.setAttribute('aria-pressed', String(on));
    zoom.textContent = on ? 'Show it all' : 'Zoom in';
    if (on) pic.scrollTo(pic.scrollWidth * x - pic.clientWidth / 2, pic.scrollHeight * y - pic.clientHeight / 2);
  };
  zoom.addEventListener('click', () => { const [x, y] = (d.dataset.middle || '.5 .5').split(' ').map(Number); set(!d.classList.contains('pv-big'), x, y); });
  // a press on the picture enlarges the part that was pressed
  pic.addEventListener('click', (e) => {
    if (d.classList.contains('pv-big')) return set(false);
    const i = d.querySelector('img')!, r = pic.getBoundingClientRect(), k = Math.min(r.width / i.width, r.height / i.height);
    set(true, .5 + (e.clientX - r.left - r.width / 2) / (i.width * k), .5 + (e.clientY - r.top - r.height / 2) / (i.height * k));
  });
  d.addEventListener('close', () => set(false));
  d.addEventListener('close', () => { document.documentElement.classList.remove('pv-on'); d.querySelector('img')!.removeAttribute('src'); });
  document.body.append(d);
  return d;
}

function open(a: HTMLAnchorElement) {
  const fig = a.closest('figure');
  if (!fig || typeof HTMLDialogElement === 'undefined') { location.href = a.href; return; }
  box ??= build();
  const img = box.querySelector('img')!, wait = box.querySelector<HTMLElement>('.pv-wait')!;
  const alt = fig.querySelector('img')?.alt ?? '';
  img.alt = alt;
  img.width = Number(a.dataset.w); img.height = Number(a.dataset.h);
  box.dataset.middle = a.dataset.middle ?? '';
  img.style.setProperty('--w', a.dataset.w!);
  wait.hidden = false; wait.textContent = 'Loading the picture';
  img.onload = () => { wait.hidden = true; };
  img.onerror = () => { wait.textContent = 'The picture could not be loaded.'; };
  img.src = a.href;
  box.querySelector('.pv-cap')!.innerHTML = fig.querySelector('figcaption')?.innerHTML ?? '';
  box.setAttribute('aria-label', `Picture: ${document.querySelector('h1')?.textContent ?? ''}`);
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
