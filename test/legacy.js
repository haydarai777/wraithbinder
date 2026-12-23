// A save written by the last version before the 2026-12 update must load, keep everything and open every new screen.
const { execSync } = require('child_process'); const vm = require('vm'); const { open } = require('./web'); const load = require('./load'); const { t, done } = load;
const old = ['data', 'vouchers', 'engine', 'game'].map(f => execSync(`git show c97f884:src/${f}.js`, { cwd: __dirname + '/..', maxBuffer: 1e8 }).toString()).join('\n;\n');
const ctx = { console, Math, Date, JSON, localStorage: { setItem() {}, getItem() { return null; } }, btoa, atob, escape, unescape }; ctx.globalThis = ctx; vm.createContext(ctx);
vm.runInContext(old + `;globalThis.mk=()=>{ beginGame('Lama','tidenymph'); for(const s of SPECIES_LIST) addCard(s.key,s.r>3?30:1); for(let a=1;a<=3;a++)for(let q=0;q<6;q++)S.q[qid(a,q)]={c:1,sh:3}; S.story.areas={1:2,2:2,3:2}; S.rank=18; S.ae=33; S.bp=77; S.cr=4321; S.items.code=12; S.stats.battles=107; S.stats.summons=448; S.login={last:todayKey(),streak:3}; autoBuildDeck(0); setDefense(0); arenaState().log.unshift({d:'u_x',w:1,t:Date.now(),g:8}); recordRiftScore(5000,true); S.settings.music=false; return serialize(); };`, ctx);
(async () => {
  const raw = ctx.mk(), o = JSON.parse(raw), G = load(), m = G.migrate(JSON.parse(raw));
  t('nothing lost', m.cards.length === o.cards.length && m.ae === 33 && m.cr === 4321 && m.items.code === 12 && JSON.stringify(m.decks) === JSON.stringify(o.decks) && JSON.stringify(m.q) === JSON.stringify(o.q) && m.arena.def.length === o.arena.def.length && m.lb.dmg === 5000);
  t('new fields ready', m.exp === null && m.riv === null && m.patrol === null && m.ev === null && JSON.stringify(m.bond) === '{}' && m.stats.rivals === 0);
  const g = await open({ save: o }); const p = g.page; await g.start();
  for (const s of ['expedition', 'rivals', 'patrol', 'ops', 'rift', 'achievements']) { await p.click(`#screen [data-to="${s}"]`); await p.waitForTimeout(150); t('opens ' + s, (await p.innerText('#screen')).length > 200 && !/undefined|NaN/.test(await p.innerText('#screen'))); await p.click('#tabbar [data-to="home"]'); await p.waitForTimeout(60); }
  await g.shot('legacy-home'); await p.click('.ev-ban'); await p.waitForTimeout(400); await p.click('#story [data-skip]'); t('event opens', await p.locator('.ev-hero').count() === 1); t('no errors', !g.errors.length, g.errors); await g.close(); done('legacy');
})().catch(e => { console.error(String(e).slice(0, 600)); process.exit(1); });
