// A brand-new player: intro, first battle, what is locked, and unlocking the side modes after Sector 1.
const { open } = require('./web'); const { t, done } = require('./load'); const saves = require('./saves')();
(async () => {
  const g = await open({ size: process.argv[2] || 'phone', now: '2026-12-23T12:00:00Z' }); const p = g.page;
  await p.click('[data-act="title-new"]'); const skip = async () => { await p.waitForSelector('#story:not([hidden])'); await p.click('#story [data-skip]'); await p.waitForTimeout(150); };
  await skip(); await p.fill('#binder-name', 'Baru'); await p.click('#name-ok'); await skip(); await p.locator('[data-st]').first().click(); await p.click('#st-ok'); await skip(); await p.waitForTimeout(400); await g.closeModals();
  t('home', await p.locator('.home-grid').count() === 1); t('side modes locked', await p.locator('.tile.locked').count() >= 4 && await p.locator('.ev-ban').count() === 0, await p.locator('.tile.locked').count()); await g.shot('new-home');
  for (const s of ['expedition', 'rivals', 'patrol']) { await p.click(`#screen [data-to="${s}"]`); await p.waitForTimeout(80); t(s + ' explains the lock', /after you clear Rust Harbor/.test(await p.innerText('#screen'))); await p.click('#tabbar [data-to="home"]'); }
  await p.click('[data-act="quest-open"]'); await p.waitForTimeout(200); await skip(); await p.waitForTimeout(150); await p.click('[data-act="deploy-go"]'); await p.waitForSelector('#battle'); await p.waitForTimeout(600); t('battle hints', await p.locator('.b-hint').count() === 1);
  await p.click('[data-b="speed"]'); await p.click('[data-b="speed"]'); await p.click('[data-b="auto"]'); await p.waitForSelector('.res-title', { timeout: 45000 }); t('first battle won', /FIRST CLEAR/.test(await p.innerText('.res-title')), await p.innerText('.res-title')); await g.closeModals();
  t('no errors', !g.errors.length, g.errors.slice(0, 3)); await g.close(); done('e2e-new');
})().catch(e => { console.error(String(e).slice(0, 700)); process.exit(1); });
