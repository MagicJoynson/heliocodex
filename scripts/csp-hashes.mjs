// After the build: put the SHA-256 hash of every inline script into the policy in dist/_headers,
// so 'unsafe-inline' can be left out of script-src. public/_headers carries the token {{SCRIPT_HASHES}}.
// Fails the build if a page still has an inline event handler or the header line gets too long for Cloudflare (2,000 characters).
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
const hashes = new Set();
const handlers = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!p.endsWith('.html')) continue;
    const html = readFileSync(p, 'utf8');
    for (const m of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
      if (/\ssrc=/.test(m[1]) || /type="application\/(ld\+)?json"/.test(m[1])) continue;
      hashes.add(createHash('sha256').update(m[2]).digest('base64'));
    }
    // Tags only (not words inside text): an inline handler attribute inside any opening tag.
    for (const m of html.matchAll(/<[a-zA-Z][^>]*\son(?:click|load|error|submit|change|input|focus|blur|keydown|keyup|mouseover)=/g)) handlers.push(p.replace(dist, '') + ': ' + m[0].slice(0, 80));
  }
};
walk(dist);

const file = join(dist, '_headers');
const text = readFileSync(file, 'utf8');
if (!text.includes('{{SCRIPT_HASHES}}')) throw new Error('csp-hashes: {{SCRIPT_HASHES}} is missing from _headers');
const list = [...hashes].sort().map((h) => `'sha256-${h}'`).join(' ');
const out = text.replace('{{SCRIPT_HASHES}}', list);
const longest = Math.max(...out.split('\n').map((l) => l.length));
if (handlers.length) throw new Error('csp-hashes: inline event handlers would be blocked:\n' + handlers.slice(0, 10).join('\n'));
if (longest > 1950) throw new Error(`csp-hashes: a _headers line is ${longest} characters; Cloudflare allows 2,000. ${hashes.size} hashes.`);
writeFileSync(file, out);
console.log(`CSP script hashes: ${hashes.size} inline scripts, longest _headers line ${longest} characters.`);
