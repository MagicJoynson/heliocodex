/** The stars bright enough to appear in the small drawn views (magnitude 4.6 or brighter), cut from the sky map's
 *  star file when the site is built, so a page that draws one view does not fetch every star. Same five numbers a star. */
import type { APIRoute } from 'astro';
import { readFileSync } from 'node:fs';

export const GET: APIRoute = () => {
  const b = readFileSync('public/data/stars.bin');
  const all = new Float32Array(b.buffer, b.byteOffset, b.byteLength / 4);
  const keep: number[] = [];
  for (let i = 0; i < all.length; i += 5) if (all[i + 3] <= 4.6) keep.push(all[i], all[i + 1], all[i + 2], all[i + 3], all[i + 4]);
  return new Response(new Float32Array(keep).buffer, { headers: { 'content-type': 'application/octet-stream' } });
};
