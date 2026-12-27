// Makes the picture that goes with a link to a world, a galaxy, nebula or cluster, a spacecraft, a telescope or a star that opens on a picture.
// It is the page's own opening picture (or the one named in src/data/link-cards.ts), cut to 1200 x 630, with what kind of picture it is, its maker
// and its licence lettered along the foot, because a link's picture is seen without the page. A drawing says that it is one.
//   npm run build   then   node scripts/build-link-pictures.mjs            (all of them)
//   node scripts/build-link-pictures.mjs /worlds/io /stars/polaris          (only these)
// Drawings are taken from the built pages, so build first. Writes public/img/share/*.jpg and src/data/share-images.json. It needs Playwright.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');

const W = 1200, H = 630;
const run = (cmd, args) => execFileSync(cmd, args, { encoding: 'utf8', maxBuffer: 1 << 26 });
run('npx', ['rolldown', 'scripts/link-list.ts', '--file', 'node_modules/.cache/link-list.mjs', '--platform', 'node', '--log-level', 'silent']);
const cards = JSON.parse(run('node', ['node_modules/.cache/link-list.mjs']));
const only = process.argv.slice(2);
const list = 'src/data/share-images.json', manifest = JSON.parse(readFileSync(list, 'utf8'));
const file = (p) => pathToFileURL(p).href, esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const F = 'node_modules/@fontsource/spectral/files/spectral-', faces = ['latin', 'latin-ext'].map((s) => `@font-face{font-family:S;src:url(${file(`${F}${s}-400-normal.woff2`)});${s === 'latin' ? 'unicode-range:U+0000-00FF,U+2000-206F' : ''}}`).reverse().join('');

// the drawing at the top of a built page: its svg, and what its caption says
function drawing(path, cls) {
  const html = readFileSync(`dist${path}.html`, 'utf8');
  const svg = html.match(new RegExp(`<svg[^>]*class="[^"]*${cls}[^"]*"[\\s\\S]*?</svg>`))?.[0];
  if (!svg) throw new Error(`No drawing on ${path}`);
  const cap = html.match(/<figcaption[^>]*><b data-k="diagram"[^>]*>(.*?)<\/b>([\s\S]*?)<\/figcaption>/);
  return { svg, kind: cap?.[1], credit: cap?.[2].match(/Credit: ([\s\S]*?)\.?<\/span>/)?.[1].replace(/<[^>]+>/g, '').trim(), alt: html.match(/role="img" aria-label="([^"]*)"/)?.[1] };
}

const css = `${faces}*{margin:0;box-sizing:border-box}body{width:${W}px;height:${H}px;background:#000;position:relative;overflow:hidden;font:400 28px/1.25 S,serif;color:#ebe6db}
.pic{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.whole{object-fit:contain}
.sky-pic{-webkit-mask:linear-gradient(#000 78%,transparent 91.5%)}
svg{position:absolute;inset:0;width:100%;height:100%}.dr svg{height:${H - 60}px}
svg text{font-family:S,serif;fill:#b9bfcc;paint-order:stroke;stroke:#000;stroke-width:4px;stroke-linejoin:round}svg text.own{fill:#fff}.dr svg text{font-size:24px}
.two{background:#05060a;position:absolute;inset:0}.two svg text{fill:#ebe6db;stroke:none}.two svg text.on{fill:#150a04}
.fade svg{-webkit-mask:linear-gradient(#000 58%,transparent 92%)}
.sky path{fill:none;stroke:#b9c7e6;stroke-width:3;stroke-linecap:round;opacity:.6}.sky text{font-size:46px;fill:#ebe6db;stroke-width:8px}
.foot{position:absolute;left:0;right:0;bottom:0;padding:70px 34px 20px;background:linear-gradient(transparent,rgba(0,0,0,.7) 42%,rgba(0,0,0,.9));text-wrap:pretty}.nb{white-space:nowrap}.foot b{font-weight:400;color:#ffb347}
.ring{position:absolute;width:64px;height:64px;border:3px solid #ffb347;border-radius:50%;transform:translate(-50%,-50%)}.ring span{position:absolute;left:78px;top:6px;font-size:34px;white-space:nowrap;text-shadow:0 0 6px #000,0 0 3px #000}`;

