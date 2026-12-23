// Last step of the build. A release replaces the whole site, so a page from the release before it (held by a browser,
// or served by a Cloudflare location that has not caught up) asks for stylesheets and scripts that no longer exist,
// and shows unstyled. This copies them from the live site into this release and keeps each for three days.
//
// Only our own stylesheets, scripts and fonts, by the names the last release lists, up to a fixed total: never a picture or
// a page, so something taken down cannot come back this way.
// Runs on the Cloudflare Pages build of main only, so a preview never mixes its files with the live ones (or when
// KEEP_ASSETS_FROM names a site, for testing). A build at home stays offline.
// It never fails the build: if the live site cannot be read, the release goes out with its own files only.
import { existsSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const astro = new URL('../dist/_astro/', import.meta.url).pathname;
const list = new URL('../dist/release-assets.json', import.meta.url).pathname;
const from = process.env.KEEP_ASSETS_FROM || (process.env.CF_PAGES && process.env.CF_PAGES_BRANCH === 'main' ? 'https://heliocodex.com' : '');
const KEEP_MS = 3 * 24 * 60 * 60 * 1000;
const MAX_TOTAL = 20 * 1024 * 1024, MAX_ONE = 4 * 1024 * 1024;
// A plain file name in /_astro/ and nothing else: the list comes over the network.
const NAME = /^[A-Za-z0-9_-][A-Za-z0-9_.@~-]*\.(css|js|woff2?|ttf)$/;

// null: part of this release. A date: taken over from an earlier one, and when it was last part of a release.
const files = Object.fromEntries(readdirSync(astro).filter((f) => NAME.test(f)).map((f) => [f, null]));

const get = (path) => fetch(new URL(path, from), { signal: AbortSignal.timeout(15000), headers: { 'user-agent': 'site-build' } });

async function keep() {
  const res = await get('/release-assets.json');
  if (res.status === 404) return console.log('keep-assets: the live release has no list yet, nothing to take over.');
  if (!res.ok) throw new Error(`release-assets.json answered ${res.status}`);
  const before = (await res.json()).files;
  const now = Date.now();
  // The release before comes first, then the most recently retired, so the size limit drops the oldest.
  const age = (since) => (since ? now - Date.parse(since) : 0);
  const wanted = Object.entries(before)
    .filter(([f, since]) => NAME.test(f) && !existsSync(join(astro, f)) && age(since) <= KEEP_MS) // an unreadable date is dropped too
    .sort((a, b) => age(a[1]) - age(b[1]));
  let kept = 0, missed = 0, total = 0;
  for (let i = 0; i < wanted.length && total < MAX_TOTAL; i += 8) {
    const got = await Promise.all(wanted.slice(i, i + 8).map(async ([f, since]) => {
      try {
        const r = await get(`/_astro/${f}`);
        // A missing file comes back as the "not found" page: never save that under a stylesheet's name.
        if (!r.ok || (r.headers.get('content-type') || '').includes('text/html')) throw new Error(String(r.status));
        const body = Buffer.from(await r.arrayBuffer());
        if (body.length > MAX_ONE) throw new Error('too big');
        return [f, since, body];
      } catch { missed++; return null; }
    }));
    for (const [f, since, body] of got.filter(Boolean)) {
      if (total + body.length > MAX_TOTAL) continue;
      writeFileSync(join(astro, f), body);
      files[f] = since || new Date(now).toISOString();
      total += body.length;
      kept++;
    }
  }
  console.log(`keep-assets: ${kept} files (${(total / 1048576).toFixed(1)} MB) kept from earlier releases${missed ? `, ${missed} could not be read` : ''}.`);
}

if (from) await keep().catch((e) => console.warn(`keep-assets: skipped (${e.message}).`));
writeFileSync(list, JSON.stringify({ files }));
