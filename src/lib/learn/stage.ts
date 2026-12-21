/**
 * The moving pictures in lessons. A scene is a plain function that draws one frame on a 2D canvas.
 * This file sizes the canvas, runs the clock only while the picture is on screen, and holds a
 * still frame for readers who have asked their device for less motion.
 */
export interface Frame {
  ctx: CanvasRenderingContext2D;
  /** Size in CSS pixels. */
  w: number;
  h: number;
  /** Seconds since the scene started. Frozen at a chosen moment when `still` is set. */
  t: number;
  still: boolean;
  /** Pointer position in CSS pixels, or null when it is not over the picture. */
  pointer: { x: number; y: number } | null;
  /** Two short lines of figures shown beside the picture as real text. */
  say(first: string, second?: string): void;
}
export interface Scene {
  draw(f: Frame): void;
  /** The moment, in seconds, that makes the best still picture. */
  stillAt?: number;
  /** One sentence saying what is drawn and what it is based on. */
  caption: string;
  /** Settles when anything the scene must fetch, such as a photograph, has arrived. */
  ready?: Promise<unknown>;
}

export const INK = '#ece7dc', SOFT = '#c4bdaf', FAINT = '#8a8478', ACCENT = '#e9c48a', NIGHT = '#0b0b0c';
export const MONO = '"IBM Plex Mono", ui-monospace, monospace';
export const SERIF = 'Spectral, Georgia, serif';

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = (x: number) => { const c = clamp(x); return c * c * (3 - 2 * c); };
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** A small repeatable random number maker, so a star field is the same on every visit. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = a;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/** The room a scene has to draw in; set by `mount` before each frame so labels can keep inside it. */
const room = new WeakMap<CanvasRenderingContext2D, { w: number; h: number; boxes: { x0: number; x1: number; y0: number; y1: number }[] }>();

/** True on a short, narrow drawing: a phone, where the picture is capped at 30% of the screen. Scenes use a compact layout there. */
export const phone = (w: number, h: number) => w < 560 && h < 290;

/** On a phone the "What this shows" button sits over the bottom right corner of the picture, so labels are kept off it. */
const keepClear = (w: number, h: number) => (w < 560 ? [{ x0: w - 134, x1: w, y0: h - 38, y1: h }] : []);