function page(c) {
  let art = '', kind = c.kindSays, credit = c.credit, alt = c.alt;
  if (c.drawn) {
    const d = drawing(c.path, 'opp-wide');
    art = `<div class="dr">${d.svg}</div>`; ({ kind, credit, alt } = d);
    credit = credit[0].toUpperCase() + credit.slice(1);
  } else if (c.svg) art = `<div class="two${c.fade ? ' fade' : ''}">${c.svg}</div>`;
  else {
    const src = `public${c.src}`;
    if (!existsSync(src)) throw new Error(`No picture ${src}`);
    if (c.close) {
      // a small part, round the middle of the subject
      const w = W / c.close;
      art = `<div style="position:absolute;left:${W / 2 - c.middle[0] * w}px;top:${H / 2 - 30}px"><img src="${file(src)}" style="width:${w}px;display:block;transform:translateY(${-c.middle[1] * 100}%)"></div>`;
    } else art = `<img class="pic${c.whole || c.sky ? ' whole' : ''}${c.sky ? ' sky-pic' : ''}" src="${file(src)}" style="object-position:${c.sky ? '50% 0' : c.at ?? '50% 50%'}">`;
    if (c.sky) art += drawing(c.path, 'op-sky-wide').svg.replace(/class="[^"]*op-sky[^"]*"/, 'class="sky"').replace(/preserveAspectRatio="[^"]*"/, 'preserveAspectRatio="xMidYMin meet"')
      .replace(/<text[^>]* y="(\d+)"[^>]*>[^<]*<\/text>/g, (t, y) => (+y > 1000 ? '' : t)); // no name under the credit
    if (c.ring) art += `<div class="ring" style="left:${W / 2}px;top:${H / 2 - 30}px"><span>${esc(c.ring)}</span></div>`;
  }
  if (!kind || !credit) throw new Error(`No kind or credit for ${c.path}`);
  // CC BY and CC BY-SA ask for changes to be said; every picture here is at least cut down to fit
  const cut = /CC BY/.test(credit) && !c.sky && !c.drawn ? (/BY-SA/.test(credit) ? ' Cropped, and shared under the same licence.' : ' Cropped.') : '';
  const line = `${esc(credit)}.${cut}`.replace(/CC BY(-SA)? ([\d.]+)( IGO)?/g, '<span class="nb">$&</span>'); // a licence is not broken across two lines
  return { html: `<!doctype html><meta charset="utf-8"><style>${css}${c.bg ? `body{background:${c.bg}}` : ''}</style>${art}<p class="foot"><b>${esc(kind)}</b> ${line}</p>`, credit, alt, kind };
}

const show = async (tab, n, html) => {
  writeFileSync(`${tmp}/${n}.html`, html);
  await tab.goto(file(`${tmp}/${n}.html`));
  await tab.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((m) => m.decode())]));
};
const tooLong = () => { const r = document.createRange(); r.selectNodeContents(document.querySelector('.foot')); return r.getBoundingClientRect().height > 95; };
// a card's lettering is larger than the page's: where two names would touch, the subject's own stays, then the first drawn
const apart = () => {
  const own = document.querySelector('text.own')?.textContent, kept = [], box = (t) => t.getBoundingClientRect();
  const all = [...document.querySelectorAll('svg text')].sort((a, b) => (b.classList.contains('own') || b.textContent === own) - (a.classList.contains('own') || a.textContent === own));
  for (const t of all) {
    const a = box(t);
    if (kept.some((k) => a.left < k.right + 4 && k.left < a.right + 4 && a.top + 6 < k.bottom && k.top + 6 < a.bottom)) t.remove(); else kept.push(a);
  }
};
const alone = [], tmp = mkdtempSync('/tmp/link-');
const browser = await chromium.launch(), todo = cards.filter((c) => !only.length || only.includes(c.path));
await Promise.all([0, 1, 2].map(async (n) => {
  const tab = await browser.newPage({ viewport: { width: W, height: H } });
  for (const [i, c] of todo.entries()) {
    if (i % 3 !== n) continue;
    let made = page(c); const name = `${c.path.slice(1).replace(/\//, '-').replace(/\//g, '-')}.jpg`;
    await show(tab, n, made.html);
    // a drawn sky is worth keeping only if its makers fit on two lines; otherwise the page's own photograph is shown, without the sky
    if (c.photo && await tab.evaluate(tooLong)) {
      const cap = c.photo.caption.match(/^<b[^>]*>(.*?)<\/b>[\s\S]*Credit: ([\s\S]*?)\.?$/);
      made = page({ path: c.path, src: c.photo.src, alt: c.photo.alt, kindSays: cap[1], credit: cap[2].replace(/<[^>]+>/g, ''), at: c.path.endsWith('-32') ? '50% 100%' : undefined });
      await show(tab, n, made.html);
      alone.push(c.path);
    }
    if (!c.svg) await tab.evaluate(apart);
    const out = c.path.startsWith('/stars/') ? `stars/${name.slice(6)}` : name;
    await tab.screenshot({ path: `public/img/share/${out}`, type: 'jpeg', quality: 78 });
    manifest[c.path] = { src: `/img/share/${out}`, alt: made.alt.replace(/&quot;/g, '"').replace(/&amp;/g, '&'), kind: made.kind, credit: made.credit, ...(c.src && { from: c.src }) };
  }
}));
await browser.close();
writeFileSync(list, `${JSON.stringify(manifest, null, 1)}\n`);
console.log(`${todo.length} link pictures made; ${alone.length} show the photograph alone, because the drawn sky's credit would not fit on two lines: ${alone.join(' ')}`);
