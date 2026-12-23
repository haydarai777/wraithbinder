// A save written by the last version before the 2026-12 update must load, keep everything and open every new screen.
// test/fixtures/save-v16.json was written by that version's own rules, so the test does not need its source.
const fs = require('fs'); const { open } = require('./web'); const load = require('./load'); const { t, done } = load;
(async () => {
  const raw = fs.readFileSync(__dirname + '/fixtures/save-v16.json', 'utf8'), o = JSON.parse(raw), G = load(), m = G.migrate(JSON.parse(raw));
  t('nothing lost', m.cards.length === o.cards.length && m.ae === 33 && m.cr === 4321 && m.items.code === 12 && JSON.stringify(m.decks) === JSON.stringify(o.decks) && JSON.stringify(m.q) === JSON.stringify(o.q) && m.arena.def.length === o.arena.def.length && m.lb.dmg === 5000);
  t('new fields ready', m.exp === null && m.riv === null && m.patrol === null && m.ev === null && JSON.stringify(m.bond) === '{}' && m.stats.rivals === 0);
  const g = await open({ save: o }); const p = g.page; await g.start();
  for (const s of ['expedition', 'rivals', 'patrol', 'ops', 'rift', 'achievements']) { await p.click(`#screen [data-to="${s}"]`); await p.waitForTimeout(150); t('opens ' + s, (await p.innerText('#screen')).length > 200 && !/undefined|NaN/.test(await p.innerText('#screen'))); await p.click('#tabbar [data-to="home"]'); await p.waitForTimeout(60); }
  await g.shot('legacy-home'); await p.click('.ev-ban'); await p.waitForTimeout(400); await p.click('#story [data-skip]'); t('event opens', await p.locator('.ev-hero').count() === 1); t('no errors', !g.errors.length, g.errors); await g.close(); done('legacy');
})().catch(e => { console.error(String(e).slice(0, 600)); process.exit(1); });
