// Browser harness: serves dist/ over HTTP and drives the real page with Playwright.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const DIST = path.join(__dirname, '..', 'dist');
const TYPES = { '.html': 'text/html; charset=utf-8', '.webp': 'image/webp', '.js': 'text/javascript' };
function serve() {
  return new Promise(res => {
    const srv = http.createServer((q, r) => {
      const p = decodeURIComponent(q.url.split('?')[0]);
      const f = path.join(DIST, p === '/' ? 'index.html' : p);
      if (!f.startsWith(DIST) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
      r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
    }).listen(0, '127.0.0.1', () => res({ srv, url: `http://127.0.0.1:${srv.address().port}/` }));
  });
}
const SIZES = { phone: { width: 390, height: 844 }, small: { width: 320, height: 568 }, desk: { width: 1280, height: 860 } };
async function open(o = {}) {
  const { srv, url } = await serve();
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: SIZES[o.size || 'phone'], deviceScaleFactor: o.dpr || 1, hasTouch: o.size !== 'desk', permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await ctx.newPage();
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + (e.stack || e.message).split('\n').slice(0, 3).join(' | ')));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errors.push('console: ' + m.text()); });
  await page.route(/fonts\.g/, r => r.abort());
  if (o.now) await page.clock.install({ time: new Date(o.now) }), await page.clock.resume();
  if (o.claude) await page.addInitScript(o.claude, o.claudeArg);
  await page.addInitScript(s => { if (s && !sessionStorage.seeded) { localStorage.setItem('wraithbinder.save.v1', s); sessionStorage.seeded = '1'; } }, o.save ? JSON.stringify(o.save) : null);
  await page.goto(url + (o.query || ''));
  const api = {
    page, errors, url,
    async start() { await page.click('[data-act="title-continue"]'); await page.waitForTimeout(700); await api.closeModals(); },
    async closeModals() { for (let i = 0; i < 6; i++) { const m = page.locator('#overlay .modal-back').last(); if (!(await page.locator('#overlay .modal-back').count())) return; const x = m.locator('[data-act="modal-close"]').first(); if (await x.count()) await x.click(); else break; await page.waitForTimeout(80); } },
    save: () => page.evaluate(() => JSON.parse(localStorage.getItem('wraithbinder.save.v1'))),
    shot: (name, full) => page.screenshot({ path: path.join(__dirname, 'shots', name + '.png'), fullPage: !!full }),
    // horizontal overflow and clipped controls anywhere on the current screen
    overflow: () => page.evaluate(() => { const W = document.documentElement.clientWidth, out = []; for (const e of document.querySelectorAll('#screen *, #overlay *')) { const r = e.getBoundingClientRect(); if (r.width && (r.right > W + 1.5 || r.left < -1.5) && !e.closest('svg,.title-fan,.hero,.banner,.ex-map,.b-art,.wc') && getComputedStyle(e).position !== 'absolute') out.push(e.tagName + '.' + e.className + ' ' + Math.round(r.left) + '..' + Math.round(r.right)); } return out.slice(0, 6); }),
    async close() { await browser.close(); srv.close(); },
  };
  return api;
}
fs.mkdirSync(path.join(__dirname, 'shots'), { recursive: true });
module.exports = { open, serve, SIZES };
