import { type Scene } from './stage';
import { photo } from './kit';

/** How far the words at the top of the page reach across the picture, and where they start, so that it can sit clear of them. */
function wordsBox(canvas: HTMLCanvasElement): { right: number; top: number } {
  const at = canvas.getBoundingClientRect(), range = document.createRange();
  let right = 0, top = at.height;
  canvas.closest('.l-hero')?.querySelectorAll('.crumbs, h1, .lead, .byline, .wrong').forEach((el) => {
    range.selectNodeContents(el);
    for (const r of range.getClientRects()) {
      top = Math.min(top, r.top - at.top);
      if (!el.matches('.crumbs')) right = Math.max(right, r.right - at.left);
    }
  });
  return { right, top };
}

/**
 * The opening of a wide page as words on dark ground with the whole picture beside them, never under them.
 * For a picture whose own surround is dark. On a narrow screen the scene draws as it always does.
 * On a tablet, where little is left beside the words, the style sheet makes room above them and it goes there.
 * `spare` is how many times wider than the room the file may be drawn, where its edges are empty sky.
 */
export function beside(scene: Scene, src: string, words: string, spare = 1): Scene {
  const p = photo(src);
  return {
    ...scene,
    words,
    draw(f) {
      const { ctx, w, h } = f, img = p.img;
      if (w <= 760 || !img?.naturalWidth) { scene.draw(f); return; }
      const box = wordsBox(ctx.canvas), over = w < 1024 || box.top >= h;
      const ratio = img.naturalWidth / img.naturalHeight, x0 = over ? 24 : box.right + 32, room = w - 24 - x0;
      const wide = Math.min(room * spare, (over ? box.top - 40 : h * 0.8) * ratio, 1100), tall = wide / ratio;
      const x = x0 + (room - wide) / 2, y = over ? (box.top - tall) / 2 : Math.max(spare > 1 ? 0 : 24, h * 0.38 - tall / 2);
      ctx.fillStyle = 'rgb(11,11,12)'; ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighten';
      ctx.drawImage(img, x, y, wide, tall);
      ctx.globalCompositeOperation = 'source-over';
      if (spare <= 1) return;
      // the faint edges of the file are melted into the page, so that no rectangle shows
      const soft = wide * 0.16;
      for (const [x1, y1, x2, y2] of [[x, 0, x + soft, 0], [x + wide, 0, x + wide - soft, 0], [0, y, 0, y + soft], [0, y + tall, 0, y + tall - soft]]) {
        const g = ctx.createLinearGradient(x1, y1, x2, y2);
        g.addColorStop(0, 'rgb(11,11,12)'); g.addColorStop(1, 'rgba(11,11,12,0)');
        ctx.fillStyle = g;
        if (x1 !== x2) ctx.fillRect(Math.min(x1, x2) - 1, y - 1, soft + 2, tall + 2); else ctx.fillRect(x - 1, Math.min(y1, y2) - 1, wide + 2, soft + 2);
      }
    },
  };
}
