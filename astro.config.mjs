import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import { equations } from './src/lib/maths.mjs';
import { charts } from './src/lib/charts.mjs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

// <lastmod> for the sitemap: the date of the last commit that changed the files a page is made from. Where git
// cannot say (no history in the build), the page is listed without a date rather than with a made-up one.
const changed = new Map();
// Cloudflare Pages builds from a shallow clone (one commit), where every page would get that one commit's date.
// Fetch the rest of the history first; if that cannot be done, say nothing rather than give every page the deploy date.
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 60_000 }).trim(); // a hung network cannot hold the build for more than a minute
const isShallow = () => { try { return git('rev-parse', '--is-shallow-repository') === 'true'; } catch { return false; } };
if (isShallow()) { try { git('fetch', '--quiet', '--unshallow'); } catch { /* no network or no remote: lastmod is left out below */ } }
const noHistory = isShallow();
function lastCommit(paths) {
  if (noHistory) return '';
  const key = paths.join('|');
  if (!changed.has(key)) {
    let when = '';
    try { when = execFileSync('git', ['log', '-1', '--format=%cI', '--', ...paths], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { /* no git here */ }
    changed.set(key, when);
  }
  return changed.get(key);
}
function sourcesOf(url) {
  const p = new URL(url).pathname.replace(/\/$/, '') || '/index';
  const m = p.match(/^\/learn\/(?!facts|packs|subject)([^/]+)/);
  if (m && existsSync(`src/content/lessons/${m[1]}`)) return [`src/content/lessons/${m[1]}`, 'src/components/learn', 'src/pages/learn/[lesson].astro'];
  if (p.startsWith('/stars/in/')) return ['src/pages/stars/in', 'src/lib/sky/finding.ts', 'public/data/deep/stars-meta.json'];
  if (p.startsWith('/stars/')) return ['src/pages/stars/[star].astro', 'src/lib/sky/star.ts', 'public/data/deep/stars-meta.json'];
  if (p.startsWith('/worlds/')) return ['src/pages/worlds/[id].astro', 'src/data/world-pages.ts', 'src/data/bodies'];
  if (p.startsWith('/atlas/')) return ['src/pages/atlas', 'src/lib/v2/atlas'];
  if (/^\/(accessibility|cookies|licences|privacy|terms)$/.test(p)) return [`src/pages${p}.astro`, `src/content/legal${p}.md`];
  const page = `src/pages${p}.astro`;
  return existsSync(page) ? [page] : ['src/pages'];
}

// The site is written in English, with Latin names: no page holds Cyrillic or Vietnamese letters, so those alphabets are
// left out too. (Something typed into the search box in them shows in the device's own face.)
// The type packages also offer each face as WOFF and TrueType, for browsers from before 2018. Every browser that can run
// this site reads WOFF2, so those lines are taken out: less stylesheet to download, and 80 fewer files in a release.
// The equation styles name about 140 classes and our equations use about 40, listed in src/lib/maths-classes.json. Rules for
// the rest are taken out too. check-weight fails, and names the class to add, if a lesson starts to use another.
const mathsClasses = new Set(JSON.parse(readFileSync('src/lib/maths-classes.json', 'utf8')));
const list = (...faces) => new RegExp(faces.map((f) => (f.includes(' ') || /^[A-Z]/.test(f) ? `['"]?${f}['"]?` : f)).join('\\s*,\\s*') + '(?![\\w-]|\\s*,)', 'g');
const SERIF_LIST = list('Spectral', 'Spectral Fallback', 'Georgia', 'serif');
const MONO_LIST = /['"]?IBM Plex Mono['"]?\s*,\s*['"]?Plex Fallback['"]?\s*,\s*ui-monospace\s*,\s*monospace(?![\w-]|\s*,)/g;
// Shorter font lists and scope names in the built CSS. If anything looks wrong after a release, set this to false.
const SHORT_NAMES = true;
const SCOPE = /data-astro-cid-([a-z0-9]{5})([a-z0-9]{3})/g;
const scopes = new Map();
const short = (_, name, rest) => {
  // two components sharing a short name would share their styles: stop the build if it ever happens
  if ((scopes.get(name) ?? rest) !== rest) throw new Error(`Two style scopes begin ${name}: lengthen the short name in astro.config.mjs`);
  scopes.set(name, rest);
  return `data-z${name}`;
};
const woff2Only = {
  postcssPlugin: 'woff2-only',
  AtRule: {
    'font-face': (rule) => {
      const face = rule.toString();
      // the accented letters of the heading face (global.css takes those from Spectral) and of the figures face (no figure or unit has one),
      // the Venus display face's maths and symbol sets (its headings are plain words), and the maths faces no page uses (Fraktur, script, sans, typewriter, bold and upright italic, extra symbols); check-weight fails if a lesson starts to
      if (/files\/[a-z-]+-(cyrillic|vietnamese)(-ext)?-|bodoni-moda-(math|symbols)-|fraunces-latin-ext-wght-|ibm-plex-mono-latin-ext-|KaTeX_(Fraktur|Script|SansSerif|Typewriter|AMS|Caligraphic-Bold|Main-Bold|Main-Italic|Math-BoldItalic)/.test(face)) rule.remove();
    },
  },
  Rule: (rule) => {
    // the same short names as the markup gets from shortScopes, below
    if (SHORT_NAMES && rule.selector.includes('data-astro-cid-')) rule.selector = rule.selector.replace(SCOPE, short);
    if (!/katex\.min\.css/.test(rule.source?.input.file ?? '')) return;
    const kept = rule.selectors.filter((sel) => [...sel.replace(/:not\([^)]*\)/g, '').matchAll(/\.([\w-]+)/g)].every(([, name]) => mathsClasses.has(name)));
    if (!kept.length) rule.remove();
    else if (kept.length < rule.selectors.length) rule.selectors = kept;
  },
  Declaration: {
    // The reading face and the figures face are named in full some hundreds of times. src/styles/global.css, which every
    // page loads, holds each list once as --serif and --mono, so the built styles name those. Nothing changes on screen.
    '*': (d) => {
      if (!SHORT_NAMES || d.prop === '--serif' || d.prop === '--mono' || d.parent?.name === 'font-face') return;
      d.value = d.value.replace(SERIF_LIST, 'var(--serif)').replace(MONO_LIST, 'var(--mono)');
      // a space after a comma means nothing in a value, except inside words in quotes
      if (!/['"]/.test(d.value)) d.value = d.value.replace(/,\s+/g, ',');
    },
    src: (d) => { d.value = d.value.replace(/,\s*url\([^)]*\.(?:woff|ttf)['"]?\)\s*format\((['"]?)(?:woff|truetype)\1\)/g, ''); },
  },
};

// Astro ties a component's styles to its markup with an attribute 23 letters long, repeated on every selector. A short one
// does the same work. The markup and the styles pass through here alike, so the two cannot disagree.
const shortScopes = {
  name: 'short-scopes',
  enforce: 'post',
  transform: (code) => (SHORT_NAMES && code.includes('data-astro-cid-') ? { code: code.replace(SCOPE, short), map: null } : null),
};

// Astro puts a style sheet under 4,096 bytes into the page itself. Judge that on the sheet as it would be with the names
// written out, so the shorter names never slip one inline: that would pass the budget without making the page lighter.
const writtenOut = (css) => Buffer.byteLength(css.toString()
  .replace(/var\(--serif\)/g, 'Spectral,Spectral Fallback,Georgia,serif')
  .replace(/var\(--mono\)/g, 'IBM Plex Mono,Plex Fallback,ui-monospace,monospace')
  .replace(/data-z[a-z0-9]{5}/g, 'data-astro-cid-xxxxxxxx'));

// Versions for the addresses of the star files and the 3D shape models (src/lib/star-files.ts): each file, and any code
// that cuts it. Defined in the build, so a script that names one gets a new name of its own when the file changes.
const version = (...files) => files.reduce((h, f) => h.update(readFileSync(f)), createHash('sha256')).digest('hex').slice(0, 8);
const starVersions = {
  all: version('public/data/stars.bin', 'src/pages/data/stars-bright.bin.ts'),
  sky: version('public/data/deep/stars.bin', 'src/pages/data/sky/stars.bin.ts', 'src/lib/sky/chart.ts'),
  models: version(...readdirSync('public/models').sort().map((f) => `public/models/${f}`)),
};

// Pages of one kind share one stylesheet instead of having one each, and so do the styles nearly every page needs. Sheets of
// one kind say much the same things, so together they are about 4 KB smaller, and a second page of the kind loads no more.
const styles = (...files) => { const names = files.map((f) => `/src/${f}`); return (id) => /type=style|\.css$/.test(id) && names.some((n) => id.includes(n)); };
const TYPE_FACES = /@fontsource\/(spectral\/(300|400|300-italic)|ibm-plex-mono\/400)\.css$/;
const everyPage = styles(...['ScaleRail', 'ObjectBar', 'ReaderTools', 'PrintFrom', 'SiteFooter', 'SiteNav', 'SiteSearch', 'ThreeDReturn'].map((c) => `components/${c}.astro`), ...['header', 'object-bar', 'phone-floor', 'print', 'figures'].map((c) => `styles/${c}.css`));
const SHEETS = [
  { name: 'site', test: (id) => everyPage(id) || TYPE_FACES.test(id) },
  { name: 'lesson', test: styles('pages/learn/[lesson]', 'components/learn/', 'styles/lesson.css') },
  { name: 'learn', test: styles('pages/learn/') },
  { name: 'fronts', test: styles('pages/discovery.astro', 'pages/universe.astro', 'pages/deep-sky/index.astro', 'pages/exoplanets/index.astro', 'pages/worlds/index.astro', 'components/SolarFront.astro') },
  { name: 'lists', test: styles('styles/(?:long-table|compare).css', 'pages/deep-sky/messier.astro') },
  { name: 'papers', test: styles('components/LegalDoc.astro', 'pages/sources.astro') },
];

export default defineConfig({
  // The picture viewer stays a file of its own: written into the page it would need one more hash in the security header, which is nearly full.
  // So does the sheet for spacecraft and telescope pages: twelve pages share it, and it sits just under the size that would be written into each.
  // So does the smallest maths face: written into the stylesheet, every equation page would carry it, and few use it.
  vite: { define: { __STAR_VERSIONS__: JSON.stringify(starVersions) }, plugins: [shortScopes], css: { postcss: { plugins: [woff2Only] } }, build: { rolldownOptions: { output: { codeSplitting: { groups: SHEETS } } }, assetsInlineLimit: (file, content) => (/OpenPhoto|KaTeX_|CraftRecord/.test(file) ? false : file.endsWith('.css') ? writtenOut(content) < 4096 : undefined) } },
  site: 'https://heliocodex.com',
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file' },
  // /bodies was a second list of the planets; the Solar System page (/worlds) is now the one way in
  redirects: { '/bodies': '/worlds' },
  // The sitemap is written at build time, so it follows the pages. Pages marked noindex or that
  // only exist as tools (search, the catalogue-number page, the v2 test page) are left out.
  integrations: [
    sitemap({
      filter: (page) => !/^https:\/\/heliocodex\.com\/(search|v2|stars\/catalogue|learn\/packs|404)\/?$/.test(page),
      serialize: (item) => { const when = lastCommit(sourcesOf(item.url)); return when ? { ...item, lastmod: when } : item; },
    }),
  ],
  markdown: { processor: satteri({ features: { math: true }, mdastPlugins: [equations, charts] }) },
});
