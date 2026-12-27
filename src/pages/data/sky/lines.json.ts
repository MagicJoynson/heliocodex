// The constellation figures and the bright stars' names, numbered for the short list of bright stars (stars-bright.bin), so
// that the opening of Sky this week can draw a whole sky from 20 KB of stars and not the sky map's 144. Stars that a
// figure needs and the short list leaves out are given here as well, and are numbered after it.
import { readFileSync } from 'node:fs';
import type { APIRoute } from 'astro';
import { GET as bright } from '../stars-bright.bin';

export const GET: APIRoute = async (context) => {
  const b = await ((await bright(context)) as Response).arrayBuffer(), short = new Float32Array(b);
  const f = readFileSync('public/data/deep/stars.bin'), all = new Float32Array(f.buffer.slice(f.byteOffset, f.byteOffset + f.length - (f.length % 20)));
  const figures = JSON.parse(readFileSync('public/data/deep/constellations.json', 'utf8')) as { id: string; name: string; lines: [number, number][] }[];
  const names = JSON.parse(readFileSync('public/data/deep/stars.json', 'utf8')) as [number, string][];
  const key = (x: number, y: number, z: number, h = Math.hypot(x, y, z)) => [x, y, z].map((v) => (v / h).toFixed(4)).join();
  const at = new Map<string, number>(), dirs: [number, number, number][] = [];
  for (let i = 0; i < short.length; i += 5) { at.set(key(short[i], short[i + 1], short[i + 2]), i / 5); dirs.push([short[i], short[i + 1], short[i + 2]]); }
  const known = new Map<number, number>(), more: number[][] = [];
  const mag = (n: number) => all[n * 5 + 3] + 5 * Math.log10(Math.hypot(all[n * 5], all[n * 5 + 1], all[n * 5 + 2]) / 10);
  const find = (n: number): number | undefined => {
    if (known.has(n)) return known.get(n);
    const x = all[n * 5], y = all[n * 5 + 1], z = all[n * 5 + 2], h = Math.hypot(x, y, z);
    let is = at.get(key(x, y, z));
    // the same star can round to either side of the fourth place
    if (is === undefined) { const near = dirs.findIndex((d) => d[0] * x + d[1] * y + d[2] * z > h * (1 - 1e-8)); if (near >= 0) is = near; }
    if (is !== undefined) known.set(n, is);
    return is;
  };
  const lines = figures.map((g) => ({ id: g.id, name: g.name, lines: g.lines.map((l) => l.map((n) => {
    const is = find(n);
    if (is !== undefined) return is;
    const x = all[n * 5], y = all[n * 5 + 1], z = all[n * 5 + 2], h = Math.hypot(x, y, z), next = dirs.length + more.length;
    more.push([x / h, y / h, z / h, mag(n), all[n * 5 + 4]].map((v) => Number(v.toFixed(4))));
    known.set(n, next);
    return next;
  })) }));
  const called = names.filter(([n]) => n * 5 < all.length && mag(n) < 2.7).map(([n, name]) => [find(n), name]).filter(([n]) => n !== undefined);
  return new Response(JSON.stringify({ more, names: called, figures: lines }), { headers: { 'content-type': 'application/json' } });
};
