// Under "At the telescope": says when a thing never gets up where the reader is, for the place every page uses.
import { herePlace } from './sky/remember';

export function writeNever(): void {
  const p = document.querySelector<HTMLElement>('[data-never]');
  if (!p) return;
  const dec = Number(p.dataset.never), here = herePlace(), top = 90 - Math.abs(here.lat - dec);
  if (top >= 10) return;
  const farther = dec < here.lat ? 'south' : 'north';
  const link = document.createElement('a');
  link.href = '/sky#where'; link.textContent = 'Change place';
  p.replaceChildren(top < 0 ? `It never rises from ${here.from}: you need skies farther ${farther}. ` : `From ${here.from} it never gets more than a fist above the horizon: it is far better seen from farther ${farther}. `,
    here.guessed ? `${here.name} is a guess from your device’s clock. ` : '', link, '.');
  p.hidden = false;
}
