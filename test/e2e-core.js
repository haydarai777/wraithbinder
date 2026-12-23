// Core regression in the browser: every old screen opens, a battle plays, Resonance and Growth work.
const { open } = require('./web'); const saves = require('./saves')(); const { t, done } = require('./load');
(async () => {
  for (const size of (process.argv[2] ? [process.argv[2]] : ['phone', 'small', 'desk'])) {
    const g = await open({ size, save: saves.mid }); const p = g.page;
    await g.start();
    for (const s of ['home', 'quests', 'wraiths', 'summon', 'archive', 'ops', 'rift', 'network', 'achievements', 'settings', 'social']) {
      if (['ops', 'rift', 'network', 'achievements', 'social'].includes(s)) { await p.click('#tabbar [data-to="home"]'); await p.click(`#screen [data-to="${s}"]`); }
      else if (s === 'settings') await p.click('.tb-gear'); else await p.click(`#tabbar [data-to="${s}"]`);
      await p.waitForTimeout(120);
      const o = await g.overflow(); t(`${size} ${s} fits`, !o.length, o);
      t(`${size} ${s} text`, !/undefined|NaN|\[object/.test(await p.innerText('#screen')));
    }
    await p.click('#tabbar [data-to="wraiths"]');
    if (size === 'phone') await g.shot('deck', false);
    t(size + ' resonance panel', await p.locator('.rs-panel').count() === 1);
    await p.click('[data-act="reso-all"]'); await p.waitForTimeout(300);
    t(size + ' resonance list', await p.locator('.rs-modal .rs-row').count() > 35);
    let o = await g.overflow(); t(size + ' reso modal fits', !o.length, o);
    if (size !== 'small') await g.shot('reso-' + size);
    await g.closeModals();
    await p.click('[data-tab="grow"]'); await p.waitForTimeout(200);
    if (size !== 'small') await g.shot('growth-' + size);
    o = await g.overflow(); t(size + ' growth fits', !o.length, o);
    const before = (await g.save()).stats.evolves;
    await p.locator('[data-act="grow-fuse"]').first().click(); await p.waitForTimeout(200);
    t(size + ' fuse-up picks material', await p.locator('.wc.sel').count() > 0);
    await p.click('[data-act="fuse-do"]'); await p.waitForTimeout(400); await g.closeModals();
    await p.click('[data-tab="grow"]');
    if (await p.locator('.gw-row [data-act="detail-evolve"]').count()) { await p.locator('.gw-row [data-act="detail-evolve"]').first().click(); await p.waitForTimeout(1500); await g.closeModals(); t(size + ' evolved', (await g.save()).stats.evolves === before + 1); }
    await p.locator('.gw-card').first().click(); await p.waitForTimeout(200);
    t(size + ' evolution panel', await p.locator('.evo-panel').count() === 1);
    if (size === 'phone') await g.shot('evo-panel');
    await g.closeModals();
    // a battle on auto
    await p.click('#tabbar [data-to="quests"]'); await p.locator('.area-card').nth(2).click(); await p.locator('.quest').nth(1).click(); await p.waitForTimeout(200);
    await p.click('[data-act="deploy-go"]'); await p.waitForSelector('#battle');
    if (size === 'phone') await g.shot('battle');
    await p.click('[data-b="speed"]'); await p.click('[data-b="speed"]'); await p.click('[data-b="auto"]');
    await p.waitForFunction(() => !document.querySelector('#battle') || document.querySelector('[data-r="quit"]'), null, { timeout: 50000 });
    if (await p.locator('[data-r="quit"]').count()) await p.click('[data-r="quit"]');
    await p.waitForTimeout(500); await g.closeModals(); await p.waitForTimeout(300);
    t(size + ' battle recorded', (await g.save()).stats.battles === saves.mid.stats.battles + 1);
    t(size + ' no errors', !g.errors.length, g.errors.slice(0, 4));
    await g.close();
  }
  done('e2e-core ' + (process.argv[2] || 'all'));
})().catch(e => { console.error(e); process.exit(1); });
