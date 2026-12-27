// After style-hashes. A page's own style policy (the <meta> it writes) also switches off the browser's habit of reading
// ahead: everything after it is asked for one file at a time, each script holding back the next file. So the files the
// opening screen needs are named before the policy, and the browser asks for them together. Nothing runs in a different
// order, and the policy covers the same <style> blocks. To turn this off, take this script out of "build" in package.json.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
const POLICY = '<meta http-equiv="Content-Security-Policy"';
const attr = (tag, name) => new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1];
let pages = 0;
for (const page of readdirSync(dist, { recursive: true }).filter((f) => f.endsWith('.html'))) {
  const path = join(dist, page);
  let html = readFileSync(path, 'utf8');
  if (!html.includes(POLICY)) continue;
  const end = html.indexOf('</head>');
  let head = html.slice(0, end);
  const body = html.slice(end);
  // preloads a page already asks for (typefaces, a page's own data) move up as they are
  const moved = [];
  head = head.replace(/<link rel="preload"[^>]*>/g, (tag) => { moved.push(tag); return ''; });
  // only real tags: a tag written inside a script or a style is text
  const real = (text) => text.replace(/(<script\b[^>]*>)[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, (all, script) => script ?? '');
  const tags = real(head);
  const styles = [...tags.matchAll(/<link rel="stylesheet"[^>]*>/g)].map((m) => `<link rel="preload" as="style" href="${attr(m[0], 'href')}">`);
  // the first script is asked for at once in any case; a deferred one can wait
  // and scripts further down that hold the page back while they are fetched
  const scripts = [...(tags + real(body)).matchAll(/<script\b[^>]*\ssrc="[^"]*"[^>]*>/g)].map((m) => m[0]).slice(1)
    .filter((tag) => !/\s(defer|async|type="module")/.test(tag)).map((tag) => `<link rel="preload" as="script" href="${attr(tag, 'src')}">`);
  // the picture a page marks as its main one
  const main = /<img\b[^>]*\sfetchpriority="high"[^>]*>/.exec(body)?.[0];
  // in a <picture> the phone and the wide screen have their own files: each is named under its own media query
  const inside = main && /<picture\b(?:(?!<\/picture>)[\s\S])*$/.exec(body.slice(0, body.indexOf(main)))?.[0];
  const sources = inside ? [...inside.matchAll(/<source\b[^>]*>/g)].map((m) => m[0]) : [];
  const ask = (srcset, sizes, media, href) => `<link rel="preload" as="image"${href ? ` href="${href}"` : ''}${srcset ? ` imagesrcset="${srcset}" imagesizes="${sizes ?? '100vw'}"` : ''}${media ? ` media="${media}"` : ''} fetchpriority="high">`;
  // only the one shape the site's openings use (one <source>, chosen by width): anything else is left to the page
  const picture = !main ? []
    : !inside ? [ask(attr(main, 'srcset'), attr(main, 'sizes'), '', attr(main, 'src'))]
    : sources.length === 1 && attr(sources[0], 'media') && !attr(sources[0], 'type')
      ? [ask(attr(sources[0], 'srcset'), attr(sources[0], 'sizes'), attr(sources[0], 'media')), ask(attr(main, 'srcset'), attr(main, 'sizes'), `not all and ${attr(sources[0], 'media')}`, attr(main, 'src'))]
      : [];
  const named = [...new Set([...moved, ...styles, ...scripts, ...picture])].join('');
  if (!named) continue;
  // the viewport goes ahead with them: read before it, a picture's sizes are worked out for a desktop-wide window and a phone fetches the biggest copy
  const viewport = /<meta name="viewport"[^>]*>/.exec(head)?.[0] ?? '';
  head = head.replace(viewport, '');
  const hints = viewport + named;
  const at = head.indexOf(POLICY);
  html = head.slice(0, at) + hints + head.slice(at) + body;
  writeFileSync(path, html);
  pages++;
}
console.log(`Early hints: ${pages} pages name their opening files ahead of the style policy.`);
