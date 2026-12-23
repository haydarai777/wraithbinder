const { open } = require('./web'); const saves = require('./saves')(); const { t, done } = require('./load'); const size = process.argv[2] || 'phone';
(async () => {
  const g = await open({ size, save: saves.mid }); const p = g.page; await g.start();
  await p.click('#screen [data-to="patrol"]'); await p.waitForTimeout(250); let o = await g.overflow(); t('board fits', !o.length, o);
  await p.locator('.pt-off').first().click(); await p.waitForTimeout(250); o = await g.overflow(); t('sheet fits', !o.length, o); await g.shot('pt-sheet-' + size);
  await p.locator('.pt-sel .wc').first().click(); t('deselect', await p.locator('.pt-sel .wc:not(.empty)').count() === 2); await p.click('[data-act="pt-auto"]'); t('best three', await p.locator('.pt-sel .wc:not(.empty)').count() === 3);
  await p.click('[data-act="pt-send"]'); await p.waitForTimeout(200); await p.locator('.pt-off:not([disabled])').first().click(); await p.click('[data-act="pt-send"]'); await p.waitForTimeout(200);
  t('board full', await p.locator('.pt-off:not([disabled])').count() === 0); await g.shot('pt-board-' + size);
  await p.click('#tabbar [data-to="wraiths"]'); await p.click('[data-tab="coll"]'); t('AWAY tags', await p.locator('.tag.away').count() === 6, await p.locator('.tag.away').count());
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('wraithbinder.save.v1')); s.patrol.act.forEach(a => { a.end = Date.now() - 1; }); sessionStorage.fix = JSON.stringify(s); });
  await p.addInitScript(() => { if (sessionStorage.fix) { localStorage.setItem('wraithbinder.save.v1', sessionStorage.fix); sessionStorage.removeItem('fix'); } }); await p.reload(); await g.start();
  t('home badge', await p.locator('.tile[data-to="patrol"] .dot-badge').count() === 1); await p.click('#screen [data-to="patrol"]'); await p.locator('[data-act="pt-claim"]').first().click(); await p.waitForTimeout(300); await g.shot('pt-home-' + size); o = await g.overflow(); t('result fits', !o.length, o); await g.closeModals();
  t('claimed', (await g.save()).stats.patrols === 1); t('no errors', !g.errors.length, g.errors.slice(0, 3)); await g.close(); done('e2e-patrol ' + size);
})().catch(e => { console.error(String(e).slice(0, 700)); process.exit(1); });
