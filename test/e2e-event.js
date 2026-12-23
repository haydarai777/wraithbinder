const { open } = require('./web'); const saves = require('./saves')(); const { t, done } = require('./load'); const size = process.argv[2] || 'phone', when = process.argv[3] || '2026-12-23T12:00:00Z', tag = size + (process.argv[3] ? '-' + when.slice(5, 10) : '');
(async () => {
  const save = JSON.parse(JSON.stringify(saves.vet)); save.settings.speed = 3; save.settings.auto = true; save.settings.casual = true;
  const g = await open({ size, save, now: when }); const p = g.page; await g.start(); await g.shot('ev-home-' + tag);
  let o = await g.overflow(); t('home fits', !o.length, o);
  await p.click('.ev-ban'); await p.waitForTimeout(700); t('prologue plays', await p.locator('#story:not([hidden])').count() === 1);
  const dlg = await p.evaluate(() => { const r = document.querySelector('#story .dlg').getBoundingClientRect(); return r.right <= innerWidth && r.left >= 0; }); t('dialogue inside the screen', dlg);
  for (let i = 0; i < 30 && await p.locator('#story:not([hidden])').count(); i++) { await p.click('#story', { position: { x: 100, y: 200 } }); await p.waitForTimeout(30); }
  await p.waitForTimeout(300); await g.shot('ev-main-' + tag); o = await g.overflow(); t('event fits', !o.length, o); t('text', !/undefined|NaN/.test(await p.innerText('#screen')));
  const fight = async sel => { await p.locator(sel).first().click(); await p.waitForTimeout(150); await p.click('[data-act="deploy-go"]'); await p.waitForTimeout(250); if (await p.locator('#story:not([hidden])').count()) { await g.shot('ev-bosstalk-' + tag); await p.click('#story [data-skip]'); } await p.waitForSelector('#battle'); };
  const win = async () => { await p.waitForFunction(() => document.querySelector('.res-title') || document.querySelector('[data-r="quit"]'), null, { timeout: 45000 }); const w = await p.innerText('.res-title'); await p.waitForTimeout(150); return w; };
  await fight('[data-act="ev-stage"]'); const r = await win(); t('stage won', /FIRST CLEAR/.test(r), r); t('tokens shown', /\+52/.test(await p.innerText('.modal'))); await g.closeModals(); await p.waitForTimeout(300); if (await p.locator('.modal [data-rc]').count()) await p.locator('.modal [data-rc]').first().click();
  // skip ahead to the boss
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('wraithbinder.save.v1')); s.ev.st = [1, 1, 1, 1, 1]; s.ev.seen.mid = 1; s.ev.tok = 700; sessionStorage.fix = JSON.stringify(s); }); await p.addInitScript(() => { if (sessionStorage.fix) { localStorage.setItem('wraithbinder.save.v1', sessionStorage.fix); sessionStorage.removeItem('fix'); } }); await p.reload(); await g.start();
  await p.click('.ev-ban'); await p.waitForTimeout(300); await p.click('[data-tab="shop"]'); await p.waitForTimeout(400); await g.shot('ev-shop-' + tag); o = await g.overflow(); t('shop fits', !o.length, o);
  await p.click('[data-id="card"][data-act="ev-buy"]'); await p.waitForTimeout(400); await g.shot('ev-card-' + tag); t('new Wraith shown', /A NEW BOND/.test(await p.innerText('.modal'))); await g.closeModals(); t('owned', (await g.save()).cards.some(c => ['rimefang', 'ringmaster', 'glassbough', 'redtide'].includes(c.sp)));
  await p.click('[data-tab="play"]'); await p.waitForTimeout(150); await fight('[data-act="ev-boss"]'); await p.waitForTimeout(500); await g.shot('ev-boss-' + tag);
  const w = await win(); console.log('  boss:', w); if (await p.locator('[data-r="quit"]').count()) await p.click('[data-r="quit"]'); await g.closeModals(); await p.waitForTimeout(500);
  if (/CLEAR|VICTORY/.test(w)) t('epilogue plays', await p.locator('#story:not([hidden])').count() === 1);
  t('no errors', !g.errors.length, g.errors.slice(0, 3)); await g.close(); done('e2e-event ' + tag);
})().catch(e => { console.error(String(e).slice(0, 900)); process.exit(1); });
