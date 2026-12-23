const load = require('./load'); const { t, play, done } = load; const G = load();
G.S = G.newState('Bin der <x>');
for (let i = 0; i < G.RUNGS; i++) { const R = G.rivalAt(i); t('rung ' + i, R.cards.length >= 3 && R.cards.length <= 5 && new Set(R.cards.map(c => c.sp)).size === R.cards.length && R.cards.every(c => G.SPECIES[c.sp] && !G.SPECIES[c.sp].fod && c.lv <= G.RAR[G.SPECIES[c.sp].r].maxLv) && R.pre[1].length > 20 && R.win[1].length > 5 && R.lose[1].length > 5, R.cards.map(c => c.sp)); }
const pw = Array.from({ length: G.RUNGS }, (_, i) => G.teamPower(G.rivalAt(i).cards));
t('ladder rises', pw.every((p, i) => !i || p > pw[i - 1] * 0.8) && pw[7] < pw[8] * 1.05 && pw[15] < pw[16] && pw[23] < pw[24] && pw[31] < pw[32], pw);
// auto-played win rate for an equal-level formation of the same rarity
const pool = r => G.SPECIES_LIST.filter(s => s.r === r && !s.fod && !s.boss && !s.raid).map(s => s.key);
const out = []; for (const i of [2, 7, 12, 15, 20, 23, 27, 31, 32]) { const R = G.rivalAt(i); let w = 0; for (let n = 0; n < 120; n++) { const cards = R.cards.map(c => ({ sp: G.pick(pool(G.SPECIES[c.sp].r)), lv: c.lv, oc: c.oc, ench: c.ench })); const b = play(G, G.createBattle({ kind: 'rival', cards, waves: [G.rivalWave(R)], spMax: 21 + i, turnLimit: R.turns })); if (b.over === 'win') w++; } out.push(i + ':' + Math.round(w / 1.2) + '%'); }
console.log('  auto win rate with a random same-level team', out.join(' '));
// flow
for (const k of ['leviathan', 'magmasov', 'yggdra', 'solarchon', 'moonfang']) { const c = G.addCard(k, 120).card; c.oc = 5; c.ench = 100; }
G.S.decks[0] = G.S.cards.map(c => c.uid); G.S.rank = 60;
t('locked rung refused', !!G.prepareRival(3).err);
let ae = G.S.ae; for (let i = 0; i < 8; i++) { const r = G.prepareRival(i); play(G, r.b); r.b.over = 'win'; const o = G.finishBattle(r.b); if (i === 7) t('league bonus', o.leagueDone === 'Copper League'); }
t('progress and Aether', G.S.riv.n === 8 && G.S.ae === ae + 8 * 2 + 8, G.S.ae - ae);
ae = G.S.ae; let paid = 0; for (let i = 0; i < 5; i++) { const r = G.prepareRival(0); r.b.over = 'win'; const o = G.finishBattle(r.b); if (o.rewards.some(x => x.k === 'item')) paid++; }
t('three paid rematches, no Aether', paid === 3 && G.S.ae === ae && G.S.riv.n === 8);
{ const r = G.prepareRival(8); r.b.over = 'timeout'; const o = G.finishBattle(r.b); t('timeout is a loss', !o.win && G.S.riv.n === 8 && G.S.riv.l === 1); }
// duel codes
const cards = G.activeDeckCards(); cards[0].ld = 'auspice';
const code = G.makeDuelCode(cards, 'Ayu ✨ <b>'); const d = G.readDuelCode('hey try this:\n' + code.slice(0, 40) + '\n' + code.slice(40) + '  good luck!');
t('round trip', !d.err && d.cards.length === 5 && d.cards[0].sp === cards[0].sp && d.cards[0].ld === 'auspice' && d.cards[0].oc === 5 && d.cards[0].ench === 100, d); t('name cleaned', d.name === 'Ayu ✨ b', d.name); t('short enough', code.length < 260, code.length);
t('damaged', !!G.readDuelCode(code.slice(0, -5) + 'zz' + code.slice(-3)).err); for (const bad of ['', null, 'WBD.', 'WB1-abc-1', '{}', 'WBD.aaaaaaaaaaaa.000', 'x'.repeat(5000)]) t('rejects ' + String(bad).slice(0, 12), !!G.readDuelCode(bad).err);
const forge = o => { const b = G.b64u(JSON.stringify(o)); return `WBD.${b}.${G.duelSum(b)}`; };
const f = G.readDuelCode(forge([1, '<script>', [[1, 1e9, 99, 1e9, '__proto__'], [9999, 5], ['x', 1], null, [2, -5, -1, 'NaN', 'axiom']]]));
t('forged code is clamped', !f.err && f.cards.length === 2 && f.cards[0].lv === 30 && f.cards[0].oc === 5 && f.cards[0].ench === 100 && !f.cards[0].ld && f.cards[1].lv === 1, f);
t('newer version', /newer/.test(G.readDuelCode(forge([2, 'a', [[1, 1]]])).err)); t('fodder refused', !!G.readDuelCode(forge([1, 'a', [[G.SPECIES.cocoon_gold.no, 1]]])).err);
for (const eq of [false, true]) { const r = G.prepareDuel(code, eq); play(G, r.b); const o = G.finishBattle(r.b); t('duel ' + eq, !r.err && G.S.riv.duels[0].w + G.S.riv.duels[0].l > 0 && !o.rewards.length); }
t('duel list keeps one entry per code', G.S.riv.duels.length === 1); for (let i = 1; i < 14; i++) G.prepareDuel(forge([1, 'P' + i, [[i, 5]]]), false); t('list capped', G.S.riv.duels.length === 10);
{ const o = JSON.parse(G.serialize()); o.riv.duels.push({ code: 'junk' }, null); o.riv.n = 1e9; const m = G.migrate(o); t('migrate', m.riv.n === G.RUNGS && m.riv.duels.length === 10); const q = JSON.parse(JSON.stringify(G.newState('n'))); delete q.riv; t('old save', G.migrate(q).riv === null); }
done('rivals');