export function label(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, opts: { align?: CanvasTextAlign; colour?: string; size?: number; nudge?: boolean; plate?: boolean | string } = {}): void {
  const r = room.get(ctx);
  // lettering is never smaller than 13 px on a narrow drawing, whatever size the scene asked for
  const size = Math.max(opts.size ?? 11, r && r.w < 560 ? 13 : 0), align = opts.align ?? 'left', up = text.toUpperCase();
  ctx.font = `400 ${size}px ${MONO}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = opts.colour ?? FAINT;
  if (!r) { ctx.fillText(up, x, y); return; }
  const margin = 4, fit = r.w - margin * 2, lh = size + 3, half = size / 2 + 1, GAP = 3;
  const measure = (t: string) => ctx.measureText(t).width;
  // keep every label inside the drawing: a long one goes on two lines (evenly split), or on more lines when it has to be narrow
  const wrapEven = (): string[] => {
    if (measure(up) <= fit) return [up];
    const words = up.split(' ');
    let best = 1, gap = Infinity;
    for (let i = 1; i < words.length; i++) {
      const g = Math.abs(measure(words.slice(0, i).join(' ')) - measure(words.slice(i).join(' ')));
      if (g < gap) { gap = g; best = i; }
    }
    return [words.slice(0, best).join(' '), words.slice(best).join(' ')];
  };
  const wrapTo = (max: number): string[] => {
    const out: string[] = []; let cur = '';
    for (const wd of up.split(' ')) { const tryLine = cur ? `${cur} ${wd}` : wd; if (cur && measure(tryLine) > max) { out.push(cur); cur = wd; } else cur = tryLine; }
    if (cur) out.push(cur);
    return out;
  };
  // on a short, narrow drawing (a phone) every label may move to clear another, a line or two up or down and then sideways, and if it
  // still has no room it is set in a narrower column, because there is no space to keep everything where the scene put it
  const crowded = r.h < 290 && r.w < 560;
  const layouts: string[][] = [wrapEven()];
  if (crowded && opts.nudge !== false) for (const m of [fit * 0.62, 150, 118]) { const l = wrapTo(m); if (l.length <= 4 && !layouts.some((o) => o.join('|') === l.join('|'))) layouts.push(l); }
  let lines = layouts[0], chosen = 0, chosenDx = 0, found = false, widths: number[] = [], base = 0;
  const placedFor = (ls: string[], ws: number[], dx = 0) => ls.map((_, i) => {
    const left = (align === 'right' ? x - ws[i] : align === 'center' ? x - ws[i] / 2 : x) + dx;
    const nl = Math.min(Math.max(left, margin), Math.max(margin, r.w - margin - ws[i]));
    return { x: nl, i, box: { x0: nl, x1: nl + ws[i], y0: 0, y1: 0 } };
  });
  const dys = (opts.nudge ?? crowded) ? [0, lh, -lh, 2 * lh, -2 * lh, 3 * lh, -3 * lh, 4 * lh, -4 * lh] : [0];
  const dxs = crowded && opts.nudge !== false ? [0, -36, 36, -72, 72, -120, 120] : [0];
  const tries = dys.flatMap((dy) => dxs.map((dx) => ({ dx, dy }))).sort((a2, b2) => Math.abs(a2.dx) * 0.7 + Math.abs(a2.dy) - (Math.abs(b2.dx) * 0.7 + Math.abs(b2.dy)));
  for (const [li, ls] of layouts.entries()) {
    const ws = ls.map(measure);
    const top = half + 2, bottom = r.h - half - (ls.length - 1) * lh - 2;
    const b0 = Math.min(Math.max(y - (ls.length - 1) * lh / 2, top), bottom);
    if (li === 0) { lines = ls; widths = ws; base = b0; chosen = b0; }
    for (const { dx, dy } of tries) {
      const yy = b0 + dy;
      if (dy && (yy < top || yy > bottom)) continue;
      const clash = placedFor(ls, ws, dx).some((q) => {
        const bx = { x0: q.box.x0 - GAP, x1: q.box.x1 + GAP, y0: yy + q.i * lh - half + 1 - GAP, y1: yy + q.i * lh + half - 1 + GAP };
        return r.boxes.some((o) => bx.x1 > o.x0 && o.x1 > bx.x0 && bx.y1 > o.y0 && o.y1 > bx.y0);
      });
      if (!clash) { lines = ls; widths = ws; base = b0; chosen = yy; chosenDx = dx; found = true; break; }
    }
    if (found) break;
  }
  ctx.textAlign = 'left';
  const log = (globalThis as { __labelMoves?: unknown[] }).__labelMoves; // only set by scripts/check-not-to-scale.mjs
  placedFor(lines, widths, chosenDx).forEach((q) => {
    if (log) log.push({ canvas: ctx.canvas, text: lines[q.i], dx: q.x - (align === 'right' ? x - widths[q.i] : align === 'center' ? x - widths[q.i] / 2 : x), dy: chosen + q.i * lh - (y + (q.i - (lines.length - 1) / 2) * lh) });
    const yy = chosen + q.i * lh;
    r.boxes.push({ x0: q.box.x0, x1: q.box.x1, y0: yy - half + 1, y1: yy + half - 1 });
    // `plate`: a dark patch behind the words, for a label that has to sit among lines (draw it after the lines)
    if (opts.plate) {
      // soft-edged, so that it reads as a calm patch behind the words and not as a box
      const pc = typeof opts.plate === 'string' ? opts.plate : 'rgba(11,11,12,.88)', sc = ctx.shadowColor, sb = ctx.shadowBlur;
      ctx.fillStyle = pc; ctx.shadowColor = pc; ctx.shadowBlur = 9;
      ctx.fillRect(q.box.x0 - 3, yy - half, widths[q.i] + 6, half * 2);
      ctx.shadowColor = sc; ctx.shadowBlur = sb; ctx.fillStyle = opts.colour ?? FAINT;
    }
    // a dark halo, so that a line or dot passing behind the words cannot make them hard to read
    if (!opts.plate) { const lw = ctx.lineWidth, lj = ctx.lineJoin, ss = ctx.strokeStyle; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(11,11,12,.85)'; ctx.strokeText(lines[q.i], q.x, yy); ctx.lineWidth = lw; ctx.lineJoin = lj; ctx.strokeStyle = ss; }
    ctx.fillText(lines[q.i], q.x, yy);
  });
  void base;
}

/** A quiet scatter of background stars. */
export function stars(count: number, seed: number): (ctx: CanvasRenderingContext2D, w: number, h: number, alpha?: number) => void {
  const r = rng(seed), pts = Array.from({ length: count }, () => [r(), r(), 0.3 + r() * 0.9, 0.25 + r() * 0.55]);
  return (ctx, w, h, alpha = 1) => {
    for (const [x, y, size, a] of pts) {
      ctx.fillStyle = `rgba(236,231,220,${a * alpha})`;
      ctx.fillRect(x * w, y * h, size, size);
    }
  };
}

export const nf = (n: number, digits = 0) => n.toLocaleString('en-GB', { maximumFractionDigits: digits, minimumFractionDigits: digits });

const NOT_TO_SCALE = /not (drawn )?to scale|far from scale/i;
const STRIP = 30;
/** A small outlined "Not to scale" mark in a strip reserved above the drawing, 13 px so it reads on a 360 px phone. */
function tag(ctx: CanvasRenderingContext2D, w: number): void {
  ctx.save();
  ctx.font = "13px 'IBM Plex Mono', ui-monospace, monospace";
  ctx.letterSpacing = '0px'; ctx.textAlign = 'left'; ctx.globalAlpha = 1;
  const text = 'NOT TO SCALE', pad = 8, tw = ctx.measureText(text).width, x = w - tw - pad * 2 - 4, y = 3;
  ctx.fillStyle = 'rgba(7,8,13,.7)'; ctx.fillRect(x, y, tw + pad * 2, 26);
  ctx.strokeStyle = 'rgba(236,231,220,.45)'; ctx.lineWidth = 1; ctx.strokeRect(x + .5, y + .5, tw + pad * 2 - 1, 25);
  ctx.fillStyle = 'rgba(236,231,220,.92)'; ctx.textBaseline = 'middle'; ctx.fillText(text, x + pad, y + 13.5);
  ctx.restore();
}

interface Mounted { stop(): void; set(scene: Scene): void; /** Draw again now, for a picture that changes only when the reader moves a control. */ redraw(): void }

/**
 * Put a scene on a canvas. `host` must hold a <canvas>, and may hold elements marked
 * data-say="1", data-say="2" and data-caption for the words that go with the picture.
 */
export function mount(host: HTMLElement, first: Scene): Mounted {
  const canvas = host.querySelector('canvas')!;
  const ctx = canvas.getContext('2d')!;
  const say1 = host.querySelector<HTMLElement>('[data-say="1"]'), say2 = host.querySelector<HTMLElement>('[data-say="2"]');
  const cap = host.querySelector<HTMLElement>('[data-caption]');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let scene = first, started = performance.now(), w = 0, h = 0, raf = 0, seen = false, pointer: Frame['pointer'] = null;
  let last1 = '', last2 = '';
  const say = (a: string, b = '') => {
    if (say1 && a !== last1) say1.textContent = last1 = a;
    if (say2 && b !== last2) say2.textContent = last2 = b;
  };
  function size(): void {
    const box = canvas.getBoundingClientRect(), ratio = Math.min(devicePixelRatio || 1, 2);
    w = box.width; h = box.height;
    canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  function frame(): void {
    raf = 0;
    if (!w || !h) return;
    const still = calm.matches;
    ctx.clearRect(0, 0, w, h);
    room.set(ctx, { w, h, boxes: keepClear(w, h) });
    const t = still ? scene.stillAt ?? 0 : (performance.now() - started) / 1000;
    // a drawing of an idea says so on the picture itself, where it cannot be scrolled away from the caption;
    // the mark gets its own strip above the drawing so it never covers a label
    if (NOT_TO_SCALE.test(scene.caption) && h > STRIP * 3) {
      ctx.save(); ctx.translate(0, STRIP);
      // anything a scene draws above its own top edge is cut off here, as it was at the top of the canvas, never into the strip
      ctx.beginPath(); ctx.rect(0, 0, w, h - STRIP); ctx.clip();
      room.set(ctx, { w, h: h - STRIP, boxes: keepClear(w, h - STRIP) });
      scene.draw({ ctx, w, h: h - STRIP, still, pointer: pointer && { x: pointer.x, y: pointer.y - STRIP }, say, t });
      ctx.restore(); tag(ctx, w);
    } else scene.draw({ ctx, w, h, still, pointer, say, t });
    if (!still && seen) raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) kick(); }, { rootMargin: '80px' });
  watch.observe(canvas);
  const sized = new ResizeObserver(() => { size(); kick(); });
  sized.observe(canvas);
  const move = (e: PointerEvent) => { const b = canvas.getBoundingClientRect(); pointer = { x: e.clientX - b.left, y: e.clientY - b.top }; };
  const leave = () => { pointer = null; };
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerleave', leave);
  calm.addEventListener('change', kick);
  document.fonts?.ready.then(kick);
  if (cap) cap.textContent = scene.caption;
  scene.ready?.then(kick, kick);
  size();
  return {
    redraw: kick,
    set(next) {
      if (next === scene) return;
      scene = next; started = performance.now(); last1 = last2 = '';
      if (say1) say1.textContent = ''; if (say2) say2.textContent = '';
      if (cap) cap.textContent = next.caption;
      next.ready?.then(kick, kick);
      // one picture gives way to the next with a short fade, not a jump
      if (!calm.matches) canvas.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' });
      kick();
    },
    stop() { cancelAnimationFrame(raf); watch.disconnect(); sized.disconnect(); canvas.removeEventListener('pointermove', move); canvas.removeEventListener('pointerleave', leave); },
  };
}

/**
 * A story: one picture that stays put while the paragraphs scroll past it. The scene changes
 * to match whichever paragraph is nearest the middle of the window.
 */
export function story(root: HTMLElement, scenes: { state: 'own' | 'hold' | 'none'; scene: Scene | null }[]): void {
  const stage = root.querySelector<HTMLElement>('[data-stage]')!;
  const steps = [...root.querySelectorAll<HTMLElement>('[data-step]')];
  // a lesson may open on a step with no picture of its own: the stage then starts on the first picture that exists
  const mounted = mount(stage, (scenes.find((x) => x.scene) ?? scenes[0]).scene!);
  // each step says what it shows; the layout reads this to hold or let go of the figure
  steps.forEach((s, i) => s.dataset.pic = scenes[Math.min(i, scenes.length - 1)].state);
  let current = -1, queued = false;
  function pick(): void {
    queued = false;
    // on a phone the picture is pinned to the top, so the words are read in the space under it
    const under = stage.getBoundingClientRect().bottom;
    const mid = innerWidth <= 860 ? (Math.min(under, innerHeight * 0.7) + innerHeight) / 2 : innerHeight * 0.5;
    let best = 0, gap = Infinity;
    steps.forEach((s, i) => {
      const b = (s.firstElementChild ?? s).getBoundingClientRect(), d = Math.abs((b.top + b.bottom) / 2 - mid);
      if (d < gap) { gap = d; best = i; }
    });
    if (best === current) return;
    current = best;
    steps.forEach((s, i) => s.toggleAttribute('data-on', i === best));
    // for now a step with no picture keeps the last one on screen; the lesson layout lets it go
    const at = scenes[Math.min(best, scenes.length - 1)];
    if (at.scene) mounted.set(at.scene);
  }
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(pick); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  pick();
}
