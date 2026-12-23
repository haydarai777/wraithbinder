const { open } = require('./web'); const saves = require('./saves')(); const { t, done } = require('./load');
const size = process.argv[2] || 'phone';
(async () => {
  const save = JSON.parse(JSON.stringify(saves.mid)); save.settings.speed = 3; save.settings.auto = true;
  const g = await open({ size, save, now: '2026-12-23T12:00:00Z' }); const p = g.page; await g.start();
  await p.click('#screen [data-to="expedition"]'); await p.waitForTimeout(300);
  await p.click('[data-act="ex-auto"]'); await p.waitForTimeout(200);
  let o = await g.overflow(); t('prep fits', !o.length, o); await g.shot('ex-prep-' + size);
  t('five chosen', await p.locator('#exrow .wc:not(.empty)').count() === 5);
  await p.locator('#exrow .wc').nth(1).click(); await p.waitForTimeout(150); t('tap removes', await p.locator('#exrow .wc:not(.empty)').count() === 4);
  await p.locator('[data-act="ex-pick"]:not(.sel)').first().click(); t('pick adds', await p.locator('#exrow .wc:not(.empty)').count() === 5);
  await p.click('[data-act="ex-codex"]'); await p.waitForTimeout(100); await g.closeModals();
  await p.click('[data-act="ex-start"]'); await p.waitForTimeout(400);
  await g.shot('ex-map-' + size); o = await g.overflow(); t('map fits', !o.length, o);
  let shots = {}, floors = 0, t0 = Date.now();
  while (Date.now() - t0 < 42000) {
    const st = await p.evaluate(() => ({ bat: !!document.querySelector('#battle'), take: !!document.querySelector('[data-act="ex-take"]'), camp: !!document.querySelector('[data-act="ex-camp"]'), ev: !!document.querySelector('[data-act="ex-ev"]'), evd: !!document.querySelector('[data-act="ex-evdone"]'), over: (document.querySelector('.res-title') || {}).textContent || '', run: !!document.querySelector('.ex-hud') }));
    const snap = async n => { if (!shots[n]) { shots[n] = 1; await p.waitForTimeout(450); await g.shot(`ex-${n}-${size}`); const o = await g.overflow(); t(n + ' fits', !o.length, o); } };
    if (st.bat) { await p.waitForTimeout(250); continue; }
    if (/EXPEDITION/.test(st.over)) { await snap('over'); break; }
    if (st.take) { await snap('offer'); await p.locator('[data-act="ex-take"]').first().click(); await p.waitForTimeout(120); floors++; continue; }
    if (st.camp) { await snap('camp'); await p.locator('[data-act="ex-camp"]').first().click(); await p.waitForTimeout(120); continue; }
    if (st.evd) { await p.click('[data-act="ex-evdone"]'); await p.waitForTimeout(120); continue; }
    if (st.ev) { await snap('event'); await p.locator('[data-act="ex-ev"]:not([disabled])').last().click(); await p.waitForTimeout(120); continue; }
    if (st.run) {
      if (floors === 2) await snap('climb');
      await p.locator('.ex-node.next').first().click(); await p.waitForTimeout(120); await snap('sheet');
      await p.click('[data-act="ex-go"]'); await p.waitForTimeout(200); if (await p.locator('#battle').count()) await snap('fight');
    } else await p.waitForTimeout(100);
  }
  t('climbed several floors', floors >= 3, floors);
  const s = await g.save(); t('state saved', s.exp && (s.exp.run || s.exp.best > 0), s.exp && s.exp.best);
  // reload in the middle of a fight
  if (s.exp.run && !(await p.locator('#battle').count())) {
    for (let i = 0; i < 4 && !(await p.locator('.ex-node.next').count()); i++) { const b = p.locator('[data-act="ex-take"],[data-act="ex-camp"],[data-act="ex-ev"]:not([disabled]),[data-act="ex-evdone"]').last(); if (await b.count()) await b.click(); await p.waitForTimeout(150); }
    await p.locator('.ex-node.next').first().click(); await p.click('[data-act="ex-go"]'); await p.waitForTimeout(150);
  }
  if (await p.locator('#battle').count()) {
    const hp = (await g.save()).exp.run.hp; await p.reload(); await g.start(); await p.click('#screen [data-to="expedition"]'); await p.waitForTimeout(400);
    const n = (await g.save()).exp.run; t('reload mid-fight costs 10%', Math.abs(n.hp - Math.max(0.05, hp - 0.1)) < 0.011 && !n.fight, [hp, n.hp]);
    await p.click('[data-act="ex-quit"]'); await p.click('[data-act="ex-quit"]'); await p.waitForTimeout(300); t('quit shows summary', /EXPEDITION OVER/.test(await p.innerText('.res-title'))); await g.closeModals(); await p.waitForTimeout(200); t('back to preparation', await p.locator('[data-act="ex-start"]').count() === 1);
  }
  t('no errors', !g.errors.length, g.errors.slice(0, 4)); await g.close(); done('e2e-exp ' + size);
})().catch(e => { console.error(String(e).slice(0, 900)); process.exit(1); });
