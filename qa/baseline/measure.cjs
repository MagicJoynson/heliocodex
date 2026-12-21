// HR-008 baseline measurement. Usage:
//   node measure.cjs <base-url> <width>x<height> <out-dir> [template-name ...]
// Writes <out-dir>/<width>/<template>.json and viewport screenshots <template>-NN.png
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [base, vp, out, ...only] = process.argv.slice(2);
const [W, H] = vp.split('x').map(Number);
const axeSrc = fs.readFileSync(path.join(__dirname, 'node_modules/axe-core/axe.min.js'), 'utf8');
let tpl = JSON.parse(fs.readFileSync(process.env.TPL || path.join(__dirname, 'templates.json'), 'utf8'));
if (only.length) tpl = tpl.filter(t => only.includes(t[0]));
const MAXSCREENS = 40;
const dir = path.join(out, String(W)); fs.mkdirSync(dir, { recursive: true });

const textStats = () => {
  const bins = { lt13: 0, lt14: 0, lt15: 0, total: 0 };
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = w.nextNode())) {
    const t = n.nodeValue.replace(/\s+/g, ' ').trim();
    if (!t) continue;
    const el = n.parentElement;
    if (!el || ['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE'].includes(el.tagName)) continue;
    if (!el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    const cs = getComputedStyle(el);
    const px = parseFloat(cs.fontSize);
    const c = t.length;
    bins.total += c;
    if (px < 13) bins.lt13 += c;
    if (px < 14) bins.lt14 += c;
    if (px < 15) bins.lt15 += c;
  }
  return bins;
};
const targets = () => {
  // interactive targets smaller than 24 x 24 CSS px
  const sel = 'a[href],button,input,select,textarea,summary,[role=button],[tabindex]:not([tabindex="-1"])';
  let total = 0, small = 0;
  document.querySelectorAll(sel).forEach(e => {
    if (!e.checkVisibility()) return;
    const r = e.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return;
    total++;
    if (r.width < 24 || r.height < 24) small++;
  });
  return { total, small };
};

(async () => {
  const browser = await chromium.launch();
  for (const [name, p] of tpl) {
    const res = { name, path: p, width: W, height: H, base };
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: W < 600, isMobile: W < 600 });
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 200)); });
    page.on('pageerror', e => errors.push('pageerror: ' + String(e.message).slice(0, 200)));
    page.on('requestfailed', r => errors.push('requestfailed: ' + r.url().slice(0, 120)));
    await page.addInitScript(() => {
      window.__cls = 0; window.__clsLoad = null;
      new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; })
        .observe({ type: 'layout-shift', buffered: true });
    });
    try {
      const resp = await page.goto(base + p, { waitUntil: 'load', timeout: 45000 });
      res.status = resp.status();
      await page.waitForTimeout(p === '/explore' ? 6000 : 2500);
      res.clsLoad = await page.evaluate(() => window.__cls);
      res.doc = await page.evaluate(() => ({ scrollHeight: document.documentElement.scrollHeight, scrollWidth: document.documentElement.scrollWidth, elements: document.getElementsByTagName('*').length }));
      res.pageScreens = +(res.doc.scrollHeight / H).toFixed(2);
      res.sidewaysScroll = res.doc.scrollWidth > W + 1;
      res.text = await page.evaluate(textStats);
      res.targets = await page.evaluate(targets);
      // axe
      await page.evaluate(axeSrc);
      const ax = await page.evaluate(() => axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }, resultTypes: ['violations'] }));
      res.axe = ax.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, sample: v.nodes[0] && v.nodes[0].target.join(' ').slice(0, 100) }));
      // scroll and capture
      const n = Math.min(MAXSCREENS, Math.ceil(res.doc.scrollHeight / H));
      res.screens = n; res.capped = Math.ceil(res.doc.scrollHeight / H) > MAXSCREENS;
      for (let i = 0; i < n; i++) {
        await page.evaluate(y => window.scrollTo(0, y), i * H);
        await page.waitForTimeout(350);
        await page.screenshot({ path: path.join(dir, `${name}-${String(i).padStart(2, '0')}.png`) });
      }
      res.clsAfterScroll = await page.evaluate(() => window.__cls);
    } catch (e) { res.error = String(e.message).slice(0, 300); }
    res.errors = [...new Set(errors)];
    fs.writeFileSync(path.join(dir, name + '.json'), JSON.stringify(res, null, 1));
    console.log(W, name, res.status, 'screens', res.pageScreens, 'cls', res.clsLoad?.toFixed?.(3), 'axe', res.axe && res.axe.length, 'err', res.errors.length, res.error || '');
    await ctx.close();
  }
  await browser.close();
})();
