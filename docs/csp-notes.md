# Content Security Policy: what it does, how it was tested, how to switch it off

`public/_headers` sends the policy **enforced** (`Content-Security-Policy`). A browser blocks any script, frame, image or connection from a host the policy does not name. Allowed: the site's own files, Cloudflare Web Analytics (`static.cloudflareinsights.com`, `cloudflareinsights.com`), and the click-to-load video player (`www.youtube-nocookie.com`). Also sent: `Permissions-Policy` (location for the site itself, camera, microphone, payment and USB off) and `Cross-Origin-Opener-Policy: same-origin`.

## Tested on 15 November 2026 (main through #109 plus this file)
A local server sent the exact header, once as Report-Only and once enforced, and a browser listened for `securitypolicyviolation` and console "Refused to" messages.
- The first pass covered 26 pages with no violations in either mode. The independent tester then crawled 553 routes (every page type, 1,114 loads at desktop and phone width) and found one thing the first pass missed: the maths lessons use a font that KaTeX embeds as a `data:` URL, which `font-src 'self'` blocked (the lessons still drew, from the font file). `data:` is now in `font-src`. The 26 pages were: `/`, `/sky`, `/mars`, `/atlas`, `/stars`, a star page, the catalogue, a constellation, `/worlds`, a world, the planet pages, `/learn`, two lessons, `/glossary`, `/sources`, `/discovery`, the legal pages, `/search?q=mars` and the 404 page.
- `/explore`, entered, on WebGL 2 and on WebGPU (software GPU in both cases): plain, `?go=mars&d=4000` (terrain workers) and `?go=star:betelgeuse`. Canvas drawn, "Now at Mars" announced, no violations.
- Web Analytics: the beacon loads (`beacon.min.js`) and its report (`/cdn-cgi/rum`) is sent.
- Video: click-to-load on `/learn/the-active-sun` opens the player from `youtube-nocookie.com` and it runs.
- Negative check: a script, iframe, image and fetch to a foreign host were each blocked and reported.
- The preview deploy of the pull request is the test on the real Cloudflare Pages headers.

## Why `blob:` is in the policy
`img-src` and `worker-src` allow `blob:` for textures and tile workers the 3D page builds in memory. The current code loads its workers and textures from the site's own files, so it may be unused today; it is kept in case a browser takes a different path. Remove it if a future review shows nothing needs it.

## Not tested
- Real GPUs (WebGPU on a physical card), real mobile browsers, or a visit with Do Not Track on (the site's own count opt-out is separate).
- Anything added after this date: a new third-party host, font, embed or script needs adding to the policy in the same pull request. Symptoms are a blocked item and a "Content Security Policy" message in the browser console.

## Scripts: hashes, not 'unsafe-inline' (14 December 2026)
`script-src` no longer allows `'unsafe-inline'`. `public/_headers` carries the token `{{SCRIPT_HASHES}}`; after every build `scripts/csp-hashes.mjs` hashes each inline script in `dist` (25 distinct ones on the day it was added, JSON-LD data blocks excluded because they do not run) and writes the SHA-256 list into `dist/_headers`. The build fails if a page has an inline event handler (`onclick=` and the like), or if the header line passes 1,950 characters (Cloudflare allows 2,000 per line). Filter forms and print buttons use `data-no-submit` and `data-print`, handled once in `Base.astro`.
- Checked with the built `dist` served with its own `_headers`: 24 page types at 1440 and 390 wide, including `/explore`, with no `securitypolicyviolation` events or console refusals; a script injected into the page was blocked (`script-src-elem`); the menu, the glossary filter form (Enter does not reload) and the print button still work.
- If a new inline script is added it is hashed automatically. If the number of distinct inline scripts grows so the line is too long, make some of them external files (Astro does this for larger scripts) rather than loosening the policy.

## Known weakness
`style-src` still allows `'unsafe-inline'`, because pages use `style="..."` attributes and Astro writes small inline styles. Hashes cannot cover style attributes without `'unsafe-hashes'` and a hash for every value, so styles stay as they are. A style cannot run code, so this is the lesser risk.

Since 24 December 2026 `<style>` blocks are locked: `scripts/style-hashes.mjs` gives every built page a `<meta>` policy, `style-src-elem`, listing the SHA-256 hashes of that page's own blocks, so an added block is refused. It is a `<meta>` because the hashes differ by page and one `_headers` line is too short for all of them. `style="..."` attributes are still allowed by the header.

## To switch it off quickly
Rename `Content-Security-Policy` to `Content-Security-Policy-Report-Only` in `public/_headers` and deploy. The browser then only reports and blocks nothing.

## Other headers in the file
`Permissions-Policy` keeps location for the site itself (the sky map's "Use where I am"). `Cross-Origin-Opener-Policy: same-origin` isolates the page from windows it did not open; if a future feature opens a pop-up sign-in, revisit it.
