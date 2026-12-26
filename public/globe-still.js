// A still of the globe for the planet and Sun pages, shown where the 3D globe will be while its scripts and maps are on
// their way. It is a picture of our own globe at its opening pose, and it is placed by the same sums as the globe
// (placeBeside and the upright rule in src/lib/journey/engine.ts: change them together), so nothing moves at the
// change-over. The page's body says the globe's starting height in radii, and whether it has rings (data-still).
// `node scripts/globe-stills.mjs` draws the stills again after a change to a globe's look or opening pose.
(() => {
  const canvas = document.getElementById('journey');
  const { world, still } = document.body.dataset;
  if (!canvas || !still || document.body.classList.contains('no-gl')) return;
  const [alt, rings] = still.split(' ').map(Number);
  const img = new Image();
  img.id = 'still';
  img.alt = '';
  img.fetchPriority = 'high';
  // a phone's globe is not turned down behind the words as a wide screen's is, so it has its own still
  img.src = `/img/stills/${world}${innerWidth < 761 ? '-phone' : ''}.webp`;
  // the ball fades into the black round it; Saturn's square is cut to the shape of its rings
  const cut = rings ? 'radial-gradient(50% 30%, #000 90%, transparent)' : 'radial-gradient(closest-side, #000 93%, transparent)';
  Object.assign(img.style, { position: 'fixed', maxWidth: 'none', pointerEvents: 'none', transition: 'opacity .45s ease', maskImage: cut, webkitMaskImage: cut });
  addEventListener('beforeprint', () => img.remove());
  const R = rings ? 2.35 : 1;
  const place = () => {
    const W = innerWidth, H = innerHeight;
    const dr = (H / 2) * Math.tan(Math.asin(1 / (1 + alt))) / Math.tan((19 * Math.PI) / 180);
    const copy = document.querySelector('.beat[data-p="0"] .copy');
    let cx = W / 2, cy = H / 2, zoom = 1;
    if (W / H <= 10 / 11) {
      const top = 66, bottom = (copy ? copy.getBoundingClientRect().top + scrollY : H * 0.4) - 12;
      const D = Math.max(80, rings ? Math.min((bottom - top) / 0.5, W * 0.96) : Math.min(bottom - top, W * 0.78));
      cy = top + Math.max(0, bottom - top) / 2;
      zoom = Math.min(1, D / 2 / (dr * R));
    } else if (W >= 761 && copy && copy.querySelector('h1')) {
      const box = copy.getBoundingClientRect(), r = document.createRange();
      r.selectNodeContents(copy.querySelector('h1'));
      const letters = r.getBoundingClientRect(), left = Math.min(box.left, letters.left), right = Math.max(box.right, letters.right);
      const onRight = left > W - right, room = onRight ? left : W - right;
      const gap = Math.max(28, W * 0.04), edge = Math.max(14, W * 0.015), free = room - gap - edge;
      cx += (onRight ? edge + free / 2 : W - edge - free / 2) - W / 2;
      zoom = Math.min(1, Math.max(80, Math.min(free, H * (rings ? 1.15 : 0.74))) / 2 / (dr * R));
    }
    const side = 2 * dr * zoom * R * 1.08;
    Object.assign(img.style, { width: `${side}px`, height: `${side}px`, left: `${cx - side / 2}px`, top: `${cy - side / 2}px` });
  };
  const gone = () => { img.style.opacity = '0'; setTimeout(() => img.remove(), 500); removeEventListener('scroll', scrolled); removeEventListener('resize', place); };
  const scrolled = () => { if (scrollY > innerHeight * 0.05) gone(); };
  if (scrollY > innerHeight * 0.05 || location.hash) return;
  canvas.after(img);
  place();
  document.fonts?.ready.then(place);
  addEventListener('resize', place);
  addEventListener('scroll', scrolled, { passive: true });
  addEventListener('hc-globe', gone, { once: true });
  addEventListener('hc-no-gl', gone, { once: true });
})();
