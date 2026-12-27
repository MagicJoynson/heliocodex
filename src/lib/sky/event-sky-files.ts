// The stars and figures event-sky.ts draws with, read from the site's own files when it is built.
import { readFileSync } from 'node:fs';
import { skyStuff } from './event-sky';

const f = readFileSync('public/data/deep/stars.bin'), all = new Float32Array(f.buffer.slice(f.byteOffset, f.byteOffset + f.length - (f.length % 20)));
const json = (name: string) => JSON.parse(readFileSync(`public/data/deep/${name}.json`, 'utf8'));
export const SKY = skyStuff(all, (n) => all[n * 5 + 3] + 5 * Math.log10(Math.hypot(all[n * 5], all[n * 5 + 1], all[n * 5 + 2]) / 10), new Map(json('stars')), json('constellations'));
