const { open } = require('./web'); const mock = require('./mockdb'); const load = require('./load'); const saves = require('./saves')(); const { t, done } = load; const G = load();
const wk = G.utcWeek(Date.parse('2026-12-23T12:00:00Z'));
const pl = (name, o) => Object.assign({ v: 1, name, rank: 20, coll: 30, cards: 80, lead: 'moonfang', top: [{ sp: 'moonfang', lv: 40 }], wins: 9, rwk: wk, rdmg: 5000, rbest: 900, rruns: 3, rkills: 0, at: Date.now(), def: [{ sp: 'ashpup', lv: 10 }, { sp: 'polyp', lv: 9 }], glory: 1010, aw: 1, al: 1, log: [] }, o);
const docs = { 'players/a': pl('Ayu', { xwk: wk, xs: 3100, xt: 2, xf: 12, xteam: ['moonfang', 'polyp', 'ashpup', 'yggdra', 'axiom'] }), 'players/b': pl('Bima', { xwk: wk, xs: 900, xt: 0, xf: 5, xteam: ['polyp'] }), 'players/old': pl('Lama', { xwk: wk - 1, xs: 99999 }),
  'players/evil': { name: '<img src=x onerror=window.__pwn=1>', xwk: wk, xs: 1e99, xteam: ['__proto__', { a: 1 }, 'constructor'], xt: 'x', def: [{ sp: '__proto__', lv: 5 }], top: 'nope', lead: 'constructor', rwk: wk, rdmg: 'Infinity', at: 5 } };
const CASES = { live: {}, readonly: { write: false }, noquery: { failQuery: true }, off: { off: true } };
(async () => {
  for (const c of (process.argv[2] ? [process.argv[2]] : Object.keys(CASES))) {
    const save = JSON.parse(JSON.stringify(saves.mid)); save.exp = { wk, best: 1500, bt: 1, bf: 9, team: ['polyp', 'ashpup'], runs: 2, clears: 0, ms: 1, th: 1, day: '', dn: 0, seen: {}, run: null };
    const g = await open({ save, now: '2026-12-23T12:00:00Z', claude: mock, claudeArg: { docs, ...CASES[c] } }); const p = g.page; await g.start();
    await p.click('#screen [data-to="social"]'); await p.waitForTimeout(700);
    if (c === 'off') { t('offline note', /offline here/i.test(await p.innerText('#screen'))); }
    else {
      for (const tab of ['rank', 'exp', 'arena', 'binders']) { await p.click(`[data-act="sb-tab"][data-tab="${tab}"]`); await p.waitForTimeout(150); const o = await g.overflow(); t(`${c} ${tab} fits`, !o.length, o); t(`${c} ${tab} text`, !/undefined|NaN/.test(await p.innerText('#screen'))); }
      await p.click('[data-tab="exp"]'); await p.waitForTimeout(200);
      const txt = await p.innerText('.sb-list'); t(c + ' ranking order', txt.indexOf('Ayu') < txt.indexOf('Bima') && !txt.includes('Lama'), txt.slice(0, 200));
      if (c === 'live') { t('own run on board', txt.includes('Tester') && txt.indexOf('Ayu') < txt.indexOf('Tester') && txt.indexOf('Tester') < txt.indexOf('Bima')); await g.shot('social-exp'); const d = await p.evaluate(() => window.__docs.get('players/u_me')); t('own doc has expedition fields', d.xs === 1500 && d.xwk === wk && d.xteam.length === 2, d); }
      await p.locator('.sb-row').first().click(); await p.waitForTimeout(200); await g.closeModals();
    }
    t(c + ' no injection', !(await p.evaluate(() => window.__pwn))); t(c + ' no errors', !g.errors.length, g.errors.slice(0, 3)); await g.close();
  }
  done('e2e-social ' + (process.argv[2] || 'all'));
})().catch(e => { console.error(String(e).slice(0, 700)); process.exit(1); });
