// The addresses of the star files and 3D shape models, each with a version made from what it is built from (astro.config.mjs). Cloudflare
// keeps the headers it first sent for an address, so a file that changes, or is to be sent differently, needs a new one.
declare const __STAR_VERSIONS__: { all: string; sky: string; models: string } | undefined;
const v = typeof __STAR_VERSIONS__ === 'undefined' ? { all: '0', sky: '0', models: '0' } : __STAR_VERSIONS__; // tests run without the build

export const STARS = `/data/stars.bin?v=${v.all}`;
export const STARS_BRIGHT = `/data/stars-bright.bin?v=${v.all}`;
export const SKY_STARS_FILE = `/data/sky/stars.bin?v=${v.sky}`;
export const modelFile = (id: string) => `/models/${id}.bin?v=${v.models}`;
