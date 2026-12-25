import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import { equations } from './src/lib/maths.mjs';
import { charts } from './src/lib/charts.mjs';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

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
const woff2Only = {
  postcssPlugin: 'woff2-only',
  AtRule: {
    'font-face': (rule) => {
      const face = rule.toString();
      // the Venus display face's maths and symbol sets (its headings are plain words), and the maths faces no page uses (Fraktur, script, sans, typewriter, bold and upright italic, extra symbols); check-weight fails if a lesson starts to
      if (/files\/[a-z-]+-(cyrillic|vietnamese)(-ext)?-|bodoni-moda-(math|symbols)-|KaTeX_(Fraktur|Script|SansSerif|Typewriter|AMS|Caligraphic-Bold|Main-Bold|Main-Italic|Math-BoldItalic)/.test(face)) rule.remove();
    },
  },
  Rule: (rule) => {
    if (!/katex\.min\.css/.test(rule.source?.input.file ?? '')) return;
    const kept = rule.selectors.filter((sel) => [...sel.replace(/:not\([^)]*\)/g, '').matchAll(/\.([\w-]+)/g)].every(([, name]) => mathsClasses.has(name)));
    if (!kept.length) rule.remove();
    else if (kept.length < rule.selectors.length) rule.selectors = kept;
  },
  Declaration: {
    src: (d) => { d.value = d.value.replace(/,\s*url\([^)]*\.(?:woff|ttf)['"]?\)\s*format\((['"]?)(?:woff|truetype)\1\)/g, ''); },
  },
};

export default defineConfig({
  // The picture viewer stays a file of its own: written into the page it would need one more hash in the security header, which is nearly full.
  // So does the smallest maths face: written into the stylesheet, every equation page would carry it, and few use it.
  vite: { css: { postcss: { plugins: [woff2Only] } }, build: { assetsInlineLimit: (file) => (/OpenPhoto|KaTeX_/.test(file) ? false : undefined) } },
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
