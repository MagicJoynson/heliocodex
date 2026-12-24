// After the build: give each page a policy that lets through only its own <style> blocks, by SHA-256 hash, so that a
// <style> element slipped into a page is refused. It is a <meta> in the page because the hashes differ from page to
// page and the one policy line in _headers is limited to 2,000 characters. It adds to the header policy and can only
// tighten it. style="" attributes are not covered: the header still allows those.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
// scripts and comments are matched first, so a "<style" written inside one is not taken for a block
const BLOCK = /<script\b[\s\S]*?<\/script>|<!--[\s\S]*?-->|<style[^>]*>([\s\S]*?)<\/style>/g;
let pages = 0, most = 0;
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!p.endsWith('.html')) continue;
    const html = readFileSync(p, 'utf8');
    const hashes = new Set();
    // the browser hashes what it reads, after turning Windows line ends into plain ones
    for (const m of html.matchAll(BLOCK)) if (m[1] !== undefined) hashes.add(`'sha256-${createHash('sha256').update(m[1].replace(/\r\n?/g, '\n')).digest('base64')}'`);
    const meta = `<meta http-equiv="Content-Security-Policy" content="style-src-elem ${["'self'", ...hashes].join(' ')}">`;
    // straight after the character set, ahead of every style it has to allow; a page without one (a redirect stub) has no styles
    const at = /<meta charset=[^>]*>/i.exec(html);
    if (!at) { if (hashes.size) throw new Error(`style-hashes: ${p.replace(dist, '')} has styles but no <meta charset>`); continue; }
    if (html.slice(0, at.index).includes('<style')) throw new Error(`style-hashes: ${p.replace(dist, '')} has a style before <meta charset>`);
    writeFileSync(p, html.slice(0, at.index + at[0].length) + meta + html.slice(at.index + at[0].length));
    pages++; most = Math.max(most, hashes.size);
  }
};
walk(dist);
console.log(`Style policy: ${pages} pages, at most ${most} style blocks on one page.`);
