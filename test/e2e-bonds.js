const { open } = require('./web'); const saves = require('./saves')(); const { t, done } = require('./load'); const size = process.argv[2] || 'phone';
(async () => {
  const save = JSON.parse(JSON.stringify(saves.vet)); save.bond = { moonfang: { p: 235, r: 1, d: '', g: 0 }, yggdra: { p: 360, r: 7, d: '', g: 0 }, rimefang: { p: 0, r: 0, d: '', g: 0 } }; save.items.cat_umbral = 30; save.items.cat_grove = 30;
  const g = await open({ size, save, now: '2026-12-23T12:00:00Z' }); const p = g.page; await g.start();
  t('archive dot', await p.locator('#tabbar [data-to="archive"] .dot-badge').count() === 1); await p.click('#tabbar [data-to="archive"]'); await p.click('[data-tab="bonds"]'); await p.waitForTimeout(400); let o = await g.overflow(); t('shelf fits', !o.length, o); await g.shot('bd-shelf-' + size);
  t('30 stories', await p.locator('.bd-card').count() === 30); await p.click('.bd-card[data-sp="moonfang"]'); await p.waitForTimeout(400); o = await g.overflow(); t('sheet fits', !o.length, o); await g.shot('bd-sheet-' + size);
  const ae = (await g.save()).ae; await p.locator('.bd-ch.new').first().click(); await p.waitForTimeout(500); await p.click('#story', { position: { x: 80, y: 120 } }); await p.click('#story', { position: { x: 80, y: 120 } }); await p.waitForTimeout(900); await g.shot('bd-story-' + size);
  for (let i = 0; i < 40 && await p.locator('#story:not([hidden])').count(); i++) { await p.click('#story', { position: { x: 80, y: 120 } }); await p.waitForTimeout(25); } await p.waitForTimeout(150);
  t('chapter read and paid', (await g.save()).bond.moonfang.r === 3 && (await g.save()).ae === ae + 3); t('sheet refreshed', await p.locator('.bd-ch.new').count() === 0);
  await p.click('[data-act="bd-gift"]'); await p.waitForTimeout(100); t('gift given', (await g.save()).bond.moonfang.p === 250 && (await g.save()).items.cat_umbral === 27); await g.closeModals();
  await p.click('#tabbar [data-to="wraiths"]'); await p.click('[data-tab="coll"]'); await p.locator('.wgrid .wc[data-sp="yggdra"]').first().click(); await p.waitForTimeout(300); t('awakened skill on the card', /✦/.test(await p.innerText('.skill-box.bonded')) && /Awakened/.test(await p.innerText('.skill-box.bonded'))); await g.shot('bd-card-' + size); o = await g.overflow(); t('card fits', !o.length, o); await g.closeModals();
  t('no errors', !g.errors.length, g.errors.slice(0, 3)); await g.close(); done('e2e-bonds ' + size);
})().catch(e => { console.error(String(e).slice(0, 800)); process.exit(1); });
