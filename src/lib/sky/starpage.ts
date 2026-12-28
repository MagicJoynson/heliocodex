/**
 * What a star's page does once it is open: the year its light left, when and where to
 * look for it tonight, or when it comes back, and the slow glow of its drawn face.
 */
import type { Vec } from './place';
import { nextSeen, partOfMonth, seenAt, tonightAt, tonightWords } from './tonight';
import { clockIn } from './cities';
import { herePlace } from './remember';

const TILT = 23.4392911 * Math.PI / 180, SIN = Math.sin(TILT), COS = Math.cos(TILT);

export function enliven(page: HTMLElement): void {
  const lyEl = page.querySelector<HTMLElement>('[data-ly]'), left = page.querySelector<HTMLElement>('[data-left]');
  if (lyEl && left) {
    const ly = Number(lyEl.dataset.ly), d = new Date();
    // the year the light set off: today as a decimal year, less the light-years it has travelled, taken down to the whole year (Sirius, 8.6 light years, on 24 November 2026: 2026.9 - 8.6 = 2018.3, so 2018)
    const dec = d.getFullYear() + (d.getTime() - new Date(d.getFullYear(), 0, 1).getTime()) / (365.25 * 86400000), year = Math.floor(dec - ly);
    if (ly > 0 && year > 0) left.textContent = `in about ${year}`;
  }
  const now = page.querySelector<HTMLElement>('[data-now]');
  if (now) {
    const saved = herePlace();
    const dir = page.dataset.dir!.split(',').map(Number) as Vec, given = page.dataset.name!, name = /^An? (unnamed|companion)/.test(given) ? 'This star' : given;
    const at = new Date(), dec = Math.asin(dir[1] * SIN + dir[2] * COS) * 180 / Math.PI;
    const night = tonightAt(at, saved.lat, saved.lon), s = seenAt(night, dir, dec), from = saved.from;
    const next = (s.kind === 'day' && !s.again) || s.kind === 'light' ? nextSeen(at, saved.lat, saved.lon, dir, dec) : null;
    const words = s.kind === 'never' ? `${name} never rises above the horizon from ${from}. You would have to travel ${saved.lat > 0 ? 'south' : 'north'} to see it.`
      : `${tonightWords(night, s, from, (d) => clockIn(d, saved.zone), saved.zone)}${next ? ` It is next well up in a dark sky from ${partOfMonth(next)}.` : ''}`;
    // a star that fades from sight: we hold no forecast, so say only that it may be too faint
    const may = (s.kind === 'up' || s.again) && 'fades' in page.dataset ? ' Its brightness changes, so it may be too faint to see by eye tonight.' : '';
    now.textContent = words + may;
    const topLine = page.querySelector<HTMLElement>('[data-now-top]');
    // the top of the page has room for two sentences: that it is up or not, and where or when to look
    if (topLine) topLine.textContent = words.split(/(?<=\.) /).slice(0, 2).join(' ') + may;
    const more = document.createElement('p');
    more.innerHTML = saved.guessed ? 'The place is a guess from your device\'s clock. <a href="/sky#where">Change place</a>.' : 'The place is the one you chose on the sky map. <a href="/sky#where">Change place</a>.';
    now.after(more);
  }

  // the star's face: a soft glow in its own colour, larger for a star that gives out more light
  const canvas = page.querySelector('canvas'); if (!canvas) return;
  const ctx = canvas.getContext('2d')!, rgb = page.dataset.rgb!, lum = Number(page.dataset.lum), calm = matchMedia('(prefers-reduced-motion: reduce)');
  function face(t: number): void {
    const box = canvas!.getBoundingClientRect(), ratio = Math.min(devicePixelRatio || 1, 2), w = box.width, h = box.height;
    if (canvas!.width !== Math.round(w * ratio)) { canvas!.width = Math.round(w * ratio); canvas!.height = Math.round(h * ratio); }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0); ctx.clearRect(0, 0, w, h);
    const s = Math.min(w, h), core = s * (0.06 + 0.014 * Math.max(-3, Math.min(5, Math.log10(lum)))), breathe = 1 + 0.025 * Math.sin(t / 1700);
    const halo = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, s * 0.5);
    halo.addColorStop(0, `rgba(${rgb},.5)`); halo.addColorStop(0.25, `rgba(${rgb},.13)`); halo.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = halo; ctx.fillRect(0, 0, w, h);
    const disc = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, core * 2.6 * breathe);
    disc.addColorStop(0, 'rgba(255,255,255,1)'); disc.addColorStop(0.3, `rgba(${rgb},1)`); disc.addColorStop(0.55, `rgba(${rgb},.5)`); disc.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = disc; ctx.beginPath(); ctx.arc(w / 2, h / 2, core * 2.6 * breathe, 0, Math.PI * 2); ctx.fill();
    if (!calm.matches && !document.hidden) requestAnimationFrame(face);
  }
  requestAnimationFrame(face);
  addEventListener('resize', () => { if (calm.matches) face(0); });
}
