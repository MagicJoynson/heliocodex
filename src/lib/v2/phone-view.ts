// The 3D view on a phone. The scene has the screen: one thin line at the top says where you are, one row at the foot
// holds the controls, and everything longer waits behind one of them. While a finger moves the scene even those fade,
// and one small button (or a tap on empty sky, or the Tab key) brings them back.
//
// The parts are the computer's own, moved: the path, the distance, the note and the scale rail go into the panel under
// the place line, and the buttons go into the row and its More sheet. A wider window puts each back where it came from.

export interface PhoneView {
  /** lays the row out for what is on offer now, and ends the clear view when a trip sets off */
  sync(): void;
  /** true hides everything but the scene, false brings it back */
  clear(on: boolean): void;
}

/** what a finger can move the scene from: the picture, the names on it, the pad and the place line */
const SCENE = '#space, .deep-labels, #pad, #place-btn';
/** what the clear view fades, so a key that lands on any of it brings it all back */
const FADES = '.top, #controls, #place, #margin-tab, .back-chip, .coach, .tour';

export function mountPhoneView(narrow: MediaQueryList, coarse: boolean): PhoneView {
  const $ = (id: string) => document.getElementById(id)!;
  const body = document.body, row = $('controls'), panel = $('place-panel'), more = $('more'), sheet = $('more-sheet');
  const homes = new Map<Element, Comment>();

  /** puts these first in a box, in this order, and leaves a mark where each came from. Whatever has the keyboard keeps it */
  const lay = (box: Element, els: (Element | null)[]) => {
    els.filter((e): e is Element => !!e).forEach((e, i) => {
      if (box.children[i] === e) return;
      if (!homes.has(e)) { const mark = document.createComment(''); e.before(mark); homes.set(e, mark); }
      const held = e.contains(document.activeElement) ? document.activeElement as HTMLElement : null;
      box.insertBefore(e, box.children[i] ?? null);
      held?.focus({ preventScroll: true });
    });
  };
  const restore = () => { homes.forEach((mark, e) => mark.replaceWith(e)); homes.clear(); };

  const sync = () => {
    if (!narrow.matches) return;
    // a planet system offers two buttons: the row has room for the one that matters most there, and More has the other
    const star = $('sys-compare'), sun = $('sys-sun');
    const first = body.classList.contains('ringed') || sun.dataset.tail || (sun.dataset.ride && sun.dataset.ride !== 'tails') || sun.getAttribute('aria-pressed') === 'true' ? sun : star;
    lay(row, [$('goto'), $('view-run'), $('view-next'), $('gears'), first, document.querySelector('.star-cmp'), more]);
    lay(sheet, [first === sun ? star : sun, $('sys-uv'), $('time-btn'), $('tour-btn'), document.querySelector('.list-link'), $('view-btn'), $('help-btn')]);
    lay(panel, [$('crumbs'), document.querySelector('.readout'), $('gen'), $('scale')]);
    if (body.classList.contains('tripping')) clear(false);
  };

  const clear = (on: boolean) => {
    if (on && (!narrow.matches || !body.classList.contains('arrived') || body.classList.contains('tripping') || body.classList.contains('ui-hidden'))) return;
    if (on === body.classList.contains('clear')) return;
    body.classList.toggle('clear', on);
    $('clear-show').hidden = !on;
    dispatchEvent(new Event('hc-panels')); // the names in the view may use the room, or must give it back
  };

  const downs = new Map<number, { x: number; y: number }>();
  const onScene = (e: Event) => e.target instanceof Element && !!e.target.closest(SCENE);
  addEventListener('pointerdown', (e) => {
    if (!narrow.matches || !onScene(e)) return;
    downs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (downs.size > 1 || (e.target as Element).closest('#pad')) clear(true);
  }, true);
  addEventListener('pointermove', (e) => {
    const from = downs.get(e.pointerId);
    if (from && Math.hypot(e.clientX - from.x, e.clientY - from.y) > 8) clear(true);
  }, true);
  const lift = (e: PointerEvent) => {
    const from = downs.get(e.pointerId);
    downs.delete(e.pointerId);
    // with a finger, the engine says when a tap met empty sky; a mouse in a small window needs only the click
    if (from && !coarse && e.type === 'pointerup' && Math.hypot(e.clientX - from.x, e.clientY - from.y) < 6) clear(false);
  };
  addEventListener('pointerup', lift, true);
  addEventListener('pointercancel', lift, true);
  addEventListener('wheel', (e) => { if (onScene(e)) clear(true); }, { capture: true, passive: true });
  addEventListener('focusin', (e) => { const t = e.target as Element; if (t.closest(FADES) && t.matches(':focus-visible')) clear(false); });
  $('clear-show').addEventListener('click', () => { clear(false); $('goto-btn').focus({ preventScroll: true }); });

  narrow.addEventListener('change', () => { if (narrow.matches) sync(); else { clear(false); restore(); } });
  sync();
  return { sync, clear };
}
