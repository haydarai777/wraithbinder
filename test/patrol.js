const load = require('./load'); const { t, done } = load; const G = load();
G.S = G.newState('P'); const pool = G.SPECIES_LIST.filter(s => !s.fod && !s.boss && !s.raid).map(s => s.key); for (const k of pool) G.addCard(k, 1);
G.S.decks[0] = G.S.cards.slice(0, 5).map(c => c.uid);
t('locked at first', !G.patrolUnlocked() && G.patrolOffers().length === 0);
for (let q = 0; q < 6; q++) G.S.q[G.qid(1, q)] = { c: 1, sh: 0 };
const of = G.patrolOffers(); t('six missions', of.length === 6 && new Set(of.map(o => o.id)).size === 6 && new Set(of.map(o => o.kind)).size === 6); t('stable within a day', JSON.stringify(G.patrolOffers()) === JSON.stringify(of));
for (const k in G.PATROL_KINDS) for (const h of G.PATROL_KINDS[k].h) for (const a of [1, 6, 12]) for (const y of [50, 61, 150]) { const r = G.patrolReward(G.PATROL_KINDS[k].r(a, h, 'tide'), y); const flat = JSON.stringify(r); if (/null|NaN|:0[,}]/.test(flat)) t('reward ' + k, false, flat); }
const sug = G.patrolSuggest(of[0]); t('suggestion', sug.length === 3 && sug.every(c => !G.inAnyDeck(c.uid)) && G.patrolYield(of[0], sug) > 100);
t('deck cards refused', !!G.patrolSend(of[0].id, G.S.decks[0]).err); const r = G.patrolSend(of[0].id, sug.map(c => c.uid)); t('sent', !r.err && G.S.patrol.act.length === 1); t('mission is gone', !!G.patrolSend(of[0].id, [G.patrolSpares()[0].uid]).err);
const u = sug[0].uid; t('away cards are locked out', !G.canUseAsMaterial(G.cardByUid(u), 0) && !!G.doRelease([u]).err && !G.setDeckSlot(1, 0, u).includes(u) && !G.autoBuildDeck(2).includes(u)); t('cannot send twice', !!G.patrolSend(of[1].id, [u]).err);
G.patrolSend(of[1].id, [G.patrolSpares()[0].uid]); t('two at a time', !!G.patrolSend(of[2].id, [G.patrolSpares()[0].uid]).err); t('not home yet', !!G.patrolClaim(of[0].id).err);
G.S = G.migrate(JSON.parse(G.serialize())); t('survives a reload', G.S.patrol.act.length === 2 && G.onPatrol(u));
const real = Date.now; const Dt = G.S.patrol.act[0]; Dt.end = real() - 5; const before = G.cardByUid(u).exp + G.cardByUid(u).lv * 1e6; const n0 = G.S.cards.length;
const c = G.patrolClaim(of[0].id); t('claimed', !c.err && !G.onPatrol(u) && G.S.stats.patrols === 1 && (c.rewards.length || c.cards.length) && !/[{}]/.test(c.card), c.card); t('exp gained', G.cardByUid(u).exp + G.cardByUid(u).lv * 1e6 > before); t('claim once', !!G.patrolClaim(of[0].id).err);
for (const bad of [7, { act: 5 }, { act: [{ kind: '__proto__', a: 1 }] }, { act: [{ id: 'x', kind: 'scout', a: 1, el: 'tide', h: 99, end: 1e15, cards: [u, u, 'q', null], yld: 1e9 }], used: { a: 1 } }]) { const o = JSON.parse(G.serialize()); o.patrol = bad; const m = G.migrate(o); if (m.patrol && m.patrol.act.length) t('hostile patrol clamped', m.patrol.act[0].cards.length === 1 && m.patrol.act[0].yld === 150 && m.patrol.act[0].h === 1 && m.patrol.act[0].end < Date.now() + 3600001); }
t('postcards', G.POSTCARDS.length >= 24 && G.POSTCARDS.every(p => /\{A\}|\{B\}/.test(p) || p.length > 10));
done('patrol');
