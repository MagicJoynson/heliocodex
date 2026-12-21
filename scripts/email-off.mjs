// After the build: wrap every email address in the pages with Cloudflare's <!--email_off--> markers.
// Cloudflare's "Email Address Obfuscation" rewrites addresses at the edge and injects email-decode.min.js, which
// throws "o.href.indexOf is not a function" on pages that hold SVG links (Stars, Atlas). With the markers
// Cloudflare leaves the addresses alone and adds no script. The addresses are public company addresses.
// Fails the build if an address is left outside the markers.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+/;
const EMAIL_G = new RegExp(EMAIL.source, 'g');
const OPEN = '<!--email_off-->', CLOSE = '<!--/email_off-->';
let files = 0, wrapped = 0;
const bad = [];

const fix = (html) => {
  // 1. whole mailto links
  html = html.replace(/<a\b[^>]*\bhref="mailto:[^"]*"[^>]*>[\s\S]*?<\/a>/g, (m) => { wrapped++; return OPEN + m + CLOSE; });
  // 2. bare addresses in text (not inside tags, scripts or styles, not already wrapped)
  const parts = html.split(/(<!--[\s\S]*?-->|<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<[^>]*>)/);
  let depth = 0;
  return parts.map((t) => {
    if (t === OPEN) { depth++; return t; }
    if (t === CLOSE) { depth--; return t; }
    if (t.startsWith('<')) return t;
    if (depth > 0) return t;
    return t.replace(EMAIL_G, (m) => { wrapped++; return OPEN + m + CLOSE; });
  }).join('');
};

const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!p.endsWith('.html')) continue;
    const before = readFileSync(p, 'utf8');
    const after = fix(before);
    // check: no address outside the markers (ignoring scripts, styles and attributes other than mailto)
    const stripped = after.replace(/<!--email_off-->[\s\S]*?<!--\/email_off-->/g, '').replace(/<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>/g, '');
    const left = stripped.match(EMAIL);
    if (left) bad.push(p.replace(dist, '') + ': ' + left[0]);
    if (after !== before) { writeFileSync(p, after); files++; }
  }
};
walk(dist);
if (bad.length) throw new Error('email-off: addresses left outside the markers:\n' + bad.slice(0, 10).join('\n'));
console.log(`email-off: ${wrapped} addresses wrapped in ${files} pages.`);
